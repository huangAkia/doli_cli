// Apply the verified corrections back into the coverage JSON (the source of truth),
// then regenerate the JS toolkit's action-map.
import fs from 'node:fs';
import { REST_FIX, REST_UPGRADE, UI_FIX, isOutOfScope, outOfScopeNote } from './corrections.mjs';

const COV = 'dolibarr-coverage-20261029.json';
const cov = JSON.parse(fs.readFileSync(COV, 'utf8'));
const LABEL = { ok: '✅ 有 REST', partial: '△ 需变通', ui: '❌ 仅 UI', none: '— 未记录', out: '⊘ 不接入' };

const fns = [];
(function walk(o, modId) {
  if (Array.isArray(o)) return o.forEach(x => walk(x, modId));
  if (o && typeof o === 'object') {
    // a MODULE object carries { id, name, stages: [...] }; a stage carries its own
    // id (e.g. 'O-g1') — only the module id may replace the inherited one.
    const mid = (o.id && Array.isArray(o.stages)) ? o.id : modId;
    if (Array.isArray(o.functions)) {
      for (const f of o.functions) { f.__mod = mid; fns.push(f); }
    }
    for (const k of Object.keys(o)) walk(o[k], mid);
  }
})(cov, null);

let fixed = 0, up = 0, uif = 0, out = 0;
for (const f of fns) {
  // out-of-scope modules (TakePOS): the POS *UI* is not delivered.
  // A REST endpoint that happens to sit on this code belongs to the mapped
  // collection (e.g. POST /invoices/{id}/payments is an invoice capability),
  // so it is kept — only the UI trigger is dropped.
  if (isOutOfScope(f)) {
    f.cover = 'out';
    f.coverLabel = LABEL.out;
    f.note = (f.note ? f.note + '；' : '') + outOfScopeNote(f);
    delete f.method; delete f.auth; delete f.restNote;
    out++;
    continue;
  }
  if (UI_FIX[f.code]) { f.ui = UI_FIX[f.code].ui; if (UI_FIX[f.code].note) f.note = UI_FIX[f.code].note; uif++; }
  if (REST_FIX[f.code]) {
    const fx = REST_FIX[f.code];
    f.rest = fx.rest;
    f.method = fx.method || null;
    f.auth = fx.rest ? 'DOLAPIKEY' : null;
    if (fx.cover) f.cover = fx.cover;
    if (fx.restNote !== undefined) f.restNote = fx.restNote;
    f.coverLabel = LABEL[f.cover] || f.coverLabel;
    fixed++;
  } else if (REST_UPGRADE[f.code] && !f.rest) {
    const [method, path, cover] = REST_UPGRADE[f.code];
    f.rest = path; f.method = method; f.auth = 'DOLAPIKEY'; f.cover = cover;
    f.restNote = cover === 'partial' ? 'REST 端点存在，但需带上下文参数（origin / fk_project 等）' : '线上实测路由存在';
    f.coverLabel = LABEL[cover];
    up++;
  }
}
// drop the helper field so the coverage file stays clean
for (const f of fns) delete f.__mod;
fs.writeFileSync(COV, JSON.stringify(cov, null, 2));
console.log('coverage updated: rest fixed', fixed, '| upgraded', up, '| ui fixed', uif);
const covCount = fns.reduce((a, f) => (a[f.cover] = (a[f.cover] || 0) + 1, a), {});
console.log('cover histogram:', JSON.stringify(covCount));
