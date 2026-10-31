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

// 网关用 pydantic 的 create_model 逐 operation 造参数模型，字段名必须是合法 Python 标识符
// （否则整份配置被拒：`Parameter ____ of upstream_callable cannot start with '_'`）。
// 实测踩到的两类脏名：`contcats[]`（数组后缀）与 `（必填业务字段）`（测绘时的占位文本）。
// 处理纪律：数组后缀归一成 type=array + items；不是标识符的名字**丢掉并计数**，不许静默改写。
const IDENT_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
const ARRAY_SUFFIX_RE = /\s*\[\]\s*$/;
const droppedFields = [];

function fieldSchema([name, type, required, rule, label], isArray = false) {
  const [t, format] = TYPE_MAP.get(String(type).toLowerCase()) ?? ['string'];
  const schema = { type: t, title: label && label !== '—' ? label : name };
  if (format) schema.format = format;
  if (rule && rule !== '—') schema['x-dolibarr-rule'] = rule;
  if (String(required) === '是') schema['x-dolibarr-required'] = true;
  return isArray ? { type: 'array', title: schema.title, items: schema } : schema;
}

function requestSchema(entry, code) {
  const fields = Array.isArray(entry.fields) ? entry.fields : [];
  const properties = {};
  const required = [];
  for (const f of fields) {
    const raw = f[0];
    if (!raw || raw === '—') continue;
    const isArray = ARRAY_SUFFIX_RE.test(raw);
    const name = isArray ? raw.replace(ARRAY_SUFFIX_RE, '') : raw;
    if (!IDENT_RE.test(name)) {
      droppedFields.push({ code, field: raw, reason: 'not_a_python_identifier' });
      continue;
    }
    properties[name] = fieldSchema(f, isArray);
    if (String(f[2]) === '是') required.push(name);
  }
  const schema = { type: 'object', properties, additionalProperties: false };
  if (required.length) schema.required = required;
  return schema;
}

// 实测（gateway 0.8.0 --dry-run）：101 条 rest-specs 只能开出 **65 个端点**，因为同一个
// `METHOD path` 被多个功能点编码共享（列表类 A0002/A0003/A0005/A0007 都是 GET /thirdparties；
// 跨模块 B0002 与 H0017 都是 POST /supplierProposals）。原先按 code 逐条写 `pathItem[method]`
// 会**静默覆盖**：101 条只剩 65 条活着，等于丢了 36 条能力。
// 现在的口径：**工具粒度 = (method, path)**，功能点是「意图」，同一端点的多个意图折叠进
// `x-dolibarr-codes`，主编码取字典序第一条（授权按主编码生效，其余记进 manifest.collapsed）。
const paths = {};
const codes = Object.keys(SPECS).sort();
let opCount = 0;
const endpointGroups = new Map();
const collapsedCodes = [];
const usedOperationIds = new Set();

for (const code of codes) {
  const entry = SPECS[code];
  const method = String(entry.method || 'GET').toLowerCase();
  for (const p of Array.isArray(entry.paths) ? entry.paths : []) {
    const key = `${method} ${p}`;
    const group = endpointGroups.get(key) ?? { method, path: p, codes: [] };
    group.codes.push(code);
    endpointGroups.set(key, group);
  }
}

// 端点级 requestBody：properties 取各意图的并集；required 取交集（只有每个意图都必填才算端点必填）
function unionRequestSchema(entries) {
  const properties = {};
  const requiredSets = [];
  for (const { code, entry } of entries) {
    const one = requestSchema(entry, code);
    for (const [k, v] of Object.entries(one.properties)) if (!(k in properties)) properties[k] = v;
    requiredSets.push(new Set(one.required ?? []));
  }
  const required = requiredSets.length
    ? [...requiredSets[0]].filter((k) => requiredSets.every((s) => s.has(k)))
    : [];
  const schema = { type: 'object', properties, additionalProperties: false };
  if (required.length) schema.required = required;
  return schema;
}

// 端点顺序：先让「路径尾段 == 编码的 stateAction」的端点拿到基名（B0012 的 /validate 优先于 /approve），
// 其余按 key 字典序，保证 operationId 稳定可预期。
function endpointRank(group) {
  const tail = (group.path.split('/').filter((s) => s && !s.startsWith('{')).pop() ?? '').toUpperCase();
  return group.codes.some((c) => String(SPECS[c]?.stateAction ?? '').toUpperCase() === tail) ? 1 : 0;
}

const groupOrder = [...endpointGroups.keys()].sort((a, b) => {
  const d = endpointRank(endpointGroups.get(b)) - endpointRank(endpointGroups.get(a));
  return d !== 0 ? d : a < b ? -1 : a > b ? 1 : 0;
});

for (const key of groupOrder) {
  const group = endpointGroups.get(key);
  const entries = group.codes.map((code) => ({ code, entry: SPECS[code] }));
  const primary = entries[0];
  const p = group.path;
  const pathItem = (paths[p] ??= {});
  const hasId = /\{id\}/.test(p);
  // operationId 必须全局唯一：同一编码可能对应两个端点（如 B0012 的 /validate 与 /approve），
  // 直接复用 code 会被网关 tool manager 判为重复（Tool already exists: b0012）并静默丢一个。
  const usedElsewhere = usedOperationIds.has(primary.code);
  const pathTail = (p.split('/').filter((s) => s && !s.startsWith('{')).pop() ?? '').replace(/[^A-Za-z0-9]+/g, '_').toUpperCase();
  const operationId = usedElsewhere && pathTail ? `${primary.code}_${pathTail}` : primary.code;
  usedOperationIds.add(operationId);
  const op = {
    operationId,
    'x-dolibarr-endpoint': `${group.method.toUpperCase()} ${p}`,
    summary: `${primary.code} · ${primary.entry.coll ?? ''}${primary.entry.stateAction ? ' · ' + primary.entry.stateAction : ''}`.trim(),
    tags: [primary.entry.coll ?? 'misc'],
    parameters: hasId
      ? [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' }, description: 'Dolibarr rowid' }]
      : [],
    responses: {
      200: { description: '上游返回（结构宽松，字段裁剪在边缘层）', content: { 'application/json': { schema: { type: 'object' } } } },
      404: { description: '对象不存在（映射为 -32602 resource_not_found）' },
    },
    'x-dolibarr-code': primary.code,
    'x-dolibarr-codes': group.codes,
    'x-dolibarr-coll': primary.entry.coll ?? null,
    'x-dolibarr-state-action': primary.entry.stateAction ?? null,
    'x-dolibarr-state-actions': Object.fromEntries(
      entries.filter((e) => e.entry.stateAction).map((e) => [e.code, e.entry.stateAction]),
    ),
    'x-dolibarr-auth': 'DOLAPIKEY',
  };
  if (group.method === 'post' || group.method === 'put') {
    op.requestBody = { required: true, content: { 'application/json': { schema: unionRequestSchema(entries) } } };
  }
  pathItem[group.method] = op;
  opCount++;
  for (const { code } of entries.slice(1)) collapsedCodes.push({ code, primary: primary.code, endpoint: key });
}

const doc = {
  openapi: '3.1.0',
  info: {
    title: 'Dolibarr REST (derived from doli_cli capability inventory)',
    version: DOLI_VERSION,
    description: [
      '由 scripts/gen-openapi.mjs 从 rest-specs.json 派生，**不是**上游官方文档。',
      '一个 operation = 一个 (method, path) 端点；operationId = 该端点的主功能点编码。',
      '共享同一端点的其他功能点编码列在 x-dolibarr-codes（授权按主编码生效，见 manifest.collapsed）。',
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
    endpoints: opCount,
    capabilityCodes: codes.length,
    collapsedCodes: collapsedCodes.length,
    paths: Object.keys(paths).length,
    actionMapTotal: Object.values(actionMapCover).reduce((a, b) => a + b, 0),
    actionMapCover,
    restCapable: (actionMapCover.ok ?? 0) + (actionMapCover.partial ?? 0),
    snapshotCoverage: COVERAGE?.meta?.coverSummary ?? null,
    droppedFields: droppedFields.length,
  },
  droppedFields,
  collapsed: collapsedCodes,
  diagnostics: [
    `端点聚合：${codes.length} 条 rest-specs 编码归并为 ${opCount} 个 (method, path) 端点，${collapsedCodes.length} 条编码作为别名折叠到主编码（授权按主编码生效；明细见 collapsed）。`,
    '未覆盖 cover=ui 与 cover=none 的功能点：它们无法用纯 HTTP 表达（频道 = UI 脚本）。',
    `丢弃 ${droppedFields.length} 个非法字段名（${droppedFields.map((d) => `${d.code}:${d.field}`).join('、')}）：网关用 pydantic create_model 造参数模型，字段名必须是合法 Python 标识符；数组后缀 [] 已归一成 type=array，占位名（如「（必填业务字段）」）直接丢弃并在此计数。`,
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
