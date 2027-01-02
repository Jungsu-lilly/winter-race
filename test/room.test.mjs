import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { Miniflare } from 'miniflare';
let mf; const O = 'https://race.test', PAGES = 'https://me.github.io';
before(async () => {
  mf = new Miniflare({ modules: ['index', 'room', 'rules'].map(n => ({ type: 'ESModule', path: `worker/${n}.js`, contents: readFileSync(`worker/${n}.js`, 'utf8').replace('const LEAD = 7000', 'const LEAD = -120000').replace('const GRACE = 60000', 'const GRACE = 700').replace('const LAST = 30000', 'const LAST = 900').replace('const LIST = 60000', 'const LIST = 1500') })),
    modulesRoot: '.', compatibilityDate: '2026-08-01', d1Databases: { DB: 'test' }, durableObjects: { ROOM: { className: 'Room', useSQLite: true } }, bindings: { ALLOW_ORIGIN: PAGES, GIFT_DOW: '7' } });
  const db = await mf.getD1Database('DB');
  for (const q of readdirSync('migrations').filter(f => f.endsWith('.sql')).sort().map(f => readFileSync(`migrations/${f}`, 'utf8')).join(';').replace(/--.*$/gm, '').split(';')) if (q.trim()) await db.prepare(q).run();
});
after(() => mf.dispose());
const open = (code, n, o = {}) => mf.dispatchFetch(`${O}/api/room?code=${code}&key=${String(n).padStart(32, '0')}&nick=${encodeURIComponent(o.nick || '선수' + n)}&kart=${o.kart || 'bunny'}&color=1${o.make ? '&new=1' : ''}${o.pub ? '&pub=1' : ''}`, { headers: { upgrade: 'websocket', origin: o.origin || O } });
async function join(code, n, o) {
  const r = await open(code, n, o); assert.equal(r.status, 101); const ws = r.webSocket, q = [], w = []; ws.accept();
  ws.addEventListener('message', e => { const m = e.data === 'pong' ? { t: 'pong' } : JSON.parse(e.data); q.push(m); for (const f of [...w]) f(); });
  // 조건에 맞는 메시지가 올 때까지 기다린다 (받은 순서대로 소비)
  const until = f => new Promise((ok, no) => { const go = () => { const k = q.findIndex(f); if (k >= 0) { w.splice(w.indexOf(go), 1); clearTimeout(t); ok(q.splice(0, k + 1).at(-1)); } }, t = setTimeout(() => no(new Error('안 옴: ' + f + ' 받은 것: ' + JSON.stringify(q))), 4000); w.push(go); go(); });
  return { ws, q, until, say: m => ws.send(JSON.stringify(m)), room: f => until(m => m.t === 'room' && f(m)) };
}
const me = (r, i) => r.pl.find(p => p.i === i);

test('방 만들기, 번갈아 팀 배정, 잘못된 접속', async () => {
  const a = await join('AAAA2', 1, { make: 1, nick: '방장' }), b = await join('AAAA2', 2, { origin: PAGES });
  const r = await a.room(r => r.pl.length === 2); assert.equal(r.host, 0); assert.deepEqual(r.pl.map(p => p.team), [0, 1]); assert.equal(r.pl[0].nick, '방장'); assert.ok(!JSON.stringify(r).includes('0'.repeat(31)));
  assert.equal((await (await join('ZZZZ2', 3)).until(m => m.t === 'bye')).why, 'none');
  assert.equal((await (await join('AAAA2', 3, { make: 1 })).until(m => m.t === 'bye')).why, 'taken');
  assert.equal((await open('AAAA2', 4, { origin: 'https://evil.test' })).status, 403); assert.equal((await open('aaa', 4)).status, 400);
  b.ws.close(); a.ws.close();
});
test('모두 준비해야, 방장만 시작할 수 있다', async () => {
  const a = await join('AAAA3', 1, { make: 1 }); a.say({ t: 'start' }); assert.equal((await a.until(m => m.t === 'no')).why, 'team');
  const b = await join('AAAA3', 2); await b.until(m => m.t === 'room'); a.say({ t: 'start' }); assert.equal((await a.until(m => m.t === 'no')).why, 'ready');
  b.say({ t: 'course', n: 1 }); b.say({ t: 'kick', i: 0 }); b.say({ t: 'start' }); b.say({ t: 'ready', on: true });
  const r = await a.room(r => me(r, 1)?.ready); assert.equal(r.course, 3); assert.equal(r.phase, 'lobby'); assert.equal(r.pl.length, 2);
  a.say({ t: 'course', n: 15 }); a.say({ t: 'start' }); const g = await b.until(m => m.t === 'go'); assert.equal(g.course, 15); assert.equal(g.pl.length, 2);
});
test('방장은 추방할 수 있고, 추방되면 다시 못 들어온다', async () => {
  const a = await join('AAAA4', 1, { make: 1 }), b = await join('AAAA4', 2); await a.room(r => r.pl.length === 2); a.say({ t: 'kick', i: 1 });
  assert.equal((await b.until(m => m.t === 'bye')).why, 'kick'); await a.room(r => r.pl.length === 1);
  assert.equal((await (await join('AAAA4', 2)).until(m => m.t === 'bye')).why, 'kick');
});
test('위치를 나누고, 순위와 팀 점수와 크레딧을 준다', async () => {
  const a = await join('AAAA5', 1, { make: 1 }), b = await join('AAAA5', 2, { kart: 'flush' }), c = await join('AAAA5', 3, { kart: 'kangpu' });
  assert.deepEqual((await a.room(r => r.pl.length === 3)).pl.map(p => p.kart), ['bunny', 'flush', 'kangpu']); b.say({ t: 'ready', on: true }); c.say({ t: 'ready', on: true }); await a.room(r => r.pl.filter(p => p.ready).length === 2); a.say({ t: 'start' }); await c.until(m => m.t === 'go');
  a.say({ t: 'p', d: [1, 50, 0, 40, 40, 0, 0, 0] }); a.say({ t: 'p', d: [1, 'x', 0, 40, 40, 0, 0, 0] }); a.say({ t: 'p', d: [2, 60, 0, 40, 40, 0, 0, 0] });
  assert.deepEqual((await b.until(m => m.t === 'p')).d[1], 50); assert.equal((await b.until(m => m.t === 'p')).d[1], 60);
  b.say({ t: 'fin', ms: 1000 }); const f = await a.until(m => m.t === 'fin'); assert.ok(f.ms > 100000, '터무니없는 시간은 서버 시간으로'); a.say({ t: 'fin', ms: f.ms + 50 });
  // c는 안 들어온다 → 마감 뒤 자동으로 끝난다
  const e = await c.until(m => m.t === 'end'); assert.deepEqual(e.rows.map(r => [r.i, r.pts, r.cr]), [[1, 10, 27], [0, 8, 10], [2, 0, 0]]); assert.equal(e.win, 1); assert.deepEqual(e.avg, [4, 10]);
  assert.equal((await a.room(r => r.phase === 'lobby')).pl.some(p => p.ready), false);
});
test('개인전: 방장만 고르고, 두 명이면 팀 없이 시작하고, 순위대로 크레딧을 준다', async () => {
  const a = await join('AAAA9', 1, { make: 1 }); a.say({ t: 'solo', on: true }); assert.equal((await a.room(r => r.solo)).solo, true);
  a.say({ t: 'start' }); assert.equal((await a.until(m => m.t === 'no')).why, 'two');
  const b = await join('AAAA9', 2), c = await join('AAAA9', 3); await a.room(r => r.pl.length === 3);
  b.say({ t: 'solo', on: false }); b.say({ t: 'team' }); b.say({ t: 'ready', on: true }); c.say({ t: 'ready', on: true });
  const r = await a.room(r => r.pl.filter(p => p.ready).length === 2); assert.equal(r.solo, true); assert.deepEqual(r.pl.map(p => p.team), [0, 1, 0], '개인전에서는 팀을 못 바꾼다');
  a.say({ t: 'start' }); const g = await c.until(m => m.t === 'go'); assert.equal(g.solo, true); assert.equal(g.pl.length, 3);
  b.say({ t: 'fin', ms: 1000 }); const f = await a.until(m => m.t === 'fin'); a.say({ t: 'fin', ms: f.ms + 50 });
  // 1등 20+5, 2등은 가운데 14, 미완주는 0. 세 명이라 완주한 사람은 +2씩
  const e = await c.until(m => m.t === 'end'); assert.deepEqual(e.rows.map(r => [r.i, r.cr]), [[1, 27], [0, 16], [2, 0]]); assert.equal(e.solo, true); assert.equal(e.win, -1);
  assert.equal((await a.room(r => r.phase === 'lobby')).solo, true, '판이 끝나도 개인전이 그대로');
  a.say({ t: 'solo', on: false }); assert.equal((await b.room(r => !r.solo)).solo, false);
});
test('상대가 달리다 나가도 완주하면 크레딧을 받는다', async () => {
  const a = await join('AAAA6', 1, { make: 1 }), b = await join('AAAA6', 2); b.say({ t: 'ready', on: true }); await a.room(r => me(r, 1)?.ready); a.say({ t: 'start' }); await b.until(m => m.t === 'go');
  b.say({ t: 'leave' }); await a.room(r => r.pl.length === 1); a.say({ t: 'fin', ms: 1 }); const e = await a.until(m => m.t === 'end'); assert.equal(e.win, 0); assert.equal(e.rows[0].cr, 25);
});
test('계정을 확인한 사람만 완주 크레딧이 서버 지갑에 들어간다', async () => {
  const P = n => ({ id: 'p-' + String(n).padStart(16, '0'), key: String(n).padStart(48, 'b') });
  const wal = b => mf.dispatchFetch(O + '/api/wallet', { method: 'POST', headers: { 'content-type': 'application/json', origin: O }, body: JSON.stringify(b) }).then(r => r.json());
  assert.equal((await wal(P(71))).cr, 0); assert.equal((await wal(P(72))).cr, 0);
  const a = await join('AAAB7', 71, { make: 1 }), b = await join('AAAB7', 72);
  a.say({ t: 'me', ...P(71) }); assert.equal((await a.until(m => m.t === 'me')).ok, true);
  b.say({ t: 'me', id: P(72).id, key: 'c'.repeat(48) }); assert.equal((await b.until(m => m.t === 'no')).why, 'me', '남의 아이디는 안 된다');
  b.say({ t: 'ready', on: true }); await a.room(r => me(r, 1)?.ready); a.say({ t: 'start' }); await b.until(m => m.t === 'go');
  b.say({ t: 'leave' }); await a.room(r => r.pl.length === 1); a.say({ t: 'fin', ms: 1 }); const e = await a.until(m => m.t === 'end');
  // 처음 완주한 계정은 환영 선물을 한 번 더 받는다
  assert.deepEqual([e.rows[0].cr, e.rows[0].got, e.rows[0].wel], [25, 25, 300]);
  assert.equal((await wal(P(71))).cr, 325); assert.equal((await wal(P(72))).cr, 0);
  // 같은 계정이 다시 완주하면 환영 선물은 없다
  const c = await join('AAAB8', 71, { make: 1 }), d = await join('AAAB8', 73); c.say({ t: 'me', ...P(71) }); await c.until(m => m.t === 'me');
  d.say({ t: 'ready', on: true }); await c.room(r => me(r, 1)?.ready); c.say({ t: 'start' }); await d.until(m => m.t === 'go');
  d.say({ t: 'leave' }); await c.room(r => r.pl.length === 1); c.say({ t: 'fin', ms: 1 }); const f = await c.until(m => m.t === 'end');
  assert.deepEqual([f.rows[0].got, f.rows[0].wel], [25, 0]); assert.equal((await wal(P(71))).cr, 350);
});
test('테스터 감사 크레딧: 대결 완주로도 하루 한 번 받고, 본인에게만 알린다', async () => {
  const P = n => ({ id: 'p-' + String(n).padStart(16, '0'), key: String(n).padStart(48, 'a') }), db = await mf.getD1Database('DB');
  const wal = b => mf.dispatchFetch(O + '/api/wallet', { method: 'POST', headers: { 'content-type': 'application/json', origin: O }, body: JSON.stringify(b) }).then(r => r.json());
  await wal(P(81)); await wal(P(82)); await db.prepare("INSERT INTO tester_set VALUES (1, 'TESTCODE', 1, 1, 30, 0)").run(); await db.prepare("INSERT INTO testers VALUES (?, 'code', 0)").bind(P(81).id).run();
  for (const [code, first] of [['AAAC2', true], ['AAAC3', false]]) {
    const a = await join(code, 81, { make: 1 }), b = await join(code, 82); for (const [x, n] of [[a, 81], [b, 82]]) { x.say({ t: 'me', ...P(n) }); await x.until(m => m.t === 'me'); }
    a.say({ t: 'solo', on: true }); await a.room(r => r.solo); b.say({ t: 'ready', on: true }); await a.room(r => me(r, 1)?.ready); a.say({ t: 'start' }); await b.until(m => m.t === 'go');
    a.say({ t: 'fin', ms: 1 }); await b.until(m => m.t === 'fin'); b.say({ t: 'fin', ms: 1 });
    if (first) assert.deepEqual(await a.until(m => m.t === 'tst'), { t: 'tst', cr: 200, all: 0 });
    const e = await a.until(m => m.t === 'end'), z = await b.until(m => m.t === 'end'); assert.ok(!/tst|tester/.test(JSON.stringify([e, z])));
    for (const x of [a, b]) { assert.ok(!x.q.some(m => m.t === 'tst')); x.say({ t: 'leave' }); }
  }
  assert.deepEqual((await wal(P(81))).tester, { n: 1, max: 14, today: true, on: true }); assert.equal((await wal(P(82))).tester, undefined);
});
test('잠깐 끊기면 자리를 지키고, 오래 끊기면 방장을 넘긴다', async () => {
  let a = await join('AAAA7', 1, { make: 1 }); const b = await join('AAAA7', 2); await b.until(m => m.t === 'room');
  a.ws.close(); await b.room(r => me(r, 0)?.on === false); a = await join('AAAA7', 1); const r = await b.room(r => me(r, 0)?.on); assert.equal(r.host, 0); assert.equal(r.pl.length, 2);
  a.ws.close(); const z = await b.room(r => r.pl.length === 1); assert.equal(z.host, 1);
});
test('채팅은 방 사람 모두에게 가고, 길이와 속도를 제한한다', async () => {
  const a = await join('AAAA8', 1, { make: 1, nick: '방장' }), b = await join('AAAA8', 2); await a.room(r => r.pl.length === 2);
  b.say({ t: 'chat', x: '  ' }); b.say({ t: 'chat', x: 5 }); b.say({ t: 'chat', x: ' 안녕\n<b>ㅋㅋ</b>\u202e ' }); assert.deepEqual(await a.until(m => m.t === 'chat'), { t: 'chat', i: 1, nick: '선수2', team: 1, x: '안녕 <b>ㅋㅋ</b>' });
  b.say({ t: 'chat', x: 'ㅋ'.repeat(200) }); assert.equal((await a.until(m => m.t === 'chat')).x.length, 60); assert.equal((await b.until(m => m.t === 'chat')).nick, '선수2');
  for (let i = 0; i < 4; i++) b.say({ t: 'chat', x: '도배' + i }); assert.equal((await b.until(m => m.t === 'no')).why, 'chat'); assert.equal((await a.until(m => m.x === '도배2')).i, 1);
});
test('방에서도 욕설 이름은 손님으로, 욕설과 광고 채팅은 보내지 않는다', async () => {
  const a = await join('AAAB2', 1, { make: 1, nick: '씨발왕' }); assert.equal((await a.until(m => m.t === 'no')).why, 'nick');
  assert.equal(me(await a.room(r => r.pl.length === 1), 0).nick, '손님');
  const b = await join('AAAB2', 2); await a.room(r => r.pl.length === 2);
  b.say({ t: 'chat', x: 'ㅅ ㅂ' }); assert.equal((await b.until(m => m.t === 'no')).why, 'word');
  b.say({ t: 'chat', x: '카톡 주세요' }); assert.equal((await b.until(m => m.t === 'no')).why, 'word');
  b.say({ t: 'chat', x: '한 판 더!' }); assert.equal((await a.until(m => m.t === 'chat')).x, '한 판 더!');
  a.say({ t: 'look', nick: '눈사람' }); assert.equal(me(await b.room(r => me(r, 0)?.nick === '눈사람'), 0).nick, '눈사람');
  a.ws.close(); b.ws.close();
});
test('GitHub Pages에서 온 랭킹 요청에 CORS 허가를 붙인다', async () => {
  const q = o => mf.dispatchFetch(O + '/api/scores', { method: 'OPTIONS', headers: { origin: o } });
  assert.equal((await q(PAGES)).headers.get('access-control-allow-origin'), PAGES); assert.equal((await q('https://evil.test')).headers.get('access-control-allow-origin'), null);
});

// 열린 방 목록
const list = async (o = O) => { const r = await mf.dispatchFetch(O + '/api/rooms', { headers: { origin: o } }); assert.equal(r.status, 200); return r; };
const rooms = async () => (await (await list()).json()).rooms;
const wait = async (f, what) => { for (let i = 0; i < 80; i++) { const l = await rooms(); if (f(l)) return l; await new Promise(r => setTimeout(r, 50)); } throw new Error('목록이 안 바뀜: ' + what + ' ' + JSON.stringify(await rooms())); };
const one = (l, c) => l.find(x => x.code === c);
test('공개 방만 목록에 보이고, 인원·코스·경기 중 여부를 알려 준다', async () => {
  const a = await join('PUBA2', 1, { make: 1, pub: 1, nick: '공개방장' }), z = await join('PRVA2', 9, { make: 1, nick: '비공개' });
  await a.room(r => r.pub === true); assert.equal((await z.room(() => true)).pub, false);
  let l = await wait(l => one(l, 'PUBA2'), '공개 방'); assert.deepEqual(one(l, 'PUBA2'), { code: 'PUBA2', host: '공개방장', n: 1, max: 8, course: 3, solo: false, parts: false, race: false }); assert.equal(one(l, 'PRVA2'), undefined);
  const b = await join('PUBA2', 2); await a.room(r => r.pl.length === 2); a.say({ t: 'course', n: 6 }); a.say({ t: 'parts', on: true });
  await wait(l => one(l, 'PUBA2')?.n === 2 && one(l, 'PUBA2').course === 6 && one(l, 'PUBA2').parts, '인원 2, 코스 6, 파츠');
  b.say({ t: 'ready', on: true }); await a.room(r => me(r, 1)?.ready); a.say({ t: 'start' }); await b.until(m => m.t === 'go');
  await wait(l => one(l, 'PUBA2')?.race, '경기 중');
  // 목록에서 본 사람이 경기 중에 들어오면 대기실에서 기다린다
  const c = await join('PUBA2', 3); const r = await c.room(() => true); assert.equal(r.phase, 'race'); assert.equal(me(r, 2).race, false);
  for (const x of [a, b, c, z]) x.say({ t: 'leave' });
  await wait(l => !one(l, 'PUBA2') && !one(l, 'PRVA2'), '모두 나간 방은 사라진다');
});
test('방장만 공개와 비공개를 바꾸고, 비공개로 바꾸면 목록에서 빠진다', async () => {
  const a = await join('PUBB2', 1, { make: 1, pub: 1 }), b = await join('PUBB2', 2); await a.room(r => r.pl.length === 2); await wait(l => one(l, 'PUBB2'), '공개');
  b.say({ t: 'pub', on: false }); b.say({ t: 'ready', on: true }); assert.equal((await a.room(r => me(r, 1)?.ready)).pub, true);
  a.say({ t: 'pub', on: false }); await a.room(r => r.pub === false); await wait(l => !one(l, 'PUBB2'), '비공개로 바꿈');
  a.say({ t: 'pub', on: true }); await wait(l => one(l, 'PUBB2')?.n === 2, '다시 공개');
  a.say({ t: 'solo', on: true }); await wait(l => one(l, 'PUBB2')?.solo === true, '개인전으로 바꿈');
  // 모두 연결이 끊기면 목록에서 빠지고, 다시 붙으면 돌아온다
  a.ws.close(); b.ws.close(); await wait(l => !one(l, 'PUBB2'), '모두 끊김');
});
test('목록은 한동안 소식이 없는 방을 빼고, 살아 있는 방은 계속 새로 적는다', async () => {
  const db = await mf.getD1Database('DB'), now = Date.now();
  await db.prepare('INSERT INTO rooms (code, host, n, course, at) VALUES (?, ?, 1, 0, ?), (?, ?, 1, 0, ?)').bind('OLDA2', '옛방', now - 200000, 'bad!!', '<b>', now).run();
  const a = await join('PUBC2', 1, { make: 1, pub: 1 }); await wait(l => one(l, 'PUBC2'), '새 방');
  const l = await rooms(); assert.equal(one(l, 'OLDA2'), undefined); assert.equal(one(l, 'bad!!'), undefined);
  const t0 = (await db.prepare('SELECT at FROM rooms WHERE code = ?').bind('PUBC2').first()).at;
  await new Promise(r => setTimeout(r, 2200)); const t1 = (await db.prepare('SELECT at FROM rooms WHERE code = ?').bind('PUBC2').first()).at; assert.ok(t1 > t0, '가만히 있어도 다시 적는다');
  a.say({ t: 'leave' }); await wait(l => !one(l, 'PUBC2'), '나감');
});
test('열린 방 목록은 GET만 받고, itch.io·GitHub Pages에서도 읽을 수 있다', async () => {
  assert.equal((await list(PAGES)).headers.get('access-control-allow-origin'), PAGES); assert.equal((await list('https://evil.test')).headers.get('access-control-allow-origin'), null);
  assert.equal((await mf.dispatchFetch(O + '/api/rooms', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).status, 405);
});
