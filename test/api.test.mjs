import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { Miniflare } from 'miniflare';
let mf; const O = 'https://race.test';
before(async () => {
  mf = new Miniflare({ modules: ['index', 'room', 'rules'].map(n => ({ type: 'ESModule', path: `worker/${n}.js`, contents: readFileSync(`worker/${n}.js`, 'utf8') })), modulesRoot: '.', durableObjects: { ROOM: { className: 'Room', useSQLite: true } }, compatibilityDate: '2026-08-01', d1Databases: { DB: 'test' }, bindings: { VERSION: 'abc1234' } });
  const db = await mf.getD1Database('DB');
  for (const q of ['0001_scores', '0002_saves'].map(f => readFileSync(`migrations/${f}.sql`, 'utf8')).join(';').replace(/--.*$/gm, '').split(';')) if (q.trim()) await db.prepare(q).run();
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
