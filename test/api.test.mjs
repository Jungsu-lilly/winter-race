import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { Miniflare } from 'miniflare';
let mf; const O = 'https://race.test', TOKEN = 'test-admin-token-0123456789';
before(async () => {
  mf = new Miniflare({ modules: ['index', 'room', 'rules'].map(n => ({ type: 'ESModule', path: `worker/${n}.js`, contents: readFileSync(`worker/${n}.js`, 'utf8') })), modulesRoot: '.', durableObjects: { ROOM: { className: 'Room', useSQLite: true } }, compatibilityDate: '2026-08-01', d1Databases: { DB: 'test' }, bindings: { VERSION: 'abc1234', ADMIN_TOKEN: TOKEN, ANDROID_APP_ID: 'com.example.race', ANDROID_SHA256: 'ab:'.repeat(31) + 'ab, nope, ' + 'AB:'.repeat(31) + 'AB' } });
  const db = await mf.getD1Database('DB');
  for (const q of readdirSync('migrations').filter(f => f.endsWith('.sql')).sort().map(f => readFileSync(`migrations/${f}`, 'utf8')).join(';').replace(/--.*$/gm, '').split(';')) if (q.trim()) await db.prepare(q).run();
});
after(() => mf.dispose());
const P = n => ({ id: 'p-' + String(n).padStart(16, '0'), key: String(n).padStart(48, 'a') });
const post = (b, h = {}) => mf.dispatchFetch(O + '/api/scores', { method: 'POST', headers: { 'content-type': 'application/json', origin: O, ...h }, body: typeof b === 'string' ? b : JSON.stringify(b) });
const get = async (id = '') => (await mf.dispatchFetch(O + '/api/scores?id=' + id)).json();

test('상태 확인은 DB와 버전을 본다', async () => assert.deepEqual(await (await mf.dispatchFetch(O + '/api/health')).json(), { ok: true, version: 'abc1234' }));
test('빠른 순으로 순위를 매기고 내 순위를 돌려준다', async () => {
  await post({ ...P(1), nick: '눈사람', car: 1, best: { ice2: 80.5, dusk2: 90 }, by: { ice2: '<b>' } });
  const j = await (await post({ ...P(2), nick: '제설차', car: 2, best: { ice2: 77.25 }, by: { ice2: 'comet' } })).json();
  assert.equal(j.me.ice2, 1); assert.equal(j.total.ice2, 2);
  assert.deepEqual(j.rows.find(r => r.id === P(2).id), { id: P(2).id, nick: '제설차', car: 2, best: { ice2: 77.25 }, by: { ice2: 'comet' } });
  assert.equal((await get(P(1).id)).me.ice2, 2); assert.equal((await get()).rows.find(r => r.id === P(1).id).by.ice2, 'rudolph');
});
test('느린 기록은 무시하고 빠른 기록만 갱신한다', async () => {
  await post({ ...P(1), nick: '눈사람', best: { ice2: 99 } }); assert.equal((await get()).rows.find(r => r.id === P(1).id).best.ice2, 80.5);
  await post({ ...P(1), nick: '눈사람', best: { ice2: 70 } }); assert.equal((await get(P(1).id)).me.ice2, 1);
});
test('다른 사람의 기록은 못 바꾼다', async () => {
  const r = await post({ id: P(1).id, key: 'b'.repeat(48), nick: '도둑', best: { ice2: 60 } });
  assert.equal(r.status, 403); assert.equal((await get()).rows.find(x => x.id === P(1).id).nick, '눈사람');
});
test('불가능하거나 잘못된 입력을 거절한다', async () => {
  for (const [b, s] of [[{ ...P(3), nick: 'x', best: { ice2: 10 } }, 422], [{ ...P(3), nick: 'x', best: { nope: 90, __proto__x: 1 } }, 422], [{ ...P(3), nick: 'x', best: { ice2: '80' } }, 422],
    [{ ...P(3), nick: ' \u202e ', best: { ice2: 80 } }, 400], [{ id: 'x', key: 'y' }, 400], ['{', 400], ['"' + 'a'.repeat(5000) + '"', 413]]) assert.equal((await post(b)).status, s, JSON.stringify(b).slice(0, 80));
  assert.equal((await post({ ...P(3), nick: 'x', best: { ice2: 80 } }, { origin: 'https://evil.test' })).status, 403);
  assert.equal((await mf.dispatchFetch(O + '/api/scores', { method: 'DELETE' })).status, 405);
});
test('이름은 12자로 자르고 비밀 키는 내보내지 않는다', async () => {
  const t = await (await post({ ...P(4), nick: '가나다라마바사아자차카타파하', best: { rain2: 95 } })).text();
  assert.ok(t.includes('"가나다라마바사아자차카타"')); assert.ok(!t.includes(P(4).key)); assert.ok(!t.includes('key'));
});

test('파츠 기록은 순정 기록과 따로 겨룬다', async () => {
  const j = await (await post({ ...P(5), nick: '파츠왕', best: { ice2: 90, 'ice2~p': 60, 'nope~p': 60, 'ice2~p~p': 60 } })).json();
  assert.equal(j.me['ice2~p'], 1); assert.equal(j.total['ice2~p'], 1); assert.ok(j.me.ice2 > 1); assert.deepEqual(Object.keys(j.rows.find(r => r.id === P(5).id).best).sort(), ['ice2', 'ice2~p']);
});
const to = (p, b) => mf.dispatchFetch(O + '/api/' + p, { method: 'POST', headers: { 'content-type': 'application/json', origin: O }, body: JSON.stringify(b) });
test('내 차고는 내 키로만 읽고 쓴다', async () => {
  const me = P(6); assert.deepEqual(await (await to('save', me)).json(), { data: null, at: 0 });
  assert.equal((await to('save', { ...me, data: { pt: { whale: 2 } } })).status, 200);
  assert.deepEqual((await (await to('save', me)).json()).data, { pt: { whale: 2 } });
  for (const x of [{}, { data: { pt: {} } }]) assert.equal((await to('save', { ...me, key: 'c'.repeat(48), ...x })).status, 403);
  assert.equal((await post({ ...me, key: 'c'.repeat(48), nick: '도둑', best: { ice2: 80 } })).status, 403);
  assert.equal((await to('save', { ...P(1), key: 'c'.repeat(48), data: {} })).status, 403);
  assert.equal((await to('save', { ...me, data: [1] })).status, 400); assert.equal((await to('save', { ...me, data: { x: 'a'.repeat(9500) } })).status, 413);
});
test('이어하기 코드는 새로 만들면 옛 코드가 죽는다', async () => {
  const me = P(6), A = 'a'.repeat(64), B = 'b'.repeat(64), blob = 'ab'.repeat(60);
  assert.equal((await to('link', { ...me, key: 'c'.repeat(48), code: A, blob })).status, 403);
  assert.equal((await to('link', { ...me, code: A, blob })).status, 200); assert.equal((await (await to('open', { code: A })).json()).blob, blob);
  assert.equal((await to('link', { ...me, code: B, blob })).status, 200); assert.equal((await to('open', { code: A })).status, 404); assert.equal((await to('open', { code: B })).status, 200);
  assert.equal((await to('open', { code: 'x' })).status, 400);
});

const from = (p, b, ip) => mf.dispatchFetch(O + '/api/' + p, { method: 'POST', headers: { 'content-type': 'application/json', origin: O, 'cf-connecting-ip': ip }, body: JSON.stringify(b) });
test('친구 초대는 실제로 한 판을 끝낸 새 사람만, 하루 5명까지, 같은 곳에서는 한 번만 친다', async () => {
  const host = P(20), done = { best: { dusk2: 80 } };
  await to('save', { ...host, data: { ce: 0 } });
  assert.deepEqual(await (await to('invites', host)).json(), { n: 0, today: 0, max: 5 });
  const guest = (n, data = done) => to('save', { ...P(n), data });
  // 아직 완주 기록이 없거나, 불가능한 기록뿐이면 안 된다
  await guest(21, { best: {} }); assert.equal((await from('invite', { ...P(21), by: host.id }, '1.1.1.1')).status, 422);
  await guest(21, { best: { dusk2: 1 } }); assert.equal((await from('invite', { ...P(21), by: host.id }, '1.1.1.1')).status, 422);
  await guest(21); assert.deepEqual(await (await from('invite', { ...P(21), by: host.id }, '1.1.1.1')).json(), { ok: true, counted: true, got: 100 });
  assert.equal((await from('invite', { ...P(21), by: host.id }, '1.1.1.1')).status, 409);
  assert.equal((await from('invite', { ...host, by: P(21).id }, '1.1.1.9')).status, 409, '서로 초대하기는 안 된다');
  // 같은 곳에서 기기를 바꿔 들어오면 기록은 남지만 보상은 없다
  await guest(22); assert.deepEqual(await (await from('invite', { ...P(22), by: host.id }, '1.1.1.1')).json(), { ok: true, counted: false, got: 100 });
  for (const n of [23, 24, 25, 26, 27]) { await guest(n); await from('invite', { ...P(n), by: host.id }, '2.2.2.' + n); }
  assert.deepEqual(await (await to('invites', host)).json(), { n: 5, today: 5, max: 5 });
  // 남의 키, 나 자신, 없는 사람, 차고를 저장한 적 없는 사람
  assert.equal((await from('invite', { ...P(28), by: host.id }, '3.3.3.3')).status, 403);
  await guest(28); assert.equal((await from('invite', { ...P(28), key: 'c'.repeat(48), by: host.id }, '3.3.3.3')).status, 403);
  assert.equal((await from('invite', { ...P(28), by: P(28).id }, '3.3.3.3')).status, 400);
  assert.equal((await from('invite', { ...P(28), by: P(99).id }, '3.3.3.3')).status, 404);
  assert.equal((await to('invites', { ...host, key: 'c'.repeat(48) })).status, 403);
  assert.deepEqual(await (await to('invites', P(98))).json(), { n: 0, today: 0, max: 5 });
});

const op = (b, token = TOKEN) => mf.dispatchFetch(O + '/api/admin', { method: 'POST', headers: { authorization: 'Bearer ' + token }, body: JSON.stringify(b) });
test('욕설, 혐오, 사칭, 광고가 든 이름은 랭킹에 못 올린다', async () => {
  for (const nick of ['씨1발', 'f u c k', 'SH1T', '운영자', 'ADMIN', 'GM 김', '카톡 abc12', 'www.x.kr', '01012345678']) {
    const r = await post({ ...P(40), nick, best: { rain2: 95 } }); assert.equal(r.status, 400, nick); assert.equal((await r.json()).error, 'nick');
  }
  assert.equal((await post({ ...P(40), nick: '수박 시바견', best: { rain2: 95 } })).status, 200);
});
test('불가능하게 빠른 기록은 보류하고, 서로 다른 곳에서 3번이면 자동 차단한다', async () => {
  const me = P(41);
  // rain2 4800m: 평균 106 m/s보다 빠른 44초는 보류, 지름길 코스(giant2)는 속도 검사를 하지 않는다
  let j = await (await post({ ...me, nick: '빠름', best: { rain2: 44, dusk2: 90, giant2: 73 } })).json();
  assert.deepEqual(j.held, ['rain2']); assert.equal(j.me.rain2, undefined); assert.equal(j.me.dusk2 > 0, true); assert.equal(j.me.giant2 > 0, true);
  j = await (await post({ ...me, nick: '빠름', best: { dawn2: 45 } })).json(); assert.deepEqual(j.held, ['dawn2']);
  assert.equal((await post({ ...me, nick: '빠름', best: { ice2: 44 } })).status, 200);
  assert.equal((await post({ ...me, nick: '빠름', best: { dusk2: 85 } })).status, 403, '이제 차단');
  assert.equal((await get()).rows.some(r => r.id === me.id), false, '차단되면 랭킹에서 빠진다');
  const l = await (await op({ op: 'list' })).json();
  assert.ok(l.bans.some(b => b.id === me.id && b.why.startsWith('auto'))); assert.equal(l.held.filter(h => h.id === me.id).length, 3);
});
test('1등보다 크게 빠른 기록은 운영자가 볼 때까지 보류하고, 확인하면 올린다', async () => {
  for (const n of [50, 51, 52, 53, 54]) await post({ ...P(n), nick: '선수' + n, best: { port2: 100 + n } });
  const me = P(55); let j = await (await post({ ...me, nick: '고수', best: { port2: 70 } })).json();
  assert.deepEqual(j.held, ['port2']); assert.equal(j.me.port2, undefined);
  assert.equal((await post({ ...me, nick: '고수', best: { port2: 160 } })).status, 200); assert.equal((await get(me.id)).me.port2, 6, '보통 기록은 그대로 오른다');
  assert.deepEqual(await (await op({ op: 'ok', id: me.id })).json(), { ok: true, moved: 1 });
  assert.equal((await get(me.id)).me.port2, 1);
  j = await (await post({ ...me, nick: '고수', best: { port2: 60 } })).json(); assert.deepEqual(j.held, [], '확인된 사람은 다시 보류하지 않는다'); assert.equal(j.me.port2, 1);
});
test('운영자 도구: 토큰, 차단과 해제, 이름 찾기, 금지어', async () => {
  assert.equal((await op({ op: 'list' }, 'wrong-token-wrong-token')).status, 401);
  assert.equal((await mf.dispatchFetch(O + '/api/admin', { method: 'POST', body: '{}' })).status, 401);
  assert.equal((await op({ op: 'nope' })).status, 400);
  const f = await (await op({ op: 'find', nick: '눈사' })).json(); assert.equal(f.players[0].id, P(1).id); assert.equal(f.players[0].best.ice2, 70000);
  assert.equal((await op({ op: 'ban', id: P(1).id, why: '테스트', days: 1 })).status, 200);
  assert.equal((await get()).rows.some(r => r.id === P(1).id), false);
  assert.equal((await post({ ...P(1), nick: '눈사람', best: { ice2: 69 } })).status, 403);
  assert.equal((await to('invite', { ...P(1), by: P(20).id })).status, 403);
  assert.deepEqual(await (await op({ op: 'unban', id: P(1).id })).json(), { ok: true, changed: 1 });
  assert.equal((await get()).rows.some(r => r.id === P(1).id), true);
  // 운영자가 더한 말: 새 이름은 막고, 이미 랭킹에 있는 이름은 '레이서'로 보인다
  assert.equal((await op({ op: 'word', word: '제설' })).status, 200);
  assert.equal((await get()).rows.find(r => r.id === P(2).id).nick, '레이서');
  assert.equal((await post({ ...P(42), nick: '제 설 왕', best: { rain2: 95 } })).status, 400);
  assert.deepEqual((await (await op({ op: 'words' })).json()).words.map(w => w.word), ['제설']);
  await op({ op: 'unword', word: '제설' }); assert.equal((await get()).rows.find(r => r.id === P(2).id).nick, '제설차');
  assert.deepEqual(await (await op({ op: 'drop', id: P(41).id })).json(), { ok: true, held: 3, scores: 2 });
});
test('계정 지우기: 내 키로만, 차고·랭킹·복구 코드·크레딧이 다 사라진다', async () => {
  const me = P(77), C = 'c'.repeat(64);
  await post({ ...me, nick: '지울사람', best: { rain2: 95 } });
  assert.equal((await to('save', { ...me, data: { pt: { whale: 1 } } })).status, 200);
  assert.equal((await to('link', { ...me, code: C, blob: 'ab'.repeat(60) })).status, 200);
  assert.equal((await to('wallet', me)).status, 200);
  assert.equal((await to('forget', { ...me, key: 'c'.repeat(48) })).status, 403);
  assert.equal((await mf.dispatchFetch(O + '/api/forget', { method: 'GET' })).status, 405);
  assert.deepEqual(await (await to('forget', me)).json(), { ok: true });
  assert.equal((await get()).rows.some(r => r.id === me.id), false);
  assert.deepEqual(await (await to('save', me)).json(), { data: null, at: 0 });
  assert.notEqual((await to('open', { code: C })).status, 200);
  const db = await mf.getD1Database('DB');
  for (const t of ['scores', 'saves', 'links', 'wallet', 'testers']) assert.equal((await db.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE player_id = ?`).bind(me.id).first()).n, 0, t);
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM players WHERE id = ?').bind(me.id).first()).n, 0);
  // 없는 계정도 그냥 성공 (이미 지웠거나 서버에 올린 적 없음)
  assert.equal((await to('forget', P(78))).status, 200);
});
test('안드로이드 앱 연결 파일은 지문이 있을 때만 내보낸다', async () => {
  const r = await mf.dispatchFetch(O + '/.well-known/assetlinks.json');
  assert.equal(r.status, 200); const j = await r.json();
  assert.equal(j[0].target.package_name, 'com.example.race'); assert.deepEqual(j[0].target.sha256_cert_fingerprints, ['AB:'.repeat(31) + 'AB']);
  assert.deepEqual(j[0].relation, ['delegate_permission/common.handle_all_urls']);
});
