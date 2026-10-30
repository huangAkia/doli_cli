// dolibarr-domain.mjs
// Shared knowledge that both the JS toolkit and the prototype need:
//   - which REST collection a UI page belongs to
//   - which state-machine method a UI action maps to
//   - the target status of a transition (from the official class sources)
//   - runtime status reading + the idempotency guard
//
// Design note: the static table is a *prediction*. Dolibarr itself is the
// authority — `validate()` on an already-validated object refuses with
// "ObjectAlreadyValidated". The guard therefore reads the live status before
// firing, and re-reads it afterwards to confirm the transition actually landed.
import fs from 'node:fs';
import { rest } from './dolibarr-actions.mjs';

const SM_PATH = new URL('./state-machine.json', import.meta.url);
const stateMachine = fs.existsSync(SM_PATH) ? JSON.parse(fs.readFileSync(SM_PATH, 'utf8')) : {};

/** UI page stem -> REST collection */
export const STEM_TO_COLL = {
  'societe/card.php': 'thirdparties',
  'contact/card.php': 'contacts',
  'comm/propal/card.php': 'proposals',
  'commande/card.php': 'orders',
  'product/card.php': 'products',
  'compta/facture/card.php': 'invoices',
  'adherents/card.php': 'members',
  'bom/bom_card.php': 'boms',
  'product/stock/card.php': 'warehouses',
  'supplier_proposal/card.php': 'supplierProposals',
  'fourn/commande/card.php': 'supplierOrders',
  'fourn/facture/card.php': 'supplierInvoices',
  'reception/card.php': 'receptions',
  'projet/card.php': 'projects',
  'holiday/card.php': 'holidays',
  'expensereport/card.php': 'expensereports',
  'ticket/card.php': 'tickets',
  'compta/bank/card.php': 'bankaccounts',
  'user/card.php': 'users',
  'comm/donation/card.php': 'donations',
  'product/stock/movement_list.php': 'stockmovements',
};

/** UI/REST action name -> state-machine method name (first match wins) */
const ACTION_ALIAS = {
  validate: ['validate', 'valid', 'setValid'],
  valid: ['valid', 'validate', 'setValid'],
  close: ['close', 'setClosed', 'setClose'],
  setclosed: ['setClosed', 'setClose', 'close'],
  approve: ['approve', 'setApproved'],
  setapproved: ['setApproved', 'approve'],
  cancel: ['cancel', 'setCancel'],
  setcancel: ['setCancel', 'cancel'],
  reopen: ['reopen', 'reOpen', 'set_reopen'],
  setdraft: ['setDraft'],
  classifybilled: ['classifyBilled'],
  setstatut: ['setstatus'],
  setpaid: ['setPaid'],
  resiliate: ['resiliate'],
};

/** action names that map onto a state transition */
export const STATE_ACTIONS = new Set(Object.keys(ACTION_ALIAS));

/** normalise a status value to a number (Dolibarr REST returns "1" or 1) */
export function numStatus(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/**
 * Predict the state transition of `action` on `coll`.
 *
 * The source gives us a *refusal predicate*: "if (status OP X) -> the action
 * refuses to run".  Dolibarr writes these as, e.g.
 *     if ($this->status >  self::STATUS_DRAFT)  return 0;   // avoid validating twice
 *     if ($this->status != self::STATUS_DRAFT)  return -1;  // precondition
 *     if ($this->status == self::STATUS_VALIDATED) return 0; // already validated
 * so we keep the operator and evaluate it literally at runtime.
 *
 * Returns { method, target, refusals:[{op,value}], known }.
 */
export function targetFor(coll, action) {
  const sm = stateMachine[coll];
  if (!sm) return { method: null, target: null, refusals: [], known: false };
  const key = String(action || '').toLowerCase();
  const candidates = ACTION_ALIAS[key] || [key];
  let method = null;
  for (const c of candidates) {
    if (sm.transitions && sm.transitions[c]) { method = c; break; }
  }
  if (!method) {
    for (const c of candidates) {
      const hit = Object.keys(sm.transitions || {}).find(k => k.toLowerCase() === c);
      if (hit) { method = hit; break; }
    }
  }
  if (!method) return { method: null, target: null, refusals: [], known: false };

  const valueOf = (n) => {
    const s = String(n);
    if (s.startsWith('#')) return Number(s.slice(1));
    const bare = s.replace(/^STATUS_/, '');
    return sm.statuses && sm.statuses[bare] !== undefined ? sm.statuses[bare] : null;
  };

  const names = sm.transitions[method] || [];
  const values = names.map(valueOf).filter(v => v !== null);

  const g = (sm.guards && sm.guards[method]) || {};
  const refusals = [];
  for (const r of (g.refusals || [])) {
    const v = valueOf(r.state);
    if (v === null) continue;
    refusals.push({ op: r.op, value: v });
  }

  // target = the status the action moves INTO. If the action keeps the old state
  // (e.g. a first-level approval keeps VALIDATED), prefer the other value.
  let target = values.length ? values[0] : null;
  const pre = refusals.find(r => r.op === '!=' || r.op === '<');
  if (pre && values.length > 1) {
    const others = values.filter(v => v !== pre.value);
    if (others.length) target = others[0];
  }
  return { method, target, refusals, known: target !== null, statuses: sm.statuses };
}

/** evaluate a refusal predicate against a status value */
function holds(op, status, x) {
  switch (op) {
    case '==': return status === x;
    case '!=': return status !== x;
    case '>':  return status > x;
    case '>=': return status >= x;
    case '<':  return status < x;
    case '<=': return status <= x;
    default:   return false;
  }
}
function describeRefusal(op, x, status) {
  switch (op) {
    case '==': return `对象已处于状态 ${x}（该动作已执行过），跳过`;
    case '!=': return `前置条件不满足：需要状态 ${x}，当前 ${status}`;
    case '>':  return `对象状态已越过 ${x}（该动作已执行过），跳过`;
    case '>=': return `对象状态已越过 ${x}（该动作已执行过），跳过`;
    case '<':  return `对象状态低于 ${x}，该动作不适用`;
    case '<=': return `对象状态不高于 ${x}，该动作不适用`;
    default:   return '状态不允许该动作';
  }
}

/** read the live status of an object over REST */
export async function readStatus(coll, id) {
  if (!coll || id === null || id === undefined) return null;
  const r = await rest('GET', `/${coll}/${id}`);
  if (r.status !== 200 || !r.data || typeof r.data !== 'object') return null;
  const o = Array.isArray(r.data) ? r.data[0] : r.data;
  if (!o) return null;
  return numStatus(o.status !== undefined ? o.status : o.statut);
}

/**
 * The idempotency guard.
 * Returns { skip, reason, status, target, refusals }.
 *   skip=true  -> do NOT fire; the object is already in the target state
 *                 (or is not in a state where the action is legal).
 */
export async function guard({ coll, action, id, strict = false }) {
  const plan = targetFor(coll, action);
  const status = await readStatus(coll, id);
  const base = { status, target: plan.target, method: plan.method, known: plan.known, refusals: plan.refusals };
  if (status === null) return { ...base, skip: false, reason: '状态未知，放行执行' };

  for (const r of plan.refusals) {
    if (holds(r.op, status, r.value)) {
      const msg = describeRefusal(r.op, r.value, status);
      if (strict) throw new Error(msg);
      return { ...base, skip: true, reason: msg };
    }
  }
  if (plan.target !== null && status === plan.target) {
    const msg = `对象已处于目标状态 ${plan.target}，跳过`;
    if (strict) throw new Error(msg);
    return { ...base, skip: true, reason: msg };
  }
  return { ...base, skip: false, reason: `状态 ${status} → 目标 ${plan.target ?? '?'}，可执行` };
}

export const _stateMachine = stateMachine;
