// rest-specs.mjs — REST 端点的字段规格推导。
//
// 规则:一个 REST 端点的业务字段 = 该集合对应的新建表单字段(同一套业务语义),
// 再按 method / 子路径补上 id、付款、列表分页等端点特有字段。
// patch-prototype.mjs 与 doli.mjs 共用这一份,避免两处推导漂移。
import { rowsFromFields } from './spec-utils.mjs';

/** REST 集合 → 该对象的新建表单所在卡片页 */
export const COLL_TO_STEM = {
  thirdparties: 'societe/card.php', contacts: 'contact/card.php', proposals: 'comm/propal/card.php',
  orders: 'commande/card.php', products: 'product/card.php', invoices: 'compta/facture/card.php',
  members: 'adherents/card.php', boms: 'bom/bom_card.php', warehouses: 'product/stock/card.php',
  supplierProposals: 'supplier_proposal/card.php', supplierOrders: 'fourn/commande/card.php',
  supplierInvoices: 'fourn/facture/card.php', receptions: 'reception/card.php',
  projects: 'projet/card.php', holidays: 'holiday/card.php', expensereports: 'expensereport/card.php',
  tickets: 'ticket/card.php', bankaccounts: 'compta/bank/card.php', users: 'user/card.php',
  donations: 'comm/donation/card.php', stockmovements: 'product/stock/movement_list.php',
};

/** 列表类 GET 的通用查询参数 */
export const LIST_PARAMS = [
  ['sortfield', 'varchar', '否', '排序字段名', '按哪个字段排序'],
  ['sortorder', 'varchar', '否', 'ASC / DESC', '排序方向'],
  ['limit', 'int', '否', '> 0', '单页条数'],
  ['page', 'int', '否', '>= 0', '页码，从 0 开始'],
  ['mode', 'varchar', '否', 'default / list / full', '返回结构'],
  ['filter[]', 'array', '否', '字段名=值，可重复', '过滤条件'],
  ['sqlfilters[]', 'array', '否', 'SQL 片段（需权限）', '高级过滤'],
  ['properties[]', 'array', '否', '字段名，可重复', '只返回指定字段'],
];

/** 付款子端点的字段 */
export const PAY_FIELDS = [
  ['id', 'int', '是', '必须存在对应发票', '关联哪张发票'],
  ['amount', 'number(10,2)', '是', '> 0 且 <= 发票未付金额', '本次付款金额'],
  ['date_payment', 'date', '是', '不晚于今天', '付款日期'],
  ['payment_mode', 'varchar(20)', '是', '枚举：现金 / 转账 / 支票 / 信用卡', '付款方式'],
  ['payment_num', 'varchar(30)', '否', '—', '支票/凭证号'],
  ['fk_account', 'int', '否', '必须存在有效银行账户', '落到哪个银行账户'],
  ['comment', 'text', '否', '—', '备注'],
];

/**
 * 推导一个 REST 端点的字段规格。
 * @param {string} restPath 形如 /api/index.php/supplierOrders 或 /api/index.php/invoices/{id}/payments
 * @param {string} method
 * @param {object} raw ui-fields-raw.json 的内容(卡片页 → 表单字段)
 * @returns {Array<Array<string>>} 规格行 [name, type, required, rule, note]
 */
export function restFieldsFor(restPath, method, raw) {
  const clean = String(restPath).replace(/^\/api\/index\.php\//, '');
  const seg = clean.split('/');
  const coll = seg[0];
  const sub = seg.length > 2 ? seg[2] : '';
  const hasId = clean.includes('{id}');
  const stem = COLL_TO_STEM[coll];
  const mod = stem ? raw[stem] : null;
  const biz = mod && mod.fields ? rowsFromFields(mod.fields) : [];

  if (method === 'GET' && !hasId) return LIST_PARAMS;
  if (method === 'GET' && hasId) return [['id', 'int', '是', '必须存在对应对象', '目标对象 id']];
  if (method === 'DELETE') return [['id', 'int', '是', '必须存在对应对象', '要删除的对象 id']];
  if (method === 'POST' && sub === 'payments') return PAY_FIELDS;
  if (method === 'POST' && hasId) {
    return [['id', 'int', '是', '必须存在对应对象，且处于允许该转换的状态', '目标对象 id']];
  }
  if (method === 'POST') return biz.length ? biz : [['（必填业务字段）', '—', '是', '见 Dolibarr API 文档', '创建对象需要的字段']];
  if (method === 'PUT') {
    const rows = biz.length ? biz : [];
    return [['id', 'int', '是', '必须存在对应对象', '目标对象 id'], ...rows];
  }
  return [];
}
