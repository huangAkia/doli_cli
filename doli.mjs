#!/usr/bin/env node
// doli.mjs — 命令行入口:把 Dolibarr 的功能点变成一条命令。
//
//   node doli.mjs find 采购订单                 按关键词找功能点
//   node doli.mjs show B0011                    看字段规格 · 通道 · 幂等策略
//   node doli.mjs plan  B0012 3                 只读预览守卫判定(不发写请求)
//   node doli.mjs run   B0011 --fields '{"socid":2,"lines":[...]}'
//   node doli.mjs run   B0012 3 --channel ui    走 UI 通道(session + CSRF)
//
// 全程纯 Node fetch:不依赖 ego,不需要浏览器。
import { ACTION_MAP, runAction, plan, describe } from './action-map.mjs';
import { targetFor, STEM_TO_COLL } from './dolibarr-domain.mjs';
import { config } from './dolibarr-actions.mjs';
import fs from 'node:fs';

const UIS = JSON.parse(fs.readFileSync(new URL('./ui-specs.json', import.meta.url), 'utf8'));
const RESTS = JSON.parse(fs.readFileSync(new URL('./rest-specs.json', import.meta.url), 'utf8'));
const APARM = JSON.parse(fs.readFileSync(new URL('./action-params.json', import.meta.url), 'utf8'));

// ------------------------------------------------------------------ args ----
const args = process.argv.slice(2);
const cmd = args.shift();
const flags = {};
const pos = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a.startsWith('--')) {
    const k = a.slice(2);
    const v = (i + 1 < args.length && !args[i + 1].startsWith('--')) ? args[++i] : 'true';
    flags[k] = v;
  } else pos.push(a);
}

function parseFields(s) {
  if (!s) return {};
  if (String(s).trim().startsWith('{')) return JSON.parse(s);
  const out = {};
  for (const kv of String(s).split(',')) {
    const i = kv.indexOf('=');
    if (i < 0) continue;
    const k = kv.slice(0, i).trim();
    let v = kv.slice(i + 1).trim();
    try { v = JSON.parse(v); } catch { /* keep string */ }
    out[k] = v;
  }
  return out;
}

/** 该功能点用哪条通道触发 */
function channelOf(a) {
  if (a.inpage) return 'inpage';
  if (a.rest) return 'rest';
  if (a.ui) return 'ui';
  return 'none';
}

/** UI 通道的完整目标 URL（{id} 占位符保持可读，不做百分号编码） */
function uiUrl(a, id) {
  const enc = (v) => encodeURIComponent(String(v)).replace(/%7Bid%7D/g, '{id}');
  let url = a.ui || '';
  const ps = Object.entries(a.params || {});
  const q = ps.map(([k, v]) => k + '=' + enc(v));
  if (q.length) url += (url.includes('?') ? '&' : '?') + q.join('&');
  if (id != null && !/^(create|new|add)$/i.test(a.action || '')) {
    url += (url.includes('?') ? '&' : '?') + 'id=' + encodeURIComponent(id);
  }
  return url;
}

/** 源码契约:官方控制器里该 action 真正读取的参数 */
function ownContract(a) {
  if (!a.ui) return [];
  const path = String(a.ui).split('?')[0];
  const ap = APARM[path];
  if (!ap || !ap.actions) return [];
  return ap.actions[a.action] || [];
}

function routeOf(a) {
  if (a.inpage) return '页内JS(不接入,无服务端端点)';
  if (a.rest) return 'REST ' + a.restMethod + ' ' + a.rest;
  if (a.ui) return 'UI ' + a.verb + ' ' + uiUrl(a);
  return '无';
}

function guardOf(a) {
  if (!a.coll || !a.stateAction) return null;
  const t = targetFor(a.coll, a.stateAction);
  if (!t.known) return null;
  return { coll: a.coll, action: a.stateAction, target: t.target, method: t.method, refusals: t.refusals };
}

function printRows(rows, indent = '   ') {
  for (const r of rows) {
    console.log(indent + String(r[0]).padEnd(30) + String(r[1]).padEnd(14) + String(r[2]).padEnd(4) + r[3] + ' | ' + r[4]);
  }
}

// ------------------------------------------------------------------ help ----
if (!cmd || cmd === 'help' || cmd === '-h') {
  console.log(`doli — Dolibarr 功能点命令行(纯 HTTP,不依赖 ego/浏览器)

  find  <关键词...>                 按描述/模块/路径找功能点
  show  <code>                      字段规格 · 通道 · 幂等策略
  plan  <code> [id]                 只读预览守卫判定(不发写请求)
  run   <code> [id] [--fields JSON] [--channel rest|ui] [--dry-run] [--yes]
  list  [模块字母]                  列出功能点
  config                           查看当前加载的连接配置(凭据脱敏)

  --fields  支持 JSON 或 k=v,k=v
  --dry-run 只打印将要发什么,不发请求
  --yes     确认执行写操作(否则只提示)`);
  process.exit(0);
}

// ------------------------------------------------------------------ find ----
// 业务口语 → 采集数据里的用词。用户说"客户/厂商/进货",采集里写的是
// "合作方/供应商/采购",不做映射就搜不到。
const SYNONYM = {
  客户: ['客户', '合作方', '准客户', 'societe'],
  客商: ['客户', '合作方'],
  单位: ['合作方', '客户'],
  公司: ['合作方', '客户'],
  厂商: ['供应商', '供货'],
  供货商: ['供应商'],
  进货: ['采购'],
  请购: ['采购'],
  下单: ['采购', '订单'],
  卖货: ['销售'],
  售出: ['销售'],
  报价单: ['询价', 'propal'],
  到货: ['收货', '入库'],
  入库单: ['收货'],
  物流: ['收货', '发货'],
  工单: ['服务', 'ticket'],
  客服: ['服务'],
  现场服务: ['服务'],
  报销: ['报销', 'expensereport'],
  费用: ['报销'],
  请假: ['假期', 'holiday'],
  休假: ['假期'],
  员工: ['用户', 'user'],
  人事: ['用户', '员工'],
  银行: ['银行', '账户', 'bank'],
  账户: ['银行', 'bank'],
  钱包: ['银行'],
  会员: ['会员', 'member'],
  存货: ['库存', '产品'],
  物料: ['产品', '库存'],
  sku: ['产品'],
  bom: ['bom', '生产'],
  排产: ['生产'],
  制造: ['生产'],
  项目: ['项目', 'projet'],
  会议: ['日程', '事件'],
  日程事件: ['日程'],
  网站: ['网站', 'site'],
  结清: ['付款'],
  记账: ['银行', '账'],
  对账: ['银行', '账'],
};
// 句首的动作词,查功能点时先剥掉(用户说的是动作,库里记的是对象)
const LEAD_RE = /^(?:帮我|请|给我|帮忙)?(?:新建|创建|建立|下一个|下个|添加|新增|录入|登记|生成|发起|下单|开一张|开|做|看一?下|查看|查询|列出|删掉|删除|标记|设置|建|加|看|查|列|改|删)(?:一?[个张笔条份台套批])?/;
// "下个X / 建个X" 这类说法 = 想**新建**一个X,新建型端点应当排在查询/派生流程前面
const CREATE_VERB = /^(?:帮我|请|给我|帮忙)?(?:新建|创建|建立|下一个|下个|添加|新增|录入|登记|下单|开一张|开|做|建|加)/;
// "看下X / 查一下X" = 想**查**,列表/读取型端点应当排前面
const READ_VERB = /^(?:帮我|请|给我|帮忙)?(?:看一?下|看看|查看|查询|列出|列一?下|列|查|看)/;

/** 业务词表(用于复合说法拆词) */
const BIZWORD = [
  '采购订单', '供应商发票', '询价单', '报价单', '销售订单', '费用报销', '现场服务', '服务工单',
  '订单', '发票', '客户', '合作方', '供应商', '第三方', '联系人', '产品', '仓库', '库存',
  '会员', '收货', '项目', '工单', '服务', '银行', '账户', '用户', '员工', '假期', '报销',
  '捐献', '付款', '到货', '入库', '草稿', '验证', '批准', '关闭', '删除', '复制', '名单', '列表',
];

/** 业务名词 → REST 集合。用来判断"说的东西"和"端点创建的集合"是不是同一个 */
const NOUN = {
  采购订单: 'supplierOrders', 询价单: 'supplierProposals', 供应商发票: 'supplierInvoices',
  报价单: 'proposals', 销售订单: 'orders', 订单: 'orders', 发票: 'invoices',
  客户: 'thirdparties', 合作方: 'thirdparties', 供应商: 'thirdparties', 第三方: 'thirdparties',
  联系人: 'contacts', 产品: 'products', 仓库: 'warehouses', 库存: 'warehouses',
  会员: 'members', 收货: 'receptions', 项目: 'projects', 工单: 'tickets', 服务: 'tickets',
  银行: 'bankaccounts', 账户: 'bankaccounts', 用户: 'users', 员工: 'users',
  假期: 'holidays', 报销: 'expensereports', 费用报销: 'expensereports', 捐献: 'donations',
  bom: 'boms', 生产: 'boms', 制造: 'boms',
};

/** 该端点是不是"新建一个对象" */
function isCreateEndpoint(a) {
  if (a.inpage) return false;
  if (a.rest && a.restMethod === 'POST' && !a.rest.includes('{id}')) return true;
  if (a.rest) return false;
  return /^(create|new|add)$/i.test(a.action || '');
}

/** 该端点是不是"读列表" */
function isReadEndpoint(a) {
  if (a.inpage) return false;
  if (a.rest) return a.restMethod === 'GET' && !a.rest.includes('{id}');
  return !a.action;
}

/** 一个词里最具体的业务名词(最长匹配)。"下个采购订单" → 采购订单,不是 订单 */
function primaryNoun(tok) {
  let best = null;
  for (const noun of Object.keys(NOUN)) {
    if (tok.includes(noun) && (!best || noun.length > best.length)) best = noun;
  }
  return best;
}

/**
 * 一个词的所有可接受写法。
 * direct = 用户原话/剥掉动作词后的词(命中说明标签写的就是它);
 * syn    = 同义词/上位词(命中说明是近义,权重低一档)。
 */
function variants(tok) {
  const t = tok.trim();
  if (!t) return { all: [], direct: [], syn: [] };
  const direct = new Set([t]);
  const stripped = t.replace(LEAD_RE, '');
  if (stripped) direct.add(stripped);
  const syn = new Set();
  for (const s of (SYNONYM[t] || [])) syn.add(s);
  for (const s of (SYNONYM[stripped] || [])) syn.add(s);
  // 只展开**最具体**的那个业务名词,否则"采购订单"会被泛化的"订单"拖去销售订单
  const pn = primaryNoun(t);
  if (pn) {
    direct.add(pn);
    for (const s of (SYNONYM[pn] || [])) syn.add(s);
  }
  const all = [...new Set([...direct, ...syn])].filter(Boolean);
  return { all, direct: [...direct].filter(Boolean), syn: [...syn].filter(Boolean) };
}

/** 复合说法里的次要业务词(用于加权,不参与"能不能匹配") */
function secondaryWords(tok) {
  const pn = primaryNoun(tok);
  return BIZWORD.filter(w => w !== pn && tok.includes(w));
}

if (cmd === 'find') {
  const raw = pos.join(' ').trim();
  if (!raw) { console.error('需要关键词'); process.exit(1); }
  const tokens = raw.split(/[\s,，、;；]+/).filter(Boolean);
  const hits = [];
  for (const a of Object.values(ACTION_MAP)) {
    const hay = [a.desc, a.sub, a.modName, a.code, a.ui, a.rest, a.mod].filter(Boolean).join(' ').toLowerCase();
    const collOf = a.rest
      ? a.rest.replace(/^\/api\/index\.php\//, '').split('/')[0]
      : (STEM_TO_COLL[a.ui] || null);
    let score = 0;
    let ok = true;
    for (const tok of tokens) {
      const V = variants(tok);
      const vs = V.all.map(v => v.toLowerCase());
      const dvs = V.direct.map(v => v.toLowerCase());
      const hit = vs.find(v => hay.includes(v));
      if (!hit) { ok = false; break; }
      const sub = (a.sub || '').toLowerCase();
      const mod = (a.modName || '').toLowerCase();
      const dsc = (a.desc || '').toLowerCase();
      const isDirect = dvs.some(v => sub.includes(v));
      const isSyn = !isDirect && vs.some(v => sub.includes(v));
      // 权重:命名标签(sub)> 描述 > 模块名 > 路径;原话命中比同义词命中高一档
      if (isDirect) score += 12;
      else if (isSyn) score += 9;
      else if (dsc && vs.some(v => dsc.includes(v))) score += 10;
      else if (mod && vs.some(v => mod.includes(v))) score += 8;
      else if (a.rest && vs.some(v => a.rest.toLowerCase().includes(v))) score += 5;
      else if (a.ui && vs.some(v => a.ui.toLowerCase().includes(v))) score += 4;
      else score += 1;
      // "下个X" = 新建 X:新建型端点加权,查询/派生流程降权
      if (CREATE_VERB.test(tok)) score += isCreateEndpoint(a) ? 10 : -3;
      if (READ_VERB.test(tok)) score += isReadEndpoint(a) ? 10 : -3;
      // 说的东西就是该端点操作的集合(供应商订单 ≠ 询价单)
      if (collOf) {
        for (const noun of Object.keys(NOUN)) {
          if (NOUN[noun] === collOf && dvs.includes(noun.toLowerCase())) { score += 8; break; }
        }
      }
      // 复合说法里的次要业务词(命中就加分,用于把"客户付款"这类排对)
      for (const w of secondaryWords(tok)) {
        const labels = [a.sub, a.desc, a.modName].filter(Boolean).map(x => x.toLowerCase());
        if (labels.some(l => l.includes(w.toLowerCase()))) score += 6;
      }
    }
    if (!ok) continue;
    if (a.cover === 'ok') score += 2;
    hits.push({ a, score });
  }
  // 同分时:标签更短的更贴切("新建客户" 优先于 "新建准客户")
  hits.sort((x, y) => y.score - x.score || String(x.a.sub || x.a.desc || '').length - String(y.a.sub || y.a.desc || '').length);
  if (!hits.length) { console.log('无匹配:', raw); process.exit(0); }
  if (flags.json) {
    console.log(JSON.stringify(hits.map(s => ({ code: s.a.code, desc: s.a.desc, sub: s.a.sub, mod: s.a.modName, cover: s.a.cover, route: routeOf(s.a) })), null, 2));
    process.exit(0);
  }
  for (const { a } of hits.slice(0, 40)) {
    const tag = a.cover === 'ok' ? ' ' : a.cover === 'out' ? '⊘' : a.cover === 'none' ? '?' : '~';
    const label = (a.sub && a.sub !== a.desc) ? a.sub : (a.desc || '');
    console.log(tag + ' ' + a.code + '  ' + String(label).padEnd(26) + ' [' + (a.modName || '') + ']  ' + routeOf(a));
  }
  console.log('\n(' + hits.length + ' 个匹配;  tag: 空格=已全覆盖 ~ 部分 ? 未采集 ⊘ 不接入)');
}

// ------------------------------------------------------------------ list ----
else if (cmd === 'config') {
  const c = config;
  console.log('实例地址   ' + c.BASE);
  console.log('凭据来源   ' + c.envFile + ' (真实环境变量优先)');
  console.log('UI 账号    ' + c.user + (c.hasUiCredentials ? '' : '   ← 未设置,UI 通道不可用'));
  console.log('API Token  ' + c.key + (c.hasApiKey ? '' : '   ← 未设置,REST 通道不可用'));
  console.log('\n缺变量时的提示会直接告诉你怎么补:见 ' + c.envFile + ' 或 .env.example');
}

else if (cmd === 'list') {
  const mod = pos[0] ? pos[0].toUpperCase() : null;
  for (const a of Object.values(ACTION_MAP)) {
    if (mod && a.code[0] !== mod) continue;
    const label = (a.sub && a.sub !== a.desc) ? a.sub : (a.desc || '');
    console.log(a.code + '  ' + String(label).padEnd(28) + '[' + (a.modName || '') + ']  cover=' + a.cover + '  ' + routeOf(a));
  }
}

// ------------------------------------------------------------------ show ----
else if (cmd === 'show') {
  const code = pos[0];
  const a = ACTION_MAP[code];
  if (!a) { console.error('未知功能点:', code); process.exit(1); }

  if (flags.json) {
    console.log(JSON.stringify({
      code: a.code, desc: a.desc, cover: a.cover, note: a.note || null,
      channel: channelOf(a), rest: a.rest || null, restMethod: a.restMethod || null,
      ui: a.ui || null, action: a.action || null, verb: a.verb || null,
      restSpec: RESTS[code] || null,
      uiSpec: UIS[code] || null,
      own: ownContract(a),
      guard: guardOf(a),
    }, null, 2));
    process.exit(0);
  }

  console.log('== ' + a.code + '  ' + (a.sub || a.desc || '') + ' ==');
  if (a.sub && a.desc && a.sub !== a.desc) console.log('描述      ' + a.desc);
  console.log('模块      ' + (a.modName || '-') + (a.mod ? ' (' + a.mod + ')' : ''));
  console.log('覆盖      ' + a.cover + (a.note ? '   ' + a.note : ''));
  console.log('REST      ' + (a.rest ? a.restMethod + ' ' + a.rest : '（无）'));
  console.log('UI        ' + (a.ui ? a.verb + ' ' + uiUrl(a) : '（无）'));
  if (a.coll) console.log('集合      ' + a.coll);

  const g = guardOf(a);
  if (g) {
    console.log('\n幂等/前置条件  ' + g.coll + '.' + g.action + ' → 目标状态 ' + g.target);
    if (!g.refusals.length) console.log('   （源码未发现拒绝谓词）');
    for (const r of g.refusals) console.log('   服务端拒绝条件: status ' + r.op + ' ' + r.value);
  }

  const rs = RESTS[code];
  if (rs) {
    console.log('\nREST 字段规格 (' + rs.fields.length + '):');
    printRows(rs.fields);
  }
  const us = UIS[code];
  if (us) {
    console.log('\nUI 表单字段 (' + us.fields.length + '):');
    printRows(us.fields);
    const own = ownContract(a);
    if (own.length) console.log('\n源码契约(该 action 还读取): ' + own.join('、'));
  }
}

// ------------------------------------------------------------------ plan ----
else if (cmd === 'plan') {
  const code = pos[0], id = pos[1];
  if (!ACTION_MAP[code]) { console.error('未知功能点:', code); process.exit(1); }
  try {
    const p = await plan(code, id);
    console.log(JSON.stringify(p, null, 2));
  } catch (e) {
    console.error('预判失败:', e.message);
    process.exit(1);
  }
}

// ------------------------------------------------------------------ run -----
else if (cmd === 'run') {
  const code = pos[0];
  const id = pos[1];
  const a = ACTION_MAP[code];
  if (!a) { console.error('未知功能点:', code); process.exit(1); }
  const fields = parseFields(flags.fields);
  const channel = flags.channel || (a.rest ? 'rest' : 'ui');

  console.log('→ ' + describe(code));
  console.log('   通道=' + channel + '  id=' + (id || '-') +
    '  字段=' + (Object.keys(fields).length ? Object.keys(fields).join(',') : '无'));

  if (a.coll && a.stateAction && id) {
    try {
      const p = await plan(code, id);
      console.log('   守卫: ' + p.reason + (p.skip ? '  [将跳过，不发写请求]' : ''));
    } catch (e) {
      console.log('   守卫: 预判失败(' + e.message + ')，继续执行');
    }
  }

  if (flags['dry-run']) {
    if (channel === 'rest') {
      let p = a.rest;
      if (id != null) p = p.replace('{id}', String(id));
      console.log('\n[dry-run] ' + a.restMethod + ' ' + p);
      console.log('   body: ' + JSON.stringify(fields));
    } else {
      console.log('\n[dry-run] ' + a.verb + ' ' + uiUrl(a, id));
      console.log('   form: ' + JSON.stringify(fields));
    }
    console.log('   未发出任何请求。去掉 --dry-run 即执行。');
    process.exit(0);
  }

  if (!flags.yes && !flags.force) {
    console.log('\n提示: 这会真实写入 Dolibarr。加 --yes 确认执行，或先加 --dry-run 预览。');
    process.exit(0);
  }

  try {
    const r = await runAction(code, { id: id != null ? Number(id) : undefined, fields, channel });
    if (r.skipped) {
      console.log('\n[已跳过] ' + r.reason);
      process.exit(0);
    }
    console.log('\n[完成] HTTP ' + r.status + (r.statusAfter !== undefined ? '   状态 ' + r.status + ' → ' + r.statusAfter : ''));
    if (r.patched) {
      console.log('补写: ' + r.patched.method + ' ' + r.patched.path + ' ' + JSON.stringify(r.patched.fields) +
        '  (HTTP ' + r.patched.status + '，创建接口不收该字段，建单后用 PUT 补)');
    }
    if (r.data !== undefined) console.log('返回: ' + JSON.stringify(r.data).slice(0, 800));
    if (r.redirected) console.log('跳转: ' + r.redirected);
    if (r.error) console.log('错误: ' + r.error);
  } catch (e) {
    console.error('\n[失败] ' + e.message);
    process.exit(1);
  }
}

else {
  console.error('未知命令:', cmd);
  process.exit(1);
}
