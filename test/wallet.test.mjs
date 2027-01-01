// 크레딧 지갑: 서버가 크레딧을 계산하고, 기기 값은 처음 한 번만 상한을 두고 옮긴다
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { Miniflare } from 'miniflare';
import { ADM_MAX, SHOP, SOLO_CR, SOLO_DAY, UNIQUE, WEEK_CR, WELCOME, dayOf, dowOf, minMs, startCredit } from '../worker/rules.js';
let mf, db; const O = 'https://race.test', TOKEN = 'test-admin-token-0123456789';
before(async () => {
  mf = new Miniflare({ modules: ['index', 'room', 'rules'].map(n => ({ type: 'ESModule', path: `worker/${n}.js`, contents: readFileSync(`worker/${n}.js`, 'utf8') })), modulesRoot: '.', durableObjects: { ROOM: { className: 'Room', useSQLite: true } }, compatibilityDate: '2026-08-01', d1Databases: { DB: 'test' }, bindings: { VERSION: 'w', ADMIN_TOKEN: TOKEN, GIFT_DOW: '7' } });
  db = await mf.getD1Database('DB');
  for (const q of readdirSync('migrations').filter(f => f.endsWith('.sql')).sort().map(f => readFileSync(`migrations/${f}`, 'utf8')).join(';').replace(/--.*$/gm, '').split(';')) if (q.trim()) await db.prepare(q).run();
});
after(() => mf.dispose());
const P = n => ({ id: 'p-' + String(n).padStart(16, '0'), key: String(n).padStart(48, 'a') });
const call = async (p, b, ip = '1.1.1.1', h = {}) => { const r = await mf.dispatchFetch(O + '/api/' + p, { method: 'POST', headers: { 'content-type': 'application/json', origin: O, 'cf-connecting-ip': ip, ...h }, body: JSON.stringify(b) }); return [r.status, await r.json()]; };
const admin = b => call('admin', b, 'x', { authorization: 'Bearer ' + TOKEN });
const day = t => new Date(t).toISOString().slice(0, 10);

test('상점 가격이 게임 화면과 같다', () => {
  const g = readFileSync('web/game.js', 'utf8'), buy = {};
  for (const m of g.matchAll(/\{(?:i:\d+,)?id:'([a-z0-9]+)'[^\n]*?\bbuy:(\d+)/g)) buy[m[1]] = +m[2];
  buy.kangpu = +/const PRICE=(\d+)/.exec(g)[1];
  assert.deepEqual(buy, SHOP); for (const k of UNIQUE) assert.ok(Object.hasOwn(SHOP, k));
});
test('기기 값 옮기기: 상한을 넘는 크레딧과 그 안에 안 드는 물건은 버린다', () => {
  assert.deepEqual(startCredit({ ce: 900, cs: 500, kb: { sled: 1, skipper: 1 }, pt: { core: 3, whale: 2 }, kp: 1 }), { amount: 400, keep: ['sled', 'kangpu'], drop: ['core'] });
  assert.deepEqual(startCredit({ ce: 1e12, cs: -5, kb: { flush: 1, bungeo: 1, clunker: 1, sled: 1 }, pt: { crown: 3, diamond: 3 } }), { amount: 300, keep: ['sled', 'bungeo', 'clunker', 'flush'], drop: ['diamond', 'crown'] });
  assert.deepEqual(startCredit({ ce: 'x', kb: [1], pt: null }), { amount: 0, keep: [], drop: [] }); assert.deepEqual(startCredit(null), { amount: 0, keep: [], drop: [] });
});
test('처음 한 번만 옮기고, 남의 키로는 못 본다', async () => {
  let [s, j] = await call('wallet', { ...P(1), dev: { ce: 900, cs: 500, kb: { sled: 1 }, kp: 1 } }); assert.equal(s, 200); assert.equal(j.cr, 400); assert.deepEqual(j.own.sort(), ['kangpu', 'sled']); assert.deepEqual(j.moved, { cr: 400, drop: [] });
  [s, j] = await call('wallet', { ...P(1), dev: { ce: 99999 } }); assert.equal(j.cr, 400); assert.equal(j.moved, undefined);
  [s] = await call('wallet', { id: P(1).id, key: 'c'.repeat(48) }); assert.equal(s, 403);
  [s] = await call('wallet', { id: 'x', key: 'y' }); assert.equal(s, 400);
});
test('사기: 잔액이 있어야 사고, 같은 것은 한 번만 값을 낸다', async () => {
  let [s, j] = await call('wallet', { ...P(1), op: 'buy', item: 'bungeo' }); assert.equal(s, 402); assert.equal(j.error, 'credit'); assert.equal(j.cr, 400);
  [s] = await call('wallet', { ...P(1), op: 'buy', item: 'rocket' }); assert.equal(s, 400);
  [s, j] = await admin({ op: 'credit', id: P(1).id, amount: 1000, why: '테스트' }); assert.equal(j.cr, 1400);
  [s, j] = await call('wallet', { ...P(1), op: 'buy', item: 'bungeo' }); assert.deepEqual([s, j.cr, j.add, j.own.includes('bungeo')], [200, 200, -1200, true]);
  [s, j] = await call('wallet', { ...P(1), op: 'buy', item: 'bungeo' }); assert.deepEqual([s, j.cr, j.add], [200, 200, 0]);
  // 동시에 두 개를 눌러도 잔액보다 많이 쓰지 못한다
  await admin({ op: 'credit', id: P(1).id, amount: 1400, why: '' });
  const r = await Promise.all(['clunker', 'sled', 'flush'].map(item => call('wallet', { ...P(1), op: 'buy', item })));
  const [, last] = await call('wallet', P(1)), spent = r.filter(x => x[0] === 200).reduce((t, x) => t - x[1].add, 0);
  assert.ok(last.cr >= 0); assert.ok(spent <= 1600); assert.equal(last.cr, 1600 - spent);
});
test('미션: 하루 한 번씩, 세 개를 받아야 보너스, 날짜는 오늘 앞뒤 하루만, 24시간에 이틀치까지', async () => {
  const me = P(3), now = Date.now(), t = day(now), y = day(now - 864e5), z = day(now + 864e5);
  await call('wallet', me);
  let [s, j] = await call('wallet', { ...me, op: 'mission', day: '2020-01-01', i: 0 }); assert.equal(s, 400);
  [s] = await call('wallet', { ...me, op: 'mission', day: t, i: 5 }); assert.equal(s, 400);
  [s, j] = await call('wallet', { ...me, op: 'mission', day: t, i: 'a' }); assert.deepEqual([s, j.error], [409, 'not yet']);
  for (const i of [0, 1, 2]) { [s, j] = await call('wallet', { ...me, op: 'mission', day: t, i }); assert.deepEqual([s, j.add], [200, 30]); }
  [s, j] = await call('wallet', { ...me, op: 'mission', day: t, i: 0 }); assert.deepEqual([j.add, j.cr], [0, 90]);
  [s, j] = await call('wallet', { ...me, op: 'mission', day: t, i: 'a' }); assert.deepEqual([j.add, j.streak, j.cr], [50, 1, 140]);
  for (const i of [0, 1, 2, 'a']) { [s] = await call('wallet', { ...me, op: 'mission', day: y, i }); assert.equal(s, 200); }
  [s, j] = await call('wallet', { ...me, op: 'mission', day: z, i: 0 }); assert.deepEqual([s, j.error], [409, 'limit']);
});
test('미션 연속 기록은 서버가 센다', async () => {
  const me = P(4), now = Date.now(), t = day(now); await call('wallet', me);
  await db.prepare("INSERT INTO wallet VALUES (?, 'msa', ?, 50, 0, 0), (?, 'msa', ?, 60, 0, 0)").bind(me.id, day(now - 864e5), me.id, day(now - 2 * 864e5)).run();
  for (const i of [0, 1, 2]) await call('wallet', { ...me, op: 'mission', day: t, i });
  const [, j] = await call('wallet', { ...me, op: 'mission', day: t, i: 'a' }); assert.deepEqual([j.add, j.streak], [70, 3]);
});
test('초대 보상은 서버가 준다. 예전 초대 중 기기가 못 받은 만큼은 처음 옮길 때 준다', async () => {
  const host = P(10), guest = P(11);
  await call('wallet', host); await call('save', { ...guest, data: { best: { dusk2: 80 } } }); await call('wallet', guest);
  let [s, j] = await call('invite', { ...guest, by: host.id }, '9.9.9.9'); assert.deepEqual([s, j.got], [200, 100]);
  assert.equal((await call('wallet', guest))[1].cr, 100); assert.equal((await call('wallet', host))[1].cr, 150);
  const old = P(12); await db.prepare("INSERT INTO invites VALUES ('p-00000000000000e1', ?, 'h', 0, 1, 0), ('p-00000000000000e2', ?, 'h2', 0, 1, 0)").bind(old.id, old.id).run();
  [s, j] = await call('wallet', { ...old, dev: { ce: 150, ci: { [old.id]: 1 } } }); assert.equal(j.cr, 300, '기기가 받은 한 명(150)에 못 받은 한 명(150)');
});
test('복구 코드를 한 곳에서 한 시간에 20번 넘게 틀리면 막는다', async () => {
  for (let i = 0; i < 20; i++) assert.equal((await call('open', { code: 'f'.repeat(64) }, '7.7.7.7'))[0], 404);
  const [s, j] = await call('open', { code: 'f'.repeat(64) }, '7.7.7.7'); assert.deepEqual([s, j.error], [429, 'too many tries']);
  assert.equal((await call('open', { code: 'f'.repeat(64) }, '7.7.7.8'))[0], 404);
});
test('크레딧으로 사는 차의 기록은 산 사람만 랭킹에 올린다', async () => {
  assert.equal((await call('scores', { ...P(1), nick: '팥붕주인', best: { dusk2: 90 }, by: { dusk2: 'bungeo' } }))[0], 200);
  const [s, j] = await call('scores', { ...P(3), nick: '빌린차', best: { dusk2: 90 }, by: { dusk2: 'bungeo' } }); assert.deepEqual([s, j.error], [422, 'kart']);
});
test('차단되면 사거나 받지 못하고, 운영자는 지갑을 볼 수 있다', async () => {
  await admin({ op: 'ban', id: P(1).id, why: 't' });
  assert.equal((await call('wallet', { ...P(1), op: 'buy', item: 'sled' }))[0], 403);
  assert.equal((await call('wallet', { ...P(1), op: 'mission', day: day(Date.now()), i: 0 }))[0], 403);
  const [, j] = await admin({ op: 'wallet', id: P(1).id }); assert.ok(j.rows.some(r => r.kind === 'start')); assert.equal(typeof j.cr, 'number');
  assert.equal((await admin({ op: 'credit', id: P(1).id, amount: 1.5 }))[0], 400);
  await admin({ op: 'unban', id: P(1).id });
});

test('보상 값이 게임 화면과 같다', () => {
  const g = readFileSync('web/game.js', 'utf8'), m = /const SOLO_CR=(\d+),SOLO_DAY=(\d+),WELCOME=(\d+),WEEK_CR=(\d+);/.exec(g);
  assert.deepEqual(m.slice(1).map(Number), [SOLO_CR, SOLO_DAY, WELCOME, WEEK_CR]);
  // 이벤트 크레딧(환영 + 한 달 토요일 선물)만으로는 유니크 파츠에 닿지 않는다
  assert.ok(WELCOME + WEEK_CR * 5 < Math.min(...[...UNIQUE].map(k => SHOP[k])) / 2); assert.ok(WELCOME < SHOP.sled);
  assert.equal(dowOf(Date.UTC(2027, 0, 1, 14, 59)), 5); assert.equal(dowOf(Date.UTC(2027, 0, 1, 15, 0)), 6); assert.equal(dowOf(Date.UTC(2027, 0, 3, 3)), 0);
});
test('혼자 달리기: 완주마다 조금, 처음 완주엔 환영 선물 한 번, 너무 빠른 판과 연달아 보내기는 안 준다, 하루 상한', async () => {
  const me = P(20), ms = Math.round(minMs('dusk2') * 1.5), today = dayOf(Date.now());
  await call('wallet', me);
  let [s, j] = await call('wallet', { ...me, op: 'solo', course: 'nope', ms }); assert.equal(s, 400);
  [s] = await call('wallet', { ...me, op: 'solo', course: 'dusk2~p', ms }); assert.equal(s, 400);
  [s, j] = await call('wallet', { ...me, op: 'solo', course: 'dusk2', ms: Math.round(minMs('dusk2')) }); assert.deepEqual([s, j.add, j.why, j.wel, j.cr], [200, 0, 'fast', undefined, 0]);
  [s, j] = await call('wallet', { ...me, op: 'solo', course: 'dusk2', ms }); assert.deepEqual([s, j.add, j.wel, j.solo, j.soloMax, j.cr], [200, WELCOME + SOLO_CR, WELCOME, SOLO_CR, SOLO_DAY, WELCOME + SOLO_CR]);
  // 방금 받았으면 이 판을 달릴 시간이 지나기 전에는 또 못 받는다 (창 두 개로 보내도)
  [s, j] = await call('wallet', { ...me, op: 'solo', course: 'dusk2', ms }); assert.deepEqual([j.add, j.why, j.wel], [0, 'wait', undefined]);
  // 지름길 코스는 평균 속도 검사를 느슨하게 한다
  await db.prepare("UPDATE wallet SET at = at - 3600000 WHERE player_id = ? AND kind = 'solo'").bind(me.id).run();
  [s, j] = await call('wallet', { ...me, op: 'solo', course: 'giant2', ms: Math.round(minMs('giant2') * 1.05) }); assert.equal(j.add, SOLO_CR);
  // 하루 상한에 가까우면 남은 만큼만, 다 차면 cap
  await db.prepare("INSERT INTO wallet (player_id, kind, ref, amount, day, at) VALUES (?, 'solo', 'old', ?, ?, 0)").bind(me.id, SOLO_DAY - 2 * SOLO_CR - 5, today).run();
  await db.prepare("UPDATE wallet SET at = at - 3600000 WHERE player_id = ? AND kind = 'solo'").bind(me.id).run();
  [s, j] = await call('wallet', { ...me, op: 'solo', course: 'dusk2', ms }); assert.deepEqual([j.add, j.solo], [5, SOLO_DAY]);
  await db.prepare("UPDATE wallet SET at = at - 3600000 WHERE player_id = ? AND kind = 'solo'").bind(me.id).run();
  [s, j] = await call('wallet', { ...me, op: 'solo', course: 'dusk2', ms }); assert.deepEqual([j.add, j.why], [0, 'cap']);
  // 차단되면 못 받는다
  const bad = P(21); await call('wallet', bad); await admin({ op: 'ban', id: bad.id, why: 't' });
  [s, j] = await call('wallet', { ...bad, op: 'solo', course: 'dusk2', ms }); assert.deepEqual([j.add, j.why, j.cr], [0, 'ban', 0]);
});
test('토요일 선물: 그날 처음 지갑을 열 때 한 번, 다른 날에는 없다', async () => {
  const mk = dow => new Miniflare({ modules: ['index', 'room', 'rules'].map(n => ({ type: 'ESModule', path: `worker/${n}.js`, contents: readFileSync(`worker/${n}.js`, 'utf8') })), modulesRoot: '.', durableObjects: { ROOM: { className: 'Room', useSQLite: true } }, compatibilityDate: '2026-08-01', d1Databases: { DB: 'gift' + dow }, bindings: { GIFT_DOW: String(dow) } });
  for (const [dow, got] of [[dowOf(Date.now()), WEEK_CR], [(dowOf(Date.now()) + 1) % 7, undefined]]) {
    const m = mk(dow), d = await m.getD1Database('DB');
    for (const q of readdirSync('migrations').filter(f => f.endsWith('.sql')).sort().map(f => readFileSync(`migrations/${f}`, 'utf8')).join(';').replace(/--.*$/gm, '').split(';')) if (q.trim()) await d.prepare(q).run();
    const w = async b => (await m.dispatchFetch(O + '/api/wallet', { method: 'POST', headers: { 'content-type': 'application/json', origin: O }, body: JSON.stringify(b) })).json();
    let j = await w(P(30)); assert.deepEqual([j.gift, j.cr, j.wk], [got, got || 0, !!got]);
    j = await w(P(30)); assert.deepEqual([j.gift, j.cr], [undefined, got || 0]);
    j = await w({ ...P(30), op: 'mission', day: day(Date.now()), i: 0 }); assert.equal(j.gift, undefined);
    await m.dispose();
  }
});
test('운영자 충전: 계정 번호로, 한 번에 상한까지, 없는 계정은 안 되고, 기록이 남는다. 비밀 값을 여러 번 틀리면 막는다', async () => {
  const me = P(40); await call('wallet', me);
  const num = me.id.slice(2).toUpperCase().replace(/(.{4})(?=.)/g, '$1-');
  let [s, j] = await admin({ op: 'credit', id: num, amount: 700, why: '이벤트 당첨' }); assert.deepEqual([s, j.cr, j.amount], [200, 700, 700]);
  [s] = await admin({ op: 'credit', id: num, amount: ADM_MAX + 1, why: 'x' }); assert.equal(s, 400);
  [s, j] = await admin({ op: 'credit', id: num, amount: -1000, why: '회수' }); assert.deepEqual([s, j.amount, j.cr], [200, -700, 0]);
  [s, j] = await admin({ op: 'credit', id: num, amount: -5, why: '회수' }); assert.deepEqual([s, j.error], [409, 'nothing to take']);
  [s, j] = await admin({ op: 'credit', id: 'p-00000000000000ff', amount: 5, why: '' }); assert.deepEqual([s, j.error], [404, 'no such player']);
  [s, j] = await admin({ op: 'wallet', id: num }); assert.deepEqual([j.id, j.known, j.log.map(r => [r.op, r.amount, r.why])], [me.id, true, [['credit', -700, '회수'], ['credit', 700, '이벤트 당첨']]]);
  [s, j] = await admin({ op: 'log' }); assert.ok(j.log.some(r => r.id === me.id && r.amount === 700 && r.ip.length === 12));
  for (let i = 0; i < 10; i++) assert.equal((await call('admin', { op: 'list' }, '9.9.9.9', { authorization: 'Bearer wrong-token-0123456789' }))[0], 401);
  assert.equal((await call('admin', { op: 'list' }, '9.9.9.9', { authorization: 'Bearer ' + TOKEN }))[0], 429);
  assert.equal((await call('admin', { op: 'list' }, '8.8.8.8', { authorization: 'Bearer ' + TOKEN }))[0], 200);
});
