// action-map.mjs  (AUTO-GENERATED from dolibarr-coverage-20261029.json)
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
const POST_CREATE_PATCH = {
  "supplierOrders": {
    "method": "PUT",
    "path": "supplierOrders/{id}",
    "pick": [
      "date_commande"
    ]
  }
};

export const ACTION_MAP = {
  "B0002": {
    "code": "B0002",
    "cover": "ok",
    "desc": "建询价单（草稿），填供应商与产品行",
    "sub": "新建",
    "mod": "B",
    "modName": "采购",
    "rest": "/api/index.php/supplierProposals",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "supplier_proposal/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "cond_reglement_id_deposit_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "liv_",
        "varchar",
        "否",
        "最长 11 字符",
        "交付日期"
      ],
      [
        "socid",
        "enum",
        "是",
        "3 个可选项",
        "供应商"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "shipping_method_id",
        "enum",
        "否",
        "4 个可选项",
        "运输方式"
      ],
      [
        "model",
        "enum",
        "否",
        "2 个可选项",
        "默认单据模板"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "1 个可选项",
        "币种"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段",
    "coll": "supplierProposals"
  },
  "B0003": {
    "code": "B0003",
    "cover": "ui",
    "desc": "草稿 → 已确认（锁定行项目）",
    "sub": "验证",
    "mod": "B",
    "modName": "采购",
    "ui": "supplier_proposal/card.php",
    "action": "validate",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：validate",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "supplierProposals",
    "stateAction": "validate"
  },
  "B0004": {
    "code": "B0004",
    "cover": "ui",
    "desc": "邮件 / PDF 发供应商索要报价",
    "sub": "发送",
    "mod": "B",
    "modName": "采购",
    "ui": "supplier_proposal/card.php",
    "action": "presend",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：presend",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "supplierProposals"
  },
  "B0005": {
    "code": "B0005",
    "cover": "ui",
    "desc": "供应商回价后标记「接受 / 拒绝」",
    "sub": "标记签署",
    "mod": "B",
    "modName": "采购",
    "ui": "supplier_proposal/card.php",
    "action": "setstatut",
    "verb": "POST",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：setstatut",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "supplierProposals",
    "stateAction": "setstatut"
  },
  "B0001": {
    "code": "B0001",
    "cover": "none",
    "desc": "查看/筛选所有询价单",
    "sub": "列表",
    "mod": "B",
    "modName": "采购",
    "coll": null
  },
  "B0006": {
    "code": "B0006",
    "cover": "partial",
    "desc": "由询价单生成采购订单",
    "sub": "转采购订单",
    "mod": "B",
    "modName": "采购",
    "ui": "supplier_proposal/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "origin": "supplier_proposal"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "origin",
        "varchar",
        "否",
        "固定值 supplier_proposal",
        "来源上下文参数"
      ],
      [
        "cond_reglement_id_deposit_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "liv_",
        "varchar",
        "否",
        "最长 11 字符",
        "交付日期"
      ],
      [
        "socid",
        "enum",
        "是",
        "3 个可选项",
        "供应商"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "shipping_method_id",
        "enum",
        "否",
        "4 个可选项",
        "运输方式"
      ],
      [
        "model",
        "enum",
        "否",
        "2 个可选项",
        "默认单据模板"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "1 个可选项",
        "币种"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "supplierProposals"
  },
  "B0007": {
    "code": "B0007",
    "cover": "none",
    "desc": "未中标 / 作废",
    "sub": "关闭",
    "mod": "B",
    "modName": "采购",
    "coll": null
  },
  "B0011": {
    "code": "B0011",
    "cover": "ok",
    "desc": "建采购订单（草稿）",
    "sub": "新建",
    "mod": "B",
    "modName": "采购",
    "rest": "/api/index.php/supplierOrders",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "fourn/commande/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "origin",
        "hidden",
        "否",
        "隐藏字段",
        "新建采购订单"
      ],
      [
        "originid",
        "hidden",
        "否",
        "隐藏字段",
        "新建采购订单"
      ],
      [
        "cond_reglement_id_deposit_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "liv_",
        "varchar",
        "否",
        "最长 11 字符",
        "计划交付日期"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "socid",
        "enum",
        "是",
        "3 个可选项",
        "供应商"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "incoterm_id",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "1 个可选项",
        "币种"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段",
    "coll": "supplierOrders"
  },
  "B0012": {
    "code": "B0012",
    "cover": "ok",
    "desc": "草稿 → 已批准",
    "sub": "验证/批准",
    "mod": "B",
    "modName": "采购",
    "rest": "/api/index.php/supplierOrders/{id}/validate，/api/index.php/supplierOrders/{id}/approve",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "fourn/commande/card.php",
    "action": "valid",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：valid",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "supplierOrders",
    "stateAction": "validate"
  },
  "B0013": {
    "code": "B0013",
    "cover": "ui",
    "desc": "发给供应商确认",
    "sub": "发送",
    "mod": "B",
    "modName": "采购",
    "ui": "fourn/commande/card.php",
    "action": "presend",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：presend",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "supplierOrders"
  },
  "B0010": {
    "code": "B0010",
    "cover": "none",
    "desc": "查看/筛选采购订单",
    "sub": "列表",
    "mod": "B",
    "modName": "采购",
    "coll": null
  },
  "B0014": {
    "code": "B0014",
    "cover": "partial",
    "desc": "打开 dispatch 建收货单并入库",
    "sub": "收货派发",
    "mod": "B",
    "modName": "采购",
    "ui": "fourn/commande/dispatch.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ]
    ],
    "fieldSource": "",
    "coll": null
  },
  "B0015": {
    "code": "B0015",
    "cover": "ui",
    "desc": "快捷标记已收货（不建收货单）",
    "sub": "归类已收货",
    "mod": "B",
    "modName": "采购",
    "ui": "fourn/commande/card.php",
    "action": "classifyreception",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：classifyreception",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "supplierOrders"
  },
  "B0016": {
    "code": "B0016",
    "cover": "partial",
    "desc": "由订单生成供应商发票",
    "sub": "转供应商发票",
    "mod": "B",
    "modName": "采购",
    "rest": "/api/index.php/supplierInvoices",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "fourn/facture/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "origin": "order_supplier"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "origin",
        "varchar",
        "否",
        "固定值 order_supplier",
        "来源上下文参数"
      ],
      [
        "origin",
        "hidden",
        "否",
        "隐藏字段",
        "新建供应商发票"
      ],
      [
        "originid",
        "hidden",
        "否",
        "隐藏字段",
        "新建供应商发票"
      ],
      [
        "type",
        "enum",
        "是",
        "—",
        "类型"
      ],
      [
        "ref_supplier",
        "varchar",
        "是",
        "—",
        "—"
      ],
      [
        "label",
        "varchar",
        "是",
        "—",
        "标签/名称"
      ],
      [
        "re",
        "varchar",
        "是",
        "最长 11 字符",
        "发票日期"
      ],
      [
        "ech",
        "varchar",
        "否",
        "最长 11 字符",
        "付款到期日"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "socid",
        "enum",
        "是",
        "3 个可选项",
        "供应商"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "fk_account",
        "enum",
        "否",
        "2 个可选项",
        "银行账户"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "incoterm_id",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "1 个可选项",
        "币种"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "supplierInvoices"
  },
  "B0021": {
    "code": "B0021",
    "cover": "ok",
    "desc": "录入到货、指定仓库与数量",
    "sub": "新建",
    "mod": "B",
    "modName": "采购",
    "rest": "/api/index.php/receptions",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "reception/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "receptions"
  },
  "B0022": {
    "code": "B0022",
    "cover": "ok",
    "desc": "草稿 → 已验证（库存 +）",
    "sub": "验证",
    "mod": "B",
    "modName": "采购",
    "rest": "/api/index.php/receptions/{id}/validate",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "reception/card.php",
    "action": "confirm",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：confirm",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "receptions",
    "stateAction": "validate"
  },
  "B0020": {
    "code": "B0020",
    "cover": "none",
    "desc": "查看收货记录",
    "sub": "列表",
    "mod": "B",
    "modName": "采购",
    "coll": null
  },
  "B0023": {
    "code": "B0023",
    "cover": "ok",
    "desc": "标记为已开票 / 关闭",
    "sub": "分类计费 / 关闭",
    "mod": "B",
    "modName": "采购",
    "rest": "/api/index.php/receptions/{id}/close",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "reception/card.php",
    "action": "classifybilled",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：classifybilled",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "receptions",
    "stateAction": "close"
  },
  "B0031": {
    "code": "B0031",
    "cover": "ok",
    "desc": "建供应商发票（草稿）",
    "sub": "新建",
    "mod": "B",
    "modName": "采购",
    "rest": "/api/index.php/supplierInvoices",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "fourn/facture/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "origin",
        "hidden",
        "否",
        "隐藏字段",
        "新建供应商发票"
      ],
      [
        "originid",
        "hidden",
        "否",
        "隐藏字段",
        "新建供应商发票"
      ],
      [
        "type",
        "enum",
        "是",
        "—",
        "类型"
      ],
      [
        "ref_supplier",
        "varchar",
        "是",
        "—",
        "—"
      ],
      [
        "label",
        "varchar",
        "是",
        "—",
        "标签/名称"
      ],
      [
        "re",
        "varchar",
        "是",
        "最长 11 字符",
        "发票日期"
      ],
      [
        "ech",
        "varchar",
        "否",
        "最长 11 字符",
        "付款到期日"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "socid",
        "enum",
        "是",
        "3 个可选项",
        "供应商"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "fk_account",
        "enum",
        "否",
        "2 个可选项",
        "银行账户"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "incoterm_id",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "1 个可选项",
        "币种"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段",
    "coll": "supplierInvoices"
  },
  "B0032": {
    "code": "B0032",
    "cover": "ok",
    "desc": "草稿 → 已验证（进入应付）",
    "sub": "验证",
    "mod": "B",
    "modName": "采购",
    "rest": "/api/index.php/supplierInvoices/{id}/validate",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "fourn/facture/card.php",
    "action": "valid",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：valid",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "supplierInvoices",
    "stateAction": "validate"
  },
  "B0033": {
    "code": "B0033",
    "cover": "ui",
    "desc": "发给供应商",
    "sub": "发送",
    "mod": "B",
    "modName": "采购",
    "ui": "fourn/facture/card.php",
    "action": "presend",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：presend",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "supplierInvoices"
  },
  "B0030": {
    "code": "B0030",
    "cover": "none",
    "desc": "查看应付发票",
    "sub": "列表",
    "mod": "B",
    "modName": "采购",
    "coll": null
  },
  "B0034": {
    "code": "B0034",
    "cover": "ok",
    "desc": "关联发票登记一笔付款",
    "sub": "登记付款",
    "mod": "B",
    "modName": "采购",
    "rest": "/api/index.php/supplierInvoices/{id}/payments",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "fourn/facture/paiement.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {
      "facid": "{id}"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "facid",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "supplierInvoices"
  },
  "B0041": {
    "code": "B0041",
    "cover": "ok",
    "desc": "登记付款（同 B0034 入口）",
    "sub": "新建",
    "mod": "B",
    "modName": "采购",
    "rest": "/api/index.php/supplierInvoices/{id}/payments",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "fourn/facture/paiement.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {
      "facid": "{id}"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "facid",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "supplierInvoices"
  },
  "B0040": {
    "code": "B0040",
    "cover": "none",
    "desc": "查看已登记付款",
    "sub": "列表",
    "mod": "B",
    "modName": "采购",
    "coll": null
  },
  "A0001": {
    "code": "A0001",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建合作方",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/thirdparties",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "societe/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "companies",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 companies",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ],
      [
        "type",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "name",
        "varchar",
        "是",
        "最长 128 字符",
        "合作方名称"
      ],
      [
        "name_alias",
        "varchar",
        "是",
        "—",
        "合作方名称"
      ],
      [
        "prospect",
        "boolean",
        "否",
        "勾选=是",
        "合作方名称"
      ],
      [
        "customer",
        "boolean",
        "否",
        "勾选=是",
        "合作方名称"
      ],
      [
        "supplier",
        "boolean",
        "否",
        "勾选=是",
        "—"
      ],
      [
        "customer_code",
        "varchar",
        "否",
        "最长 24 字符",
        "客户编码"
      ],
      [
        "supplier_code",
        "varchar",
        "否",
        "最长 24 字符",
        "供应商编码"
      ],
      [
        "zipcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "town",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "phone",
        "varchar",
        "否",
        "—",
        "电话"
      ],
      [
        "phone_mobile",
        "varchar",
        "否",
        "—",
        "手机"
      ],
      [
        "fax",
        "varchar",
        "否",
        "—",
        "传真"
      ],
      [
        "url",
        "varchar",
        "否",
        "—",
        "网站"
      ],
      [
        "email",
        "varchar",
        "否",
        "—",
        "邮箱"
      ],
      [
        "facebook",
        "varchar",
        "否",
        "最长 80 字符",
        "Facebook"
      ],
      [
        "linkedin",
        "varchar",
        "否",
        "最长 80 字符",
        "LinkedIn"
      ],
      [
        "mastodon",
        "varchar",
        "否",
        "最长 80 字符",
        "Mastodon"
      ],
      [
        "twitter",
        "varchar",
        "否",
        "最长 80 字符",
        "X-Twitter"
      ],
      [
        "whatsapp",
        "varchar",
        "否",
        "最长 80 字符",
        "WhatsApp"
      ],
      [
        "youtube",
        "varchar",
        "否",
        "最长 80 字符",
        "YouTube"
      ],
      [
        "idprof1",
        "varchar",
        "否",
        "最长 128 字符",
        "统一社会信用代码"
      ],
      [
        "idprof2",
        "varchar",
        "否",
        "最长 128 字符",
        "专业编号 2"
      ],
      [
        "assujtva_value",
        "boolean",
        "否",
        "勾选=是",
        "是否作为增值税纳税主体"
      ],
      [
        "tva_intra",
        "varchar",
        "否",
        "最长 20 字符",
        "增值税号"
      ],
      [
        "euid",
        "varchar",
        "否",
        "最长 20 字符",
        "EUID 外部标识"
      ],
      [
        "birth",
        "varchar",
        "否",
        "最长 11 字符",
        "公司成立日期"
      ],
      [
        "capital",
        "varchar",
        "否",
        "—",
        "注册资本"
      ],
      [
        "cond_reglement_id_deposit_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "address",
        "text",
        "否",
        "—",
        "地址"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "国家/地区"
      ],
      [
        "state_id",
        "enum",
        "否",
        "1 个可选项",
        "省/州"
      ],
      [
        "no_email",
        "enum",
        "否",
        "2 个可选项",
        "拒绝群发邮件"
      ],
      [
        "typent_id",
        "enum",
        "否",
        "7 个可选项",
        "合作方类型"
      ],
      [
        "effectif_id",
        "enum",
        "否",
        "7 个可选项",
        "员工人数"
      ],
      [
        "forme_juridique_code",
        "enum",
        "否",
        "1 个可选项",
        "企业类型"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "incoterm_id",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "2 个可选项",
        "币种"
      ],
      [
        "parent_company_id",
        "enum",
        "否",
        "6 个可选项",
        "母公司"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "thirdparties"
  },
  "A0004": {
    "code": "A0004",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建准客户",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/thirdparties",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "societe/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "prospects",
      "type": "p",
      "mainmenu": "companies"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 prospects",
        "来源上下文参数"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 p",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 companies",
        "来源上下文参数"
      ],
      [
        "type",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "name",
        "varchar",
        "是",
        "最长 128 字符",
        "合作方名称"
      ],
      [
        "name_alias",
        "varchar",
        "是",
        "—",
        "合作方名称"
      ],
      [
        "prospect",
        "boolean",
        "否",
        "勾选=是",
        "合作方名称"
      ],
      [
        "customer",
        "boolean",
        "否",
        "勾选=是",
        "合作方名称"
      ],
      [
        "supplier",
        "boolean",
        "否",
        "勾选=是",
        "—"
      ],
      [
        "customer_code",
        "varchar",
        "否",
        "最长 24 字符",
        "客户编码"
      ],
      [
        "supplier_code",
        "varchar",
        "否",
        "最长 24 字符",
        "供应商编码"
      ],
      [
        "zipcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "town",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "phone",
        "varchar",
        "否",
        "—",
        "电话"
      ],
      [
        "phone_mobile",
        "varchar",
        "否",
        "—",
        "手机"
      ],
      [
        "fax",
        "varchar",
        "否",
        "—",
        "传真"
      ],
      [
        "url",
        "varchar",
        "否",
        "—",
        "网站"
      ],
      [
        "email",
        "varchar",
        "否",
        "—",
        "邮箱"
      ],
      [
        "facebook",
        "varchar",
        "否",
        "最长 80 字符",
        "Facebook"
      ],
      [
        "linkedin",
        "varchar",
        "否",
        "最长 80 字符",
        "LinkedIn"
      ],
      [
        "mastodon",
        "varchar",
        "否",
        "最长 80 字符",
        "Mastodon"
      ],
      [
        "twitter",
        "varchar",
        "否",
        "最长 80 字符",
        "X-Twitter"
      ],
      [
        "whatsapp",
        "varchar",
        "否",
        "最长 80 字符",
        "WhatsApp"
      ],
      [
        "youtube",
        "varchar",
        "否",
        "最长 80 字符",
        "YouTube"
      ],
      [
        "idprof1",
        "varchar",
        "否",
        "最长 128 字符",
        "统一社会信用代码"
      ],
      [
        "idprof2",
        "varchar",
        "否",
        "最长 128 字符",
        "专业编号 2"
      ],
      [
        "assujtva_value",
        "boolean",
        "否",
        "勾选=是",
        "是否作为增值税纳税主体"
      ],
      [
        "tva_intra",
        "varchar",
        "否",
        "最长 20 字符",
        "增值税号"
      ],
      [
        "euid",
        "varchar",
        "否",
        "最长 20 字符",
        "EUID 外部标识"
      ],
      [
        "birth",
        "varchar",
        "否",
        "最长 11 字符",
        "公司成立日期"
      ],
      [
        "capital",
        "varchar",
        "否",
        "—",
        "注册资本"
      ],
      [
        "cond_reglement_id_deposit_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "address",
        "text",
        "否",
        "—",
        "地址"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "国家/地区"
      ],
      [
        "state_id",
        "enum",
        "否",
        "1 个可选项",
        "省/州"
      ],
      [
        "no_email",
        "enum",
        "否",
        "2 个可选项",
        "拒绝群发邮件"
      ],
      [
        "typent_id",
        "enum",
        "否",
        "7 个可选项",
        "合作方类型"
      ],
      [
        "effectif_id",
        "enum",
        "否",
        "7 个可选项",
        "员工人数"
      ],
      [
        "forme_juridique_code",
        "enum",
        "否",
        "1 个可选项",
        "企业类型"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "incoterm_id",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "2 个可选项",
        "币种"
      ],
      [
        "parent_company_id",
        "enum",
        "否",
        "6 个可选项",
        "母公司"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "thirdparties"
  },
  "A0006": {
    "code": "A0006",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建客户",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/thirdparties",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "societe/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "customers",
      "type": "c"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 customers",
        "来源上下文参数"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 c",
        "来源上下文参数"
      ],
      [
        "type",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "name",
        "varchar",
        "是",
        "最长 128 字符",
        "合作方名称"
      ],
      [
        "name_alias",
        "varchar",
        "是",
        "—",
        "合作方名称"
      ],
      [
        "prospect",
        "boolean",
        "否",
        "勾选=是",
        "合作方名称"
      ],
      [
        "customer",
        "boolean",
        "否",
        "勾选=是",
        "合作方名称"
      ],
      [
        "supplier",
        "boolean",
        "否",
        "勾选=是",
        "—"
      ],
      [
        "customer_code",
        "varchar",
        "否",
        "最长 24 字符",
        "客户编码"
      ],
      [
        "supplier_code",
        "varchar",
        "否",
        "最长 24 字符",
        "供应商编码"
      ],
      [
        "zipcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "town",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "phone",
        "varchar",
        "否",
        "—",
        "电话"
      ],
      [
        "phone_mobile",
        "varchar",
        "否",
        "—",
        "手机"
      ],
      [
        "fax",
        "varchar",
        "否",
        "—",
        "传真"
      ],
      [
        "url",
        "varchar",
        "否",
        "—",
        "网站"
      ],
      [
        "email",
        "varchar",
        "否",
        "—",
        "邮箱"
      ],
      [
        "facebook",
        "varchar",
        "否",
        "最长 80 字符",
        "Facebook"
      ],
      [
        "linkedin",
        "varchar",
        "否",
        "最长 80 字符",
        "LinkedIn"
      ],
      [
        "mastodon",
        "varchar",
        "否",
        "最长 80 字符",
        "Mastodon"
      ],
      [
        "twitter",
        "varchar",
        "否",
        "最长 80 字符",
        "X-Twitter"
      ],
      [
        "whatsapp",
        "varchar",
        "否",
        "最长 80 字符",
        "WhatsApp"
      ],
      [
        "youtube",
        "varchar",
        "否",
        "最长 80 字符",
        "YouTube"
      ],
      [
        "idprof1",
        "varchar",
        "否",
        "最长 128 字符",
        "统一社会信用代码"
      ],
      [
        "idprof2",
        "varchar",
        "否",
        "最长 128 字符",
        "专业编号 2"
      ],
      [
        "assujtva_value",
        "boolean",
        "否",
        "勾选=是",
        "是否作为增值税纳税主体"
      ],
      [
        "tva_intra",
        "varchar",
        "否",
        "最长 20 字符",
        "增值税号"
      ],
      [
        "euid",
        "varchar",
        "否",
        "最长 20 字符",
        "EUID 外部标识"
      ],
      [
        "birth",
        "varchar",
        "否",
        "最长 11 字符",
        "公司成立日期"
      ],
      [
        "capital",
        "varchar",
        "否",
        "—",
        "注册资本"
      ],
      [
        "cond_reglement_id_deposit_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "address",
        "text",
        "否",
        "—",
        "地址"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "国家/地区"
      ],
      [
        "state_id",
        "enum",
        "否",
        "1 个可选项",
        "省/州"
      ],
      [
        "no_email",
        "enum",
        "否",
        "2 个可选项",
        "拒绝群发邮件"
      ],
      [
        "typent_id",
        "enum",
        "否",
        "7 个可选项",
        "合作方类型"
      ],
      [
        "effectif_id",
        "enum",
        "否",
        "7 个可选项",
        "员工人数"
      ],
      [
        "forme_juridique_code",
        "enum",
        "否",
        "1 个可选项",
        "企业类型"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "incoterm_id",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "2 个可选项",
        "币种"
      ],
      [
        "parent_company_id",
        "enum",
        "否",
        "6 个可选项",
        "母公司"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "thirdparties"
  },
  "A0008": {
    "code": "A0008",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建供应商",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/thirdparties",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "societe/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "suppliers",
      "type": "f"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 suppliers",
        "来源上下文参数"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 f",
        "来源上下文参数"
      ],
      [
        "type",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "name",
        "varchar",
        "是",
        "最长 128 字符",
        "合作方名称"
      ],
      [
        "name_alias",
        "varchar",
        "是",
        "—",
        "合作方名称"
      ],
      [
        "prospect",
        "boolean",
        "否",
        "勾选=是",
        "合作方名称"
      ],
      [
        "customer",
        "boolean",
        "否",
        "勾选=是",
        "合作方名称"
      ],
      [
        "supplier",
        "boolean",
        "否",
        "勾选=是",
        "—"
      ],
      [
        "customer_code",
        "varchar",
        "否",
        "最长 24 字符",
        "客户编码"
      ],
      [
        "supplier_code",
        "varchar",
        "否",
        "最长 24 字符",
        "供应商编码"
      ],
      [
        "zipcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "town",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "phone",
        "varchar",
        "否",
        "—",
        "电话"
      ],
      [
        "phone_mobile",
        "varchar",
        "否",
        "—",
        "手机"
      ],
      [
        "fax",
        "varchar",
        "否",
        "—",
        "传真"
      ],
      [
        "url",
        "varchar",
        "否",
        "—",
        "网站"
      ],
      [
        "email",
        "varchar",
        "否",
        "—",
        "邮箱"
      ],
      [
        "facebook",
        "varchar",
        "否",
        "最长 80 字符",
        "Facebook"
      ],
      [
        "linkedin",
        "varchar",
        "否",
        "最长 80 字符",
        "LinkedIn"
      ],
      [
        "mastodon",
        "varchar",
        "否",
        "最长 80 字符",
        "Mastodon"
      ],
      [
        "twitter",
        "varchar",
        "否",
        "最长 80 字符",
        "X-Twitter"
      ],
      [
        "whatsapp",
        "varchar",
        "否",
        "最长 80 字符",
        "WhatsApp"
      ],
      [
        "youtube",
        "varchar",
        "否",
        "最长 80 字符",
        "YouTube"
      ],
      [
        "idprof1",
        "varchar",
        "否",
        "最长 128 字符",
        "统一社会信用代码"
      ],
      [
        "idprof2",
        "varchar",
        "否",
        "最长 128 字符",
        "专业编号 2"
      ],
      [
        "assujtva_value",
        "boolean",
        "否",
        "勾选=是",
        "是否作为增值税纳税主体"
      ],
      [
        "tva_intra",
        "varchar",
        "否",
        "最长 20 字符",
        "增值税号"
      ],
      [
        "euid",
        "varchar",
        "否",
        "最长 20 字符",
        "EUID 外部标识"
      ],
      [
        "birth",
        "varchar",
        "否",
        "最长 11 字符",
        "公司成立日期"
      ],
      [
        "capital",
        "varchar",
        "否",
        "—",
        "注册资本"
      ],
      [
        "cond_reglement_id_deposit_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "address",
        "text",
        "否",
        "—",
        "地址"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "国家/地区"
      ],
      [
        "state_id",
        "enum",
        "否",
        "1 个可选项",
        "省/州"
      ],
      [
        "no_email",
        "enum",
        "否",
        "2 个可选项",
        "拒绝群发邮件"
      ],
      [
        "typent_id",
        "enum",
        "否",
        "7 个可选项",
        "合作方类型"
      ],
      [
        "effectif_id",
        "enum",
        "否",
        "7 个可选项",
        "员工人数"
      ],
      [
        "forme_juridique_code",
        "enum",
        "否",
        "1 个可选项",
        "企业类型"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "incoterm_id",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "2 个可选项",
        "币种"
      ],
      [
        "parent_company_id",
        "enum",
        "否",
        "6 个可选项",
        "母公司"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "thirdparties"
  },
  "A0002": {
    "code": "A0002",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/thirdparties",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "societe/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "thirdparties",
      "mainmenu": "companies"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 thirdparties",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 companies",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "thirdparties"
  },
  "A0003": {
    "code": "A0003",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "准客户",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/thirdparties",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "societe/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "type": "p",
      "leftmenu": "prospects",
      "mainmenu": "companies"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 p",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 prospects",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 companies",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "thirdparties"
  },
  "A0005": {
    "code": "A0005",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "客户",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/thirdparties",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "societe/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "type": "c",
      "leftmenu": "customers"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 c",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 customers",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "thirdparties"
  },
  "A0007": {
    "code": "A0007",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "供应商",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/thirdparties",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "societe/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "type": "f",
      "leftmenu": "suppliers"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 f",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 suppliers",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "thirdparties"
  },
  "A0017": {
    "code": "A0017",
    "cover": "ok",
    "desc": "卡片页动作：变更",
    "sub": "合作方·变更",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/thirdparties/{id}",
    "restMethod": "PUT",
    "auth": "DOLAPIKEY",
    "ui": "societe/card.php",
    "action": "edit",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：edit",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "type",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "name",
        "varchar",
        "是",
        "最长 128 字符",
        "合作方名称"
      ],
      [
        "name_alias",
        "varchar",
        "是",
        "—",
        "合作方名称"
      ],
      [
        "prospect",
        "boolean",
        "否",
        "勾选=是",
        "合作方名称"
      ],
      [
        "customer",
        "boolean",
        "否",
        "勾选=是",
        "合作方名称"
      ],
      [
        "supplier",
        "boolean",
        "否",
        "勾选=是",
        "—"
      ],
      [
        "customer_code",
        "varchar",
        "否",
        "最长 24 字符",
        "客户编码"
      ],
      [
        "supplier_code",
        "varchar",
        "否",
        "最长 24 字符",
        "供应商编码"
      ],
      [
        "zipcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "town",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "phone",
        "varchar",
        "否",
        "—",
        "电话"
      ],
      [
        "phone_mobile",
        "varchar",
        "否",
        "—",
        "手机"
      ],
      [
        "fax",
        "varchar",
        "否",
        "—",
        "传真"
      ],
      [
        "url",
        "varchar",
        "否",
        "—",
        "网站"
      ],
      [
        "email",
        "varchar",
        "否",
        "—",
        "邮箱"
      ],
      [
        "facebook",
        "varchar",
        "否",
        "最长 80 字符",
        "Facebook"
      ],
      [
        "linkedin",
        "varchar",
        "否",
        "最长 80 字符",
        "LinkedIn"
      ],
      [
        "mastodon",
        "varchar",
        "否",
        "最长 80 字符",
        "Mastodon"
      ],
      [
        "twitter",
        "varchar",
        "否",
        "最长 80 字符",
        "X-Twitter"
      ],
      [
        "whatsapp",
        "varchar",
        "否",
        "最长 80 字符",
        "WhatsApp"
      ],
      [
        "youtube",
        "varchar",
        "否",
        "最长 80 字符",
        "YouTube"
      ],
      [
        "idprof1",
        "varchar",
        "否",
        "最长 128 字符",
        "统一社会信用代码"
      ],
      [
        "idprof2",
        "varchar",
        "否",
        "最长 128 字符",
        "专业编号 2"
      ],
      [
        "assujtva_value",
        "boolean",
        "否",
        "勾选=是",
        "是否作为增值税纳税主体"
      ],
      [
        "tva_intra",
        "varchar",
        "否",
        "最长 20 字符",
        "增值税号"
      ],
      [
        "euid",
        "varchar",
        "否",
        "最长 20 字符",
        "EUID 外部标识"
      ],
      [
        "birth",
        "varchar",
        "否",
        "最长 11 字符",
        "公司成立日期"
      ],
      [
        "capital",
        "varchar",
        "否",
        "—",
        "注册资本"
      ],
      [
        "cond_reglement_id_deposit_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "address",
        "text",
        "否",
        "—",
        "地址"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "国家/地区"
      ],
      [
        "state_id",
        "enum",
        "否",
        "1 个可选项",
        "省/州"
      ],
      [
        "no_email",
        "enum",
        "否",
        "2 个可选项",
        "拒绝群发邮件"
      ],
      [
        "typent_id",
        "enum",
        "否",
        "7 个可选项",
        "合作方类型"
      ],
      [
        "effectif_id",
        "enum",
        "否",
        "7 个可选项",
        "员工人数"
      ],
      [
        "forme_juridique_code",
        "enum",
        "否",
        "1 个可选项",
        "企业类型"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "incoterm_id",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "2 个可选项",
        "币种"
      ],
      [
        "parent_company_id",
        "enum",
        "否",
        "6 个可选项",
        "母公司"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "thirdparties"
  },
  "A0018": {
    "code": "A0018",
    "cover": "ui",
    "desc": "卡片页动作：合并",
    "sub": "合作方·合并",
    "mod": "A",
    "modName": "合作方",
    "ui": "societe/card.php",
    "action": "merge",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：merge",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "thirdparties"
  },
  "A0009": {
    "code": "A0009",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建联系人/地址",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/contacts",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "contact/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "contacts"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 contacts",
        "来源上下文参数"
      ],
      [
        "lastname",
        "varchar",
        "是",
        "最长 80 字符",
        "姓 / 名称"
      ],
      [
        "firstname",
        "varchar",
        "是",
        "最长 80 字符",
        "名"
      ],
      [
        "poste",
        "varchar",
        "否",
        "最长 255 字符",
        "职位"
      ],
      [
        "zipcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "town",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "email",
        "varchar",
        "否",
        "—",
        "邮箱"
      ],
      [
        "facebook",
        "varchar",
        "否",
        "最长 80 字符",
        "Facebook"
      ],
      [
        "linkedin",
        "varchar",
        "否",
        "最长 80 字符",
        "LinkedIn"
      ],
      [
        "mastodon",
        "varchar",
        "否",
        "最长 80 字符",
        "Mastodon"
      ],
      [
        "twitter",
        "varchar",
        "否",
        "最长 80 字符",
        "X-Twitter"
      ],
      [
        "whatsapp",
        "varchar",
        "否",
        "最长 80 字符",
        "WhatsApp"
      ],
      [
        "youtube",
        "varchar",
        "否",
        "最长 80 字符",
        "YouTube"
      ],
      [
        "birthday",
        "varchar",
        "否",
        "最长 11 字符",
        "出生日期"
      ],
      [
        "birthday_alert",
        "boolean",
        "否",
        "勾选=是",
        "预警阈值"
      ],
      [
        "socid",
        "enum",
        "否",
        "6 个可选项",
        "第三方（合作方）"
      ],
      [
        "address",
        "text",
        "否",
        "—",
        "地址"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "国家/地区"
      ],
      [
        "state_id",
        "enum",
        "否",
        "1 个可选项",
        "省/州"
      ],
      [
        "phone_pro_code",
        "enum",
        "否",
        "234 个可选项",
        "商务电话"
      ],
      [
        "phone_perso_code",
        "enum",
        "否",
        "234 个可选项",
        "私人电话"
      ],
      [
        "phone_mobile_code",
        "enum",
        "否",
        "234 个可选项",
        "手机"
      ],
      [
        "fax_code",
        "enum",
        "否",
        "234 个可选项",
        "传真"
      ],
      [
        "no_email",
        "enum",
        "否",
        "2 个可选项",
        "拒绝群发邮件"
      ],
      [
        "priv",
        "enum",
        "否",
        "2 个可选项",
        "可见性"
      ],
      [
        "contcats[]",
        "enum",
        "否",
        "—",
        "标签/分类"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "contacts"
  },
  "A0010": {
    "code": "A0010",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/contacts",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "contact/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "contacts"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 contacts",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "contacts"
  },
  "A0011": {
    "code": "A0011",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "准客户",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/contacts",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "contact/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "contacts",
      "type": "p"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 contacts",
        "来源上下文参数"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 p",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "contacts"
  },
  "A0012": {
    "code": "A0012",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "客户",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/contacts",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "contact/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "contacts",
      "type": "c"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 contacts",
        "来源上下文参数"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 c",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "contacts"
  },
  "A0013": {
    "code": "A0013",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "供应商",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/contacts",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "contact/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "contacts",
      "type": "f"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 contacts",
        "来源上下文参数"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 f",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "contacts"
  },
  "A0014": {
    "code": "A0014",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "其他",
    "mod": "A",
    "modName": "合作方",
    "rest": "/api/index.php/contacts",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "contact/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "contacts",
      "type": "o"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 contacts",
        "来源上下文参数"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 o",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "contacts"
  },
  "A0015": {
    "code": "A0015",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "新建合作伙伴",
    "mod": "A",
    "modName": "合作方",
    "ui": "partnership/partnership_card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "32",
      "mainmenu": "companies",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 32",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 companies",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ],
      [
        "date_partnership_start",
        "varchar",
        "是",
        "最长 11 字符",
        "开始日期"
      ],
      [
        "date_partnership_end",
        "varchar",
        "否",
        "最长 11 字符",
        "结束日期"
      ],
      [
        "fk_type",
        "enum",
        "是",
        "2 个可选项",
        "类型"
      ],
      [
        "fk_soc",
        "enum",
        "否",
        "6 个可选项",
        "第三方（合作方）"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": null
  },
  "A0016": {
    "code": "A0016",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "合作伙伴清单",
    "mod": "A",
    "modName": "合作方",
    "ui": "partnership/partnership_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "33",
      "mainmenu": "companies",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 33",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 companies",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "C0001": {
    "code": "C0001",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建报价单",
    "mod": "C",
    "modName": "销售",
    "rest": "/api/index.php/proposals",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "comm/propal/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "propals"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 propals",
        "来源上下文参数"
      ],
      [
        "re",
        "varchar",
        "是",
        "最长 11 字符",
        "—"
      ],
      [
        "duree_validite",
        "varchar",
        "是",
        "—",
        "有效期时长"
      ],
      [
        "cond_reglement_id_deposit_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "date_livraison",
        "varchar",
        "否",
        "最长 11 字符",
        "交付日期"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "socid",
        "enum",
        "是",
        "3 个可选项",
        "客户"
      ],
      [
        "cond_reglement_id",
        "enum",
        "是",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "demand_reason_id",
        "enum",
        "否",
        "12 个可选项",
        "来源"
      ],
      [
        "shipping_method_id",
        "enum",
        "否",
        "4 个可选项",
        "运输方式"
      ],
      [
        "availability_id",
        "enum",
        "否",
        "18 个可选项",
        "交付延迟（接单后）"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "incoterm_id",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "model",
        "enum",
        "否",
        "1 个可选项",
        "默认单据模板"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "1 个可选项",
        "币种"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "proposals"
  },
  "C0002": {
    "code": "C0002",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "C",
    "modName": "销售",
    "rest": "/api/index.php/proposals",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "comm/propal/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "propals"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 propals",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "proposals"
  },
  "C0012": {
    "code": "C0012",
    "cover": "ok",
    "desc": "卡片页动作：验证",
    "sub": "客户报价单·验证",
    "mod": "C",
    "modName": "销售",
    "rest": "/api/index.php/proposals/{id}/validate",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "comm/propal/card.php",
    "action": "validate",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：validate",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "proposals",
    "stateAction": "validate"
  },
  "C0013": {
    "code": "C0013",
    "cover": "ui",
    "desc": "卡片页动作：复制",
    "sub": "客户报价单·复制",
    "mod": "C",
    "modName": "销售",
    "ui": "comm/propal/card.php",
    "action": "clone",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：clone",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "proposals"
  },
  "C0014": {
    "code": "C0014",
    "cover": "ok",
    "desc": "卡片页动作：删除",
    "sub": "客户报价单·删除",
    "mod": "C",
    "modName": "销售",
    "rest": "/api/index.php/proposals/{id}",
    "restMethod": "DELETE",
    "auth": "DOLAPIKEY",
    "ui": "comm/propal/card.php",
    "action": "delete",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：delete",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "proposals"
  },
  "C0015": {
    "code": "C0015",
    "cover": "partial",
    "desc": "卡片页动作：添加",
    "sub": "客户报价单·添加",
    "mod": "C",
    "modName": "销售",
    "ui": "comm/propal/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "proposals"
  },
  "C0016": {
    "code": "C0016",
    "cover": "partial",
    "desc": "卡片页动作：生成",
    "sub": "客户报价单·生成",
    "mod": "C",
    "modName": "销售",
    "ui": "comm/propal/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "proposals"
  },
  "C0017": {
    "code": "C0017",
    "cover": "ui",
    "desc": "卡片页动作：链接",
    "sub": "客户报价单·链接",
    "mod": "C",
    "modName": "销售",
    "ui": "comm/propal/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "proposals"
  },
  "C0018": {
    "code": "C0018",
    "cover": "ui",
    "desc": "卡片页动作：取消",
    "sub": "客户报价单·取消",
    "mod": "C",
    "modName": "销售",
    "ui": "comm/propal/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "proposals"
  },
  "C0003": {
    "code": "C0003",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新订单",
    "mod": "C",
    "modName": "销售",
    "rest": "/api/index.php/orders",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "commande/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "orders"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 orders",
        "来源上下文参数"
      ],
      [
        "origin",
        "hidden",
        "否",
        "隐藏字段",
        "新建订单"
      ],
      [
        "originid",
        "hidden",
        "否",
        "隐藏字段",
        "新建订单"
      ],
      [
        "re",
        "varchar",
        "是",
        "最长 11 字符",
        "—"
      ],
      [
        "liv_",
        "varchar",
        "否",
        "最长 11 字符",
        "计划交付日期"
      ],
      [
        "cond_reglement_id_deposit_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "socid",
        "enum",
        "是",
        "3 个可选项",
        "客户"
      ],
      [
        "liv_hour",
        "enum",
        "否",
        "25 个可选项",
        "计划交付日期"
      ],
      [
        "liv_min",
        "enum",
        "否",
        "61 个可选项",
        "—"
      ],
      [
        "availability_id",
        "enum",
        "否",
        "18 个可选项",
        "交付延迟"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "shipping_method_id",
        "enum",
        "否",
        "4 个可选项",
        "运输方式"
      ],
      [
        "demand_reason_id",
        "enum",
        "否",
        "12 个可选项",
        "来源"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "incoterm_id",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "model",
        "enum",
        "否",
        "1 个可选项",
        "默认单据模板"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "1 个可选项",
        "币种"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "orders"
  },
  "C0004": {
    "code": "C0004",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "C",
    "modName": "销售",
    "rest": "/api/index.php/orders",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "commande/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "orders"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 orders",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "orders"
  },
  "C0005": {
    "code": "C0005",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "订单行",
    "mod": "C",
    "modName": "销售",
    "rest": "/api/index.php/orders",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "commande/list_det.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "orders"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 orders",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "orders"
  },
  "C0019": {
    "code": "C0019",
    "cover": "ui",
    "desc": "卡片页动作：复制",
    "sub": "销售订单·复制",
    "mod": "C",
    "modName": "销售",
    "ui": "commande/card.php",
    "action": "clone",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：clone",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "orders"
  },
  "C0020": {
    "code": "C0020",
    "cover": "ok",
    "desc": "卡片页动作：删除",
    "sub": "销售订单·删除",
    "mod": "C",
    "modName": "销售",
    "rest": "/api/index.php/orders/{id}",
    "restMethod": "DELETE",
    "auth": "DOLAPIKEY",
    "ui": "commande/card.php",
    "action": "delete",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：delete",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "orders"
  },
  "C0021": {
    "code": "C0021",
    "cover": "partial",
    "desc": "卡片页动作：添加",
    "sub": "销售订单·添加",
    "mod": "C",
    "modName": "销售",
    "ui": "commande/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "orders"
  },
  "C0022": {
    "code": "C0022",
    "cover": "partial",
    "desc": "卡片页动作：生成",
    "sub": "销售订单·生成",
    "mod": "C",
    "modName": "销售",
    "ui": "commande/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "orders"
  },
  "C0023": {
    "code": "C0023",
    "cover": "ui",
    "desc": "卡片页动作：链接",
    "sub": "销售订单·链接",
    "mod": "C",
    "modName": "销售",
    "ui": "commande/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "orders"
  },
  "C0024": {
    "code": "C0024",
    "cover": "ui",
    "desc": "卡片页动作：取消",
    "sub": "销售订单·取消",
    "mod": "C",
    "modName": "销售",
    "ui": "commande/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "orders"
  },
  "C0006": {
    "code": "C0006",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "新建合同/订阅",
    "mod": "C",
    "modName": "销售",
    "ui": "contrat/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "contracts"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 contracts",
        "来源上下文参数"
      ],
      [
        "socid",
        "hidden",
        "否",
        "隐藏字段",
        "新建合同"
      ],
      [
        "re",
        "varchar",
        "是",
        "最长 11 字符",
        "日期"
      ],
      [
        "commercial_suivi_id",
        "enum",
        "是",
        "4 个可选项",
        "合同跟进销售代表"
      ],
      [
        "commercial_signature_id",
        "enum",
        "是",
        "4 个可选项",
        "合同签署销售代表"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": null
  },
  "C0007": {
    "code": "C0007",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "C",
    "modName": "销售",
    "ui": "contrat/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "contracts"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 contracts",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "C0008": {
    "code": "C0008",
    "cover": "none",
    "desc": "操作入口",
    "sub": "服务",
    "mod": "C",
    "modName": "销售",
    "ui": "contrat/services_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "contracts"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 contracts",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "C0025": {
    "code": "C0025",
    "cover": "ui",
    "desc": "卡片页动作：生效 / 关闭",
    "sub": "合同/订阅·生效 / 关闭",
    "mod": "C",
    "modName": "销售",
    "ui": "contrat/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": null
  },
  "C0026": {
    "code": "C0026",
    "cover": "ui",
    "desc": "卡片页动作：复制",
    "sub": "合同/订阅·复制",
    "mod": "C",
    "modName": "销售",
    "ui": "contrat/card.php",
    "action": "clone",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：clone",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "C0027": {
    "code": "C0027",
    "cover": "ui",
    "desc": "卡片页动作：删除",
    "sub": "合同/订阅·删除",
    "mod": "C",
    "modName": "销售",
    "ui": "contrat/card.php",
    "action": "delete",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：delete",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "C0028": {
    "code": "C0028",
    "cover": "partial",
    "desc": "卡片页动作：添加",
    "sub": "合同/订阅·添加",
    "mod": "C",
    "modName": "销售",
    "ui": "contrat/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": null
  },
  "C0029": {
    "code": "C0029",
    "cover": "partial",
    "desc": "卡片页动作：生成",
    "sub": "合同/订阅·生成",
    "mod": "C",
    "modName": "销售",
    "ui": "contrat/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": null
  },
  "C0030": {
    "code": "C0030",
    "cover": "ui",
    "desc": "卡片页动作：链接",
    "sub": "合同/订阅·链接",
    "mod": "C",
    "modName": "销售",
    "ui": "contrat/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": null
  },
  "C0031": {
    "code": "C0031",
    "cover": "ui",
    "desc": "卡片页动作：取消",
    "sub": "合同/订阅·取消",
    "mod": "C",
    "modName": "销售",
    "ui": "contrat/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": null
  },
  "C0009": {
    "code": "C0009",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "新建现场服务",
    "mod": "C",
    "modName": "销售",
    "ui": "fichinter/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "ficheinter"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 ficheinter",
        "来源上下文参数"
      ],
      [
        "socid",
        "hidden",
        "否",
        "隐藏字段",
        "新建现场服务"
      ],
      [
        "ref_client",
        "varchar",
        "是",
        "—",
        "客户参考号"
      ],
      [
        "description",
        "text",
        "否",
        "—",
        "描述"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "model",
        "enum",
        "否",
        "1 个可选项",
        "默认单据模板"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": null
  },
  "C0010": {
    "code": "C0010",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "C",
    "modName": "销售",
    "ui": "fichinter/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "ficheinter"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 ficheinter",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "C0011": {
    "code": "C0011",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "模板列表",
    "mod": "C",
    "modName": "销售",
    "ui": "fichinter/card-rec.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "ficheinter"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 ficheinter",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "D0001": {
    "code": "D0001",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建产品",
    "mod": "D",
    "modName": "库存",
    "rest": "/api/index.php/products",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "product/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "product",
      "type": "0"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 product",
        "来源上下文参数"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 0",
        "来源上下文参数"
      ],
      [
        "type",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "ref",
        "varchar",
        "是",
        "最长 128 字符",
        "产品参考号"
      ],
      [
        "label",
        "varchar",
        "是",
        "最长 255 字符",
        "标签/名称"
      ],
      [
        "barcode",
        "varchar",
        "是",
        "—",
        "条码值"
      ],
      [
        "url",
        "varchar",
        "否",
        "—",
        "公开 URL"
      ],
      [
        "seuil_stock_alerte",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "desiredstock",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "weight",
        "varchar",
        "否",
        "—",
        "重量"
      ],
      [
        "size",
        "varchar",
        "否",
        "—",
        "长 × 宽 × 高"
      ],
      [
        "sizewidth",
        "varchar",
        "否",
        "—",
        "长 × 宽 × 高"
      ],
      [
        "sizeheight",
        "varchar",
        "否",
        "—",
        "长 × 宽 × 高"
      ],
      [
        "surface",
        "varchar",
        "否",
        "—",
        "面积"
      ],
      [
        "volume",
        "varchar",
        "否",
        "—",
        "体积"
      ],
      [
        "customcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "price",
        "varchar",
        "否",
        "—",
        "销售价"
      ],
      [
        "price_min",
        "varchar",
        "否",
        "—",
        "最低售价"
      ],
      [
        "accountancy_code_sell",
        "varchar",
        "否",
        "—",
        "会计科目（销售）"
      ],
      [
        "accountancy_code_sell_export",
        "varchar",
        "否",
        "—",
        "会计科目（销售导出）"
      ],
      [
        "accountancy_code_buy",
        "varchar",
        "否",
        "—",
        "会计科目（采购）"
      ],
      [
        "accountancy_code_buy_export",
        "varchar",
        "否",
        "—",
        "会计科目（采购导入）"
      ],
      [
        "statut",
        "enum",
        "是",
        "2 个可选项",
        "状态（销售）"
      ],
      [
        "statut_buy",
        "enum",
        "是",
        "2 个可选项",
        "状态（采购）"
      ],
      [
        "status_batch",
        "enum",
        "否",
        "3 个可选项",
        "使用批次/序列号"
      ],
      [
        "sell_or_eat_by_mandatory",
        "enum",
        "否",
        "4 个可选项",
        "到期日必填"
      ],
      [
        "fk_barcode_type",
        "enum",
        "否",
        "1 个可选项",
        "条码类型"
      ],
      [
        "desc",
        "text",
        "是",
        "—",
        "描述"
      ],
      [
        "fk_default_warehouse",
        "enum",
        "否",
        "2 个可选项",
        "—"
      ],
      [
        "finished",
        "enum",
        "否",
        "3 个可选项",
        "—"
      ],
      [
        "weight_units",
        "enum",
        "否",
        "6 个可选项",
        "重量"
      ],
      [
        "size_units",
        "enum",
        "否",
        "6 个可选项",
        "长 × 宽 × 高"
      ],
      [
        "surface_units",
        "enum",
        "否",
        "6 个可选项",
        "面积"
      ],
      [
        "volume_units",
        "enum",
        "否",
        "9 个可选项",
        "体积"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "原产国"
      ],
      [
        "state_id",
        "enum",
        "否",
        "1064 个可选项",
        "原产省/州"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "备注（不显示在发票/报价上）"
      ],
      [
        "price_base_type",
        "enum",
        "否",
        "2 个可选项",
        "销售价"
      ],
      [
        "tva_tx",
        "enum",
        "否",
        "4 个可选项",
        "税率"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "products"
  },
  "D0002": {
    "code": "D0002",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "D",
    "modName": "库存",
    "rest": "/api/index.php/products",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "product/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "product",
      "type": "0"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 product",
        "来源上下文参数"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 0",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "products"
  },
  "D0003": {
    "code": "D0003",
    "cover": "none",
    "desc": "查询 / 报表",
    "sub": "库存",
    "mod": "D",
    "modName": "库存",
    "ui": "product/reassort.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "type": "0",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 0",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "D0004": {
    "code": "D0004",
    "cover": "none",
    "desc": "查询 / 报表",
    "sub": "按库存批号/序列号",
    "mod": "D",
    "modName": "库存",
    "ui": "product/reassortlot.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "type": "0",
      "search_subjecttolotserial": "1",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 0",
        "来源上下文参数"
      ],
      [
        "search_subjecttolotserial",
        "varchar",
        "否",
        "固定值 1",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "D0005": {
    "code": "D0005",
    "cover": "none",
    "desc": "操作入口",
    "sub": "批号/序列号",
    "mod": "D",
    "modName": "库存",
    "ui": "product/stock/productlot_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "D0006": {
    "code": "D0006",
    "cover": "none",
    "desc": "操作入口",
    "sub": "变体属性",
    "mod": "D",
    "modName": "库存",
    "ui": "variants/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "D0020": {
    "code": "D0020",
    "cover": "ok",
    "desc": "卡片页动作：变更",
    "sub": "产品·变更",
    "mod": "D",
    "modName": "库存",
    "rest": "/api/index.php/products/{id}",
    "restMethod": "PUT",
    "auth": "DOLAPIKEY",
    "ui": "product/card.php",
    "action": "edit",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：edit",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "type",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "ref",
        "varchar",
        "是",
        "最长 128 字符",
        "产品参考号"
      ],
      [
        "label",
        "varchar",
        "是",
        "最长 255 字符",
        "标签/名称"
      ],
      [
        "barcode",
        "varchar",
        "是",
        "—",
        "条码值"
      ],
      [
        "url",
        "varchar",
        "否",
        "—",
        "公开 URL"
      ],
      [
        "seuil_stock_alerte",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "desiredstock",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "weight",
        "varchar",
        "否",
        "—",
        "重量"
      ],
      [
        "size",
        "varchar",
        "否",
        "—",
        "长 × 宽 × 高"
      ],
      [
        "sizewidth",
        "varchar",
        "否",
        "—",
        "长 × 宽 × 高"
      ],
      [
        "sizeheight",
        "varchar",
        "否",
        "—",
        "长 × 宽 × 高"
      ],
      [
        "surface",
        "varchar",
        "否",
        "—",
        "面积"
      ],
      [
        "volume",
        "varchar",
        "否",
        "—",
        "体积"
      ],
      [
        "customcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "price",
        "varchar",
        "否",
        "—",
        "销售价"
      ],
      [
        "price_min",
        "varchar",
        "否",
        "—",
        "最低售价"
      ],
      [
        "accountancy_code_sell",
        "varchar",
        "否",
        "—",
        "会计科目（销售）"
      ],
      [
        "accountancy_code_sell_export",
        "varchar",
        "否",
        "—",
        "会计科目（销售导出）"
      ],
      [
        "accountancy_code_buy",
        "varchar",
        "否",
        "—",
        "会计科目（采购）"
      ],
      [
        "accountancy_code_buy_export",
        "varchar",
        "否",
        "—",
        "会计科目（采购导入）"
      ],
      [
        "statut",
        "enum",
        "是",
        "2 个可选项",
        "状态（销售）"
      ],
      [
        "statut_buy",
        "enum",
        "是",
        "2 个可选项",
        "状态（采购）"
      ],
      [
        "status_batch",
        "enum",
        "否",
        "3 个可选项",
        "使用批次/序列号"
      ],
      [
        "sell_or_eat_by_mandatory",
        "enum",
        "否",
        "4 个可选项",
        "到期日必填"
      ],
      [
        "fk_barcode_type",
        "enum",
        "否",
        "1 个可选项",
        "条码类型"
      ],
      [
        "desc",
        "text",
        "是",
        "—",
        "描述"
      ],
      [
        "fk_default_warehouse",
        "enum",
        "否",
        "2 个可选项",
        "—"
      ],
      [
        "finished",
        "enum",
        "否",
        "3 个可选项",
        "—"
      ],
      [
        "weight_units",
        "enum",
        "否",
        "6 个可选项",
        "重量"
      ],
      [
        "size_units",
        "enum",
        "否",
        "6 个可选项",
        "长 × 宽 × 高"
      ],
      [
        "surface_units",
        "enum",
        "否",
        "6 个可选项",
        "面积"
      ],
      [
        "volume_units",
        "enum",
        "否",
        "9 个可选项",
        "体积"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "原产国"
      ],
      [
        "state_id",
        "enum",
        "否",
        "1064 个可选项",
        "原产省/州"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "备注（不显示在发票/报价上）"
      ],
      [
        "price_base_type",
        "enum",
        "否",
        "2 个可选项",
        "销售价"
      ],
      [
        "tva_tx",
        "enum",
        "否",
        "4 个可选项",
        "税率"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "products"
  },
  "D0021": {
    "code": "D0021",
    "cover": "ui",
    "desc": "卡片页动作：发送电子邮件",
    "sub": "产品·发送电子邮件",
    "mod": "D",
    "modName": "库存",
    "ui": "product/card.php",
    "action": "presend",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：presend",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "products"
  },
  "D0007": {
    "code": "D0007",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建服务",
    "mod": "D",
    "modName": "库存",
    "rest": "/api/index.php/products",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "product/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "service",
      "type": "1"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 service",
        "来源上下文参数"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 1",
        "来源上下文参数"
      ],
      [
        "type",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "ref",
        "varchar",
        "是",
        "最长 128 字符",
        "产品参考号"
      ],
      [
        "label",
        "varchar",
        "是",
        "最长 255 字符",
        "标签/名称"
      ],
      [
        "barcode",
        "varchar",
        "是",
        "—",
        "条码值"
      ],
      [
        "url",
        "varchar",
        "否",
        "—",
        "公开 URL"
      ],
      [
        "seuil_stock_alerte",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "desiredstock",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "weight",
        "varchar",
        "否",
        "—",
        "重量"
      ],
      [
        "size",
        "varchar",
        "否",
        "—",
        "长 × 宽 × 高"
      ],
      [
        "sizewidth",
        "varchar",
        "否",
        "—",
        "长 × 宽 × 高"
      ],
      [
        "sizeheight",
        "varchar",
        "否",
        "—",
        "长 × 宽 × 高"
      ],
      [
        "surface",
        "varchar",
        "否",
        "—",
        "面积"
      ],
      [
        "volume",
        "varchar",
        "否",
        "—",
        "体积"
      ],
      [
        "customcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "price",
        "varchar",
        "否",
        "—",
        "销售价"
      ],
      [
        "price_min",
        "varchar",
        "否",
        "—",
        "最低售价"
      ],
      [
        "accountancy_code_sell",
        "varchar",
        "否",
        "—",
        "会计科目（销售）"
      ],
      [
        "accountancy_code_sell_export",
        "varchar",
        "否",
        "—",
        "会计科目（销售导出）"
      ],
      [
        "accountancy_code_buy",
        "varchar",
        "否",
        "—",
        "会计科目（采购）"
      ],
      [
        "accountancy_code_buy_export",
        "varchar",
        "否",
        "—",
        "会计科目（采购导入）"
      ],
      [
        "statut",
        "enum",
        "是",
        "2 个可选项",
        "状态（销售）"
      ],
      [
        "statut_buy",
        "enum",
        "是",
        "2 个可选项",
        "状态（采购）"
      ],
      [
        "status_batch",
        "enum",
        "否",
        "3 个可选项",
        "使用批次/序列号"
      ],
      [
        "sell_or_eat_by_mandatory",
        "enum",
        "否",
        "4 个可选项",
        "到期日必填"
      ],
      [
        "fk_barcode_type",
        "enum",
        "否",
        "1 个可选项",
        "条码类型"
      ],
      [
        "desc",
        "text",
        "是",
        "—",
        "描述"
      ],
      [
        "fk_default_warehouse",
        "enum",
        "否",
        "2 个可选项",
        "—"
      ],
      [
        "finished",
        "enum",
        "否",
        "3 个可选项",
        "—"
      ],
      [
        "weight_units",
        "enum",
        "否",
        "6 个可选项",
        "重量"
      ],
      [
        "size_units",
        "enum",
        "否",
        "6 个可选项",
        "长 × 宽 × 高"
      ],
      [
        "surface_units",
        "enum",
        "否",
        "6 个可选项",
        "面积"
      ],
      [
        "volume_units",
        "enum",
        "否",
        "9 个可选项",
        "体积"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "原产国"
      ],
      [
        "state_id",
        "enum",
        "否",
        "1064 个可选项",
        "原产省/州"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "备注（不显示在发票/报价上）"
      ],
      [
        "price_base_type",
        "enum",
        "否",
        "2 个可选项",
        "销售价"
      ],
      [
        "tva_tx",
        "enum",
        "否",
        "4 个可选项",
        "税率"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "products"
  },
  "D0008": {
    "code": "D0008",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "D",
    "modName": "库存",
    "rest": "/api/index.php/products",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "product/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "service",
      "type": "1"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 service",
        "来源上下文参数"
      ],
      [
        "type",
        "varchar",
        "否",
        "固定值 1",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "products"
  },
  "D0009": {
    "code": "D0009",
    "cover": "none",
    "desc": "操作入口",
    "sub": "变体属性",
    "mod": "D",
    "modName": "库存",
    "ui": "variants/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "D0010": {
    "code": "D0010",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建仓库",
    "mod": "D",
    "modName": "库存",
    "rest": "/api/index.php/warehouses",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "product/stock/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ],
      [
        "libelle",
        "varchar",
        "是",
        "—",
        "编号 Ref."
      ],
      [
        "lieu",
        "varchar",
        "是",
        "—",
        "位置简称"
      ],
      [
        "zipcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "town",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "phone",
        "varchar",
        "否",
        "—",
        "电话"
      ],
      [
        "fax",
        "varchar",
        "否",
        "—",
        "传真"
      ],
      [
        "fk_parent",
        "enum",
        "否",
        "2 个可选项",
        "—"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "desc",
        "text",
        "否",
        "—",
        "描述"
      ],
      [
        "address",
        "text",
        "否",
        "—",
        "地址"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "国家/地区"
      ],
      [
        "statut",
        "enum",
        "否",
        "2 个可选项",
        "状态"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "warehouses"
  },
  "D0011": {
    "code": "D0011",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "D",
    "modName": "库存",
    "rest": "/api/index.php/warehouses",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "product/stock/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "warehouses"
  },
  "D0012": {
    "code": "D0012",
    "cover": "ok",
    "desc": "转移 / 变更",
    "sub": "库间调拨",
    "mod": "D",
    "modName": "库存",
    "rest": "/api/index.php/stockmovements",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "product/stock/movement_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "stockmovements"
  },
  "D0013": {
    "code": "D0013",
    "cover": "none",
    "desc": "查询 / 报表",
    "sub": "批量库存变更",
    "mod": "D",
    "modName": "库存",
    "ui": "product/stock/massstockmove.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "init": "1",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "init",
        "varchar",
        "否",
        "固定值 1",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "D0014": {
    "code": "D0014",
    "cover": "none",
    "desc": "查询 / 报表",
    "sub": "补货",
    "mod": "D",
    "modName": "库存",
    "ui": "product/stock/replenish.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "D0015": {
    "code": "D0015",
    "cover": "none",
    "desc": "查询 / 报表",
    "sub": "当日库存",
    "mod": "D",
    "modName": "库存",
    "ui": "product/stock/stockatdate.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "D0022": {
    "code": "D0022",
    "cover": "ok",
    "desc": "卡片页动作：变更",
    "sub": "仓库·变更",
    "mod": "D",
    "modName": "库存",
    "rest": "/api/index.php/warehouses/{id}",
    "restMethod": "PUT",
    "auth": "DOLAPIKEY",
    "ui": "product/stock/card.php",
    "action": "edit",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：edit",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "libelle",
        "varchar",
        "是",
        "—",
        "编号 Ref."
      ],
      [
        "lieu",
        "varchar",
        "是",
        "—",
        "位置简称"
      ],
      [
        "zipcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "town",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "phone",
        "varchar",
        "否",
        "—",
        "电话"
      ],
      [
        "fax",
        "varchar",
        "否",
        "—",
        "传真"
      ],
      [
        "fk_parent",
        "enum",
        "否",
        "2 个可选项",
        "—"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "desc",
        "text",
        "否",
        "—",
        "描述"
      ],
      [
        "address",
        "text",
        "否",
        "—",
        "地址"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "国家/地区"
      ],
      [
        "statut",
        "enum",
        "否",
        "2 个可选项",
        "状态"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "warehouses"
  },
  "D0023": {
    "code": "D0023",
    "cover": "ok",
    "desc": "卡片页动作：删除",
    "sub": "仓库·删除",
    "mod": "D",
    "modName": "库存",
    "rest": "/api/index.php/warehouses/{id}",
    "restMethod": "DELETE",
    "auth": "DOLAPIKEY",
    "ui": "product/stock/card.php",
    "action": "delete",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：delete",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "warehouses"
  },
  "D0024": {
    "code": "D0024",
    "cover": "partial",
    "desc": "卡片页动作：生成",
    "sub": "仓库·生成",
    "mod": "D",
    "modName": "库存",
    "ui": "product/stock/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "warehouses"
  },
  "D0016": {
    "code": "D0016",
    "cover": "partial",
    "desc": "录入 / 创建",
    "sub": "新建库存转移",
    "mod": "D",
    "modName": "库存",
    "rest": "/api/index.php/stockmovements",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "product/stock/stocktransfer/stocktransfer_card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ],
      [
        "label",
        "varchar",
        "否",
        "最长 255 字符",
        "标签/名称"
      ],
      [
        "date_prevue_depart",
        "varchar",
        "否",
        "最长 11 字符",
        "预计发出日期"
      ],
      [
        "date_prevue_arrivee",
        "varchar",
        "否",
        "最长 11 字符",
        "预计到达日期"
      ],
      [
        "lead_time_for_warning",
        "varchar",
        "否",
        "—",
        "预警提前天数"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "description",
        "text",
        "否",
        "—",
        "描述"
      ],
      [
        "fk_project",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "fk_soc",
        "enum",
        "否",
        "6 个可选项",
        "第三方（合作方）"
      ],
      [
        "fk_warehouse_source",
        "enum",
        "否",
        "2 个可选项",
        "来源仓库"
      ],
      [
        "fk_warehouse_destination",
        "enum",
        "否",
        "2 个可选项",
        "目标仓库"
      ],
      [
        "fk_incoterms",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "model",
        "enum",
        "否",
        "—",
        "默认单据模板"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "stockmovements"
  },
  "D0017": {
    "code": "D0017",
    "cover": "partial",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "D",
    "modName": "库存",
    "rest": "/api/index.php/stockmovements",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "product/stock/stocktransfer/stocktransfer_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "stockmovements"
  },
  "D0018": {
    "code": "D0018",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "新建发货单",
    "mod": "D",
    "modName": "库存",
    "ui": "expedition/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "sendings"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 sendings",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": null
  },
  "D0019": {
    "code": "D0019",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "D",
    "modName": "库存",
    "ui": "expedition/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "sendings"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 sendings",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "E0001": {
    "code": "E0001",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建发票",
    "mod": "E",
    "modName": "财务",
    "rest": "/api/index.php/invoices",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "compta/facture/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ],
      [
        "force_cond_reglement_id",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "force_mode_reglement_id",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "origin",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "originid",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "originentity",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "type",
        "enum",
        "是",
        "—",
        "类型"
      ],
      [
        "re",
        "varchar",
        "是",
        "最长 11 字符",
        "发票日期"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "socid",
        "enum",
        "是",
        "3 个可选项",
        "客户"
      ],
      [
        "cond_reglement_id",
        "enum",
        "是",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "fk_account",
        "enum",
        "否",
        "2 个可选项",
        "默认银行账户"
      ],
      [
        "input_reason_id",
        "enum",
        "否",
        "12 个可选项",
        "来源"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "incoterm_id",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "1 个可选项",
        "币种"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "invoices"
  },
  "E0004": {
    "code": "E0004",
    "cover": "ui",
    "desc": "收付款",
    "sub": "付款",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/paiement/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "customers_bills_payment"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 customers_bills_payment",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "E0002": {
    "code": "E0002",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "E",
    "modName": "财务",
    "rest": "/api/index.php/invoices",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "compta/facture/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "customers_bills"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 customers_bills",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "invoices"
  },
  "E0003": {
    "code": "E0003",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "模板列表",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/facture/invoicetemplate_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "customers_bills_templates"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 customers_bills_templates",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "E0018": {
    "code": "E0018",
    "cover": "ui",
    "desc": "卡片页动作：复制",
    "sub": "客户发票·复制",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/facture/card.php",
    "action": "clone",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：clone",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "invoices"
  },
  "E0019": {
    "code": "E0019",
    "cover": "ok",
    "desc": "卡片页动作：删除",
    "sub": "客户发票·删除",
    "mod": "E",
    "modName": "财务",
    "rest": "/api/index.php/invoices/{id}",
    "restMethod": "DELETE",
    "auth": "DOLAPIKEY",
    "ui": "compta/facture/card.php",
    "action": "delete",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：delete",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "invoices"
  },
  "E0020": {
    "code": "E0020",
    "cover": "partial",
    "desc": "卡片页动作：添加",
    "sub": "客户发票·添加",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/facture/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "invoices"
  },
  "E0021": {
    "code": "E0021",
    "cover": "partial",
    "desc": "卡片页动作：生成",
    "sub": "客户发票·生成",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/facture/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "invoices"
  },
  "E0022": {
    "code": "E0022",
    "cover": "ui",
    "desc": "卡片页动作：链接",
    "sub": "客户发票·链接",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/facture/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "invoices"
  },
  "E0023": {
    "code": "E0023",
    "cover": "ui",
    "desc": "卡片页动作：取消",
    "sub": "客户发票·取消",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/facture/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "invoices"
  },
  "E0005": {
    "code": "E0005",
    "cover": "none",
    "desc": "操作入口",
    "sub": "社会/财政税",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/sociales/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "tax_social"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 tax_social",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "E0006": {
    "code": "E0006",
    "cover": "none",
    "desc": "操作入口",
    "sub": "销售税",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/tva/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "tax_vat",
      "mainmenu": "billing"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 tax_vat",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 billing",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "E0007": {
    "code": "E0007",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "新建财务账号",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/bank/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ],
      [
        "ref",
        "varchar",
        "是",
        "最长 12 字符",
        "编号 Ref."
      ],
      [
        "label",
        "varchar",
        "是",
        "—",
        "银行/现金账户标签"
      ],
      [
        "url",
        "varchar",
        "否",
        "—",
        "网站"
      ],
      [
        "solde",
        "varchar",
        "否",
        "—",
        "初始余额"
      ],
      [
        "re",
        "varchar",
        "否",
        "最长 11 字符",
        "初始余额"
      ],
      [
        "account_min_allowed",
        "varchar",
        "否",
        "—",
        "最低允许余额"
      ],
      [
        "account_min_desired",
        "varchar",
        "否",
        "—",
        "最低期望余额"
      ],
      [
        "bank",
        "varchar",
        "否",
        "—",
        "银行名称"
      ],
      [
        "iban",
        "varchar",
        "否",
        "最长 34 字符",
        "IBAN 账号"
      ],
      [
        "bic",
        "varchar",
        "否",
        "最长 11 字符",
        "BIC/SWIFT 代码"
      ],
      [
        "number",
        "varchar",
        "否",
        "—",
        "账号"
      ],
      [
        "proprio",
        "varchar",
        "否",
        "—",
        "账户持有人姓名"
      ],
      [
        "owner_zip",
        "varchar",
        "否",
        "—",
        "账户持有人邮编"
      ],
      [
        "owner_town",
        "varchar",
        "否",
        "—",
        "账户持有人城市"
      ],
      [
        "account_number",
        "varchar",
        "否",
        "—",
        "会计科目"
      ],
      [
        "type",
        "enum",
        "是",
        "3 个可选项",
        "账户类型"
      ],
      [
        "account_currency_code",
        "enum",
        "是",
        "134 个可选项",
        "币种"
      ],
      [
        "account_country_id",
        "enum",
        "是",
        "244 个可选项",
        "账户所在国家"
      ],
      [
        "account_state_id",
        "enum",
        "否",
        "1 个可选项",
        "省/州"
      ],
      [
        "account_address",
        "text",
        "否",
        "—",
        "银行地址"
      ],
      [
        "account_comment",
        "text",
        "否",
        "—",
        "备注"
      ],
      [
        "owner_address",
        "text",
        "否",
        "—",
        "账户持有人地址"
      ],
      [
        "owner_country_id",
        "enum",
        "否",
        "244 个可选项",
        "账户持有人国家"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "bankaccounts"
  },
  "E0008": {
    "code": "E0008",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/bank/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "bank",
      "mainmenu": "bank",
      "search_status": "opened"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 bank",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 bank",
        "来源上下文参数"
      ],
      [
        "search_status",
        "varchar",
        "否",
        "固定值 opened",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "E0009": {
    "code": "E0009",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表条目",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/bank/bankentries_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "E0010": {
    "code": "E0010",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表条目/类别",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/bank/budget.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "E0011": {
    "code": "E0011",
    "cover": "none",
    "desc": "转移 / 变更",
    "sub": "内部转移",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/bank/transfer.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "E0024": {
    "code": "E0024",
    "cover": "ok",
    "desc": "卡片页动作：变更",
    "sub": "银行账户·变更",
    "mod": "E",
    "modName": "财务",
    "rest": "/api/index.php/bankaccounts/{id}",
    "restMethod": "PUT",
    "auth": "DOLAPIKEY",
    "ui": "compta/bank/card.php",
    "action": "edit",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：edit",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "ref",
        "varchar",
        "是",
        "最长 12 字符",
        "编号 Ref."
      ],
      [
        "label",
        "varchar",
        "是",
        "—",
        "银行/现金账户标签"
      ],
      [
        "url",
        "varchar",
        "否",
        "—",
        "网站"
      ],
      [
        "solde",
        "varchar",
        "否",
        "—",
        "初始余额"
      ],
      [
        "re",
        "varchar",
        "否",
        "最长 11 字符",
        "初始余额"
      ],
      [
        "account_min_allowed",
        "varchar",
        "否",
        "—",
        "最低允许余额"
      ],
      [
        "account_min_desired",
        "varchar",
        "否",
        "—",
        "最低期望余额"
      ],
      [
        "bank",
        "varchar",
        "否",
        "—",
        "银行名称"
      ],
      [
        "iban",
        "varchar",
        "否",
        "最长 34 字符",
        "IBAN 账号"
      ],
      [
        "bic",
        "varchar",
        "否",
        "最长 11 字符",
        "BIC/SWIFT 代码"
      ],
      [
        "number",
        "varchar",
        "否",
        "—",
        "账号"
      ],
      [
        "proprio",
        "varchar",
        "否",
        "—",
        "账户持有人姓名"
      ],
      [
        "owner_zip",
        "varchar",
        "否",
        "—",
        "账户持有人邮编"
      ],
      [
        "owner_town",
        "varchar",
        "否",
        "—",
        "账户持有人城市"
      ],
      [
        "account_number",
        "varchar",
        "否",
        "—",
        "会计科目"
      ],
      [
        "type",
        "enum",
        "是",
        "3 个可选项",
        "账户类型"
      ],
      [
        "account_currency_code",
        "enum",
        "是",
        "134 个可选项",
        "币种"
      ],
      [
        "account_country_id",
        "enum",
        "是",
        "244 个可选项",
        "账户所在国家"
      ],
      [
        "account_state_id",
        "enum",
        "否",
        "1 个可选项",
        "省/州"
      ],
      [
        "account_address",
        "text",
        "否",
        "—",
        "银行地址"
      ],
      [
        "account_comment",
        "text",
        "否",
        "—",
        "备注"
      ],
      [
        "owner_address",
        "text",
        "否",
        "—",
        "账户持有人地址"
      ],
      [
        "owner_country_id",
        "enum",
        "否",
        "244 个可选项",
        "账户持有人国家"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "bankaccounts"
  },
  "E0025": {
    "code": "E0025",
    "cover": "ui",
    "desc": "卡片页动作：关闭",
    "sub": "银行账户·关闭",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/bank/card.php",
    "action": "close",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：close",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "bankaccounts",
    "stateAction": "close"
  },
  "E0012": {
    "code": "E0012",
    "cover": "none",
    "desc": "操作入口",
    "sub": "New cash opening or closing",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/cashcontrol/cashcontrol_card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": null
  },
  "E0013": {
    "code": "E0013",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/cashcontrol/cashcontrol_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "E0014": {
    "code": "E0014",
    "cover": "none",
    "desc": "操作入口",
    "sub": "Stripe payouts",
    "mod": "E",
    "modName": "财务",
    "ui": "stripe/payout.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "68",
      "mainmenu": "bank",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 68",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 bank",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "E0015": {
    "code": "E0015",
    "cover": "none",
    "desc": "导入导出",
    "sub": "导出源文件",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/accounting-files.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "accountancy",
      "leftmenu": "accountancy_accountancy_files"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 accountancy",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 accountancy_accountancy_files",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "E0016": {
    "code": "E0016",
    "cover": "none",
    "desc": "查询 / 报表",
    "sub": "报告",
    "mod": "E",
    "modName": "财务",
    "ui": "compta/resultat/index.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "accountancy_report",
      "mainmenu": "accountancy"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 accountancy_report",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 accountancy",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "E0017": {
    "code": "E0017",
    "cover": "none",
    "desc": "操作入口",
    "sub": "资产",
    "mod": "E",
    "modName": "财务",
    "ui": "asset/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "asset",
      "mainmenu": "accountancy"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 asset",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 accountancy",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "F0001": {
    "code": "F0001",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建会员",
    "mod": "F",
    "modName": "会员",
    "rest": "/api/index.php/members",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "adherents/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "members",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ],
      [
        "socid",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "morphy",
        "enum",
        "是",
        "—",
        "会员性质"
      ],
      [
        "societe",
        "varchar",
        "否",
        "最长 128 字符",
        "公司/机构"
      ],
      [
        "lastname",
        "varchar",
        "否",
        "最长 50 字符",
        "姓"
      ],
      [
        "firstname",
        "varchar",
        "否",
        "最长 50 字符",
        "名"
      ],
      [
        "member_email",
        "varchar",
        "否",
        "最长 255 字符",
        "邮箱"
      ],
      [
        "member_url",
        "varchar",
        "否",
        "—",
        "网站"
      ],
      [
        "zipcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "town",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "phone",
        "varchar",
        "否",
        "—",
        "商务电话"
      ],
      [
        "phone_perso",
        "varchar",
        "否",
        "—",
        "私人电话"
      ],
      [
        "phone_mobile",
        "varchar",
        "否",
        "—",
        "手机"
      ],
      [
        "birth",
        "varchar",
        "否",
        "最长 11 字符",
        "出生日期"
      ],
      [
        "typeid",
        "enum",
        "是",
        "1 个可选项",
        "会员类型"
      ],
      [
        "gender",
        "enum",
        "否",
        "4 个可选项",
        "性别"
      ],
      [
        "address",
        "text",
        "否",
        "—",
        "地址"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "国家/地区"
      ],
      [
        "state_id",
        "enum",
        "否",
        "1 个可选项",
        "省/州"
      ],
      [
        "public",
        "enum",
        "否",
        "2 个可选项",
        "—"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "members"
  },
  "F0010": {
    "code": "F0010",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "会员卡生成",
    "mod": "F",
    "modName": "会员",
    "ui": "adherents/cartes/carte.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "export",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 export",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "F0002": {
    "code": "F0002",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "F",
    "modName": "会员",
    "rest": "/api/index.php/members",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "adherents/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "members",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "members"
  },
  "F0003": {
    "code": "F0003",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "未验证会员",
    "mod": "F",
    "modName": "会员",
    "rest": "/api/index.php/members",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "adherents/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "members",
      "statut": "-1",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ],
      [
        "statut",
        "varchar",
        "否",
        "固定值 -1",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "members"
  },
  "F0004": {
    "code": "F0004",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "已验证会员",
    "mod": "F",
    "modName": "会员",
    "rest": "/api/index.php/members",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "adherents/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "members",
      "statut": "1",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ],
      [
        "statut",
        "varchar",
        "否",
        "固定值 1",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "members"
  },
  "F0005": {
    "code": "F0005",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "会员资格待生效",
    "mod": "F",
    "modName": "会员",
    "rest": "/api/index.php/members",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "adherents/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "members",
      "statut": "1",
      "filter": "waitingsubscription",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ],
      [
        "statut",
        "varchar",
        "否",
        "固定值 1",
        "来源上下文参数"
      ],
      [
        "filter",
        "varchar",
        "否",
        "固定值 waitingsubscription",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "members"
  },
  "F0006": {
    "code": "F0006",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "会员资格已生效",
    "mod": "F",
    "modName": "会员",
    "rest": "/api/index.php/members",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "adherents/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "members",
      "statut": "1",
      "filter": "uptodate",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ],
      [
        "statut",
        "varchar",
        "否",
        "固定值 1",
        "来源上下文参数"
      ],
      [
        "filter",
        "varchar",
        "否",
        "固定值 uptodate",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "members"
  },
  "F0007": {
    "code": "F0007",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "会员资格已过期",
    "mod": "F",
    "modName": "会员",
    "rest": "/api/index.php/members",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "adherents/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "members",
      "statut": "1",
      "filter": "outofdate",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ],
      [
        "statut",
        "varchar",
        "否",
        "固定值 1",
        "来源上下文参数"
      ],
      [
        "filter",
        "varchar",
        "否",
        "固定值 outofdate",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "members"
  },
  "F0008": {
    "code": "F0008",
    "cover": "ok",
    "desc": "删除 / 关闭",
    "sub": "已终止会员",
    "mod": "F",
    "modName": "会员",
    "rest": "/api/index.php/members",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "adherents/list.php",
    "action": "",
    "verb": "GET",
    "confirm": true,
    "params": {
      "leftmenu": "members",
      "statut": "0",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ],
      [
        "statut",
        "varchar",
        "否",
        "固定值 0",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "members"
  },
  "F0009": {
    "code": "F0009",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "被排斥会员",
    "mod": "F",
    "modName": "会员",
    "rest": "/api/index.php/members",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "adherents/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "members",
      "statut": "-2",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ],
      [
        "statut",
        "varchar",
        "否",
        "固定值 -2",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "members"
  },
  "F0015": {
    "code": "F0015",
    "cover": "ok",
    "desc": "卡片页动作：变更",
    "sub": "会员·变更",
    "mod": "F",
    "modName": "会员",
    "rest": "/api/index.php/members/{id}",
    "restMethod": "PUT",
    "auth": "DOLAPIKEY",
    "ui": "adherents/card.php",
    "action": "edit",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：edit",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "socid",
        "hidden",
        "否",
        "隐藏字段",
        "—"
      ],
      [
        "morphy",
        "enum",
        "是",
        "—",
        "会员性质"
      ],
      [
        "societe",
        "varchar",
        "否",
        "最长 128 字符",
        "公司/机构"
      ],
      [
        "lastname",
        "varchar",
        "否",
        "最长 50 字符",
        "姓"
      ],
      [
        "firstname",
        "varchar",
        "否",
        "最长 50 字符",
        "名"
      ],
      [
        "member_email",
        "varchar",
        "否",
        "最长 255 字符",
        "邮箱"
      ],
      [
        "member_url",
        "varchar",
        "否",
        "—",
        "网站"
      ],
      [
        "zipcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "town",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "phone",
        "varchar",
        "否",
        "—",
        "商务电话"
      ],
      [
        "phone_perso",
        "varchar",
        "否",
        "—",
        "私人电话"
      ],
      [
        "phone_mobile",
        "varchar",
        "否",
        "—",
        "手机"
      ],
      [
        "birth",
        "varchar",
        "否",
        "最长 11 字符",
        "出生日期"
      ],
      [
        "typeid",
        "enum",
        "是",
        "1 个可选项",
        "会员类型"
      ],
      [
        "gender",
        "enum",
        "否",
        "4 个可选项",
        "性别"
      ],
      [
        "address",
        "text",
        "否",
        "—",
        "地址"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "国家/地区"
      ],
      [
        "state_id",
        "enum",
        "否",
        "1 个可选项",
        "省/州"
      ],
      [
        "public",
        "enum",
        "否",
        "2 个可选项",
        "—"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "members"
  },
  "F0016": {
    "code": "F0016",
    "cover": "ui",
    "desc": "卡片页动作：验证",
    "sub": "会员·验证",
    "mod": "F",
    "modName": "会员",
    "ui": "adherents/card.php",
    "action": "valid",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：valid",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "members",
    "stateAction": "valid"
  },
  "F0017": {
    "code": "F0017",
    "cover": "ui",
    "desc": "卡片页动作：合并",
    "sub": "会员·合并",
    "mod": "F",
    "modName": "会员",
    "ui": "adherents/card.php",
    "action": "merge",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：merge",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "members"
  },
  "F0018": {
    "code": "F0018",
    "cover": "ok",
    "desc": "卡片页动作：删除",
    "sub": "会员·删除",
    "mod": "F",
    "modName": "会员",
    "rest": "/api/index.php/members/{id}",
    "restMethod": "DELETE",
    "auth": "DOLAPIKEY",
    "ui": "adherents/card.php",
    "action": "delete",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：delete",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "members"
  },
  "F0019": {
    "code": "F0019",
    "cover": "partial",
    "desc": "卡片页动作：生成",
    "sub": "会员·生成",
    "mod": "F",
    "modName": "会员",
    "ui": "adherents/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "members"
  },
  "F0011": {
    "code": "F0011",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "New membership",
    "mod": "F",
    "modName": "会员",
    "rest": "/api/index.php/members",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "adherents/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "members",
      "statut": "-1,1",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ],
      [
        "statut",
        "varchar",
        "否",
        "固定值 -1%2C1",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "members"
  },
  "F0012": {
    "code": "F0012",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "F",
    "modName": "会员",
    "ui": "adherents/subscription/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "members",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "F0013": {
    "code": "F0013",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "新建",
    "mod": "F",
    "modName": "会员",
    "ui": "adherents/type.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "setup",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 setup",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": null
  },
  "F0014": {
    "code": "F0014",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "F",
    "modName": "会员",
    "ui": "adherents/type.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "setup",
      "mainmenu": "members"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 setup",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 members",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "G0001": {
    "code": "G0001",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "新物料清单",
    "mod": "G",
    "modName": "生产",
    "rest": "/api/index.php/boms",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "bom/bom_card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "bom"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 bom",
        "来源上下文参数"
      ],
      [
        "label",
        "varchar",
        "是",
        "最长 255 字符",
        "标签/名称"
      ],
      [
        "qty",
        "varchar",
        "是",
        "—",
        "数量"
      ],
      [
        "durationhour",
        "number",
        "否",
        "数值",
        "描述"
      ],
      [
        "durationmin",
        "number",
        "否",
        "数值",
        "描述"
      ],
      [
        "bomtype",
        "enum",
        "否",
        "3 个可选项",
        "—"
      ],
      [
        "fk_product",
        "enum",
        "是",
        "3 个可选项",
        "产品"
      ],
      [
        "description",
        "text",
        "是",
        "—",
        "描述"
      ],
      [
        "fk_warehouse",
        "enum",
        "否",
        "2 个可选项",
        "生产仓库"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "boms"
  },
  "G0003": {
    "code": "G0003",
    "cover": "ui",
    "desc": "操作入口",
    "sub": "新制造订单",
    "mod": "G",
    "modName": "生产",
    "ui": "mrp/mo_card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "mrp"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 mrp",
        "来源上下文参数"
      ],
      [
        "qty",
        "varchar",
        "是",
        "—",
        "待生产数量"
      ],
      [
        "label",
        "varchar",
        "是",
        "最长 255 字符",
        "标签/名称"
      ],
      [
        "date_start_planned",
        "varchar",
        "否",
        "最长 11 字符",
        "计划开始日期"
      ],
      [
        "date_end_planned",
        "varchar",
        "否",
        "最长 11 字符",
        "计划结束日期"
      ],
      [
        "fk_bom",
        "enum",
        "否",
        "1 个可选项",
        "物料清单"
      ],
      [
        "mrptype",
        "enum",
        "否",
        "3 个可选项",
        "—"
      ],
      [
        "fk_product",
        "enum",
        "是",
        "3 个可选项",
        "产品"
      ],
      [
        "fk_soc",
        "enum",
        "是",
        "6 个可选项",
        "第三方（合作方）"
      ],
      [
        "fk_project",
        "enum",
        "否",
        "1 个可选项",
        "项目"
      ],
      [
        "fk_warehouse",
        "enum",
        "否",
        "2 个可选项",
        "生产仓库"
      ],
      [
        "date_start_plannedhour",
        "enum",
        "否",
        "24 个可选项",
        "—"
      ],
      [
        "date_start_plannedmin",
        "enum",
        "否",
        "60 个可选项",
        "—"
      ],
      [
        "date_end_plannedhour",
        "enum",
        "否",
        "24 个可选项",
        "计划结束日期"
      ],
      [
        "date_end_plannedmin",
        "enum",
        "否",
        "60 个可选项",
        "—"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": null
  },
  "G0002": {
    "code": "G0002",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "G",
    "modName": "生产",
    "rest": "/api/index.php/boms",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "bom/bom_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "bom"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 bom",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "boms"
  },
  "G0004": {
    "code": "G0004",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "G",
    "modName": "生产",
    "ui": "mrp/mo_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "mrp"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 mrp",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "G0005": {
    "code": "G0005",
    "cover": "none",
    "desc": "操作入口",
    "sub": "New workstation",
    "mod": "G",
    "modName": "生产",
    "ui": "workstation/workstation_card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "36",
      "mainmenu": "mrp",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 36",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 mrp",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ],
      [
        "ref",
        "varchar",
        "是",
        "最长 128 字符",
        "编号 Ref."
      ],
      [
        "label",
        "varchar",
        "是",
        "最长 255 字符",
        "标签/名称"
      ],
      [
        "nb_operators_required",
        "varchar",
        "是",
        "—",
        "所需操作工人数"
      ],
      [
        "thm_operator_estimated",
        "varchar",
        "否",
        "—",
        "预估人工工时"
      ],
      [
        "thm_machine_estimated",
        "varchar",
        "否",
        "—",
        "预估机器工时"
      ],
      [
        "type",
        "enum",
        "否",
        "4 个可选项",
        "—"
      ],
      [
        "status",
        "enum",
        "否",
        "3 个可选项",
        "—"
      ],
      [
        "groups[]",
        "enum",
        "否",
        "1 个可选项",
        "用户组"
      ],
      [
        "resources[]",
        "enum",
        "否",
        "—",
        "机器"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": null
  },
  "G0006": {
    "code": "G0006",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "G",
    "modName": "生产",
    "ui": "workstation/workstation_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "37",
      "mainmenu": "mrp",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 37",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 mrp",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "G0007": {
    "code": "G0007",
    "cover": "ok",
    "desc": "卡片页动作：变更",
    "sub": "物料清单 BOM·变更",
    "mod": "G",
    "modName": "生产",
    "rest": "/api/index.php/boms/{id}",
    "restMethod": "PUT",
    "auth": "DOLAPIKEY",
    "ui": "bom/bom_card.php",
    "action": "edit",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：edit",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "label",
        "varchar",
        "是",
        "最长 255 字符",
        "标签/名称"
      ],
      [
        "qty",
        "varchar",
        "是",
        "—",
        "数量"
      ],
      [
        "durationhour",
        "number",
        "否",
        "数值",
        "描述"
      ],
      [
        "durationmin",
        "number",
        "否",
        "数值",
        "描述"
      ],
      [
        "bomtype",
        "enum",
        "否",
        "3 个可选项",
        "—"
      ],
      [
        "fk_product",
        "enum",
        "是",
        "3 个可选项",
        "产品"
      ],
      [
        "description",
        "text",
        "是",
        "—",
        "描述"
      ],
      [
        "fk_warehouse",
        "enum",
        "否",
        "2 个可选项",
        "生产仓库"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "boms"
  },
  "G0008": {
    "code": "G0008",
    "cover": "ui",
    "desc": "卡片页动作：复制",
    "sub": "物料清单 BOM·复制",
    "mod": "G",
    "modName": "生产",
    "ui": "bom/bom_card.php",
    "action": "clone",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：clone",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "boms"
  },
  "G0009": {
    "code": "G0009",
    "cover": "ok",
    "desc": "卡片页动作：删除",
    "sub": "物料清单 BOM·删除",
    "mod": "G",
    "modName": "生产",
    "rest": "/api/index.php/boms/{id}",
    "restMethod": "DELETE",
    "auth": "DOLAPIKEY",
    "ui": "bom/bom_card.php",
    "action": "delete",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：delete",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "boms"
  },
  "G0010": {
    "code": "G0010",
    "cover": "partial",
    "desc": "卡片页动作：添加",
    "sub": "物料清单 BOM·添加",
    "mod": "G",
    "modName": "生产",
    "ui": "bom/bom_card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "boms"
  },
  "G0011": {
    "code": "G0011",
    "cover": "ui",
    "desc": "卡片页动作：变更",
    "sub": "制造订单·变更",
    "mod": "G",
    "modName": "生产",
    "ui": "mrp/mo_card.php",
    "action": "edit",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：edit",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "qty",
        "varchar",
        "是",
        "—",
        "待生产数量"
      ],
      [
        "label",
        "varchar",
        "是",
        "最长 255 字符",
        "标签/名称"
      ],
      [
        "date_start_planned",
        "varchar",
        "否",
        "最长 11 字符",
        "计划开始日期"
      ],
      [
        "date_end_planned",
        "varchar",
        "否",
        "最长 11 字符",
        "计划结束日期"
      ],
      [
        "fk_bom",
        "enum",
        "否",
        "1 个可选项",
        "物料清单"
      ],
      [
        "mrptype",
        "enum",
        "否",
        "3 个可选项",
        "—"
      ],
      [
        "fk_product",
        "enum",
        "是",
        "3 个可选项",
        "产品"
      ],
      [
        "fk_soc",
        "enum",
        "是",
        "6 个可选项",
        "第三方（合作方）"
      ],
      [
        "fk_project",
        "enum",
        "否",
        "1 个可选项",
        "项目"
      ],
      [
        "fk_warehouse",
        "enum",
        "否",
        "2 个可选项",
        "生产仓库"
      ],
      [
        "date_start_plannedhour",
        "enum",
        "否",
        "24 个可选项",
        "—"
      ],
      [
        "date_start_plannedmin",
        "enum",
        "否",
        "60 个可选项",
        "—"
      ],
      [
        "date_end_plannedhour",
        "enum",
        "否",
        "24 个可选项",
        "计划结束日期"
      ],
      [
        "date_end_plannedmin",
        "enum",
        "否",
        "60 个可选项",
        "—"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": null
  },
  "G0012": {
    "code": "G0012",
    "cover": "ui",
    "desc": "卡片页动作：验证",
    "sub": "制造订单·验证",
    "mod": "G",
    "modName": "生产",
    "ui": "mrp/mo_card.php",
    "action": "validate",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：validate",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "G0013": {
    "code": "G0013",
    "cover": "ui",
    "desc": "卡片页动作：复制",
    "sub": "制造订单·复制",
    "mod": "G",
    "modName": "生产",
    "ui": "mrp/mo_card.php",
    "action": "clone",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：clone",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "G0014": {
    "code": "G0014",
    "cover": "ui",
    "desc": "卡片页动作：删除",
    "sub": "制造订单·删除",
    "mod": "G",
    "modName": "生产",
    "ui": "mrp/mo_card.php",
    "action": "delete",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：delete",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "G0015": {
    "code": "G0015",
    "cover": "partial",
    "desc": "卡片页动作：生成",
    "sub": "制造订单·生成",
    "mod": "G",
    "modName": "生产",
    "ui": "mrp/mo_card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": null
  },
  "H0001": {
    "code": "H0001",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建商机或项目",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/projects",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "projet/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "projects",
      "search_project_user": "",
      "mainmenu": "project"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 projects",
        "来源上下文参数"
      ],
      [
        "search_project_user",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 project",
        "来源上下文参数"
      ],
      [
        "ref",
        "varchar",
        "是",
        "—",
        "编号 Ref."
      ],
      [
        "title",
        "varchar",
        "是",
        "—",
        "标签/名称"
      ],
      [
        "usage_opportunity",
        "boolean",
        "是",
        "勾选=是",
        "用途"
      ],
      [
        "usage_task",
        "boolean",
        "否",
        "勾选=是",
        "用途"
      ],
      [
        "usage_bill_time",
        "boolean",
        "否",
        "勾选=是",
        "—"
      ],
      [
        "usage_organize_event",
        "boolean",
        "否",
        "勾选=是",
        "—"
      ],
      [
        "opp_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "opp_amount",
        "varchar",
        "否",
        "—",
        "商机金额"
      ],
      [
        "budget_amount",
        "varchar",
        "否",
        "—",
        "预算"
      ],
      [
        "projectstart",
        "varchar",
        "否",
        "最长 11 字符",
        "日期（项目）"
      ],
      [
        "projectend",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "date_start_event",
        "varchar",
        "否",
        "最长 11 字符",
        "日期（事件）"
      ],
      [
        "date_end_event",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "location",
        "varchar",
        "否",
        "—",
        "位置"
      ],
      [
        "socid",
        "enum",
        "否",
        "6 个可选项",
        "第三方（合作方）"
      ],
      [
        "opp_status",
        "enum",
        "是",
        "8 个可选项",
        "商机状态"
      ],
      [
        "date_start_eventhour",
        "enum",
        "否",
        "25 个可选项",
        "日期（事件）"
      ],
      [
        "date_start_eventmin",
        "enum",
        "否",
        "61 个可选项",
        "—"
      ],
      [
        "date_end_eventhour",
        "enum",
        "否",
        "25 个可选项",
        "—"
      ],
      [
        "date_end_eventmin",
        "enum",
        "否",
        "61 个可选项",
        "—"
      ],
      [
        "description",
        "text",
        "否",
        "—",
        "描述"
      ],
      [
        "public",
        "enum",
        "否",
        "2 个可选项",
        "可见性"
      ],
      [
        "typeofcontact",
        "enum",
        "否",
        "2 个可选项",
        "将本人设为该类型联系人"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "projects"
  },
  "H0002": {
    "code": "H0002",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/projects",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "projet/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "projects"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 projects",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "projects"
  },
  "H0003": {
    "code": "H0003",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "打开的商机清单",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/projects",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "projet/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "project",
      "leftmenu": "list",
      "search_usage_opportunity": "1",
      "search_status": "99",
      "search_opp_status": "openedopp",
      "contextpage": "lead"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 project",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 list",
        "来源上下文参数"
      ],
      [
        "search_usage_opportunity",
        "varchar",
        "否",
        "固定值 1",
        "来源上下文参数"
      ],
      [
        "search_status",
        "varchar",
        "否",
        "固定值 99",
        "来源上下文参数"
      ],
      [
        "search_opp_status",
        "varchar",
        "否",
        "固定值 openedopp",
        "来源上下文参数"
      ],
      [
        "contextpage",
        "varchar",
        "否",
        "固定值 lead",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "projects"
  },
  "H0004": {
    "code": "H0004",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "打开的项目清单",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/projects",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "projet/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "project",
      "leftmenu": "list",
      "search_opp_status": "notopenedopp",
      "search_status": "99",
      "contextpage": "project"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 project",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 list",
        "来源上下文参数"
      ],
      [
        "search_opp_status",
        "varchar",
        "否",
        "固定值 notopenedopp",
        "来源上下文参数"
      ],
      [
        "search_status",
        "varchar",
        "否",
        "固定值 99",
        "来源上下文参数"
      ],
      [
        "contextpage",
        "varchar",
        "否",
        "固定值 project",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "projects"
  },
  "H0013": {
    "code": "H0013",
    "cover": "ui",
    "desc": "卡片页动作：发送电子邮件",
    "sub": "项目·发送电子邮件",
    "mod": "H",
    "modName": "项目",
    "ui": "projet/card.php",
    "action": "presend",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：presend",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "projects"
  },
  "H0014": {
    "code": "H0014",
    "cover": "ok",
    "desc": "卡片页动作：变更",
    "sub": "项目·变更",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/projects/{id}",
    "restMethod": "PUT",
    "auth": "DOLAPIKEY",
    "ui": "projet/card.php",
    "action": "edit",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：edit",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "ref",
        "varchar",
        "是",
        "—",
        "编号 Ref."
      ],
      [
        "title",
        "varchar",
        "是",
        "—",
        "标签/名称"
      ],
      [
        "usage_opportunity",
        "boolean",
        "是",
        "勾选=是",
        "用途"
      ],
      [
        "usage_task",
        "boolean",
        "否",
        "勾选=是",
        "用途"
      ],
      [
        "usage_bill_time",
        "boolean",
        "否",
        "勾选=是",
        "—"
      ],
      [
        "usage_organize_event",
        "boolean",
        "否",
        "勾选=是",
        "—"
      ],
      [
        "opp_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "opp_amount",
        "varchar",
        "否",
        "—",
        "商机金额"
      ],
      [
        "budget_amount",
        "varchar",
        "否",
        "—",
        "预算"
      ],
      [
        "projectstart",
        "varchar",
        "否",
        "最长 11 字符",
        "日期（项目）"
      ],
      [
        "projectend",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "date_start_event",
        "varchar",
        "否",
        "最长 11 字符",
        "日期（事件）"
      ],
      [
        "date_end_event",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "location",
        "varchar",
        "否",
        "—",
        "位置"
      ],
      [
        "socid",
        "enum",
        "否",
        "6 个可选项",
        "第三方（合作方）"
      ],
      [
        "opp_status",
        "enum",
        "是",
        "8 个可选项",
        "商机状态"
      ],
      [
        "date_start_eventhour",
        "enum",
        "否",
        "25 个可选项",
        "日期（事件）"
      ],
      [
        "date_start_eventmin",
        "enum",
        "否",
        "61 个可选项",
        "—"
      ],
      [
        "date_end_eventhour",
        "enum",
        "否",
        "25 个可选项",
        "—"
      ],
      [
        "date_end_eventmin",
        "enum",
        "否",
        "61 个可选项",
        "—"
      ],
      [
        "description",
        "text",
        "否",
        "—",
        "描述"
      ],
      [
        "public",
        "enum",
        "否",
        "2 个可选项",
        "可见性"
      ],
      [
        "typeofcontact",
        "enum",
        "否",
        "2 个可选项",
        "将本人设为该类型联系人"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "projects"
  },
  "H0015": {
    "code": "H0015",
    "cover": "ok",
    "desc": "卡片页动作：验证",
    "sub": "项目·验证",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/projects/{id}/validate",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "projet/card.php",
    "action": "confirm_validate",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：confirm_validate",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "projects",
    "stateAction": "validate"
  },
  "H0016": {
    "code": "H0016",
    "cover": "ui",
    "desc": "卡片页动作：创建",
    "sub": "项目·创建",
    "mod": "H",
    "modName": "项目",
    "ui": "projet/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "projects"
  },
  "H0017": {
    "code": "H0017",
    "cover": "partial",
    "desc": "卡片页动作：创建询价申请",
    "sub": "项目·创建询价申请",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/supplierProposals",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "supplier_proposal/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "projectid": "{id}",
      "backtopage": "/projet/card.php?id={id}"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "projectid",
        "varchar",
        "否",
        "固定值 {id}",
        "来源上下文参数"
      ],
      [
        "backtopage",
        "varchar",
        "否",
        "固定值 /projet/card.php?id={id}",
        "来源上下文参数"
      ],
      [
        "cond_reglement_id_deposit_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "liv_",
        "varchar",
        "否",
        "最长 11 字符",
        "交付日期"
      ],
      [
        "socid",
        "enum",
        "是",
        "3 个可选项",
        "供应商"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "shipping_method_id",
        "enum",
        "否",
        "4 个可选项",
        "运输方式"
      ],
      [
        "model",
        "enum",
        "否",
        "2 个可选项",
        "默认单据模板"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "1 个可选项",
        "币种"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "supplierProposals"
  },
  "H0018": {
    "code": "H0018",
    "cover": "partial",
    "desc": "卡片页动作：创建采购订单",
    "sub": "项目·创建采购订单",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/supplierOrders",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "fourn/commande/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "projectid": "{id}",
      "backtopage": "/projet/card.php?id={id}"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "projectid",
        "varchar",
        "否",
        "固定值 {id}",
        "来源上下文参数"
      ],
      [
        "backtopage",
        "varchar",
        "否",
        "固定值 /projet/card.php?id={id}",
        "来源上下文参数"
      ],
      [
        "origin",
        "hidden",
        "否",
        "隐藏字段",
        "新建采购订单"
      ],
      [
        "originid",
        "hidden",
        "否",
        "隐藏字段",
        "新建采购订单"
      ],
      [
        "cond_reglement_id_deposit_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "liv_",
        "varchar",
        "否",
        "最长 11 字符",
        "计划交付日期"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "socid",
        "enum",
        "是",
        "3 个可选项",
        "供应商"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "incoterm_id",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "1 个可选项",
        "币种"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "supplierOrders"
  },
  "H0019": {
    "code": "H0019",
    "cover": "partial",
    "desc": "卡片页动作：创建供应商发票",
    "sub": "项目·创建供应商发票",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/supplierInvoices",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "fourn/facture/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "projectid": "{id}",
      "backtopage": "/projet/card.php?id={id}"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "projectid",
        "varchar",
        "否",
        "固定值 {id}",
        "来源上下文参数"
      ],
      [
        "backtopage",
        "varchar",
        "否",
        "固定值 /projet/card.php?id={id}",
        "来源上下文参数"
      ],
      [
        "origin",
        "hidden",
        "否",
        "隐藏字段",
        "新建供应商发票"
      ],
      [
        "originid",
        "hidden",
        "否",
        "隐藏字段",
        "新建供应商发票"
      ],
      [
        "type",
        "enum",
        "是",
        "—",
        "类型"
      ],
      [
        "ref_supplier",
        "varchar",
        "是",
        "—",
        "—"
      ],
      [
        "label",
        "varchar",
        "是",
        "—",
        "标签/名称"
      ],
      [
        "re",
        "varchar",
        "是",
        "最长 11 字符",
        "发票日期"
      ],
      [
        "ech",
        "varchar",
        "否",
        "最长 11 字符",
        "付款到期日"
      ],
      [
        "location_incoterms",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "socid",
        "enum",
        "是",
        "3 个可选项",
        "供应商"
      ],
      [
        "cond_reglement_id",
        "enum",
        "否",
        "14 个可选项",
        "付款条件"
      ],
      [
        "mode_reglement_id",
        "enum",
        "否",
        "6 个可选项",
        "付款方式"
      ],
      [
        "fk_account",
        "enum",
        "否",
        "2 个可选项",
        "银行账户"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "incoterm_id",
        "enum",
        "否",
        "12 个可选项",
        "国际贸易术语"
      ],
      [
        "multicurrency_code",
        "enum",
        "否",
        "1 个可选项",
        "币种"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "supplierInvoices"
  },
  "H0020": {
    "code": "H0020",
    "cover": "partial",
    "desc": "卡片页动作：创建现场服务",
    "sub": "项目·创建现场服务",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/tickets",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "fichinter/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "projectid": "{id}",
      "socid": "",
      "backtopage": "/projet/card.php?id={id}"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "socid",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "projectid",
        "varchar",
        "否",
        "固定值 {id}",
        "来源上下文参数"
      ],
      [
        "backtopage",
        "varchar",
        "否",
        "固定值 /projet/card.php?id={id}",
        "来源上下文参数"
      ],
      [
        "socid",
        "hidden",
        "否",
        "隐藏字段",
        "新建现场服务"
      ],
      [
        "ref_client",
        "varchar",
        "是",
        "—",
        "客户参考号"
      ],
      [
        "description",
        "text",
        "否",
        "—",
        "描述"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "model",
        "enum",
        "否",
        "1 个可选项",
        "默认单据模板"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "tickets"
  },
  "H0021": {
    "code": "H0021",
    "cover": "partial",
    "desc": "卡片页动作：创建联系人",
    "sub": "项目·创建联系人",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/contacts",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "contact/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "socid": "{id}",
      "backtopage": "/societe/contact.php?socid={id}"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "socid",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "backtopage",
        "varchar",
        "否",
        "固定值 /societe/contact.php?socid={id}",
        "来源上下文参数"
      ],
      [
        "lastname",
        "varchar",
        "是",
        "最长 80 字符",
        "姓 / 名称"
      ],
      [
        "firstname",
        "varchar",
        "是",
        "最长 80 字符",
        "名"
      ],
      [
        "poste",
        "varchar",
        "否",
        "最长 255 字符",
        "职位"
      ],
      [
        "zipcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "town",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "email",
        "varchar",
        "否",
        "—",
        "邮箱"
      ],
      [
        "facebook",
        "varchar",
        "否",
        "最长 80 字符",
        "Facebook"
      ],
      [
        "linkedin",
        "varchar",
        "否",
        "最长 80 字符",
        "LinkedIn"
      ],
      [
        "mastodon",
        "varchar",
        "否",
        "最长 80 字符",
        "Mastodon"
      ],
      [
        "twitter",
        "varchar",
        "否",
        "最长 80 字符",
        "X-Twitter"
      ],
      [
        "whatsapp",
        "varchar",
        "否",
        "最长 80 字符",
        "WhatsApp"
      ],
      [
        "youtube",
        "varchar",
        "否",
        "最长 80 字符",
        "YouTube"
      ],
      [
        "birthday",
        "varchar",
        "否",
        "最长 11 字符",
        "出生日期"
      ],
      [
        "birthday_alert",
        "boolean",
        "否",
        "勾选=是",
        "预警阈值"
      ],
      [
        "socid",
        "enum",
        "否",
        "6 个可选项",
        "第三方（合作方）"
      ],
      [
        "address",
        "text",
        "否",
        "—",
        "地址"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "国家/地区"
      ],
      [
        "state_id",
        "enum",
        "否",
        "1 个可选项",
        "省/州"
      ],
      [
        "phone_pro_code",
        "enum",
        "否",
        "234 个可选项",
        "商务电话"
      ],
      [
        "phone_perso_code",
        "enum",
        "否",
        "234 个可选项",
        "私人电话"
      ],
      [
        "phone_mobile_code",
        "enum",
        "否",
        "234 个可选项",
        "手机"
      ],
      [
        "fax_code",
        "enum",
        "否",
        "234 个可选项",
        "传真"
      ],
      [
        "no_email",
        "enum",
        "否",
        "2 个可选项",
        "拒绝群发邮件"
      ],
      [
        "priv",
        "enum",
        "否",
        "2 个可选项",
        "可见性"
      ],
      [
        "contcats[]",
        "enum",
        "否",
        "—",
        "标签/分类"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "contacts"
  },
  "H0022": {
    "code": "H0022",
    "cover": "partial",
    "desc": "卡片页动作：创建费用报销单",
    "sub": "项目·创建费用报销单",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/expensereports",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "expensereport/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "projectid": "{id}",
      "socid": "",
      "backtopage": "/projet/card.php?id={id}"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "socid",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "projectid",
        "varchar",
        "否",
        "固定值 {id}",
        "来源上下文参数"
      ],
      [
        "backtopage",
        "varchar",
        "否",
        "固定值 /projet/card.php?id={id}",
        "来源上下文参数"
      ],
      [
        "date_debut",
        "varchar",
        "是",
        "最长 11 字符",
        "开始日期"
      ],
      [
        "date_fin",
        "varchar",
        "是",
        "最长 11 字符",
        "结束日期"
      ],
      [
        "fk_user_author",
        "enum",
        "是",
        "1 个可选项",
        "用户"
      ],
      [
        "fk_user_validator",
        "enum",
        "否",
        "2 个可选项",
        "审批人"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "expensereports"
  },
  "H0023": {
    "code": "H0023",
    "cover": "partial",
    "desc": "卡片页动作：新建捐献",
    "sub": "项目·新建捐献",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/donations",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "don/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {
      "projectid": "{id}",
      "socid": "",
      "backtopage": "/projet/card.php?id={id}"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "socid",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "projectid",
        "varchar",
        "否",
        "固定值 {id}",
        "来源上下文参数"
      ],
      [
        "backtopage",
        "varchar",
        "否",
        "固定值 /projet/card.php?id={id}",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "donations"
  },
  "H0024": {
    "code": "H0024",
    "cover": "ui",
    "desc": "卡片页动作：复制",
    "sub": "项目·复制",
    "mod": "H",
    "modName": "项目",
    "ui": "projet/card.php",
    "action": "clone",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：clone",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "projects"
  },
  "H0025": {
    "code": "H0025",
    "cover": "ok",
    "desc": "卡片页动作：删除",
    "sub": "项目·删除",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/projects/{id}",
    "restMethod": "DELETE",
    "auth": "DOLAPIKEY",
    "ui": "projet/card.php",
    "action": "delete",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：delete",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "projects"
  },
  "H0026": {
    "code": "H0026",
    "cover": "partial",
    "desc": "卡片页动作：生成",
    "sub": "项目·生成",
    "mod": "H",
    "modName": "项目",
    "ui": "comm/action/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "origin": "project",
      "originid": "{id}",
      "projectid": "{id}"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "origin",
        "varchar",
        "否",
        "固定值 project",
        "来源上下文参数"
      ],
      [
        "originid",
        "varchar",
        "否",
        "固定值 {id}",
        "来源上下文参数"
      ],
      [
        "projectid",
        "varchar",
        "否",
        "固定值 {id}",
        "来源上下文参数"
      ],
      [
        "label",
        "varchar",
        "是",
        "—",
        "标题"
      ],
      [
        "fullday",
        "boolean",
        "是",
        "勾选=是",
        "标题"
      ],
      [
        "ap",
        "varchar",
        "否",
        "最长 11 字符",
        "全天事件"
      ],
      [
        "p2",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "limit",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "location",
        "varchar",
        "否",
        "—",
        "位置"
      ],
      [
        "transparency",
        "boolean",
        "否",
        "勾选=是",
        "负责人"
      ],
      [
        "percentage",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "aphour",
        "enum",
        "否",
        "25 个可选项",
        "全天事件"
      ],
      [
        "apmin",
        "enum",
        "否",
        "61 个可选项",
        "—"
      ],
      [
        "p2hour",
        "enum",
        "否",
        "25 个可选项",
        "—"
      ],
      [
        "p2min",
        "enum",
        "否",
        "61 个可选项",
        "—"
      ],
      [
        "recurrulefreq",
        "enum",
        "否",
        "4 个可选项",
        "—"
      ],
      [
        "assignedtouser",
        "enum",
        "否",
        "4 个可选项",
        "—"
      ],
      [
        "assignedtoresource",
        "enum",
        "否",
        "1 个可选项",
        "资源"
      ],
      [
        "complete",
        "enum",
        "否",
        "4 个可选项",
        "状态/进度"
      ],
      [
        "socid",
        "enum",
        "否",
        "6 个可选项",
        "关联公司"
      ],
      [
        "socpeopleassigned[]",
        "enum",
        "否",
        "2 个可选项",
        "关联联系人"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "taskid",
        "enum",
        "否",
        "2 个可选项",
        "任务"
      ],
      [
        "note",
        "text",
        "否",
        "—",
        "描述"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": null
  },
  "H0005": {
    "code": "H0005",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "新建任务",
    "mod": "H",
    "modName": "项目",
    "ui": "projet/tasks.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "tasks"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 tasks",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": null
  },
  "H0006": {
    "code": "H0006",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "H",
    "modName": "项目",
    "ui": "projet/tasks/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "tasks"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 tasks",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "H0007": {
    "code": "H0007",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "H",
    "modName": "项目",
    "ui": "projet/tasks/time.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "tasks"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 tasks",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "H0008": {
    "code": "H0008",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/projects",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "projet/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "projects",
      "usage_organize_event": "1",
      "usage_opportunity": "0",
      "idmenu": "39"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 projects",
        "来源上下文参数"
      ],
      [
        "usage_organize_event",
        "varchar",
        "否",
        "固定值 1",
        "来源上下文参数"
      ],
      [
        "usage_opportunity",
        "varchar",
        "否",
        "固定值 0",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 39",
        "来源上下文参数"
      ],
      [
        "ref",
        "varchar",
        "是",
        "—",
        "编号 Ref."
      ],
      [
        "title",
        "varchar",
        "是",
        "—",
        "标签/名称"
      ],
      [
        "usage_opportunity",
        "boolean",
        "是",
        "勾选=是",
        "用途"
      ],
      [
        "usage_task",
        "boolean",
        "否",
        "勾选=是",
        "用途"
      ],
      [
        "usage_bill_time",
        "boolean",
        "否",
        "勾选=是",
        "—"
      ],
      [
        "usage_organize_event",
        "boolean",
        "否",
        "勾选=是",
        "—"
      ],
      [
        "opp_percent",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "opp_amount",
        "varchar",
        "否",
        "—",
        "商机金额"
      ],
      [
        "budget_amount",
        "varchar",
        "否",
        "—",
        "预算"
      ],
      [
        "projectstart",
        "varchar",
        "否",
        "最长 11 字符",
        "日期（项目）"
      ],
      [
        "projectend",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "date_start_event",
        "varchar",
        "否",
        "最长 11 字符",
        "日期（事件）"
      ],
      [
        "date_end_event",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "location",
        "varchar",
        "否",
        "—",
        "位置"
      ],
      [
        "socid",
        "enum",
        "否",
        "6 个可选项",
        "第三方（合作方）"
      ],
      [
        "opp_status",
        "enum",
        "是",
        "8 个可选项",
        "商机状态"
      ],
      [
        "date_start_eventhour",
        "enum",
        "否",
        "25 个可选项",
        "日期（事件）"
      ],
      [
        "date_start_eventmin",
        "enum",
        "否",
        "61 个可选项",
        "—"
      ],
      [
        "date_end_eventhour",
        "enum",
        "否",
        "25 个可选项",
        "—"
      ],
      [
        "date_end_eventmin",
        "enum",
        "否",
        "61 个可选项",
        "—"
      ],
      [
        "description",
        "text",
        "否",
        "—",
        "描述"
      ],
      [
        "public",
        "enum",
        "否",
        "2 个可选项",
        "可见性"
      ],
      [
        "typeofcontact",
        "enum",
        "否",
        "2 个可选项",
        "将本人设为该类型联系人"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "projects"
  },
  "H0009": {
    "code": "H0009",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "H",
    "modName": "项目",
    "rest": "/api/index.php/projects",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "projet/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "search_usage_event_organization": "1",
      "search_status": "99",
      "mainmenu": "project",
      "contextpage": "organizedevents",
      "idmenu": "40"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "search_usage_event_organization",
        "varchar",
        "否",
        "固定值 1",
        "来源上下文参数"
      ],
      [
        "search_status",
        "varchar",
        "否",
        "固定值 99",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 project",
        "来源上下文参数"
      ],
      [
        "contextpage",
        "varchar",
        "否",
        "固定值 organizedevents",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 40",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "projects"
  },
  "H0010": {
    "code": "H0010",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "新建",
    "mod": "H",
    "modName": "项目",
    "ui": "eventorganization/conferenceorbooth_card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "projects",
      "idmenu": "42"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 projects",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 42",
        "来源上下文参数"
      ],
      [
        "label",
        "varchar",
        "是",
        "最长 255 字符",
        "标签/名称"
      ],
      [
        "datep",
        "varchar",
        "否",
        "最长 11 字符",
        "开始日期"
      ],
      [
        "datep2",
        "varchar",
        "否",
        "最长 11 字符",
        "结束日期"
      ],
      [
        "fk_soc",
        "enum",
        "否",
        "6 个可选项",
        "第三方（合作方）"
      ],
      [
        "fk_project",
        "enum",
        "否",
        "1 个可选项",
        "项目"
      ],
      [
        "note",
        "text",
        "否",
        "—",
        "描述"
      ],
      [
        "fk_action",
        "enum",
        "否",
        "5 个可选项",
        "—"
      ],
      [
        "datephour",
        "enum",
        "否",
        "24 个可选项",
        "开始日期"
      ],
      [
        "datepmin",
        "enum",
        "否",
        "60 个可选项",
        "—"
      ],
      [
        "datep2hour",
        "enum",
        "否",
        "24 个可选项",
        "结束日期"
      ],
      [
        "datep2min",
        "enum",
        "否",
        "60 个可选项",
        "—"
      ],
      [
        "status",
        "enum",
        "否",
        "7 个可选项",
        "—"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": null
  },
  "H0011": {
    "code": "H0011",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "H",
    "modName": "项目",
    "ui": "eventorganization/conferenceorbooth_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "project",
      "idmenu": "43"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 project",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 43",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "H0012": {
    "code": "H0012",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "H",
    "modName": "项目",
    "ui": "eventorganization/conferenceorboothattendee_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "withproject": "0",
      "mainmenu": "project",
      "idmenu": "45"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "withproject",
        "varchar",
        "否",
        "固定值 0",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 project",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 45",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "I0001": {
    "code": "I0001",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建员工",
    "mod": "I",
    "modName": "人事",
    "rest": "/api/index.php/users",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "user/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "hrm",
      "leftmenu": "hrm",
      "employee": "1"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "employee",
        "varchar",
        "否",
        "固定值 1",
        "来源上下文参数"
      ],
      [
        "lastname",
        "varchar",
        "是",
        "—",
        "姓"
      ],
      [
        "firstname",
        "varchar",
        "是",
        "—",
        "名"
      ],
      [
        "login",
        "varchar",
        "是",
        "—",
        "登录名"
      ],
      [
        "employee",
        "boolean",
        "否",
        "勾选=是",
        "员工"
      ],
      [
        "datestartvalidity",
        "varchar",
        "否",
        "最长 11 字符",
        "权限有效期区间"
      ],
      [
        "dateendvalidity",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "password",
        "varchar",
        "是",
        "最长 128 字符",
        "密码"
      ],
      [
        "forcepasswordchange",
        "boolean",
        "是",
        "勾选=是",
        "密码"
      ],
      [
        "api_key",
        "varchar",
        "是",
        "最长 128 字符",
        "API 密钥"
      ],
      [
        "zipcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "town",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "office_phone",
        "varchar",
        "否",
        "—",
        "商务电话"
      ],
      [
        "user_mobile",
        "varchar",
        "否",
        "—",
        "手机"
      ],
      [
        "office_fax",
        "varchar",
        "否",
        "—",
        "传真"
      ],
      [
        "email",
        "varchar",
        "否",
        "—",
        "邮箱"
      ],
      [
        "facebook",
        "varchar",
        "否",
        "—",
        "Facebook"
      ],
      [
        "linkedin",
        "varchar",
        "否",
        "—",
        "LinkedIn"
      ],
      [
        "mastodon",
        "varchar",
        "否",
        "—",
        "Mastodon"
      ],
      [
        "twitter",
        "varchar",
        "否",
        "—",
        "X-Twitter"
      ],
      [
        "whatsapp",
        "varchar",
        "否",
        "—",
        "WhatsApp"
      ],
      [
        "youtube",
        "varchar",
        "否",
        "—",
        "YouTube"
      ],
      [
        "color",
        "varchar",
        "否",
        "最长 7 字符",
        "—"
      ],
      [
        "job",
        "varchar",
        "否",
        "—",
        "职位"
      ],
      [
        "thm",
        "varchar",
        "否",
        "—",
        "职位"
      ],
      [
        "tjm",
        "varchar",
        "否",
        "—",
        "金额"
      ],
      [
        "salary",
        "varchar",
        "否",
        "—",
        "薪资"
      ],
      [
        "weeklyhours",
        "varchar",
        "否",
        "—",
        "每周工时"
      ],
      [
        "dateemployment",
        "varchar",
        "否",
        "最长 11 字符",
        "入职日期"
      ],
      [
        "dateemploymentend",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "dateofbirth",
        "varchar",
        "否",
        "最长 11 字符",
        "出生日期"
      ],
      [
        "admin",
        "enum",
        "否",
        "2 个可选项",
        "登录名"
      ],
      [
        "gender",
        "enum",
        "否",
        "4 个可选项",
        "性别"
      ],
      [
        "fk_user",
        "enum",
        "否",
        "4 个可选项",
        "上级主管"
      ],
      [
        "fk_user_expense_validator",
        "enum",
        "否",
        "4 个可选项",
        "—"
      ],
      [
        "fk_user_holiday_validator",
        "enum",
        "否",
        "4 个可选项",
        "—"
      ],
      [
        "address",
        "text",
        "否",
        "—",
        "地址"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "国家/地区"
      ],
      [
        "state_id",
        "enum",
        "否",
        "1064 个可选项",
        "省/州"
      ],
      [
        "usercats[]",
        "enum",
        "否",
        "—",
        "标签/分类"
      ],
      [
        "signature",
        "text",
        "否",
        "—",
        "签名"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "users"
  },
  "I0002": {
    "code": "I0002",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "I",
    "modName": "人事",
    "rest": "/api/index.php/users",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "user/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "hrm",
      "leftmenu": "hrm",
      "contextpage": "employeelist"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "contextpage",
        "varchar",
        "否",
        "固定值 employeelist",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "users"
  },
  "I0003": {
    "code": "I0003",
    "cover": "none",
    "desc": "操作入口",
    "sub": "技能",
    "mod": "I",
    "modName": "人事",
    "ui": "hrm/skill_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "hrm",
      "leftmenu": "hrm_sm"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 hrm_sm",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "I0004": {
    "code": "I0004",
    "cover": "none",
    "desc": "操作入口",
    "sub": "职位简介",
    "mod": "I",
    "modName": "人事",
    "ui": "hrm/job_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "hrm",
      "leftmenu": "hrm_sm"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 hrm_sm",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "I0005": {
    "code": "I0005",
    "cover": "none",
    "desc": "操作入口",
    "sub": "员工职位",
    "mod": "I",
    "modName": "人事",
    "ui": "hrm/position_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "hrm",
      "leftmenu": "hrm_sm"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 hrm_sm",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "I0006": {
    "code": "I0006",
    "cover": "none",
    "desc": "操作入口",
    "sub": "能力评估",
    "mod": "I",
    "modName": "人事",
    "ui": "hrm/evaluation_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "hrm",
      "leftmenu": "hrm_sm"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 hrm_sm",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "I0007": {
    "code": "I0007",
    "cover": "none",
    "desc": "操作入口",
    "sub": "技能对比",
    "mod": "I",
    "modName": "人事",
    "ui": "hrm/compare.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "hrm",
      "leftmenu": "hrm_sm"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 hrm_sm",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "I0008": {
    "code": "I0008",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建",
    "mod": "I",
    "modName": "人事",
    "rest": "/api/index.php/holidays",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "holiday/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "hrm",
      "leftmenu": "holiday"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 holiday",
        "来源上下文参数"
      ],
      [
        "date_debut_",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "date_fin_",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "fuserid",
        "enum",
        "是",
        "3 个可选项",
        "用户"
      ],
      [
        "type",
        "enum",
        "是",
        "3 个可选项",
        "类型"
      ],
      [
        "starthalfday",
        "enum",
        "否",
        "2 个可选项",
        "—"
      ],
      [
        "endhalfday",
        "enum",
        "否",
        "2 个可选项",
        "—"
      ],
      [
        "valideur",
        "enum",
        "是",
        "2 个可选项",
        "审批人"
      ],
      [
        "description",
        "text",
        "否",
        "—",
        "描述"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "holidays"
  },
  "I0009": {
    "code": "I0009",
    "cover": "none",
    "desc": "操作入口",
    "sub": "New collective leave",
    "mod": "I",
    "modName": "人事",
    "ui": "holiday/card_group.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "hrm",
      "leftmenu": "holiday"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 holiday",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": null
  },
  "I0010": {
    "code": "I0010",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "I",
    "modName": "人事",
    "rest": "/api/index.php/holidays",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "holiday/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "hrm",
      "leftmenu": "holiday"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 holiday",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "holidays"
  },
  "I0011": {
    "code": "I0011",
    "cover": "none",
    "desc": "查询 / 报表",
    "sub": "假期余额",
    "mod": "I",
    "modName": "人事",
    "ui": "holiday/define_holiday.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "hrm",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "I0012": {
    "code": "I0012",
    "cover": "none",
    "desc": "查询 / 报表",
    "sub": "月结单",
    "mod": "I",
    "modName": "人事",
    "ui": "holiday/month_report.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "hrm",
      "leftmenu": "holiday"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 holiday",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "I0013": {
    "code": "I0013",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "查看变更日志",
    "mod": "I",
    "modName": "人事",
    "ui": "holiday/view_log.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "hrm",
      "leftmenu": "holiday"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 holiday",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "I0021": {
    "code": "I0021",
    "cover": "ok",
    "desc": "卡片页动作：编辑",
    "sub": "休假·编辑",
    "mod": "I",
    "modName": "人事",
    "rest": "/api/index.php/holidays/{id}",
    "restMethod": "PUT",
    "auth": "DOLAPIKEY",
    "ui": "holiday/card.php",
    "action": "edit",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：edit",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "date_debut_",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "date_fin_",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "fuserid",
        "enum",
        "是",
        "3 个可选项",
        "用户"
      ],
      [
        "type",
        "enum",
        "是",
        "3 个可选项",
        "类型"
      ],
      [
        "starthalfday",
        "enum",
        "否",
        "2 个可选项",
        "—"
      ],
      [
        "endhalfday",
        "enum",
        "否",
        "2 个可选项",
        "—"
      ],
      [
        "valideur",
        "enum",
        "是",
        "2 个可选项",
        "审批人"
      ],
      [
        "description",
        "text",
        "否",
        "—",
        "描述"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "holidays"
  },
  "I0022": {
    "code": "I0022",
    "cover": "partial",
    "desc": "卡片页动作：验证",
    "sub": "休假·验证",
    "mod": "I",
    "modName": "人事",
    "ui": "holiday/card.php",
    "action": "sendToValidate",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：sendToValidate",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "holidays"
  },
  "I0023": {
    "code": "I0023",
    "cover": "ok",
    "desc": "卡片页动作：删除",
    "sub": "休假·删除",
    "mod": "I",
    "modName": "人事",
    "rest": "/api/index.php/holidays/{id}",
    "restMethod": "DELETE",
    "auth": "DOLAPIKEY",
    "ui": "holiday/card.php",
    "action": "delete",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：delete",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "holidays"
  },
  "I0014": {
    "code": "I0014",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建",
    "mod": "I",
    "modName": "人事",
    "rest": "/api/index.php/expensereports",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "expensereport/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "expensereport",
      "mainmenu": "hrm"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 expensereport",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "date_debut",
        "varchar",
        "是",
        "最长 11 字符",
        "开始日期"
      ],
      [
        "date_fin",
        "varchar",
        "是",
        "最长 11 字符",
        "结束日期"
      ],
      [
        "fk_user_author",
        "enum",
        "是",
        "1 个可选项",
        "用户"
      ],
      [
        "fk_user_validator",
        "enum",
        "否",
        "2 个可选项",
        "审批人"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "expensereports"
  },
  "I0016": {
    "code": "I0016",
    "cover": "ui",
    "desc": "收付款",
    "sub": "付款",
    "mod": "I",
    "modName": "人事",
    "ui": "expensereport/payment/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "expensereport_payments",
      "mainmenu": "hrm"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 expensereport_payments",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "I0015": {
    "code": "I0015",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "I",
    "modName": "人事",
    "rest": "/api/index.php/expensereports",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "expensereport/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "expensereport",
      "mainmenu": "hrm"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 expensereport",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "expensereports"
  },
  "I0024": {
    "code": "I0024",
    "cover": "ok",
    "desc": "卡片页动作：变更",
    "sub": "费用报销·变更",
    "mod": "I",
    "modName": "人事",
    "rest": "/api/index.php/expensereports/{id}",
    "restMethod": "PUT",
    "auth": "DOLAPIKEY",
    "ui": "expensereport/card.php",
    "action": "edit",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：edit",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "date_debut",
        "varchar",
        "是",
        "最长 11 字符",
        "开始日期"
      ],
      [
        "date_fin",
        "varchar",
        "是",
        "最长 11 字符",
        "结束日期"
      ],
      [
        "fk_user_author",
        "enum",
        "是",
        "1 个可选项",
        "用户"
      ],
      [
        "fk_user_validator",
        "enum",
        "否",
        "2 个可选项",
        "审批人"
      ],
      [
        "note_public",
        "text",
        "否",
        "—",
        "公开备注"
      ],
      [
        "note_private",
        "text",
        "否",
        "—",
        "内部备注"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "expensereports"
  },
  "I0025": {
    "code": "I0025",
    "cover": "ui",
    "desc": "卡片页动作：复制",
    "sub": "费用报销·复制",
    "mod": "I",
    "modName": "人事",
    "ui": "expensereport/card.php",
    "action": "clone",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：clone",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "expensereports"
  },
  "I0026": {
    "code": "I0026",
    "cover": "ok",
    "desc": "卡片页动作：删除",
    "sub": "费用报销·删除",
    "mod": "I",
    "modName": "人事",
    "rest": "/api/index.php/expensereports/{id}",
    "restMethod": "DELETE",
    "auth": "DOLAPIKEY",
    "ui": "expensereport/card.php",
    "action": "delete",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：delete",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "expensereports"
  },
  "I0027": {
    "code": "I0027",
    "cover": "partial",
    "desc": "卡片页动作：上传",
    "sub": "费用报销·上传",
    "mod": "I",
    "modName": "人事",
    "ui": "expensereport/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "expensereports"
  },
  "I0028": {
    "code": "I0028",
    "cover": "partial",
    "desc": "卡片页动作：添加",
    "sub": "费用报销·添加",
    "mod": "I",
    "modName": "人事",
    "ui": "expensereport/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "expensereports"
  },
  "I0029": {
    "code": "I0029",
    "cover": "partial",
    "desc": "卡片页动作：生成",
    "sub": "费用报销·生成",
    "mod": "I",
    "modName": "人事",
    "ui": "expensereport/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "expensereports"
  },
  "I0017": {
    "code": "I0017",
    "cover": "ui",
    "desc": "操作入口",
    "sub": "新工作岗位",
    "mod": "I",
    "modName": "人事",
    "ui": "recruitment/recruitmentjobposition_card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "2",
      "mainmenu": "hrm",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 2",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ],
      [
        "label",
        "varchar",
        "是",
        "最长 255 字符",
        "职位名称"
      ],
      [
        "qty",
        "varchar",
        "是",
        "—",
        "预计招聘人数"
      ],
      [
        "email_recruiter",
        "varchar",
        "否",
        "最长 255 字符",
        "招聘负责人邮箱"
      ],
      [
        "date_planned",
        "varchar",
        "否",
        "最长 11 字符",
        "预计日期"
      ],
      [
        "remuneration_suggested",
        "varchar",
        "否",
        "最长 255 字符",
        "薪资"
      ],
      [
        "fk_user_recruiter",
        "enum",
        "是",
        "4 个可选项",
        "招聘负责人"
      ],
      [
        "fk_user_supervisor",
        "enum",
        "否",
        "4 个可选项",
        "未来上级"
      ],
      [
        "fk_establishment",
        "enum",
        "否",
        "1 个可选项",
        "成立日期"
      ],
      [
        "fk_soc",
        "enum",
        "否",
        "6 个可选项",
        "工作地点"
      ],
      [
        "description",
        "text",
        "否",
        "—",
        "描述"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": null
  },
  "I0019": {
    "code": "I0019",
    "cover": "ui",
    "desc": "操作入口",
    "sub": "新申请",
    "mod": "I",
    "modName": "人事",
    "ui": "recruitment/recruitmentcandidature_card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "4",
      "mainmenu": "hrm",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 4",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ],
      [
        "lastname",
        "varchar",
        "否",
        "最长 128 字符",
        "姓"
      ],
      [
        "firstname",
        "varchar",
        "否",
        "最长 128 字符",
        "名"
      ],
      [
        "email",
        "varchar",
        "是",
        "—",
        "邮箱"
      ],
      [
        "phone",
        "varchar",
        "是",
        "—",
        "电话"
      ],
      [
        "date_birth",
        "varchar",
        "否",
        "最长 11 字符",
        "出生日期"
      ],
      [
        "remuneration_requested",
        "varchar",
        "否",
        "—",
        "期望薪资"
      ],
      [
        "remuneration_proposed",
        "varchar",
        "否",
        "—",
        "提议薪资"
      ],
      [
        "fk_recruitmentjobposition",
        "enum",
        "否",
        "1 个可选项",
        "职位"
      ],
      [
        "description",
        "text",
        "否",
        "—",
        "描述"
      ],
      [
        "fk_user",
        "enum",
        "否",
        "4 个可选项",
        "员工"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": null
  },
  "I0018": {
    "code": "I0018",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "工作岗位清单",
    "mod": "I",
    "modName": "人事",
    "ui": "recruitment/recruitmentjobposition_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "3",
      "mainmenu": "hrm",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 3",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "I0020": {
    "code": "I0020",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "申请清单",
    "mod": "I",
    "modName": "人事",
    "ui": "recruitment/recruitmentcandidature_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "5",
      "mainmenu": "hrm",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 5",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 hrm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "J0001": {
    "code": "J0001",
    "cover": "none",
    "desc": "操作入口",
    "sub": "Manual directories",
    "mod": "J",
    "modName": "文档",
    "ui": "ecm/index.php",
    "action": "file_manager",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "ecm",
      "leftmenu": "ecm",
      "idmenu": "51"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：file_manager",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 ecm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 ecm",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 51",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "J0002": {
    "code": "J0002",
    "cover": "none",
    "desc": "操作入口",
    "sub": "Object directories",
    "mod": "J",
    "modName": "文档",
    "ui": "ecm/index_auto.php",
    "action": "file_manager",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "ecm",
      "leftmenu": "ecm",
      "idmenu": "52"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：file_manager",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 ecm",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 ecm",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 52",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0001": {
    "code": "K0001",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "新建事件",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "agenda",
      "leftmenu": "agenda",
      "idmenu": "14"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 14",
        "来源上下文参数"
      ],
      [
        "label",
        "varchar",
        "是",
        "—",
        "标题"
      ],
      [
        "fullday",
        "boolean",
        "是",
        "勾选=是",
        "标题"
      ],
      [
        "ap",
        "varchar",
        "否",
        "最长 11 字符",
        "全天事件"
      ],
      [
        "p2",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "limit",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "location",
        "varchar",
        "否",
        "—",
        "位置"
      ],
      [
        "transparency",
        "boolean",
        "否",
        "勾选=是",
        "负责人"
      ],
      [
        "percentage",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "aphour",
        "enum",
        "否",
        "25 个可选项",
        "全天事件"
      ],
      [
        "apmin",
        "enum",
        "否",
        "61 个可选项",
        "—"
      ],
      [
        "p2hour",
        "enum",
        "否",
        "25 个可选项",
        "—"
      ],
      [
        "p2min",
        "enum",
        "否",
        "61 个可选项",
        "—"
      ],
      [
        "recurrulefreq",
        "enum",
        "否",
        "4 个可选项",
        "—"
      ],
      [
        "assignedtouser",
        "enum",
        "否",
        "4 个可选项",
        "—"
      ],
      [
        "assignedtoresource",
        "enum",
        "否",
        "1 个可选项",
        "资源"
      ],
      [
        "complete",
        "enum",
        "否",
        "4 个可选项",
        "状态/进度"
      ],
      [
        "socid",
        "enum",
        "否",
        "6 个可选项",
        "关联公司"
      ],
      [
        "socpeopleassigned[]",
        "enum",
        "否",
        "2 个可选项",
        "关联联系人"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "taskid",
        "enum",
        "否",
        "2 个可选项",
        "任务"
      ],
      [
        "note",
        "text",
        "否",
        "—",
        "描述"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": null
  },
  "K0002": {
    "code": "K0002",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mode": "show_list",
      "mainmenu": "agenda",
      "leftmenu": "agenda",
      "idmenu": "20"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mode",
        "varchar",
        "否",
        "固定值 show_list",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 20",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0003": {
    "code": "K0003",
    "cover": "none",
    "desc": "操作入口",
    "sub": "我的未完成事件",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mode": "show_list",
      "mainmenu": "agenda",
      "leftmenu": "agenda",
      "status": "todo",
      "filter": "mine",
      "idmenu": "21"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mode",
        "varchar",
        "否",
        "固定值 show_list",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "status",
        "varchar",
        "否",
        "固定值 todo",
        "来源上下文参数"
      ],
      [
        "filter",
        "varchar",
        "否",
        "固定值 mine",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 21",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0004": {
    "code": "K0004",
    "cover": "none",
    "desc": "删除 / 关闭",
    "sub": "我的已终止事件",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/list.php",
    "action": "",
    "verb": "GET",
    "confirm": true,
    "params": {
      "mode": "show_list",
      "mainmenu": "agenda",
      "leftmenu": "agenda",
      "status": "done",
      "filter": "mine",
      "idmenu": "22"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mode",
        "varchar",
        "否",
        "固定值 show_list",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "status",
        "varchar",
        "否",
        "固定值 done",
        "来源上下文参数"
      ],
      [
        "filter",
        "varchar",
        "否",
        "固定值 mine",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 22",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0005": {
    "code": "K0005",
    "cover": "none",
    "desc": "操作入口",
    "sub": "所有未完成的事件",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mode": "show_list",
      "mainmenu": "agenda",
      "leftmenu": "agenda",
      "status": "todo",
      "filtert": "-1",
      "idmenu": "23"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mode",
        "varchar",
        "否",
        "固定值 show_list",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "status",
        "varchar",
        "否",
        "固定值 todo",
        "来源上下文参数"
      ],
      [
        "filtert",
        "varchar",
        "否",
        "固定值 -1",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 23",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0006": {
    "code": "K0006",
    "cover": "none",
    "desc": "删除 / 关闭",
    "sub": "所有已终止事件",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/list.php",
    "action": "",
    "verb": "GET",
    "confirm": true,
    "params": {
      "mode": "show_list",
      "mainmenu": "agenda",
      "leftmenu": "agenda",
      "status": "done",
      "filtert": "-1",
      "idmenu": "24"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mode",
        "varchar",
        "否",
        "固定值 show_list",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "status",
        "varchar",
        "否",
        "固定值 done",
        "来源上下文参数"
      ],
      [
        "filtert",
        "varchar",
        "否",
        "固定值 -1",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 24",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0007": {
    "code": "K0007",
    "cover": "none",
    "desc": "操作入口",
    "sub": "日历",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/index.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "agenda",
      "leftmenu": "agenda",
      "idmenu": "15"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 15",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0008": {
    "code": "K0008",
    "cover": "none",
    "desc": "操作入口",
    "sub": "我的未完成事件",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/index.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "agenda",
      "leftmenu": "agenda",
      "status": "todo",
      "filter": "mine",
      "idmenu": "16"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "status",
        "varchar",
        "否",
        "固定值 todo",
        "来源上下文参数"
      ],
      [
        "filter",
        "varchar",
        "否",
        "固定值 mine",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 16",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0009": {
    "code": "K0009",
    "cover": "none",
    "desc": "删除 / 关闭",
    "sub": "我的已终止事件",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/index.php",
    "action": "",
    "verb": "GET",
    "confirm": true,
    "params": {
      "mainmenu": "agenda",
      "leftmenu": "agenda",
      "status": "done",
      "filter": "mine",
      "idmenu": "17"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "status",
        "varchar",
        "否",
        "固定值 done",
        "来源上下文参数"
      ],
      [
        "filter",
        "varchar",
        "否",
        "固定值 mine",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 17",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0010": {
    "code": "K0010",
    "cover": "none",
    "desc": "操作入口",
    "sub": "所有未完成的事件",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/index.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "agenda",
      "leftmenu": "agenda",
      "status": "todo",
      "filtert": "-1",
      "idmenu": "18"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "status",
        "varchar",
        "否",
        "固定值 todo",
        "来源上下文参数"
      ],
      [
        "filtert",
        "varchar",
        "否",
        "固定值 -1",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 18",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0011": {
    "code": "K0011",
    "cover": "none",
    "desc": "删除 / 关闭",
    "sub": "所有已终止事件",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/index.php",
    "action": "",
    "verb": "GET",
    "confirm": true,
    "params": {
      "mainmenu": "agenda",
      "leftmenu": "agenda",
      "status": "done",
      "filtert": "-1",
      "idmenu": "19"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "status",
        "varchar",
        "否",
        "固定值 done",
        "来源上下文参数"
      ],
      [
        "filtert",
        "varchar",
        "否",
        "固定值 -1",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 19",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0012": {
    "code": "K0012",
    "cover": "none",
    "desc": "查询 / 报表",
    "sub": "报告",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/rapport/index.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mainmenu": "agenda",
      "leftmenu": "agenda",
      "idmenu": "25"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 25",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0015": {
    "code": "K0015",
    "cover": "ok",
    "desc": "卡片页动作：变更",
    "sub": "事件·变更",
    "mod": "K",
    "modName": "日程",
    "rest": "/api/index.php/agendaevents/{id}",
    "restMethod": "PUT",
    "auth": "DOLAPIKEY",
    "ui": "comm/action/card.php",
    "action": "edit",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：edit",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "label",
        "varchar",
        "是",
        "—",
        "标题"
      ],
      [
        "fullday",
        "boolean",
        "是",
        "勾选=是",
        "标题"
      ],
      [
        "ap",
        "varchar",
        "否",
        "最长 11 字符",
        "全天事件"
      ],
      [
        "p2",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "limit",
        "varchar",
        "否",
        "最长 11 字符",
        "—"
      ],
      [
        "location",
        "varchar",
        "否",
        "—",
        "位置"
      ],
      [
        "transparency",
        "boolean",
        "否",
        "勾选=是",
        "负责人"
      ],
      [
        "percentage",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "aphour",
        "enum",
        "否",
        "25 个可选项",
        "全天事件"
      ],
      [
        "apmin",
        "enum",
        "否",
        "61 个可选项",
        "—"
      ],
      [
        "p2hour",
        "enum",
        "否",
        "25 个可选项",
        "—"
      ],
      [
        "p2min",
        "enum",
        "否",
        "61 个可选项",
        "—"
      ],
      [
        "recurrulefreq",
        "enum",
        "否",
        "4 个可选项",
        "—"
      ],
      [
        "assignedtouser",
        "enum",
        "否",
        "4 个可选项",
        "—"
      ],
      [
        "assignedtoresource",
        "enum",
        "否",
        "1 个可选项",
        "资源"
      ],
      [
        "complete",
        "enum",
        "否",
        "4 个可选项",
        "状态/进度"
      ],
      [
        "socid",
        "enum",
        "否",
        "6 个可选项",
        "关联公司"
      ],
      [
        "socpeopleassigned[]",
        "enum",
        "否",
        "2 个可选项",
        "关联联系人"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ],
      [
        "taskid",
        "enum",
        "否",
        "2 个可选项",
        "任务"
      ],
      [
        "note",
        "text",
        "否",
        "—",
        "描述"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "agendaevents"
  },
  "K0016": {
    "code": "K0016",
    "cover": "ui",
    "desc": "卡片页动作：复制",
    "sub": "事件·复制",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/card.php",
    "action": "clone",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：clone",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0017": {
    "code": "K0017",
    "cover": "ui",
    "desc": "卡片页动作：删除",
    "sub": "事件·删除",
    "mod": "K",
    "modName": "日程",
    "ui": "comm/action/card.php",
    "action": "delete",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：delete",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "K0013": {
    "code": "K0013",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "新建资源",
    "mod": "K",
    "modName": "日程",
    "ui": "resource/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "47",
      "mainmenu": "agenda",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 47",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ],
      [
        "ref",
        "varchar",
        "是",
        "—",
        "资源名称"
      ],
      [
        "zipcode",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "town",
        "varchar",
        "否",
        "—",
        "—"
      ],
      [
        "phone",
        "varchar",
        "否",
        "—",
        "电话"
      ],
      [
        "email",
        "varchar",
        "否",
        "—",
        "邮箱"
      ],
      [
        "max_users",
        "varchar",
        "否",
        "—",
        "邮箱"
      ],
      [
        "url",
        "varchar",
        "否",
        "—",
        "URL"
      ],
      [
        "fk_code_type_resource",
        "enum",
        "是",
        "2 个可选项",
        "资源类型"
      ],
      [
        "description",
        "text",
        "否",
        "—",
        "描述"
      ],
      [
        "address",
        "text",
        "否",
        "—",
        "地址"
      ],
      [
        "country_id",
        "enum",
        "否",
        "244 个可选项",
        "原产国"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": null
  },
  "K0014": {
    "code": "K0014",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "K",
    "modName": "日程",
    "ui": "resource/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "48",
      "mainmenu": "agenda",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 48",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 agenda",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "L0001": {
    "code": "L0001",
    "cover": "ok",
    "desc": "录入 / 创建",
    "sub": "新建服务工单",
    "mod": "L",
    "modName": "服务",
    "rest": "/api/index.php/tickets",
    "restMethod": "POST",
    "auth": "DOLAPIKEY",
    "ui": "ticket/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mode": "init",
      "idmenu": "7",
      "mainmenu": "ticket",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "mode",
        "varchar",
        "否",
        "固定值 init",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 7",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 ticket",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ],
      [
        "origin",
        "hidden",
        "否",
        "隐藏字段",
        "新建服务工单"
      ],
      [
        "originid",
        "hidden",
        "否",
        "隐藏字段",
        "新建服务工单"
      ],
      [
        "fk_user_create",
        "hidden",
        "否",
        "隐藏字段",
        "新建服务工单"
      ],
      [
        "ref",
        "varchar",
        "是",
        "—",
        "编号 Ref."
      ],
      [
        "subject",
        "varchar",
        "是",
        "—",
        "主题"
      ],
      [
        "addedfile",
        "file",
        "否",
        "—",
        "关联文件与文档"
      ],
      [
        "addfile",
        "submit",
        "否",
        "—",
        "关联文件与文档"
      ],
      [
        "notify_tiers_at_create",
        "boolean",
        "否",
        "勾选=是",
        "创建时通知第三方"
      ],
      [
        "type_code",
        "enum",
        "是",
        "6 个可选项",
        "请求类型"
      ],
      [
        "category_code",
        "enum",
        "是",
        "2 个可选项",
        "工单分组"
      ],
      [
        "severity_code",
        "enum",
        "是",
        "5 个可选项",
        "严重程度"
      ],
      [
        "message",
        "text",
        "是",
        "—",
        "消息"
      ],
      [
        "socid",
        "enum",
        "否",
        "6 个可选项",
        "第三方（合作方）"
      ],
      [
        "contactid",
        "enum",
        "否",
        "1 个可选项",
        "联系人/地址"
      ],
      [
        "type",
        "enum",
        "否",
        "2 个可选项",
        "—"
      ],
      [
        "fk_user_assign",
        "enum",
        "否",
        "4 个可选项",
        "负责人"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "tickets"
  },
  "L0002": {
    "code": "L0002",
    "cover": "ok",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "L",
    "modName": "服务",
    "rest": "/api/index.php/tickets",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "ticket/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "search_fk_statut": "openall",
      "idmenu": "8",
      "mainmenu": "ticket",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "search_fk_statut",
        "varchar",
        "否",
        "固定值 openall",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 8",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 ticket",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "tickets"
  },
  "L0003": {
    "code": "L0003",
    "cover": "ok",
    "desc": "操作入口",
    "sub": "我的服务工单",
    "mod": "L",
    "modName": "服务",
    "rest": "/api/index.php/tickets",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "ticket/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "mode": "mine",
      "search_fk_statut": "openall",
      "idmenu": "9",
      "mainmenu": "ticket",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "mode",
        "varchar",
        "否",
        "固定值 mine",
        "来源上下文参数"
      ],
      [
        "search_fk_statut",
        "varchar",
        "否",
        "固定值 openall",
        "来源上下文参数"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 9",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 ticket",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "tickets"
  },
  "L0006": {
    "code": "L0006",
    "cover": "ui",
    "desc": "卡片页动作：未读",
    "sub": "服务工单·未读",
    "mod": "L",
    "modName": "服务",
    "ui": "ticket/card.php",
    "action": "confirm_set_status",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：confirm_set_status",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "tickets"
  },
  "L0007": {
    "code": "L0007",
    "cover": "ui",
    "desc": "卡片页动作：已读",
    "sub": "服务工单·已读",
    "mod": "L",
    "modName": "服务",
    "ui": "ticket/card.php",
    "action": "set_read",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：set_read",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "tickets"
  },
  "L0008": {
    "code": "L0008",
    "cover": "ui",
    "desc": "卡片页动作：进行中",
    "sub": "服务工单·进行中",
    "mod": "L",
    "modName": "服务",
    "ui": "ticket/card.php",
    "action": "confirm_set_status",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：confirm_set_status",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "tickets"
  },
  "L0009": {
    "code": "L0009",
    "cover": "ui",
    "desc": "卡片页动作：等待反馈",
    "sub": "服务工单·等待反馈",
    "mod": "L",
    "modName": "服务",
    "ui": "ticket/card.php",
    "action": "confirm_set_status",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：confirm_set_status",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "tickets"
  },
  "L0010": {
    "code": "L0010",
    "cover": "ui",
    "desc": "卡片页动作：发送电子邮件",
    "sub": "服务工单·发送电子邮件",
    "mod": "L",
    "modName": "服务",
    "ui": "ticket/card.php",
    "action": "presend_addmessage",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：presend_addmessage",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "tickets"
  },
  "L0011": {
    "code": "L0011",
    "cover": "ui",
    "desc": "卡片页动作：添加私信",
    "sub": "服务工单·添加私信",
    "mod": "L",
    "modName": "服务",
    "ui": "ticket/card.php",
    "action": "presend_addmessage",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：presend_addmessage",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "tickets"
  },
  "L0012": {
    "code": "L0012",
    "cover": "ui",
    "desc": "卡片页动作：关闭|解决",
    "sub": "服务工单·关闭|解决",
    "mod": "L",
    "modName": "服务",
    "ui": "ticket/card.php",
    "action": "close",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：close",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "tickets",
    "stateAction": "close"
  },
  "L0013": {
    "code": "L0013",
    "cover": "ui",
    "desc": "卡片页动作：放弃",
    "sub": "服务工单·放弃",
    "mod": "L",
    "modName": "服务",
    "ui": "ticket/card.php",
    "action": "abandon",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：abandon",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "tickets"
  },
  "L0014": {
    "code": "L0014",
    "cover": "ok",
    "desc": "卡片页动作：变更",
    "sub": "服务工单·变更",
    "mod": "L",
    "modName": "服务",
    "rest": "/api/index.php/tickets/{id}",
    "restMethod": "PUT",
    "auth": "DOLAPIKEY",
    "ui": "ticket/card.php",
    "action": "edit",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：edit",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "origin",
        "hidden",
        "否",
        "隐藏字段",
        "新建服务工单"
      ],
      [
        "originid",
        "hidden",
        "否",
        "隐藏字段",
        "新建服务工单"
      ],
      [
        "fk_user_create",
        "hidden",
        "否",
        "隐藏字段",
        "新建服务工单"
      ],
      [
        "ref",
        "varchar",
        "是",
        "—",
        "编号 Ref."
      ],
      [
        "subject",
        "varchar",
        "是",
        "—",
        "主题"
      ],
      [
        "addedfile",
        "file",
        "否",
        "—",
        "关联文件与文档"
      ],
      [
        "addfile",
        "submit",
        "否",
        "—",
        "关联文件与文档"
      ],
      [
        "notify_tiers_at_create",
        "boolean",
        "否",
        "勾选=是",
        "创建时通知第三方"
      ],
      [
        "type_code",
        "enum",
        "是",
        "6 个可选项",
        "请求类型"
      ],
      [
        "category_code",
        "enum",
        "是",
        "2 个可选项",
        "工单分组"
      ],
      [
        "severity_code",
        "enum",
        "是",
        "5 个可选项",
        "严重程度"
      ],
      [
        "message",
        "text",
        "是",
        "—",
        "消息"
      ],
      [
        "socid",
        "enum",
        "否",
        "6 个可选项",
        "第三方（合作方）"
      ],
      [
        "contactid",
        "enum",
        "否",
        "1 个可选项",
        "联系人/地址"
      ],
      [
        "type",
        "enum",
        "否",
        "2 个可选项",
        "—"
      ],
      [
        "fk_user_assign",
        "enum",
        "否",
        "4 个可选项",
        "负责人"
      ],
      [
        "projectid",
        "enum",
        "否",
        "8 个可选项",
        "项目"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": "tickets"
  },
  "L0015": {
    "code": "L0015",
    "cover": "ui",
    "desc": "卡片页动作：复制",
    "sub": "服务工单·复制",
    "mod": "L",
    "modName": "服务",
    "ui": "ticket/card.php",
    "action": "clone",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：clone",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": "tickets"
  },
  "L0016": {
    "code": "L0016",
    "cover": "ok",
    "desc": "卡片页动作：删除",
    "sub": "服务工单·删除",
    "mod": "L",
    "modName": "服务",
    "rest": "/api/index.php/tickets/{id}",
    "restMethod": "DELETE",
    "auth": "DOLAPIKEY",
    "ui": "ticket/card.php",
    "action": "delete",
    "verb": "GET",
    "confirm": true,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：delete",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": "tickets"
  },
  "L0017": {
    "code": "L0017",
    "cover": "partial",
    "desc": "卡片页动作：生成",
    "sub": "服务工单·生成",
    "mod": "L",
    "modName": "服务",
    "ui": "ticket/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": "tickets"
  },
  "L0004": {
    "code": "L0004",
    "cover": "ui",
    "desc": "操作入口",
    "sub": "新文章",
    "mod": "L",
    "modName": "服务",
    "ui": "knowledgemanagement/knowledgerecord_card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "29",
      "mainmenu": "ticket",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 29",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 ticket",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": null
  },
  "L0005": {
    "code": "L0005",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "文章清单",
    "mod": "L",
    "modName": "服务",
    "ui": "knowledgemanagement/knowledgerecord_list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "28",
      "mainmenu": "ticket",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 28",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 ticket",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "M0001": {
    "code": "M0001",
    "cover": "none",
    "desc": "操作入口",
    "sub": "New mass Email",
    "mod": "M",
    "modName": "工具",
    "ui": "comm/mailing/card.php",
    "action": "create",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "mailing",
      "mainmenu": "tools"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 mailing",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 tools",
        "来源上下文参数"
      ],
      [
        "title",
        "varchar",
        "是",
        "—",
        "标签/名称"
      ],
      [
        "from",
        "varchar",
        "是",
        "—",
        "来源方"
      ],
      [
        "fromphone",
        "varchar",
        "是",
        "—",
        "来源方"
      ],
      [
        "errorsto",
        "varchar",
        "是",
        "—",
        "错误收件人"
      ],
      [
        "replyto",
        "varchar",
        "是",
        "—",
        "回复地址"
      ],
      [
        "subject",
        "varchar",
        "是",
        "—",
        "邮件主题"
      ],
      [
        "submit",
        "submit",
        "否",
        "—",
        "—"
      ],
      [
        "projectid",
        "enum",
        "是",
        "8 个可选项",
        "项目"
      ],
      [
        "blogpost-select[]",
        "enum",
        "否",
        "—",
        "—"
      ],
      [
        "product-select",
        "enum",
        "否",
        "3 个可选项",
        "—"
      ],
      [
        "instruction",
        "text",
        "否",
        "—",
        "—"
      ],
      [
        "ai_translationbodyemail_select",
        "enum",
        "否",
        "120 个可选项",
        "—"
      ],
      [
        "ai_summarizebodyemail_select",
        "enum",
        "否",
        "9 个可选项",
        "—"
      ],
      [
        "ai_rephraserbodyemail_select",
        "enum",
        "否",
        "4 个可选项",
        "—"
      ],
      [
        "bodyemail",
        "text",
        "否",
        "—",
        "—"
      ]
    ],
    "fieldSource": "取自该模块新建表单的真实字段；该 GET 只负责打开表单页，真正落库要把同一批字段 POST 回本页",
    "coll": null
  },
  "M0002": {
    "code": "M0002",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "M",
    "modName": "工具",
    "ui": "comm/mailing/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "mailing",
      "mainmenu": "tools"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 mailing",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 tools",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "M0003": {
    "code": "M0003",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "新建导入",
    "mod": "M",
    "modName": "工具",
    "ui": "imports/import.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "import",
      "mainmenu": "tools"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 import",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 tools",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "M0004": {
    "code": "M0004",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "新建导出",
    "mod": "M",
    "modName": "工具",
    "ui": "exports/export.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "leftmenu": "export",
      "mainmenu": "tools"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 export",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 tools",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "M0005": {
    "code": "M0005",
    "cover": "ui",
    "desc": "录入 / 创建",
    "sub": "新建调查",
    "mod": "M",
    "modName": "工具",
    "ui": "opensurvey/wizard/index.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "59",
      "mainmenu": "tools",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 59",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 tools",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "M0006": {
    "code": "M0006",
    "cover": "none",
    "desc": "查询 / 列表",
    "sub": "列表",
    "mod": "M",
    "modName": "工具",
    "ui": "opensurvey/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "60",
      "mainmenu": "tools",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 60",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 tools",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "N0001": {
    "code": "N0001",
    "cover": "none",
    "desc": "查看站点列表、进入站点管理",
    "sub": "网站主页 / 列表",
    "mod": "N",
    "modName": "网站",
    "ui": "website/index.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "idmenu": "62",
      "mainmenu": "website",
      "leftmenu": ""
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "idmenu",
        "varchar",
        "否",
        "固定值 62",
        "来源上下文参数"
      ],
      [
        "mainmenu",
        "varchar",
        "否",
        "固定值 website",
        "来源上下文参数"
      ],
      [
        "leftmenu",
        "varchar",
        "否",
        "固定值 （由上下文决定）",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "N0002": {
    "code": "N0002",
    "cover": "ui",
    "desc": "录入站点名称、主语言、描述、虚拟主机",
    "sub": "新建网站",
    "mod": "N",
    "modName": "网站",
    "ui": "website/index.php",
    "action": "createsite",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：createsite",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": null
  },
  "N0003": {
    "code": "N0003",
    "cover": "ui",
    "desc": "编辑站点属性",
    "sub": "修改网站",
    "mod": "N",
    "modName": "网站",
    "ui": "website/index.php",
    "action": "updatesite",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：updatesite",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ]
    ],
    "fieldSource": "",
    "coll": null
  },
  "N0004": {
    "code": "N0004",
    "cover": "ui",
    "desc": "切换站点在线状态",
    "sub": "上线 / 下线",
    "mod": "N",
    "modName": "网站",
    "ui": "website/index.php",
    "action": "setwebsiteonline",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：setwebsiteonline",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ]
    ],
    "fieldSource": "取自线上页面按钮",
    "coll": null
  },
  "N0005": {
    "code": "N0005",
    "cover": "ui",
    "desc": "在站点下建页面",
    "sub": "新增页面",
    "mod": "N",
    "modName": "网站",
    "ui": "website/index.php",
    "action": "addpage",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：addpage",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ]
    ],
    "fieldSource": "",
    "coll": null
  },
  "N0006": {
    "code": "N0006",
    "cover": "ui",
    "desc": "编辑页面内容与布局",
    "sub": "修改页面",
    "mod": "N",
    "modName": "网站",
    "ui": "website/index.php",
    "action": "updatepage",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：updatepage",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ]
    ],
    "fieldSource": "",
    "coll": null
  },
  "N0007": {
    "code": "N0007",
    "cover": "ui",
    "desc": "新增/绑定站点菜单",
    "sub": "菜单管理",
    "mod": "N",
    "modName": "网站",
    "ui": "website/index.php",
    "action": "addmenu / setmenu",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：addmenu / setmenu",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ]
    ],
    "fieldSource": "",
    "coll": null
  },
  "N0008": {
    "code": "N0008",
    "cover": "ui",
    "desc": "新增主题容器",
    "sub": "主题 / 容器",
    "mod": "N",
    "modName": "网站",
    "ui": "website/index.php",
    "action": "addtheme",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：addtheme",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ]
    ],
    "fieldSource": "",
    "coll": null
  },
  "N0009": {
    "code": "N0009",
    "cover": "none",
    "desc": "以打印样式渲染站点",
    "sub": "打印样式预览",
    "mod": "N",
    "modName": "网站",
    "ui": "website/index.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {
      "optioncss": "print"
    },
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "optioncss",
        "varchar",
        "否",
        "固定值 print",
        "来源上下文参数"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "N0010": {
    "code": "N0010",
    "cover": "none",
    "desc": "管理书签目录",
    "sub": "书签列表",
    "mod": "N",
    "modName": "网站",
    "ui": "bookmarks/list.php",
    "action": "",
    "verb": "GET",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：（页面按钮决定）",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ]
    ],
    "fieldSource": "按 Dolibarr 24.0.2 源码约定推断",
    "coll": null
  },
  "N0011": {
    "code": "N0011",
    "cover": "ui",
    "desc": "把当前页加为书签",
    "sub": "新建书签",
    "mod": "N",
    "modName": "网站",
    "ui": "bookmarks/card.php",
    "action": "create",
    "verb": "POST",
    "confirm": false,
    "params": {},
    "inpage": false,
    "fields": [
      [
        "action",
        "varchar",
        "是",
        "控制器动作名：create",
        "要触发哪个动作"
      ],
      [
        "token",
        "varchar(32)",
        "是",
        "会话级 CSRF 令牌，登录后取一次可复用",
        "防 CSRF"
      ],
      [
        "id",
        "int",
        "是",
        "必须存在对应对象",
        "目标对象 id"
      ]
    ],
    "fieldSource": "",
    "coll": null
  },
  "O0009": {
    "code": "O0009",
    "cover": "out",
    "desc": "开一张新的收银销售单",
    "sub": "新建销售单",
    "mod": "O",
    "modName": "POS",
    "rest": "/api/index.php/invoices",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "/takepos/index.php",
    "action": "新建",
    "verb": "JS",
    "confirm": false,
    "params": {},
    "inpage": true,
    "coll": "invoices"
  },
  "O0013": {
    "code": "O0013",
    "cover": "out",
    "desc": "收款并结清销售单",
    "sub": "收款",
    "mod": "O",
    "modName": "POS",
    "rest": "/api/index.php/invoices/{id}/payments",
    "restMethod": "GET",
    "auth": "DOLAPIKEY",
    "ui": "/takepos/index.php",
    "action": "付款",
    "verb": "JS",
    "confirm": false,
    "params": {},
    "inpage": true,
    "coll": "invoices"
  }
};

export function describe(code) {
  const a = ACTION_MAP[code];
  if (!a) return null;
  if (a.rest) return `${code} REST ${a.restMethod} ${a.rest}`;
  if (a.inpage) return `${code} 页内 JS 按钮（${a.action}），无服务端端点，HTTP 无法触发`;
  let s = `${code} UI ${a.verb} ${a.ui}?action=${a.action}`;
  const ps = Object.keys(a.params || {});
  if (ps.length) s += '&' + ps.map(k => k + '=' + a.params[k]).join('&');
  if (a.confirm) s += ' [需二次确认]';
  if (a.stateAction) s += `  [状态转换 ${a.coll}.${a.stateAction}]`;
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
      const subId = (s) => String(s).replace(/{id}/g, id != null ? String(id) : '');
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
