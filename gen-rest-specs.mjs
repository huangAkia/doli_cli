// gen-rest-specs.mjs — 生成 rest-specs.json（每个 REST 功能点的字段规格）。
// CLI(doli.mjs)与原型共用同一份推导规则（rest-specs.mjs）。
import fs from 'node:fs';
import { ACTION_MAP } from './action-map.mjs';
import { restFieldsFor } from './rest-specs.mjs';

const raw = JSON.parse(fs.readFileSync('ui-fields-raw.json', 'utf8'));

const out = {};
for (const a of Object.values(ACTION_MAP)) {
  if (!a.rest) continue;
  const paths = String(a.rest).split('，').map(s => s.trim()).filter(Boolean);
  const method = a.restMethod || 'GET';
  out[a.code] = {
    method,
    paths,
    coll: a.coll || null,
    stateAction: a.stateAction || null,
    fields: restFieldsFor(paths[0], method, raw),
  };
}
fs.writeFileSync('rest-specs.json', JSON.stringify(out, null, 1));
console.log('rest-specs.json:', Object.keys(out).length, '个 REST 功能点');
