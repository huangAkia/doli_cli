// spec-utils.mjs — 字段行构造的公共零件。
// 原先这些常量/函数只存在于 patch-prototype.mjs 里,CLI(doli.mjs)也要用同一套
// 规则,避免"原型里显示的字段"和"命令行提示的字段"对不上。
import { LABEL_ZH } from './label-zh.mjs';

/** 技术字段:不是业务字段,不进规格表 */
export const TECH = new Set(['token', 'action', 'page_y', 'page_x', 'backtopage', 'searchselectcombo', 'bookmark',
  'save', 'cancel', 'add', 'dol_openinpopup', 'private', 'code_auto', 'changecompany', 'createmode',
  'removeline', 'clone_ref', 'clone_content', 'clone_categories', 'photo', 'categories[]', 'custcats[]',
  'suppcats[]', 'commercial[]', 'memcats[]', 'multiselect', 'searchselectcombo', 'display-all-invoices']);

/** HTML 输入类型 → 接口字段类型 */
export const TYPE_ZH = { text: 'varchar', number: 'number', date: 'date', datetime: 'datetime', email: 'varchar',
  tel: 'varchar', url: 'varchar', password: 'varchar', checkbox: 'boolean', radio: 'enum', hidden: 'hidden',
  select: 'enum', textarea: 'text', file: 'file', color: 'varchar', range: 'number' };

/** 这些名字在 UI 上是"目标对象 id",要单独处理 */
export const ID_PARAM = /^(id|socid|facid|propal_id|commande_id|fk_facture|rowid)$/;

/**
 * 把采集到的表单字段列表转成规格行 [name, type, required, rule, note]。
 * @param {Array<{name,type,required,maxlen,options,label}>} fields
 * @returns {Array<Array<string>>}
 */
export function rowsFromFields(fields) {
  const out = [];
  for (const f of fields) {
    if (TECH.has(f.name)) continue;
    if (f.type === 'hidden' && !/(_id|^id$|origin|^socid$|mode$|type$|^fk_)/.test(f.name)) continue;
    const t = TYPE_ZH[f.type] || f.type;
    let rule = '—';
    if (f.maxlen) rule = '最长 ' + f.maxlen + ' 字符';
    else if (f.type === 'number') rule = '数值';
    else if (f.type === 'date') rule = 'YYYY-MM-DD';
    else if (f.type === 'select' && f.options) rule = f.options + ' 个可选项';
    else if (f.type === 'checkbox') rule = '勾选=是';
    else if (f.type === 'hidden') rule = '隐藏字段';
    out.push([f.name, t, f.required, rule, LABEL_ZH[f.label] || f.label || '—']);
  }
  return out;
}
