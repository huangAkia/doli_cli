#!/usr/bin/env node
// gen-capabilities.mjs — 把 doli_cli 的 ACTION_MAP（267 功能点）落成 capability-schema-v0 实例
//
// 输入：action-map.mjs（自动生成的能力清单源）
// 输出：specs/dolibarr/24.0.2/capabilities.json
//
// 规则来源：docs/specs/capability-schema-v0.md
//   - 字段是一等资源，带 grantable（默认拒绝的前提）
//   - risk 由 cover/method/action **推导**，不接受手填
//   - cover=ui/none/out 的条目标 executable:false，MCP 工具目录里不出现（清单里保留）
//   - 工具名 = {app_slug}__{code}，正则 ^[a-z][a-z0-9_]*__[A-Z][0-9]{4}$
//
// 用法：ELECTRON_RUN_AS_NODE=1 <node> scripts/gen-capabilities.mjs

import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { ACTION_MAP } from 'file:///D:/workspace/doli_cli/action-map.mjs';

const ROOT = 'D:/workspace/doli_cli';
const APP_SLUG = 'dolibarr';
const DOLI_VERSION = '24.0.2';
const OUT_DIR = resolve(ROOT, 'specs', APP_SLUG, DOLI_VERSION);

const FIELD_TYPE = new Map(Object.entries({
  varchar: 'STRING', 'varchar(32)': 'STRING', 'varchar(255)': 'STRING', text: 'TEXT', html: 'TEXT',
  string: 'STRING', email: 'STRING', url: 'STRING', password: 'STRING',
  int: 'INT', integer: 'INT', rowid: 'INT',
  double: 'FLOAT', float: 'FLOAT', price: 'AMOUNT', amount: 'AMOUNT', decimal: 'AMOUNT',
  date: 'DATE', datetime: 'DATETIME', timestamp: 'DATETIME',
  bool: 'BOOL', boolean: 'BOOL',
  enum: 'ENUM', select: 'ENUM',
}));

// 破坏性动作：删/作废/关闭/归档/重开 + 与钱和单据状态相关的终态迁移
const DESTRUCTIVE_ACTIONS = new Set(['delete', 'cancel', 'close', 'archive', 'reopen', 'setdraft', 'reopenandvalidate']);
const DESTRUCTIVE_PATH = /\/(delete|cancel|close|archive|reopen)\b/;
// 系统字段：由网关/边缘层生成，不可授权给调用方
const SYSTEM_FIELDS = new Set(['token', 'action', 'confirm', 'idempotency_key']);

function deriveRisk(entry, executable) {
  if (!executable) return null;
  const method = String(entry.restMethod ?? '').toUpperCase();
  const action = String(entry.action ?? '').toLowerCase();
  const path = String(entry.rest ?? '');
  if (method === 'DELETE' || DESTRUCTIVE_PATH.test(path) || DESTRUCTIVE_ACTIONS.has(action)) return 'destructive';
  if (method === 'GET') return 'read';
  return 'write';
}

function isExecutable(entry) {
  return String(entry.cover ?? '') === 'ok' || String(entry.cover ?? '') === 'partial';
}

function toFieldType(raw) {
  const key = String(raw ?? '').toLowerCase().trim();
  return FIELD_TYPE.get(key) ?? FIELD_TYPE.get(key.replace(/\(.*\)$/, '')) ?? 'STRING';
}

function buildFields(entry) {
  const out = [];
  for (const f of Array.isArray(entry.fields) ? entry.fields : []) {
    const [name, type, required, rule, label] = f;
    if (!name || name === '—') continue;
    if (SYSTEM_FIELDS.has(name)) continue; // 传输机制字段不是业务输入，不进能力清单
    out.push({
      name,
      type: toFieldType(type),
      required: String(required) === '是',
      grantable: true,
      label: label && label !== '—' ? label : name,
      rule: rule && rule !== '—' ? rule : null,
      source: entry.fieldSource ?? null,
    });
  }
  return out;
}

const capabilities = [];
const violations = [];
const seen = new Set();

for (const code of Object.keys(ACTION_MAP).sort()) {
  const entry = ACTION_MAP[code];
  const hasRest = Boolean(entry.rest);
  const coverOk = String(entry.cover ?? '') === 'ok' || String(entry.cover ?? '') === 'partial';
  const executable = coverOk && hasRest;
  const executableReason = executable
    ? 'rest_ok'
    : coverOk
      ? `${entry.cover}_no_rest_path`
      : entry.ui
        ? 'ui_only'
        : 'not_reachable';
  const risk = deriveRisk(entry, executable);
  const tools = [];
  const fields = executable ? buildFields(entry) : [];
  const op = executable
    ? {
        channel: 'rest',
        operation_id: code,
        method: String(entry.restMethod ?? 'GET').toUpperCase(),
        path: entry.rest ?? null,
        coll: entry.coll ?? null,
        state_action: entry.stateAction ?? null,
        auth: entry.auth ?? 'DOLAPIKEY',
        confirm: Boolean(entry.confirm),
        fields,
      }
    : null;

  if (!executable && entry.ui) {
    tools.push({ channel: 'ui', path: entry.ui, action: entry.action ?? null, verb: entry.verb ?? null, confirm: Boolean(entry.confirm) });
  }

  const cap = {
    code,
    tool_name: `${APP_SLUG}__${code}`,
    module: entry.mod ?? null,
    module_name: entry.modName ?? null,
    name: entry.desc ?? code,
    sub: entry.sub ?? null,
    cover: entry.cover ?? null,
    executable,
    executable_reason: executableReason,
    risk,
    operation: op,
    ui_alternatives: tools,
  };
  capabilities.push(cap);

  // V 校验（与 capability-schema-v0 §7 对齐的最小集）
  if (!/^[a-z][a-z0-9_]*__[A-Z][0-9]{4}$/.test(cap.tool_name)) violations.push({ code, rule: 'V5_tool_name', value: cap.tool_name });
  if (cap.tool_name.length > 128) violations.push({ code, rule: 'V5_len', value: cap.tool_name.length });
  if (seen.has(code)) violations.push({ code, rule: 'V1_unique' });
  seen.add(code);
  if (!executable && risk) violations.push({ code, rule: 'V6_risk_on_nonexec' });
  if (executable && !risk) violations.push({ code, rule: 'V6_missing_risk' });
  if (executable && !op?.path) violations.push({ code, rule: 'V7_missing_path' });
  for (const f of fields) {
    if (f.required && !f.grantable) violations.push({ code, rule: 'V9_required_not_grantable', field: f.name });
  }
}

const doc = {
  schema_version: 'v0',
  app: {
    slug: APP_SLUG,
    name: 'Dolibarr',
    kind: 'erp',
    version: DOLI_VERSION,
    base_url_env: 'DOLI_BASE',
    auth: { type: 'api_key', header: 'DOLAPIKEY', credential_ref: 'dolibarr.key' },
    note: 'base_url 与凭据在运行时由控制面注入，本文档不含任何密钥。',
  },
  source: {
    file: 'action-map.mjs',
    sha256: createHash('sha256').update(readFileSync(resolve(ROOT, 'action-map.mjs'))).digest('hex'),
    measured: '2026-10-29（ego-browser 实机点击验证）',
  },
  generated_at: new Date().toISOString(),
  generator: 'scripts/gen-capabilities.mjs',
  stats: {},
  capabilities,
};

const stat = {
  total: capabilities.length,
  executable: capabilities.filter((c) => c.executable).length,
  by_cover: capabilities.reduce((a, c) => ((a[c.cover] = (a[c.cover] ?? 0) + 1), a), {}),
  by_risk: capabilities.filter((c) => c.executable).reduce((a, c) => ((a[c.risk] = (a[c.risk] ?? 0) + 1), a), {}),
  grantable_fields: capabilities.reduce((n, c) => n + (c.operation?.fields.filter((f) => f.grantable).length ?? 0), 0),
  violations: violations.length,
};
doc.stats = stat;

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(resolve(OUT_DIR, 'capabilities.json'), JSON.stringify(doc, null, 1) + '\n');
console.log(JSON.stringify({ out: OUT_DIR, ...stat, sample_violations: violations.slice(0, 5) }, null, 1));
