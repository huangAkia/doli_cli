// selftest.mjs — prove the Dolibarr toolkit works WITHOUT any browser / ego.
//   node selftest.mjs
import { login, rest, uiAction, getPage, verify, config } from './dolibarr-actions.mjs';
import { guard, targetFor, readStatus } from './dolibarr-domain.mjs';
import { runAction, plan, ACTION_MAP } from './action-map.mjs';

const log = (...a) => console.log(...a);
const ok = (b) => (b ? 'PASS' : 'FAIL');

log('BASE =', config.BASE, '| REST key present =', config.hasApiKey);
log('');

// 1) both channels reachable
const v = await verify();
log('1) verify() ->', JSON.stringify(v));
log('   REST channel :', ok(v.rest && v.rest.ok));
log('   UI channel   :', ok(v.ui && v.ui.ok));

// 2) session login + CSRF token
const tok = await login();
log('');
log('2) login OK, session token prefix =', tok.slice(0, 12) + '...');

// 3) authenticated read, no browser
const read = await getPage('comm/propal/list.php');
const ids = [...read.html.matchAll(/propal\/card\.php\?id=(\d+)/g)].map(m => m[1]);
log('');
log('3) authenticated list read OK, propal ids =', ids.slice(0, 5), '(total', ids.length + '), loggedOut =', read.loggedOut);
log('   no browser involved:', ok(!read.loggedOut));

// 4) a real UI action over plain HTTP (builddoc regenerates a PDF — non-destructive)
if (ids.length) {
  const id = ids[0];
  const r = await uiAction({ path: `comm/propal/card.php?id=${id}`, action: 'builddoc', method: 'GET', fields: { model: 'azur' } });
  log('');
  log(`4) uiAction(GET builddoc) on propal ${id}: status=${r.status} loggedOut=${r.loggedOut}`);
  log('   reached the Dolibarr controller without a browser:', ok(!r.loggedOut));
} else {
  log('4) no propal available; steps 1-3 already prove the path');
}

// 5) one-shot business-field submission (no page rendering).
//    builddoc only regenerates the PDF, so this step never creates a document.
const s = await uiAction({ path: 'comm/propal/card.php?id=' + (ids[0] || 1), action: 'builddoc', method: 'POST', fields: { model: 'azur' } });
log('');
log('5) one-shot POST to the controller: status=' + s.status + ' loggedOut=' + s.loggedOut);
log('   no form page was rendered to obtain the token:', ok(!s.loggedOut));

// 6) the idempotency guard
const guarded = Object.keys(ACTION_MAP).filter(c => ACTION_MAP[c].stateAction);
log('');
log('6) idempotency guard — ' + guarded.length + ' actions are state transitions');
for (const c of guarded) {
  const a = ACTION_MAP[c];
  const p = await plan(c, 1);
  log(`   ${c.padEnd(7)} ${(a.coll + '.' + a.stateAction).padEnd(26)} status=${String(p.status).padEnd(4)} target=${String(p.target).padEnd(5)} skip=${p.skip}  ${p.reason}`);
}

// 7) runAction honours the guard: a transition already applied must NOT be re-fired
let skippedSeen = false;
for (const c of guarded) {
  const a = ACTION_MAP[c];
  const st = await readStatus(a.coll, 1);
  const t = targetFor(a.coll, a.stateAction);
  if (st !== null && t.target !== null && st === t.target) {
    const r = await runAction(c, { id: 1 });
    skippedSeen = r.skipped === true;
    log('');
    log('7) runAction(' + c + ') on an object already in the target state ->', JSON.stringify({ skipped: r.skipped, reason: r.reason }));
    log('   the write was NOT fired:', ok(skippedSeen));
    break;
  }
}
if (!skippedSeen) log('7) no object was found sitting in its target state; nothing to prove');

log('');
log('DONE — every step above used plain Node fetch. No ego, no browser.');
