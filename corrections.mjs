// Curated correction table: REST endpoint fixes + REST upgrades, each verified live.
export const REST_FIX = {
  B0003: { rest: null, cover: 'ui', restNote: '线上 REST 无 supplierProposals 子路由（已实测 404 route）；走 UI action=validate' },
  B0005: { rest: null, cover: 'ui', restNote: '线上 REST 无 supplierProposals 子路由（已实测）；走 UI action=setstatut' },
  B0012: { rest: '/api/index.php/supplierOrders/{id}/validate，/api/index.php/supplierOrders/{id}/approve', method: 'POST', cover: 'ok', restNote: 'validate / approve 两个子路由均已实测存在' },
  B0023: { rest: '/api/index.php/receptions/{id}/close', method: 'POST', cover: 'ok', restNote: '实测为 close（无 setinvoiced 子路由）' },
  B0034: { rest: '/api/index.php/supplierInvoices/{id}/payments', method: 'POST', cover: 'ok', restNote: '实测为 payments（无 addPayment 子路由）' },
  B0041: { rest: '/api/index.php/supplierInvoices/{id}/payments', method: 'POST', cover: 'ok', restNote: '与 B0034 同一端点' },
  C0012: { rest: '/api/index.php/proposals/{id}/validate', method: 'POST', cover: 'ok', restNote: '集合名为 proposals（propals 不存在，已实测）' },
  E0025: { rest: null, cover: 'ui', restNote: 'bankaccounts 无 close 子路由（已实测）' },
  F0016: { rest: null, cover: 'ui', restNote: 'members 无 validate 子路由（已实测）' },
  G0007: { rest: '/api/index.php/boms/{id}', method: 'PUT', cover: 'ok', restNote: '集合名为 boms（bom 不存在，已实测）' },
  G0011: { rest: null, cover: 'ui', restNote: '制造订单无任何 REST 模块（已实测），仅 UI' },
  G0012: { rest: null, cover: 'ui', restNote: '制造订单无任何 REST 模块（已实测），仅 UI' },
  L0012: { rest: null, cover: 'ui', restNote: 'tickets 无 close 子路由（已实测）' },
  O0013: { rest: '/api/index.php/invoices/{id}/payments', method: 'POST', cover: 'ok', restNote: '实测为 invoices/{id}/payments' },
};

// REST upgrades: verified live route -> prototype cover
export const REST_UPGRADE = {
  // A 合作方
  A0001: ['POST', '/api/index.php/thirdparties', 'ok'], A0004: ['POST', '/api/index.php/thirdparties', 'ok'],
  A0006: ['POST', '/api/index.php/thirdparties', 'ok'], A0008: ['POST', '/api/index.php/thirdparties', 'ok'],
  A0002: ['GET', '/api/index.php/thirdparties', 'ok'], A0003: ['GET', '/api/index.php/thirdparties', 'ok'],
  A0005: ['GET', '/api/index.php/thirdparties', 'ok'], A0007: ['GET', '/api/index.php/thirdparties', 'ok'],
  A0009: ['POST', '/api/index.php/contacts', 'ok'], A0010: ['GET', '/api/index.php/contacts', 'ok'],
  A0011: ['GET', '/api/index.php/contacts', 'ok'], A0012: ['GET', '/api/index.php/contacts', 'ok'],
  A0013: ['GET', '/api/index.php/contacts', 'ok'], A0014: ['GET', '/api/index.php/contacts', 'ok'],
  // B 商务
  B0016: ['POST', '/api/index.php/supplierInvoices', 'partial'],
  // C 销售
  C0001: ['POST', '/api/index.php/proposals', 'ok'], C0002: ['GET', '/api/index.php/proposals', 'ok'],
  C0014: ['DELETE', '/api/index.php/proposals/{id}', 'ok'],
  C0003: ['POST', '/api/index.php/orders', 'ok'], C0004: ['GET', '/api/index.php/orders', 'ok'],
  C0005: ['GET', '/api/index.php/orders', 'ok'], C0020: ['DELETE', '/api/index.php/orders/{id}', 'ok'],
  // D 库存
  D0001: ['POST', '/api/index.php/products', 'ok'], D0002: ['GET', '/api/index.php/products', 'ok'],
  D0007: ['POST', '/api/index.php/products', 'ok'], D0008: ['GET', '/api/index.php/products', 'ok'],
  D0010: ['POST', '/api/index.php/warehouses', 'ok'], D0011: ['GET', '/api/index.php/warehouses', 'ok'],
  D0023: ['DELETE', '/api/index.php/warehouses/{id}', 'ok'],
  D0012: ['GET', '/api/index.php/stockmovements', 'ok'],
  D0016: ['POST', '/api/index.php/stockmovements', 'partial'], D0017: ['GET', '/api/index.php/stockmovements', 'partial'],
  // E 财务
  E0001: ['POST', '/api/index.php/invoices', 'ok'], E0002: ['GET', '/api/index.php/invoices', 'ok'],
  E0019: ['DELETE', '/api/index.php/invoices/{id}', 'ok'],
  // F 会员
  F0001: ['POST', '/api/index.php/members', 'ok'], F0002: ['GET', '/api/index.php/members', 'ok'],
  F0003: ['GET', '/api/index.php/members', 'ok'], F0004: ['GET', '/api/index.php/members', 'ok'],
  F0005: ['GET', '/api/index.php/members', 'ok'], F0006: ['GET', '/api/index.php/members', 'ok'],
  F0007: ['GET', '/api/index.php/members', 'ok'], F0008: ['GET', '/api/index.php/members', 'ok'],
  F0009: ['GET', '/api/index.php/members', 'ok'], F0011: ['GET', '/api/index.php/members', 'ok'],
  F0018: ['DELETE', '/api/index.php/members/{id}', 'ok'],
  // G 生产
  G0001: ['POST', '/api/index.php/boms', 'ok'], G0002: ['GET', '/api/index.php/boms', 'ok'],
  G0009: ['DELETE', '/api/index.php/boms/{id}', 'ok'],
  // H 项目
  H0001: ['POST', '/api/index.php/projects', 'ok'], H0002: ['GET', '/api/index.php/projects', 'ok'],
  H0003: ['GET', '/api/index.php/projects', 'ok'], H0004: ['GET', '/api/index.php/projects', 'ok'],
  H0008: ['POST', '/api/index.php/projects', 'ok'], H0009: ['GET', '/api/index.php/projects', 'ok'],
  H0025: ['DELETE', '/api/index.php/projects/{id}', 'ok'],
  H0017: ['POST', '/api/index.php/supplierProposals', 'partial'],
  H0018: ['POST', '/api/index.php/supplierOrders', 'partial'],
  H0019: ['POST', '/api/index.php/supplierInvoices', 'partial'],
  H0020: ['POST', '/api/index.php/tickets', 'partial'],
  H0021: ['POST', '/api/index.php/contacts', 'partial'],
  H0022: ['POST', '/api/index.php/expensereports', 'partial'],
  H0023: ['POST', '/api/index.php/donations', 'partial'],
  // I 人事
  I0001: ['POST', '/api/index.php/users', 'ok'], I0002: ['GET', '/api/index.php/users', 'ok'],
  I0008: ['POST', '/api/index.php/holidays', 'ok'], I0010: ['GET', '/api/index.php/holidays', 'ok'],
  I0023: ['DELETE', '/api/index.php/holidays/{id}', 'ok'],
  I0014: ['POST', '/api/index.php/expensereports', 'ok'], I0015: ['GET', '/api/index.php/expensereports', 'ok'],
  I0026: ['DELETE', '/api/index.php/expensereports/{id}', 'ok'],
  // L 服务
  L0001: ['POST', '/api/index.php/tickets', 'ok'], L0002: ['GET', '/api/index.php/tickets', 'ok'],
  L0003: ['GET', '/api/index.php/tickets', 'ok'], L0016: ['DELETE', '/api/index.php/tickets/{id}', 'ok'],
};

// UI action corrections: prototype ui string -> verified Dolibarr action
export const UI_FIX = {
  B0003: { ui: 'supplier_proposal/card.php?action=validate', note: 'action=validate（GET 链接）' },
  B0005: { ui: 'supplier_proposal/card.php?action=setstatut', note: 'action=setstatut（POST 表单）' },
  B0012: { ui: 'fourn/commande/card.php?action=valid', note: 'action=valid → action=approve' },
  B0023: { ui: 'reception/card.php?action=classifybilled', note: 'action=classifybilled / classifyclosed（POST）' },
  B0032: { ui: 'fourn/facture/card.php?action=valid', note: 'action=valid（GET 链接）' },
  B0034: { ui: 'fourn/facture/paiement.php?facid={id}&action=create', note: '付款登记在独立页面 paiement.php' },
  B0041: { ui: 'fourn/facture/paiement.php?facid={id}&action=create', note: '与 B0034 同一端点' },
  B0006: { ui: 'supplier_proposal/card.php?action=create&origin=supplier_proposal', note: '原先写成相对路径 card.php，缺模块前缀，实际 404' },

  // --- 项目卡片上的"创建关联对象"按钮 -----------------------------------
  // 采集时把"按钮所在的源页面"当成了目标页面，全部记成了 /projet/card.php?action=create。
  // 实际按钮是跳到各自模块的卡片页，并带上项目上下文。下列路径均为线上实测的 href。
  // {id} = 上下文对象 id（此处为项目 id；H0021 例外，是第三方 id）。
  H0017: { ui: 'supplier_proposal/card.php?action=create&projectid={id}&backtopage=/projet/card.php?id={id}', note: '项目卡片上的「创建询价申请」→ 跳 supplier_proposal/card.php，带 projectid（实测 href）' },
  H0018: { ui: 'fourn/commande/card.php?action=create&projectid={id}&backtopage=/projet/card.php?id={id}', note: '项目卡片上的「创建采购订单」→ 跳 fourn/commande/card.php，带 projectid（实测 href）' },
  H0019: { ui: 'fourn/facture/card.php?action=create&projectid={id}&backtopage=/projet/card.php?id={id}', note: '项目卡片上的「创建供应商发票」→ 跳 fourn/facture/card.php，带 projectid（实测 href）' },
  H0020: { ui: 'fichinter/card.php?action=create&projectid={id}&socid=&backtopage=/projet/card.php?id={id}', note: '项目卡片上的「创建现场服务」→ 跳 fichinter/card.php，带 projectid（实测 href）' },
  H0021: { ui: 'contact/card.php?socid={id}&action=create&backtopage=/societe/contact.php?socid={id}', note: '「创建联系人」入口在第三方联系人页（/societe/contact.php?socid=），不在项目卡片（实测 href）' },
  H0022: { ui: 'expensereport/card.php?action=create&projectid={id}&socid=&backtopage=/projet/card.php?id={id}', note: '项目卡片上的「创建费用报销单」→ 跳 expensereport/card.php，带 projectid（实测 href）' },
  H0023: { ui: 'don/card.php?action=create&projectid={id}&socid=&backtopage=/projet/card.php?id={id}', note: '项目卡片上的「新建捐献」→ 跳 don/card.php，带 projectid（实测 href）' },
  H0026: { ui: 'comm/action/card.php?action=create&origin=project&originid={id}&projectid={id}', note: '项目卡片上的「生成日程事件」→ 跳 comm/action/card.php，带 origin=project&originid（实测 href）' },
};

/**
 * Out-of-scope modules. TakePOS 收银台是纯前端交互（页内 JS），没有服务端端点，
 * 按需求不纳入交付范围 —— 整块标成 cover='out'，在原型与统计里单列一档，
 * 并且不生成 UI 规格、不进 action-map（不提供 runAction 入口）。
 */
export const OUT_OF_SCOPE = {
  POS: {
    note: '不接入：TakePOS 收银台是纯前端交互（页内 JS），无服务端端点，按需求不纳入交付范围',
    cover: 'out',
  },
};
/** coverage JSON 里的函数条目没有 menu 字段，按模块 id 判定 */
export const OUT_OF_SCOPE_MOD = { O: 'POS' };
/**
 * 创建后补写(POST-create 的已知缺口)。
 *
 * 实测:Dolibarr 24.0.2 的 REST 创建接口**不读**请求体里的订单日期字段。
 *  - body.date          → 落到 date_creation(创建时间),不是订单日期
 *  - body.date_commande → 被忽略,订单日期留空
 * 而同一个字段在 PUT 更新时是生效的。
 * 所以"带日期建单"必须分两步:先 POST 建单,再 PUT 补日期。
 *
 * pick: 从创建字段里挑出这些键,建单成功后用 PUT 补写。
 */
export const POST_CREATE_PATCH = {
  supplierOrders: { method: 'PUT', path: 'supplierOrders/{id}', pick: ['date_commande'] },
};

/** 是否属于不接入范围 */
export function isOutOfScope(f) {
  if (!f) return false;
  if (f.menu && OUT_OF_SCOPE[f.menu]) return true;
  const mid = f.__mod || f.mod || f.module;
  return !!(mid && OUT_OF_SCOPE_MOD[mid]);
}
/** 取不接入说明 */
export function outOfScopeNote(f) {
  if (!f) return null;
  if (f.menu && OUT_OF_SCOPE[f.menu]) return OUT_OF_SCOPE[f.menu].note;
  const mid = f.__mod || f.mod || f.module;
  const name = mid && OUT_OF_SCOPE_MOD[mid];
  return name ? OUT_OF_SCOPE[name].note : null;
}
