// Play 테스터 감사 크레딧: 테스터만, 하루(한국 시간) 한 번, 14일까지, 14일째에 보너스 한 번
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { Miniflare } from 'miniflare';
import { SHOP, SOLO_CR, SOLO_DAY, TEST_ALL, TEST_CAP, TEST_CAP_MAX, TEST_CR, TEST_DAYS, UNIQUE, WELCOME, dayOf, minMs, testerPay } from '../worker/rules.js';
let mf, db; const O = 'https://race.test', TOKEN = 'test-admin-token-0123456789';
before(async () => {
  mf = new Miniflare({ modules: ['index', 'room', 'rules'].map(n => ({ type: 'ESModule', path: `worker/${n}.js`, contents: readFileSync(`worker/${n}.js`, 'utf8') })), modulesRoot: '.', durableObjects: { ROOM: { className: 'Room', useSQLite: true } }, compatibilityDate: '2026-08-01', d1Databases: { DB: 'test' }, bindings: { VERSION: 'w', ADMIN_TOKEN: TOKEN, GIFT_DOW: '7' } });
  db = await mf.getD1Database('DB');
  for (const q of readdirSync('migrations').filter(f => f.endsWith('.sql')).sort().map(f => readFileSync(`migrations/${f}`, 'utf8')).join(';').replace(/--.*$/gm, '').split(';')) if (q.trim()) await db.prepare(q).run();
});
after(() => mf.dispose());
const P = n => ({ id: 'p-' + String(n).padStart(16, '0'), key: String(n).padStart(48, 'a') });
const call = async (p, b, ip = '1.1.1.1', h = {}) => { const r = await mf.dispatchFetch(O + '/api/' + p, { method: 'POST', headers: { 'content-type': 'application/json', origin: O, 'cf-connecting-ip': ip, ...h }, body: JSON.stringify(b) }); return [r.status, await r.json()]; };
const admin = async b => (await call('admin', b, 'x', { authorization: 'Bearer ' + TOKEN }))[1];
const ms = Math.round(minMs('dusk2') * 1.5), run = async (me, o = {}) => (await call('wallet', { ...me, op: 'solo', course: 'dusk2', ms, ...o }))[1];
const enter = (me, code, ip) => call('wallet', { ...me, op: 'tester', code }, ip);
// 하루가 지난 것처럼 이 사람의 지갑 줄을 하루씩 앞으로 민다 (날짜가 겹치지 않게 오래된 줄부터)
const nextDay = async id => { for (const r of (await db.prepare("SELECT day FROM wallet WHERE player_id = ? AND kind = 'tst' ORDER BY day").bind(id).all()).results) await db.prepare("UPDATE wallet SET day = ?2 - 1, ref = ?3 WHERE player_id = ?1 AND kind = 'tst' AND day = ?2").bind(id, r.day, String(r.day - 1)).run();
  await db.prepare("UPDATE wallet SET day = day - 1, at = at - 86400000 WHERE player_id = ? AND kind = 'solo'").bind(id).run(); };
const sum = async (id, kind) => (await db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(amount), 0) AS t FROM wallet WHERE player_id = ? AND kind = ?').bind(id, kind).first());
let code;

test('금액: 하루 200, 14일, 완주 보너스 1,000. 다 받아도 유니크 파츠 값에는 못 미치고, 화면 문구와 같다', () => {
  assert.deepEqual([TEST_CR, TEST_DAYS, TEST_ALL], [200, 14, 1000]);
  assert.ok(TEST_CR * TEST_DAYS + TEST_ALL < Math.min(...[...UNIQUE].map(k => SHOP[k])));
  const g = readFileSync('web/game.js', 'utf8'), a = readFileSync('web/admin.html', 'utf8');
  for (const t of [`오늘 한 판 완주하면 크레딧 ${TEST_CR}을`, `${TEST_DAYS}일을 모두 채우면 크레딧 ${TEST_ALL.toLocaleString('en-US')}을 더`, `${TEST_DAYS}일을 모두 채웠어요`]) assert.ok(g.includes(t), t);
  assert.ok(a.includes(`완주하면 ${TEST_CR}, 받은 날이 ${TEST_DAYS}일이 되면 ${TEST_ALL.toLocaleString('en-US')}`) && a.includes(`max="${TEST_CAP_MAX}"`));
  // 설치나 리뷰의 대가로 읽히는 말은 쓰지 않는다 (Google Play 정책)
  for (const m of g.matchAll(/'[^'\n]*(테스터|감사 선물)[^'\n]*'/g)) assert.ok(!/설치|리뷰|평점|별점/.test(m[0]), m[0]);
});
test('코드를 만들기 전에는 아무도 못 들어오고, 테스터가 아니면 완주해도 평소와 같다', async () => {
  assert.deepEqual(await admin({ op: 'testers' }), { set: null, max: TEST_DAYS, testers: [] }); assert.equal((await admin({ op: 'tester-set', open: true })).error, 'no code yet');
  let [s, j] = await enter(P(1), ''); assert.equal(s, 404); [s] = await enter(P(1), undefined); assert.equal(s, 404);
  j = await run(P(1)); assert.deepEqual([j.add, j.tst, j.tsa, j.tester, j.cr], [WELCOME + SOLO_CR, undefined, undefined, undefined, WELCOME + SOLO_CR]);
});
test('코드를 넣으면 테스터가 되고, 오늘 첫 완주에 한 번만 받는다 (넣기 전에 오늘 달렸어도 다음 판에 받는다)', async () => {
  const t = await admin({ op: 'tester-set', code: true }); code = t.set.code;
  assert.match(code, /^[A-HJ-NP-Z2-9]{8}$/); assert.deepEqual([t.set.open, t.set.pay, t.set.cap], [true, true, TEST_CAP]);
  let [s, j] = await enter(P(1), 'AAAAAAAA'); assert.deepEqual([s, j.error], [404, 'no such code']);
  [s, j] = await enter(P(1), code.slice(0, 4).toLowerCase() + '-' + code.slice(4)); assert.deepEqual([s, j.tester], [200, { n: 0, max: 14, today: false, on: true }]);
  await db.prepare("UPDATE wallet SET at = at - 3600000 WHERE player_id = ? AND kind = 'solo'").bind(P(1).id).run();
  j = await run(P(1)); assert.deepEqual([j.add, j.tst, j.tsa, j.tester, j.cr], [SOLO_CR, TEST_CR, undefined, { n: 1, max: 14, today: true, on: true }, WELCOME + 2 * SOLO_CR + TEST_CR]);
  await db.prepare("UPDATE wallet SET at = at - 3600000 WHERE player_id = ? AND kind = 'solo'").bind(P(1).id).run();
  j = await run(P(1)); assert.deepEqual([j.add, j.tst, j.tester.n], [SOLO_CR, undefined, 1]);
  // 지갑을 그냥 열거나, 불가능하게 빠른 판으로는 못 받는다
  const me = P(2); await enter(me, code); [s, j] = await call('wallet', me); assert.deepEqual([j.tst, j.tester.n], [undefined, 0]);
  j = await run(me, { ms: Math.round(minMs('dusk2')) }); assert.deepEqual([j.why, j.tst, j.tester.n], ['fast', undefined, 0]);
  // 창 두 개로 동시에 보내도 하루치 하나
  const r = await Promise.all([run(me), run(me), run(me)]); assert.equal(r.filter(x => x.tst).length, 1); assert.deepEqual(await sum(me.id, 'tst'), { n: 1, t: TEST_CR });
});
test('혼자 달리기 하루 상한을 다 채운 날에도 따로 받는다', async () => {
  const me = P(3); await enter(me, code); await db.prepare("INSERT INTO wallet VALUES (?, 'solo', 'old', ?, ?, 0)").bind(me.id, SOLO_DAY, dayOf(Date.now())).run();
  const j = await run(me); assert.deepEqual([j.why, j.add - WELCOME, j.tst], ['cap', 0, TEST_CR]);
});
test('14일째에 보너스가 같이 들어오고, 15일째부터는 아무것도 없다. 하루 빠져도 이어서 센다', async () => {
  const me = P(4); await enter(me, code); let all = 0;
  for (let i = 1; i <= 16; i++) { const j = await run(me), on = i <= 14; assert.deepEqual([j.tst, j.tsa, j.tester.n], [on ? TEST_CR : undefined, i === 14 ? TEST_ALL : undefined, Math.min(i, 14)], i + '일째'); all += (j.tst || 0) + (j.tsa || 0); await nextDay(me.id); if (i === 5) await nextDay(me.id); }
  assert.equal(all, 3800); assert.deepEqual([await sum(me.id, 'tst'), await sum(me.id, 'tsa')], [{ n: 14, t: 2800 }, { n: 1, t: 1000 }]);
  // 뺐다가 다시 넣어도, 코드를 새로 바꿔 다시 넣어도 처음부터 세지 않는다
  await admin({ op: 'tester-del', id: me.id }); assert.equal((await call('wallet', me))[1].tester, undefined); await enter(me, code);
  const j = await run(me); assert.deepEqual([j.tst, j.tsa, j.tester.n], [undefined, undefined, 14]);
});
test('날짜는 한국 시간 자정에 바뀐다', async () => {
  const me = P(5); await enter(me, code); const pay = async t => (await db.batch(testerPay(db, me.id, t))).map(r => r.meta.changes);
  const mid = Date.UTC(2027, 0, 10, 15); // 1월 11일 0시 (한국)
  assert.deepEqual(await pay(mid - 1000), [1, 0]); assert.deepEqual(await pay(mid - 1), [0, 0]); assert.deepEqual(await pay(mid), [1, 0]); assert.deepEqual(await pay(mid + 86399e3), [0, 0]); assert.deepEqual(await pay(mid + 864e5), [1, 0]);
});
test('차단된 계정은 코드를 못 넣고, 이미 테스터여도 못 받는다. 풀리면 이어서 받는다', async () => {
  const me = P(6), bad = P(7); await enter(me, code); await call('wallet', bad); for (const p of [me, bad]) await admin({ op: 'ban', id: p.id, why: 't' });
  assert.equal((await enter(bad, code))[0], 403); let j = await run(me); assert.deepEqual([j.why, j.tst], ['ban', undefined]);
  assert.deepEqual((await db.batch(testerPay(db, me.id, Date.now()))).map(r => r.meta.changes), [0, 0]); // 방(대결)에서 부를 때도 막힌다
  await admin({ op: 'unban', id: me.id }); j = await run(me); assert.equal(j.tst, TEST_CR);
});
test('코드 끄기, 새 코드로 바꾸기, 크레딧 멈추기', async () => {
  const a = P(8), b = P(9); await enter(a, code);
  let t = await admin({ op: 'tester-set', open: false }); assert.deepEqual([t.set.open, t.set.pay, t.set.code], [false, true, code]);
  assert.deepEqual((await enter(b, code)).map(x => x.error || x), [410, 'closed']); assert.equal((await enter(a, code))[0], 200, '이미 테스터면 그대로');
  assert.equal((await run(a)).tst, TEST_CR, '새로 받기를 꺼도 기존 테스터는 받는다'); await nextDay(a.id);
  t = await admin({ op: 'tester-set', open: true, code: true }); assert.notEqual(t.set.code, code); assert.equal((await enter(b, code))[0], 404); code = t.set.code; assert.equal((await enter(b, code))[0], 200);
  await admin({ op: 'tester-set', pay: false }); let j = await run(a); assert.deepEqual([j.tst, j.tester.on, j.tester.n], [undefined, false, 1]);
  await admin({ op: 'tester-set', pay: true }); await db.prepare("UPDATE wallet SET at = at - 3600000 WHERE player_id = ? AND kind = 'solo'").bind(a.id).run(); j = await run(a); assert.deepEqual([j.tst, j.tester.n], [TEST_CR, 2]);
});
test('인원 상한, 운영자가 직접 넣기와 빼기, 목록과 기록', async () => {
  const n = (await admin({ op: 'testers' })).testers.length; await admin({ op: 'tester-set', cap: n + 1 });
  const r = await Promise.all([20, 21, 22].map(i => enter(P(i), code))); assert.deepEqual(r.map(x => x[0]).sort(), [200, 409, 409]); assert.equal(r.find(x => x[0] === 409)[1].error, 'full');
  for (const cap of [0, 1.5, TEST_CAP_MAX + 1, 'x']) assert.equal((await admin({ op: 'tester-set', cap })).error, 'cap');
  await call('wallet', P(23)); const num = P(23).id.slice(2).replace(/(.{4})(?=.)/g, '$1-'); let t = await admin({ op: 'tester-add', id: num }); assert.equal(t.testers.find(x => x.id === P(23).id).via, 'admin');
  assert.equal((await admin({ op: 'tester-add', id: 'p-00000000000000ff' })).error, 'no such player');
  const four = t.testers.find(x => x.id === P(4).id); assert.deepEqual([four.n, four.ban], [14, false]);
  t = await admin({ op: 'tester-del', id: num }); assert.ok(!t.testers.some(x => x.id === P(23).id));
  const log = (await admin({ op: 'log' })).log.filter(x => x.op === 'tester'); assert.ok(log.length > 3); assert.ok(!JSON.stringify(log).includes(code), '코드는 기록에 남지 않는다');
  assert.equal((await call('admin', { op: 'testers' }, 'y'))[0], 401);
});
test('코드를 여러 번 틀리면 잠시 막고, 계정을 지우면 테스터 등록도 지워진다', async () => {
  for (let i = 0; i < 20; i++) assert.equal((await enter(P(30), 'ZZZZZZZZ', '5.5.5.5'))[0], 404);
  assert.deepEqual((await enter(P(30), code, '5.5.5.5')).map(x => x.error || x), [429, 'too many tries']);
  assert.equal((await call('forget', P(4)))[0], 200); assert.ok(!(await admin({ op: 'testers' })).testers.some(x => x.id === P(4).id)); assert.deepEqual([(await sum(P(4).id, 'tst')).n, (await sum(P(4).id, 'tsa')).n], [0, 0]);
});
