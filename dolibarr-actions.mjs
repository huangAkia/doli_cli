// dolibarr-actions.mjs
// Wrap Dolibarr REST + UI ("UI triggers") as plain Node HTTP — no browser / ego needed.
// Usage: import { rest, uiAction, login } from './dolibarr-actions.mjs'
//
// Credentials come from the environment ONLY — nothing is hardcoded here:
//   DOLI_BASE  base url            (default http://127.0.0.1:30080)
//   DOLI_USER  UI channel login    (required for the UI channel)
//   DOLI_PASS  UI channel password (required for the UI channel)
//   DOLI_KEY   REST API token      (required for the REST channel)
// A `.env` file next to this script is auto-loaded (Node >= 20.12), so a normal
// `node doli.mjs ...` just works; see `.env.example`.
//
// Key insight proven against the live server:
//   - login is just a POST to /index.php with the session token (actionlogin=login)
//   - the anti-CSRF "token" is stable per session, so grab it once after login
//   - every "UI action" (验证/关闭/复制/删除/生成...) is either:
//       (a) a GET link  card.php?action=XXX&token=YYY            -> method:'GET'
//       (b) a POST form  <form><input name="action" value="XXX"> -> method:'POST'
//   Both are plain HTTP. ego was only ever a browser firing these requests.

import { fileURLToPath } from 'node:url';
import { ENV, requireEnv, mask } from './env.mjs';
const __dir = fileURLToPath(new URL('.', import.meta.url));

const BASE   = ENV.BASE;
const APIKEY = ENV.KEY;
const USER   = ENV.USER;
const PASS   = ENV.PASS;

const cookies = new Map();
let sessionToken = '';

function saveCookies(res) {
  // Node 20+ exposes getSetCookie(); fall back to the joined header otherwise.
  const list = typeof res.headers.getSetCookie === 'function'
    ? res.headers.getSetCookie()
    : (res.headers.get('set-cookie') ? [res.headers.get('set-cookie')] : []);
  for (const raw of list) {
    const [pair] = raw.split(';');
    const i = pair.indexOf('=');
    if (i > 0) cookies.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
  }
}
function cookieHeader() {
  return [...cookies.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
}
function isAuthed(html) {
  // The authenticated shell always carries the logout control
  // (verified: the login page contains no "logout" occurrence at all).
  return /logout/i.test(html);
}

/** Log into Dolibarr via session-cookie (no browser). Returns the stable CSRF token. */
export async function login(force = false) {
  if (sessionToken && !force) return sessionToken;
  requireEnv(['DOLI_USER', 'DOLI_PASS']);
  const r1 = await fetch(`${BASE}/index.php`);
  saveCookies(r1);
  const html = await r1.text();
  const token = (html.match(/name="token" value="([^"]+)"/) || [])[1];
  if (!token) throw new Error('no login token found');
  const r2 = await fetch(`${BASE}/index.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Cookie': cookieHeader() },
    body: new URLSearchParams({
      username: USER, password: PASS, token,
      actionlogin: 'login', loginfunction: 'loginfunction', backtopage: ''
    }).toString(),
    redirect: 'manual'
  });
  saveCookies(r2);
  // NOTE: Dolibarr answers a successful login with 302 (often to
  // /user/changepassword.php when it wants a password refresh). The session IS
  // established at that point, so the redirect target must NOT be used to judge
  // success — we verify by loading the authenticated home page instead.
  if (r2.status >= 400) throw new Error(`login HTTP ${r2.status}`);
  const r3 = await fetch(`${BASE}/index.php`, { headers: { 'Cookie': cookieHeader() } });
  saveCookies(r3);
  const after = await r3.text();
  if (!isAuthed(after)) throw new Error('login failed (check credentials)');
  sessionToken = token; // token is session-stable in Dolibarr
  return sessionToken;
}

/** REST gateway call for the ✅-covered actions. Returns { status, data }. */
export async function rest(method, path, body) {
  requireEnv(['DOLI_KEY']);
  if (!APIKEY) throw new Error('DOLI_KEY is empty');
  // Accept both '/thirdparties' and the full '/api/index.php/thirdparties' form —
  // the action map stores the full path, so double-prefixing would 501.
  let p = String(path).trim();
  if (p.startsWith('/api/index.php/')) p = p.slice('/api/index.php'.length);
  else if (p === '/api/index.php') p = '';
  p = p.replace(/^\/+/, '');
  const url = `${BASE}/api/index.php/${p}`;
  const headers = { 'DOLAPIKEY': APIKEY, 'Accept': 'application/json' };
  if (body) headers['Content-Type'] = 'application/json';
  const r = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  let data; try { data = JSON.parse(txt); } catch { data = txt; }
  return { status: r.status, data };
}

/**
 * Fire a UI "action" the same way the web button does — ONE HTTP request.
 * opts: { path, action, fields={}, method='POST'|'GET', confirm=false, prefetch=false }
 *   - method 'GET'  : builds ?action=&token=&fields as a query link (most status toggles)
 *   - method 'POST' : submits a form with action + token (+ confirm hidden fields)
 *
 * The CSRF token is session-stable (verified: the card page's `name="token"` is
 * byte-identical to the one captured at login), so NO pre-GET of the page is
 * needed. Set prefetch:true only for the rare action that needs page-level
 * hidden fields; then the page is fetched once and its hidden inputs merged in.
 *
 * Returns { status, redirected, loggedOut, html, sent }.
 */
export async function uiAction({ path, action, fields = {}, method = 'POST', confirm = false, prefetch = false }) {
  await login();
  const form = new URLSearchParams();
  form.set('token', sessionToken);
  if (action) form.set('action', action);
  if (confirm) { form.set('confirm', 'yes'); form.set(`confirm_${action}`, 'yes'); }

  if (prefetch) {
    // fetch the page once and merge its hidden inputs (caller's fields win)
    const getRes = await fetch(`${BASE}/${path}`, { headers: { 'Cookie': cookieHeader() } });
    const pageHtml = await getRes.text();
    const pt = (pageHtml.match(/name="token" value="([^"]+)"/) || [])[1];
    if (pt) form.set('token', pt);
    for (const m of pageHtml.matchAll(/<input[^>]*type="hidden"[^>]*>/gi)) {
      const nm = (m[0].match(/name="([^"]+)"/) || [])[1];
      const vl = (m[0].match(/value="([^"]*)"/) || [])[1];
      if (nm && vl && !form.has(nm)) form.set(nm, vl);
    }
  }

  for (const [k, v] of Object.entries(fields)) form.set(k, String(v));

  let url, init;
  if (method === 'GET') {
    const u = new URL(`${BASE}/${path}`);
    if (action) u.searchParams.set('action', action);
    u.searchParams.set('token', sessionToken);
    for (const [k, v] of Object.entries(fields)) u.searchParams.set(k, String(v));
    url = u; init = { method: 'GET', headers: { 'Cookie': cookieHeader() }, redirect: 'manual' };
  } else {
    url = `${BASE}/${path}`;
    init = {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Cookie': cookieHeader() },
      body: form.toString(), redirect: 'manual'
    };
  }

  const r = await fetch(url, init);
  saveCookies(r);
  const html = await r.text();
  // keep the session token fresh if Dolibarr rotated it
  const nt = (html.match(/name="token" value="([^"]+)"/) || [])[1];
  if (nt && nt !== sessionToken) sessionToken = nt;
  const sent = {};
  for (const [k, v] of Object.entries(fields)) sent[k] = v;
  return { status: r.status, redirected: r.headers.get('location'), loggedOut: !isAuthed(html), html, sent };
}

/**
 * One-shot business-field submission — no page rendering involved.
 * POSTs the business fields straight to the controller, the way the form would.
 * opts: { path, action, values={}, confirm=false, extra={} }
 */
export async function submitFields({ path, action, values = {}, confirm = false, extra = {} }) {
  return await uiAction({ path, action, fields: { ...values, ...extra }, method: 'POST', confirm });
}

/** Authenticated page read (no state change). Returns { status, html }. */
export async function getPage(path) {
  await login();
  const r = await fetch(`${BASE}/${path}`, { headers: { 'Cookie': cookieHeader() } });
  saveCookies(r);
  const html = await r.text();
  return { status: r.status, loggedOut: !isAuthed(html), html };
}

/** Health check for both channels. */
export async function verify() {
  const out = { base: BASE, hasApiKey: !!APIKEY, rest: null, ui: null };
  try {
    const r = await rest('GET', '/status');
    out.rest = { status: r.status, ok: r.status === 200 };
  } catch (e) { out.rest = { ok: false, error: e.message }; }
  try {
    await login(true);
    const p = await getPage('user/card.php?id=1');
    out.ui = { status: p.status, ok: !p.loggedOut };
  } catch (e) { out.ui = { ok: false, error: e.message }; }
  return out;
}

export const config = {
  BASE,
  hasApiKey: !!APIKEY,
  hasUiCredentials: !!(USER && PASS),
  /** 脱敏后回显,便于排查"到底加载了哪份凭据" */
  user: mask(USER),
  key: mask(APIKEY),
  envFile: ENV.envPath,
};
