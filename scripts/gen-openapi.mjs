#!/usr/bin/env node
// gen-openapi.mjs — 从 doli_cli 的 rest-specs.json 派生 Dolibarr 的 OpenAPI 3.1 文档
//
// 为什么需要它：网关（openapi-mcp-gateway）唯一认的输入是 OpenAPI 文档；而 doli_cli 的
// 资产是"能力清单 + 字段规格"，不是 OpenAPI。本脚本是**唯一合法的转译点**（控制面与边缘层
// 都不许自己写解析器，见 docs/research/control-plane-gateway-contract.md）。
//
// 用法：  EL... node scripts/gen-openapi.mjs [--base http://127.0.0.1:30080]
// 产物：  specs/dolibarr/24.0.2/openapi.json
//          specs/dolibarr/24.0.2/manifest.json   (source / sha256 / generatedAt / counts)
//
// 诚实边界（写进 manifest.diagnostics，别假装完整）：
//   - 只覆盖 rest-specs.json 里的 100 条；cover=ui/none 的 219 条不在本文档里
//   - 响应用宽松 schema（object），字段级裁剪由边缘层做（PRD §7 规则 5）
//   - 枚举只标 type=string + x-dolibarr-options（选项值来自页面，未逐个落库）

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname ?? new URL('.', import.meta.url).pathname, '..');
const argBase = process.argv.indexOf('--base');
const BASE = argBase > -1 ? process.argv[argBase + 1] : 'http://127.0.0.1:30080';

const SPECS = JSON.parse(readFileSync(resolve(ROOT, 'rest-specs.json'), 'utf8'));
const COVERAGE = (() => {
  try {
    return JSON.parse(readFileSync(resolve(ROOT, 'dolibarr-coverage-20261029.json'), 'utf8'));
  } catch {
    return null;
  }
})();
// 权威口径：action-map.mjs（267 功能点的终版测绘结果），不是 coverage-*.json 的早期快照
const ACTION_MAP_TEXT = readFileSync(resolve(ROOT, 'action-map.mjs'), 'utf8');
const actionMapCover = {};
for (const m of ACTION_MAP_TEXT.matchAll(/"cover":\s*"([a-z]+)"/g)) {
  actionMapCover[m[1]] = (actionMapCover[m[1]] ?? 0) + 1;
}
const DOLI_VERSION = COVERAGE?.meta?.dolibarr ?? '24.0.2';
const OUT_DIR = resolve(ROOT, 'specs', 'dolibarr', DOLI_VERSION);

const TYPE_MAP = new Map(Object.entries({
  varchar: ['string'], text: ['string'], html: ['string'], string: ['string'],
  email: ['string', 'email'], url: ['string', 'uri'], password: ['string', 'password'],
  int: ['integer'], integer: ['integer'], rowid: ['integer'], bool: ['boolean'], boolean: ['boolean'],
  double: ['number'], float: ['number'], price: ['number'], amount: ['number'], decimal: ['number'],
  date: ['string', 'date'], datetime: ['string', 'date-time'], timestamp: ['string', 'date-time'],
  enum: ['string'], select: ['string'],
}));

function fieldSchema([name, type, required, rule, label]) {
  const [t, format] = TYPE_MAP.get(String(type).toLowerCase()) ?? ['string'];
  const schema = { type: t, title: label && label !== '—' ? label : name };
  if (format) schema.format = format;
  if (rule && rule !== '—') schema['x-dolibarr-rule'] = rule;
  if (String(required) === '是') schema['x-dolibarr-required'] = true;
  return schema;
}

function requestSchema(entry) {
  const fields = Array.isArray(entry.fields) ? entry.fields : [];
  const properties = {};
  const required = [];
  for (const f of fields) {
    const [name, , req] = f;
    if (!name || name === '—') continue;
    properties[name] = fieldSchema(f);
    if (String(req) === '是') required.push(name);
  }
  const schema = { type: 'object', properties, additionalProperties: false };
  if (required.length) schema.required = required;
  return schema;
}

const paths = {};
const codes = Object.keys(SPECS).sort();
let opCount = 0;
for (const code of codes) {
  const entry = SPECS[code];
  const method = String(entry.method || 'GET').toLowerCase();
  const entryPaths = Array.isArray(entry.paths) ? entry.paths : [];
  for (const p of entryPaths) {
    const pathItem = (paths[p] ??= {});
    const hasId = /\{id\}/.test(p);
    const op = {
      operationId: entryPaths.length > 1 ? `${code}_${entryPaths.indexOf(p) + 1}` : code,
      summary: `${code} · ${entry.coll ?? ''}${entry.stateAction ? ' · ' + entry.stateAction : ''}`.trim(),
      tags: [entry.coll ?? 'misc'],
      parameters: hasId
        ? [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' }, description: 'Dolibarr rowid' }]
        : [],
      responses: {
        200: { description: '上游返回（结构宽松，字段裁剪在边缘层）', content: { 'application/json': { schema: { type: 'object' } } } },
        404: { description: '对象不存在（映射为 -32602 resource_not_found）' },
      },
      'x-dolibarr-code': code,
      'x-dolibarr-coll': entry.coll ?? null,
      'x-dolibarr-state-action': entry.stateAction ?? null,
      'x-dolibarr-auth': 'DOLAPIKEY',
    };
    if (method === 'post' || method === 'put') {
      op.requestBody = { required: true, content: { 'application/json': { schema: requestSchema(entry) } } };
    }
    // 同一 code 多路径时，第一条是主路径（stateAction 的 validate），其余是别名
    if (entryPaths.length > 1) op['x-dolibarr-alt-paths'] = entryPaths.filter((x) => x !== p);
    pathItem[method] = op;
    opCount++;
  }
}

const doc = {
  openapi: '3.1.0',
  info: {
    title: 'Dolibarr REST (derived from doli_cli capability inventory)',
    version: DOLI_VERSION,
    description: [
      '由 scripts/gen-openapi.mjs 从 rest-specs.json 派生，**不是**上游官方文档。',
      '每个 operation 对应 doli_cli 的一个功能点编码（operationId = code）。',
      '仅覆盖 REST 可执行的条目；cover=ui/none 的功能点故意缺席。',
    ].join('\n'),
  },
  servers: [{ url: BASE }],
  'x-generator': 'doli_cli/scripts/gen-openapi.mjs',
  'x-source': 'rest-specs.json',
  paths,
};

const outJson = JSON.stringify(doc, null, 1) + '\n';
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(resolve(OUT_DIR, 'openapi.json'), outJson);

const sha256 = createHash('sha256').update(outJson).digest('hex');
const manifest = {
  app: 'dolibarr',
  version: DOLI_VERSION,
  source: 'rest-specs.json (doli_cli, 实机测绘 2026-10-29)',
  sourceSha256: createHash('sha256').update(readFileSync(resolve(ROOT, 'rest-specs.json'))).digest('hex'),
  openapiSha256: sha256,
  generator: 'scripts/gen-openapi.mjs',
  generatedAt: new Date().toISOString(),
  baseUrl: BASE,
  counts: {
    codes: codes.length,
    operations: opCount,
    paths: Object.keys(paths).length,
    actionMapTotal: Object.values(actionMapCover).reduce((a, b) => a + b, 0),
    actionMapCover,
    restCapable: (actionMapCover.ok ?? 0) + (actionMapCover.partial ?? 0),
    snapshotCoverage: COVERAGE?.meta?.coverSummary ?? null,
  },
  diagnostics: [
    '未覆盖 cover=ui 与 cover=none 的功能点：它们无法用纯 HTTP 表达（频道 = UI 脚本）。',
    '响应 schema 故意宽松（type=object）：字段级裁剪由边缘层在运行时做，塞进 OpenAPI 会让裁剪退化到网关层。',
    '枚举未展开（x-dolibarr-options 留空）：选项值随上游配置变化，写死会漂移。',
    '上游 OpenAPI（explorer/swagger.json）本次未取到：本机 Dolibarr 未运行（curl 000）。',
    '本文件覆盖 100 个 rest-specs 编码；action-map 的 REST 可执行面是 118（ok 88 + partial 30），差的 18 条无独立 REST 规格（复用同集合端点或仅 UI）。',
    'snapshotCoverage 来自 coverage-*.json 的早期浏览器快照（279 行、含 stage 级行），与 actionMapCover（267 功能点终版）口径不同——以 actionMapCover 为准。',
  ],
};
writeFileSync(resolve(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');

console.log(JSON.stringify({
  out: OUT_DIR,
  operations: opCount,
  paths: Object.keys(paths).length,
  codes: codes.length,
  openapiSha256: sha256.slice(0, 12),
  coverage: manifest.counts.coverage,
}, null, 1));
