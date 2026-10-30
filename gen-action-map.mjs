// gen-action-map.mjs — build action-map.mjs from the coverage dataset.
// Single source of truth = dolibarr-coverage-20261029.json (nested modules->stages->functions).
import fs from 'node:fs';
import path from 'node:path';
import { STEM_TO_COLL, STATE_ACTIONS } from './dolibarr-domain.mjs';
import { POST_CREATE_PATCH } from './corrections.mjs';

const COV = './dolibarr-coverage-20261029.json';
const OUT = './action-map.mjs';

const cov = JSON.parse(fs.readFileSync(COV, 'utf8'));
const fns = [];
for (const m of cov.modules) for (const s of m.stages) for (const f of (s.functions || [])) {
  // keep the module context: most `desc` values are generic ("录入 / 创建"),
  // the meaning lives in `sub` ("新建客户") + the module name ("合作方").
  f.__mod = m.id;
  f.__modName = m.name || m.id;
  fns.push(f);
}

function parseUI(ui) {
  if (!ui) return null;
  // TakePOS in-page JS button: no server endpoint
  const mBtn = ui.match(/\(页内按钮\s*([^)]*)\)/);
  if (mBtn) {
    return { path: ui.split(' (')[0], action: mBtn[1].trim(), verb: 'JS', confirm: false, params: {}, inpage: true };
  }
  let verb = 'GET';
  let s = ui;
  const mPost = s.match(/\(POST(?:\s*·\s*[^)]*)?\)/);
  if (mPost) { verb = 'POST'; s = s.replace(/\s*\(POST[^)]*\)/, ''); }
  // strip leading base if present
  s = s.replace(/^https?:\/\/[^/]+/, '');
  const qIdx = s.indexOf('?');
  const path = (qIdx >= 0 ? s.slice(0, qIdx) : s).replace(/^\//, '');
  const query = qIdx >= 0 ? s.slice(qIdx + 1) : '';
  const params = {};
  let action = '';
  for (const pair of query.split('&')) {
    if (!pair) continue;
    // split at the FIRST '=' only — values may themselves contain '='
    // (e.g. backtopage=/projet/card.php?id=1)
    const eq = pair.indexOf('=');
    const k = eq < 0 ? pair : pair.slice(0, eq);
    const v = eq < 0 ? '' : pair.slice(eq + 1);
    if (k === 'action') action = decodeURIComponent(v);
    else if (k !== 'token') params[k] = decodeURIComponent(v);
  }
  if (!action && mPost) action = 'create';
  const confirm = /(^|_)delete|confirm|abandon|merge/.test(action) || action === 'delete';
  return { path, action, verb, confirm, params };
}

const MAP = {};
// Verified UI specs (method / confirm / fields) harvested from the live server + official source.
let UISPEC = {};
try { UISPEC = JSON.parse(fs.readFileSync('./ui-specs.json', 'utf8')); } catch (e) { UISPEC = {}; }

/** REST path helpers (a rest field may hold several paths separated by '，') */
function firstRestPath(p) {
  return String(p || '').split('，')[0].trim();
}
function restCollOf(p) {
  const clean = firstRestPath(p).replace(/^\/api\/index\.php\//, '');
  const seg = clean.split('/').filter(Boolean);
  return seg.length ? seg[0] : null;
}
function restSubOf(p) {
  const clean = firstRestPath(p).replace(/^\/api\/index\.php\//, '');
  const seg = clean.split('/').filter(Boolean);
  const i = seg.findIndex(s => s === '{id}');
  return i >= 0 && seg[i + 1] ? seg[i + 1] : null;
}
/** REST sub-routes that are NOT state transitions */
const NON_STATE_SUBS = new Set(['payments', 'lines', 'clone', 'classify', 'close2']);

for (const f of fns) {
  if (!f.code) continue;
  // POS 收银台整块不接入（cover === 'out'）。若该码还挂着真实 REST 端点
  // （如 O0013 → POST /invoices/{id}/payments，属发票模块能力）则保留 REST 入口。
  if (f.cover === 'out' && !f.rest) continue;
  const entry = { code: f.code, cover: f.cover, desc: f.desc || f.sub || '' };
  if (f.sub) entry.sub = f.sub;
  if (f.__mod) entry.mod = f.__mod;
  if (f.__modName) entry.modName = f.__modName;
  if (f.rest) {
    entry.rest = f.rest;
    entry.restMethod = (f.method || 'GET').toUpperCase();
    entry.auth = f.auth || 'DOLAPIKEY';
  }
  if (f.ui) {
    const u = parseUI(f.ui);
    if (u) {
      entry.ui = u.path;
      entry.action = u.action;
      entry.verb = u.verb;
      entry.confirm = u.confirm;
      entry.params = u.params;
      entry.inpage = !!u.inpage;
      const spec = UISPEC[f.code];
      if (spec) {
        // the live-verified values win over string heuristics
        entry.verb = spec.verb;
        entry.confirm = spec.confirm;
        entry.fields = spec.fields;
        entry.fieldSource = spec.source;
        if (spec.path && !u.inpage) entry.ui = spec.path;
        if (spec.action) entry.action = spec.action;
      }
    }
  }
  MAP[f.code] = entry;
}

// attach the state-machine binding (collection + transition action) so the
// idempotency guard knows what to read before/after firing
for (const e of Object.values(MAP)) {
  e.coll = restCollOf(e.rest) || STEM_TO_COLL[e.ui] || null;
  const sub = restSubOf(e.rest);
  e.stateAction = (sub && !NON_STATE_SUBS.has(sub))
    ? sub
    : (STATE_ACTIONS.has(String(e.action || '').toLowerCase()) ? e.action : null);
  if (!e.stateAction || !e.coll) delete e.stateAction;
}

// generate module text
const header = `// action-map.mjs  (AUTO-GENERATED from dolibarr-coverage-20261029.json)
// Each code -> { cover, rest?, restMethod?, auth?, ui?, action?, verb?, confirm?, params?, inpage?, coll?, stateAction? }
//
// Use it WITHOUT a browser:
//   import { runAction, describe, plan } from './action-map.mjs';
//   await runAction('C0012', { id: 1 });                 // REST channel
//   await runAction('B0003', { id: 1, channel: 'ui' }); // UI channel
//
// runAction() is idempotency-aware: for state transitions it reads the object's
// live status first, skips when the action was already applied, refuses when a
// precondition fails, and re-reads the status afterwards to confirm the move.
import { rest, uiAction, getPage } from './dolibarr-actions.mjs';
import { guard, targetFor, readStatus, STEM_TO_COLL } from './dolibarr-domain.mjs';

/** Collections whose REST create endpoint silently drops fields that PUT accepts. */
const POST_CREATE_PATCH = ${JSON.stringify(POST_CREATE_PATCH, null, 2)};

export const ACTION_MAP = ${JSON.stringify(MAP, null, 2)};

export function describe(code) {
  const a = ACTION_MAP[code];
  if (!a) return null;
  if (a.rest) return \`\${code} REST \${a.restMethod} \${a.rest}\`;
  if (a.inpage) return \`\${code} 页内 JS 按钮（\${a.action}），无服务端端点，HTTP 无法触发\`;
  let s = \`\${code} UI \${a.verb} \${a.ui}?action=\${a.action}\`;
  const ps = Object.keys(a.params || {});
  if (ps.length) s += '&' + ps.map(k => k + '=' + a.params[k]).join('&');
  if (a.confirm) s += ' [需二次确认]';
  if (a.stateAction) s += \`  [状态转换 \${a.coll}.\${a.stateAction}]\`;
  return s;
}

/** Preview what the guard would decide — read-only, fires nothing. */
export async function plan(code, id) {
  const a = ACTION_MAP[code];
  if (!a) throw new Error('unknown code: ' + code);
  if (!a.stateAction) return { applicable: false, reason: '该动作不涉及状态转换' };
  const t = targetFor(a.coll, a.stateAction);
  const g = await guard({ coll: a.coll, action: a.stateAction, id });
  return { applicable: true, ...g, targetName: t.method };
}

/**
 * Fire a function by code.
 * opts.id             target object id
 * opts.fields         business fields (REST body, or form fields for UI)
 * opts.channel        'rest' | 'ui'   (default: REST when the code has one, else UI)
 * opts.guard          true | false     (default: on for state transitions)
 * opts.strict         true -> throw instead of skipping when a precondition fails
 */
export async function runAction(code, opts = {}) {
  const a = ACTION_MAP[code];
  if (!a) throw new Error('unknown code: ' + code);
  if (a.inpage) throw new Error(code + ' is an in-page JS button, not callable over HTTP');
  const id = opts.id;
  const fields = opts.fields || {};
  const channel = opts.channel || (a.rest ? 'rest' : 'ui');
  const wantGuard = opts.guard === true || (opts.guard === undefined && a.stateAction && id != null);

  // --- idempotency / precondition guard -------------------------------
  if (wantGuard && a.coll && a.stateAction) {
    const g = await guard({ coll: a.coll, action: a.stateAction, id, strict: !!opts.strict });
    if (g.skip) {
      return { skipped: true, code, channel, status: g.status, target: g.target, reason: g.reason };
    }
  }

  // --- fire -------------------------------------------------------------
  let res;
  let patched = null;
  if (channel === 'rest') {
    if (!a.rest) throw new Error(code + ' has no REST endpoint');
    let p = a.rest;
    if (id != null) p = p.replace('{id}', String(id));
    const body = a.restMethod === 'GET' ? undefined : fields;
    res = await rest(a.restMethod, p, body);

    // --- create-then-patch -------------------------------------------------
    // Some Dolibarr REST create endpoints ignore fields that the matching PUT
    // accepts (verified: supplierOrders ignores date/date_commande on create).
    // When the collection declares such a gap, re-send those fields with a PUT
    // right after the object was created.
    const spec = POST_CREATE_PATCH[a.coll];
    const isCreatePost = a.restMethod === 'POST' && !p.includes('{id}');
    if (spec && isCreatePost) {
      const pick = {};
      for (const k of spec.pick) if (fields[k] !== undefined) pick[k] = fields[k];
      if (Object.keys(pick).length && res.data != null) {
        const newId = typeof res.data === 'object' ? (res.data.id || res.data) : res.data;
        const pp = spec.path.replace('{id}', String(newId));
        const pr = await rest(spec.method, pp, pick);
        patched = { method: spec.method, path: pp, fields: pick, status: pr.status };
      }
    }
  } else {
    let url = a.ui || '';
    // Dolibarr throws a technical error (HTTP 202) when action=create is combined with ?id=
    const isCreate = /^(create|new|add)$/i.test(a.action || '');
    if (id != null && !isCreate) url += (url.includes('?') ? '&' : '?') + 'id=' + encodeURIComponent(id);
    if (!a.action) res = await getPage(url);
    else {
      // {id} inside a fixed query param means "the context object id" (e.g.
      // projectid={id} on a project's "create order" button) -> substitute the caller's id.
      const subId = (s) => String(s).replace(/\{id\}/g, id != null ? String(id) : '');
      for (const [k, v] of Object.entries(a.params || {})) url += (url.includes('?') ? '&' : '?') + k + '=' + encodeURIComponent(subId(v));
      res = await uiAction({ path: url, action: a.action, method: a.verb, confirm: a.confirm, fields });
    }
  }

  // --- confirm the transition landed ------------------------------------
  if (wantGuard && a.coll && a.stateAction) {
    const after = await readStatus(a.coll, id);
    return { skipped: false, code, channel, ...res, statusAfter: after, patched,
             applied: after !== null && after !== res.statusBefore };
  }
  return { skipped: false, code, channel, ...res, patched };
}
`;

fs.writeFileSync(OUT, header);
console.log('wrote', OUT, '| entries:', Object.keys(MAP).length);
const withUI = Object.values(MAP).filter(a => a.ui && !a.inpage).length;
const withRest = Object.values(MAP).filter(a => a.rest).length;
const inpage = Object.values(MAP).filter(a => a.inpage).length;
console.log('  rest-covered:', withRest, '| ui-callable:', withUI, '| in-page JS:', inpage);
