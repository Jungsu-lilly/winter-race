// 로컬 Worker를 띄우고 브라우저로 메뉴 → 출발 → 완주 → 랭킹 등록까지 확인한다
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { COURSES, SOLO_CR, SOLO_DAY, TEST_CR, WELCOME } from '../worker/rules.js';
import { falls } from './fall.mjs';
import { clipped, garage, LONG, resize } from './garage.mjs';
const PORT = 8790, U = `http://localhost:${PORT}`, W = 'node_modules/.bin/wrangler', env = { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' };
// itch.io처럼 다른 주소의 iframe 안에서 도는지 보려고 게임 파일을 FRAME 주소에서도 내보낸다 (서버는 그 주소를 허용한다)
const FRAME = 'http://localhost:8791', TOP = 'http://127.0.0.1:8792', ADMIN = 'smoke-admin-token-0123456789';
execFileSync(W, ['d1', 'migrations', 'apply', 'DB', '--local', '--persist-to', '.wrangler/smoke'], { stdio: 'inherit', env });
const srv = spawn(W, ['dev', '--port', PORT, '--persist-to', '.wrangler/smoke', '--var', 'ALLOW_ORIGIN:' + FRAME, '--var', 'ADMIN_TOKEN:' + ADMIN, '--var', 'GIFT_DOW:7'], { env, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let log = ''; srv.stdout.on('data', d => log += d); srv.stderr.on('data', d => log += d);
let b; const errs = [];
try {
  for (let i = 0; ; i++) { try { if ((await fetch(U + '/api/health')).ok) break; } catch { } if (i > 60) throw new Error('서버가 안 떴습니다\n' + log); await new Promise(r => setTimeout(r, 500)); }
  const home = await fetch(U + '/'); assert.ok(home.headers.get('content-security-policy')); assert.equal((await fetch(U + '/nope')).status, 404);
  // Play 스토어용: 개인정보처리방침이 열리고, 앱 연결 파일은 지문이 없으면 404 (Worker가 먼저 받는다)
  { const pv = await fetch(U + '/privacy.html'); assert.equal(pv.status, 200); assert.match(await pv.text(), /계정과 기록 지우기/);
    const al = await fetch(U + '/.well-known/assetlinks.json'); assert.equal(al.status, 404); assert.match(al.headers.get('content-type') || '', /json/); }
  // 운영자 페이지: 검색 엔진에 안 잡히고, 비밀 값 없이는 API가 아무것도 주지 않는다
  { const a = await fetch(U + '/admin.html'); assert.equal(a.status, 200); assert.match(a.headers.get('x-robots-tag') || '', /noindex/); assert.match(await a.text(), /noindex/);
    assert.equal((await fetch(U + '/api/admin', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"op":"list"}' })).status, 401); }
  b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // 아래 검사는 한국어 화면 기준이다. 영어 화면은 맨 끝에서 따로 본다
  { const nc = b.newContext.bind(b), np = b.newPage.bind(b); const slow = x => { x.setDefaultNavigationTimeout(90000); x.setDefaultTimeout(60000); return x; }; // 느린 CI에서도 기다린다
    b.newContext = async (o = {}) => slow(await nc({ locale: 'ko-KR', ...o })); b.newPage = async (o = {}) => slow(await np({ locale: 'ko-KR', ...o })); }
  const p = await b.newPage({ viewport: { width: 320, height: 568 } });
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_FAILED|ERR_TUNNEL|ERR_CERT/.test(m.text() + m.location().url)) errs.push(m.text()); });
  await p.addInitScript(() => localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })));
  await p.goto(U); await p.waitForSelector('#start:not([disabled])', { timeout: 90000 });
  // 앱 설치: 앱 정보 파일과 아이콘이 있고, 서비스 워커가 게임 파일을 담아 둔다. 서버 요청(/api)은 담지 않는다
  { const mf = await (await fetch(U + '/manifest.webmanifest')).json(); assert.deepEqual([mf.name, mf.display, mf.orientation, mf.icons.some(i => i.purpose === 'maskable')], ['Pocket Rush', 'fullscreen', 'landscape', true]);
    for (const i of mf.icons) assert.equal((await fetch(U + '/' + i.src)).status, 200);
    const sw = await fetch(U + '/sw.js'); assert.equal(sw.headers.get('cache-control'), 'no-cache'); assert.ok(!/%\w+%/.test(await sw.text()), 'sw.js 빈칸이 안 채워짐');
    const box = await p.evaluate(async () => { const r = await navigator.serviceWorker.ready, k = (await caches.keys()).find(k => k.startsWith('sdc-')); return { on: !!r.active, u: k ? (await (await caches.open(k)).keys()).map(q => { const u = new URL(q.url); return u.pathname + u.search; }) : [] }; });
    assert.ok(box.on && box.u.some(x => x.startsWith('/game.js?v=')) && box.u.includes('/vendor/three-0.147.0.min.js') && !box.u.some(x => x.startsWith('/api')), JSON.stringify(box)); }
  // 게임과 서버의 코스 목록(순서, 길이)이 같아야 팀전 코스 번호와 기록 검사가 맞는다
  assert.deepEqual(await p.evaluate(() => game.COURSES.map(c => [c.id, Math.round(c.len)])), Object.entries(COURSES).map(([k, v]) => [k, v]));
  // 모든 코스를 짓고 한 장씩 그려 본다 (셰이더 오류는 콘솔 오류로 잡힌다)
  for (let i = 0; i < Object.keys(COURSES).length; i++) assert.ok(await p.evaluate(i => { game.reset(i); game.me.s = 400; game.render(1 / 60); return Number.isFinite(game.me.car.position.y); }, i));
  // 추월할 차들이 실제로 길 위에 있다
  assert.deepEqual(await p.evaluate(() => { game.save.course = 0; game.startRace(); for (let i = 0; i < 400; i++) game.step(1 / 60); const r = [game.traf.length > 5, game.traf.every(q => Number.isFinite(q.s + q.x))]; document.getElementById('quit').click(); return r; }), [true, true]);
  // 급커브 안내는 노을 눈길에서만 나온다. 한밤 빗길은 한산하고, 캥펀치는 길 가운데를 남겨 두고 때릴 자리를 미리 보여 준다
  assert.deepEqual(await p.evaluate(() => game.COURSES.flatMap((c, i) => { game.reset(i); return game.turns.length ? [c.id] : []; })), ['dusk2']);
  assert.deepEqual(await p.evaluate(() => { const go = id => { game.save.course = game.COURSES.findIndex(c => c.id === id); game.startRace(); for (let i = 0; i < 240; i++) game.step(1 / 60); }; go('rain2'); const r = [game.traf.length]; go('carnival2');
    const G = game.feat.haz.filter(h => h.kind === 'glove'); r.push(G.length, G.every(h => h.amp + 2.5 < h.w)); let warn = 0, hit = 0; for (let i = 0; i < 400; i++) { game.step(1 / 60); const h = G[0]; if (!h.off) { hit = Math.max(hit, warn); warn = 0; } else if (h.rn.visible) warn++; } r.push(hit > 45); document.getElementById('quit').click(); return r; }), [6, 4, true, true]);
  // 파츠: 도전을 깨면 얻어서 끼워지고, 기록은 따로 남는다
  assert.deepEqual(await p.evaluate(() => { const i = game.COURSES.findIndex(c => c.id === 'whale'), run = () => { game.save.course = i; game.startRace(); for (let k = 0; k < 300; k++) game.step(1 / 60); game.run.ring = 10; game.me.s = game.COURSES[i].len - 3; game.me.v = 60; for (let k = 0; k < 600 && game.mode === 'race'; k++) game.step(1 / 60); }; run(); const a = [game.save.pt.whale, game.save.eq.nitro]; run(); return [...a, 'whale' in game.save.best, 'whale~p' in game.save.best]; }), [3, 'whale', true, true]);
  // 크레딧은 서버가 정한다. 시험에서는 운영자 도구로 넣고, 기기가 지갑을 다시 받게 한다
  const credit = async (q, n) => { const id = await q.evaluate(() => game.save.pid); const r = await fetch(U + '/api/admin', { method: 'POST', headers: { authorization: 'Bearer ' + ADMIN, 'content-type': 'application/json' }, body: JSON.stringify({ op: 'credit', id, amount: n, why: 'smoke' }) }); assert.equal(r.status, 200); await q.evaluate(() => game.acct.wget()); };
  // 처음 들어오면 서버에 계정과 지갑이 생기고 복구 코드가 저절로 만들어진다. 메뉴의 사람 버튼에 빨간 점이 뜬다
  await p.waitForFunction(() => game.acct.wst === 'on' && !!game.save.ac, null, { timeout: 60000 }).catch(async e => { console.error('지갑·복구 코드 상태', await p.evaluate(() => [game.acct.state, game.acct.wst, game.save.ac, game.save.pid])); throw e; });
  assert.deepEqual(await p.evaluate(() => [game.save.cr, document.getElementById('acB').classList.contains('dot')]), [0, true]);
  assert.deepEqual(await p.evaluate(() => { document.getElementById('acB').click(); const r = [document.getElementById('acC').textContent.replace(/-/g, ''), document.getElementById('acB').classList.contains('dot')]; document.getElementById('acX').click(); return r; }), [await p.evaluate(() => game.save.ac), false]);
  // 계정 번호: 글자를 선택할 수 있고, 버튼을 누르면 번호 16자리가 클립보드에 들어간다. 클립보드가 막히면 예전 방식으로 복사하고, 그것도 막히면 번호를 선택해 둔 채 안내한다. 서버에 연결되기 전에는 눌리지 않는다
  assert.deepEqual(await p.evaluate(async () => { const $ = k => document.getElementById(k), got = [], want = game.save.pid.slice(2).toUpperCase().match(/.{4}/g).join('-'), wait = () => new Promise(r => setTimeout(r, 50)); let deny = false; const ex = document.execCommand;
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async t => { if (deny) throw new Error('denied'); got.push(t); } } }); document.execCommand = () => false;
    $('acB').click(); const r = [$('acP').textContent === want, getComputedStyle($('acP')).userSelect, $('acO').disabled]; $('acO').click(); await wait(); r.push(got.join() === want, $('acO').textContent);
    deny = true; $('acO').click(); await wait(); r.push(String(getSelection()) === want, $('acM').textContent.includes('길게 눌러')); getSelection().removeAllRanges(); delete navigator.clipboard; document.execCommand = ex; $('acX').click(); return r; }), [true, 'text', false, true, '복사했어요', true, true]);
  // 기기에서 크레딧을 고쳐 써도 서버 값으로 돌아온다
  await p.evaluate(() => { game.save.cr = 99999; game.save.ce = 99999; }); await p.evaluate(() => game.acct.wget()); assert.equal(await p.evaluate(() => game.save.cr), 0);
  // 복구 코드: 새 기기에서 코드를 넣으면 파츠가 따라온다
  await p.evaluate(() => { game.save.nick = '차고주인'; }); const keyCode = await p.evaluate(() => game.acct.makeCode());
  { const c2 = await b.newContext(), q = await c2.newPage(); await q.goto(p.url(), { waitUntil: 'domcontentloaded', timeout: 90000 }); await q.waitForFunction(() => window.game && game.acct.state === 'on', null, { timeout: 90000 });
    assert.equal(await q.evaluate(() => game.save.pt.whale | 0), 0); await q.evaluate(c => game.acct.useCode(c.toLowerCase()), keyCode);
    assert.deepEqual(await q.evaluate(() => [game.save.pt.whale, game.save.nick, game.eqStr()]), [3, '차고주인', '00a0']); assert.equal(await q.evaluate(() => game.save.pid), await p.evaluate(() => game.save.pid));
    await assert.rejects(q.evaluate(() => game.acct.useCode('ABCDEFGHJKLM'))); await c2.close(); }
  await p.evaluate(() => { game.save.pt = {}; game.save.eq = {}; game.save.win = {}; game.save.best = {}; game.save.by = {}; game.save.nick = ''; game.save.course = 0; document.getElementById('home').click(); }); await p.waitForTimeout(300);
  // 새 맵의 장치(피아노, 도미노, 발사, 가짜 벽, 맵 밖 추락)를 한 바퀴 지나도 값이 깨지지 않는다. 빠르기가 아니라 값을 보는 검사라 80초까지 준다
  { const lap1 = await p.evaluate(() => ['giant2', 'glitch2'].map(id => { game.save.course = game.COURSES.findIndex(c => c.id === id); game.startRace(); let ok = true, i = 0, fl = 0, mx = 0; for (; i < 4800 && game.me.s < game.lap + 50; i++) { game.me.v = Math.max(game.me.v, 60); game.step(1 / 60); if (i % 60 === 0) game.render(1 / 60); ok = ok && Number.isFinite(game.me.s + game.me.x + game.me.h); if (game.me.fall > 0) fl++; mx = Math.max(mx, game.me.s); } const r = { id, ok, done: game.me.s > game.lap, s: Math.round(game.me.s), mx: Math.round(mx), lap: Math.round(game.lap), i, fl }; document.getElementById('quit').click(); return r; }));
    assert.ok(lap1.every(r => r.ok && r.done), JSON.stringify(lap1)); }
  // 추락: 연달아 떨어져도 늘 길로 돌아온다
  await falls(p);
  // 지름길: 바깥쪽으로 붙으면 들어가고, 나오면 본선으로 돌아온다. 본선보다 짧다
  assert.deepEqual(await p.evaluate(() => ['giant2', 'glitch2'].flatMap(id => { game.save.course = game.COURSES.findIndex(c => c.id === id); game.startRace(); for (let i = 0; i < 260; i++) game.step(1 / 60); return game.feat.brs.map(q => { const m = game.me, run = cut => { Object.assign(m, { s: q.a + 1, x: cut ? q.side * 9 : -q.side * 3, v: 60, vx: 0, h: 0, vy: 0, air: false, fall: 0, br: null }); let t = 0, inn = false; while (game.lapS(m.s) < q.b + 5 && t++ < 1500) { m.inv = 9; m.v = 60; game.key.a = !cut ? Math.max(-1, Math.min(1, game.sample(m.s).k * 60 - m.x * .2)) : m.br ? Math.max(-1, Math.min(1, -m.x * .3 - m.vx * .04)) : m.s < q.sA ? q.side : 0; game.step(1 / 60); inn = inn || m.br === q; } return [t, inn, !m.br]; }; const a = run(true), b = run(false); game.key.a = 0; return a[1] && a[2] && !b[1] && a[0] < b[0] - 60; }).concat(document.getElementById('quit').click() || []); })), [true, true, true, true]);
  await p.evaluate(() => { game.save.course = 0; });
  // EXTREME: 각자 일반 코스에서 1등을 해야 열리고, 열고 들어가 시간이 다 되면 잡힌다
  const X = Object.keys(COURSES).indexOf('carnivalx'), was = await p.evaluate(() => game.save.course), opened = () => p.evaluate(() => ['carnivalx', 'whalex'].map(k => game.exOpen(game.COURSES.find(c => c.id === k))));
  await p.evaluate(i => document.getElementById('course-' + i).click(), X); await p.waitForTimeout(400); await p.evaluate(() => document.getElementById('start').click());
  assert.deepEqual(await p.evaluate(() => [game.mode, document.getElementById('gate').classList.contains('on'), document.getElementById('gIn').hidden]), ['menu', true, true]);
  await p.click('#gBuy'); assert.equal(await p.evaluate(() => game.COURSES[game.save.course].id), 'carnival2');
  assert.deepEqual(await opened(), [false, false]);
  await p.evaluate(() => { game.save.win.whale = 1; }); assert.deepEqual(await opened(), [false, true]);
  await p.evaluate(() => { game.save.win = { carnival2: 1 }; }); assert.deepEqual(await opened(), [true, false]);
  await p.evaluate(i => document.getElementById('course-' + i).click(), X); await p.waitForTimeout(400); await p.evaluate(() => document.getElementById('start').click());
  await p.click('#gIn'); assert.deepEqual(await p.evaluate(() => { const r = [game.mode, game.exs]; for (let i = 0; i < 6000 && game.mode === 'race'; i++) game.step(1 / 60); return [...r, game.mode, document.getElementById('eT').textContent]; }), ['race', true, 'end', '잡혔다…']);
  await p.evaluate(() => { game.save.win = {}; });
  await p.click('#home'); await p.evaluate(i => document.getElementById('course-' + i).click(), was); await p.waitForTimeout(400);
  await p.evaluate(() => game.reset(0));
  await p.click('#start'); await p.waitForFunction(() => game.mode === 'race');
  // 화면 갱신을 기다리지 않고 물리만 빠르게 돌려 결승선까지 보낸다
  await p.evaluate(() => { for (let i = 0; i < 20000 && game.mode === 'race'; i++) game.step(1 / 60); });
  await p.waitForFunction(() => game.mode === 'end');
  // 혼자 달리기 완주: 처음이면 환영 선물과 완주 크레딧이 서버 지갑에 들어오고 끝 화면에 보인다
  await p.waitForFunction(() => !document.getElementById('eC').hidden, null, { timeout: 20000 });
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#eC div')].map(d => d.textContent)), ['+' + WELCOME + '환영 선물: 첫 완주를 축하해요!', '+' + SOLO_CR + '혼자 달리기 오늘 ' + SOLO_CR + '/' + SOLO_DAY]);
  const nick = 'CI' + Date.now().toString(36).slice(-6); await p.fill('#nick', nick); await p.click('#nickF button');
  await p.waitForFunction(() => /전체 랭킹 \d+위/.test(document.getElementById('eR').textContent), null, { timeout: 20000 });
  const j = await (await fetch(U + '/api/scores')).json(); assert.ok(j.rows.some(r => r.nick === nick && r.best.dusk2 > 39));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  // 오늘의 미션: 판을 끝낼 때 세고, 받기를 눌러야 크레딧이 들어온다
  await p.click('#home'); await p.waitForTimeout(300);
  const cr0 = await p.evaluate(() => game.save.cr | 0);
  assert.deepEqual(await p.evaluate(() => { const m = game.dm(), n = m.c.fin | 0; m.c.fin = 3; document.getElementById('msB').click(); const b = document.getElementById('ms-0'), ok = !b.disabled; b.click(); return [n >= 1, m.ids[0], ok]; }), [true, 'fin', true]);
  await p.waitForFunction(() => game.dm().got[0] === 1, null, { timeout: 10000 });
  assert.deepEqual(await p.evaluate(() => [game.dm().got[0], document.getElementById('ms-0').disabled, document.getElementById('ms-a').disabled]), [1, true, true]); assert.equal(await p.evaluate(() => game.save.cr) - cr0, 30);
  // 같은 미션을 또 받으려 해도 서버가 한 번만 준다
  { const r = await p.evaluate(async () => { const m = game.dm(); m.got[0] = 0; await game.msGet(0); return [game.save.cr, m.got[0]]; }); assert.deepEqual(r, [cr0 + 30, 1]); }
  // 유니크 파츠: 크레딧이 모자라면 못 사고, 모으면 사서 바로 끼운다
  await credit(p, 5999 - await p.evaluate(() => game.save.cr));
  assert.ok(await p.evaluate(() => { document.getElementById('msX').click(); document.getElementById('ptB').click(); document.getElementById('slot-engine').click(); document.getElementById('part-core').click(); return document.getElementById('pdM').disabled; }));
  await credit(p, 1); await p.evaluate(() => { document.getElementById('part-core').click(); document.getElementById('pdM').click(); }); await p.waitForFunction(() => game.save.eq.engine === 'core', null, { timeout: 10000 });
  assert.deepEqual(await p.evaluate(() => { const s = game.save, r = [s.pt.core, s.eq.engine, s.cr, game.eqStr()[0], document.getElementById('pdM').hidden]; document.getElementById('ptX').click(); document.getElementById('kC').click(); return r; }), [3, 'core', 0, 'g', true]);
  // 크레딧으로 사는 차: 모자라면 못 사고, 사면 차고에서 고를 수 있고 특기가 붙는다
  await credit(p, 1199); const bi = await p.evaluate(() => game.KARTS.findIndex(k => k.id === 'bungeo'));
  const no = await p.evaluate(i => { const K = game.KARTS; game.garOpen(i); document.getElementById('kart-' + i).click(); return [document.getElementById('kGo').disabled, game.open(K[i]), document.getElementById('kW').textContent]; }, bi);
  await credit(p, 1); await p.evaluate(i => { document.getElementById('kart-' + i).click(); document.getElementById('kGo').click(); }, bi); await p.waitForFunction(i => game.open(game.KARTS[i]), bi, { timeout: 10000 });
  assert.deepEqual([...no, ...await p.evaluate(i => { const s = game.save, K = game.KARTS, yes = [game.open(K[i]), s.kb.bungeo, s.cr, document.getElementById('kGo').textContent]; document.getElementById('kGo').click();
    return [...yes, s.kart, game.me.k.dq, K.filter(k => k.buy).map(k => k.buy), K.at(-1).id]; }, bi)],
    [true, false, '특기: 꼬리를 흔들며 헤엄치듯 드리프트해서, 드리프트 부스터가 빨리 모여요', true, 1, 0, '이 차로 결정', 'bungeo', 1.3, [500, 1200, 1600, 2400], 'kangpu']);
  // 뺀 차를 산 사람은 산 값을 한 번만 돌려받는다
  assert.deepEqual(await p.evaluate(() => { const s = game.save, ce = s.ce; s.kb.glider = 1; s.kb.foxfire = 1; const a = game.kbGone(s.kb), b = game.kbGone({ glider: 1 }); return [a, b, s.ce - ce, s.kb.glider, s.rfk.glider]; }), [3400, 0, 3400, undefined, 1]);
  // 캐릭터 카트: 부스터를 쓰면 변기는 물을 뿜고 뚜껑이 열리며, 붕어빵은 꼬리를 흔든다. 둥근 몸은 장애물에 맞아도 크게 안 느려진다
  assert.deepEqual(await p.evaluate(() => { const K = game.KARTS, fl = K.findIndex(k => k.id === 'flush'), bu = K.findIndex(k => k.id === 'bungeo'); game.save.course = 0; game.setKart(fl); game.startRace(); for (let i = 0; i < 300; i++) game.step(1 / 60);
    game.me.nit = 1; game.key.n = 1; let lid = 0; for (let i = 0; i < 40; i++) { game.step(1 / 60); game.render(1 / 60); lid = Math.max(lid, game.me.car.userData.rig.rotation.x); } game.key.n = 0;
    const ok = Number.isFinite(game.me.s + game.me.x); document.getElementById('quit').click(); game.setKart(bu); let t = 0; for (let i = 0; i < 30; i++) { game.step(1 / 60); game.render(1 / 60); t = Math.max(t, Math.abs(game.me.car.userData.rig.rotation.y)); } game.setKart(0);
    return [ok, lid > .4, t > .05, game.KARTS[fl].round, game.KARTS[fl].scrub < game.KARTS[0].scrub]; }), [true, true, true, 1, true]);
  if (process.env.SHOT) for (const id of ['sled', 'bungeo', 'clunker', 'flush']) { await p.evaluate(id => { const K = game.KARTS, i = K.findIndex(k => k.id === id); game.save.kb[id] = 1; game.garOpen(i); }, id); await p.waitForTimeout(600); await p.screenshot({ path: `${process.env.SHOT}.car-${id}.png` }); }
  await p.evaluate(() => { game.save.kart = 'rudolph'; game.save.kb = {}; if (document.getElementById('garage').classList.contains('on')) document.getElementById('kC').click(); });
  // 친구 초대: 초대 링크로 처음 온 기기가 한 판을 끝내면 그 친구는 100, 초대한 사람은 150을 받는다
  const invite = await p.evaluate(() => game.invUrl()); assert.match(invite, /\?r=[0-9a-f]{16}$/);
  { const c3 = await b.newContext(), f = await c3.newPage(); f.on('pageerror', e => errs.push('invite ' + e)); await f.addInitScript(() => { if (!localStorage.getItem('winter-race')) localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })); });
    await f.goto(invite, { waitUntil: 'domcontentloaded', timeout: 90000 }); await f.waitForFunction(() => window.game && game.acct.state === 'on', null, { timeout: 90000 });
    assert.deepEqual(await f.evaluate(() => [game.save.rf, location.search]), [await p.evaluate(() => game.save.pid), '']);
    await f.evaluate(() => { game.save.course = 0; game.startRace(); for (let i = 0; i < 20000 && game.mode === 'race'; i++) game.step(1 / 60); });
    await f.waitForFunction(w => game.save.rfd === 1 && game.save.cr === w, 100 + WELCOME + SOLO_CR, { timeout: 30000 }); await c3.close(); }
  { const was = await p.evaluate(() => game.save.cr); await p.evaluate(() => game.invPoll(true)); await p.waitForFunction(w => game.save.cr === w + 150, was, { timeout: 10000 }); }
  // itch.io처럼 다른 사이트 안의 iframe(저장소가 그 사이트 몫으로 따로 나뉨)에서도 계정, 지갑, 복구 코드가 된다
  { const { createServer } = await import('node:http'), { cpSync, readFileSync, rmSync, writeFileSync } = await import('node:fs'), { extname, join, normalize } = await import('node:path');
    rmSync('.wrangler/frame', { recursive: true, force: true }); cpSync('dist', '.wrangler/frame', { recursive: true });
    writeFileSync('.wrangler/frame/index.html', readFileSync('.wrangler/frame/index.html', 'utf8').replace('<meta name="race-api" content="/api">', `<meta name="race-api" content="${U}/api">`));
    const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
    const files = createServer((q, r) => { const f = join('.wrangler/frame', normalize(decodeURIComponent(new URL(q.url, FRAME).pathname)).replace(/^(\.\.[/\\])+/, '')); try { const d = readFileSync(f.endsWith('/') || f === '.wrangler/frame' ? f + '/index.html' : f); r.writeHead(200, { 'content-type': T[extname(f)] || 'application/octet-stream' }); r.end(d); } catch { r.writeHead(404); r.end(); } }).listen(8791);
    const top = createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(`<!doctype html><iframe id=g src="${FRAME}/index.html" width=640 height=360 allow="fullscreen"></iframe>`); }).listen(8792);
    try {
      const x = await b.newContext(), t = await x.newPage(); t.on('pageerror', e => errs.push('frame ' + e)); await x.addInitScript(() => { try { if (!localStorage.getItem('winter-race')) localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })); } catch (e) { } });
      const fr = async () => { await t.goto(TOP, { timeout: 90000 }); const h = await t.waitForSelector('#g', { state: 'attached', timeout: 90000 }); const f = await h.contentFrame(); await f.waitForFunction(() => window.game && game.acct.wst === 'on' && !!game.save.ac, null, { timeout: 90000 }); return f; };
      let f = await fr(); const [pid, ac] = await f.evaluate(() => [game.save.pid, game.save.ac]); await credit(f, 700);
      assert.equal(await f.evaluate(() => game.save.cr), 700);
      // 저장소를 지우면 새 게스트가 되고, 복구 코드를 넣으면 원래 계정과 크레딧이 돌아온다
      await f.evaluate(() => localStorage.clear()); f = await fr(); assert.notEqual(await f.evaluate(() => game.save.pid), pid); assert.equal(await f.evaluate(() => game.save.cr), 0);
      await f.evaluate(c => game.acct.useCode(c), ac); assert.deepEqual(await f.evaluate(() => [game.save.pid, game.save.cr]), [pid, 700]);
      // iframe 안에서는 서비스 워커를 쓰지 않고, 앱 설치 창은 게임 사이트로 안내한다
      assert.deepEqual(await f.evaluate(async () => { game.instOpen(); return [(await navigator.serviceWorker.getRegistrations()).length, document.getElementById('inH').textContent, document.getElementById('inG').hidden]; }), [0, '게임 사이트에서 설치해요', false]); await x.close();
    } finally { files.close(); top.close(); } }
  // 첫 페이지는 여기까지만 쓴다. 열어 두면 계속 그려서 느린 CI에서 다음 페이지들이 시간을 넘긴다
  await p.close();
  // 폰으로 접속하면 첫 화면을 누르는 것만으로 전체 화면이 되고 메뉴가 나온다
  const c = await b.newContext({ viewport: { width: 360, height: 749 }, hasTouch: true, isMobile: true }), m = await c.newPage(); m.on('pageerror', e => errs.push(String(e)));
  await m.addInitScript(() => localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })));
  await m.goto(U); await m.waitForSelector('#tap.rd', { timeout: 90000 }); if (process.env.SHOT) await m.screenshot({ path: process.env.SHOT + '.tap.png' });
  await m.touchscreen.tap(60, 700); await m.waitForSelector('#tap', { state: 'hidden' });
  assert.ok(await m.evaluate(() => !!document.fullscreenElement && game.mode === 'menu')); if (process.env.SHOT) await m.screenshot({ path: process.env.SHOT + '.menu.png' });
  // 화면을 돌려 그리는 폰에서 파츠 탭과 아래 버튼이 화면 안에 있고 손가락으로 눌린다
  const at = q => m.evaluate(q => { const e = document.querySelector(q), r = e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2, h = document.elementFromPoint(x, y); return { x, y, ok: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && !!h && e.contains(h) }; }, q);
  const finger = async q => { const r = await at(q); assert.ok(r.ok, q + ' 가려지거나 화면 밖'); await m.touchscreen.tap(r.x, r.y); await m.waitForTimeout(300); };
  for (const q of ['#inB', '#gfx1', '#view1', '#rankB', '#start']) assert.ok((await at(q)).ok, q + ' 가려지거나 화면 밖 (세로 폰)');
  await m.evaluate(() => { game.save.pt = { cat: 1 }; }); await m.waitForTimeout(400);
  await finger('#ptB'); for (const k of ['tire', 'nitro', 'wing']) { await finger('#slot-' + k); assert.ok(await m.evaluate(k => document.getElementById('slot-' + k).classList.contains('f'), k)); }
  await finger('#part-cat'); assert.ok((await at('#pdM')).ok); await finger('#pdE'); assert.equal(await m.evaluate(() => game.save.eq.wing), 'cat'); await finger('#ptX'); await finger('#kC');
  // 내 차고·미션·앱 설치 창은 끝까지 내려도 닫기 버튼이 화면 안에 있고 눌린다
  for (const [o, x] of [['#acB', '#acX'], ['#msB', '#msX'], ['#inB', '#inX']]) { await m.evaluate(o => document.querySelector(o).click(), o); await m.waitForTimeout(300);
    await m.evaluate(() => document.querySelectorAll('.layer.on *').forEach(e => { if (e.scrollHeight > e.clientHeight) e.scrollTop = e.scrollHeight; })); await m.waitForTimeout(200); await finger(x); }
  // 안드로이드 뒤로 키: 맨 위 창부터 하나씩 닫힌다. 달리다 누르면 멈추고, 다시 누르면 이어 달린다. 버튼으로 닫으면 쌓아 둔 기록을 치운다
  const bk = async () => { await m.evaluate(() => history.back()); await m.waitForTimeout(400); return m.evaluate(() => [...document.querySelectorAll('.layer.on')].map(l => l.id).join(',')); };
  await m.evaluate(() => { game.garOpen(0); document.getElementById('kPt').click(); }); await m.waitForTimeout(200); assert.deepEqual([await bk(), await bk()], ['garage', 'menu']);
  for (const [o, l] of [['acB', 'acct'], ['msB', 'msn'], ['fqB', 'faq'], ['nwB', 'news'], ['rankB', 'rank'], ['inB', 'inst']]) { await m.evaluate(o => document.getElementById(o).click(), o); await m.waitForTimeout(200);
    assert.match(await m.evaluate(() => [...document.querySelectorAll('.layer.on')].map(l => l.id).join(',')), new RegExp(l)); assert.equal(await bk(), 'menu', l + ' 뒤로'); }
  await m.evaluate(() => { game.save.course = 0; game.startRace(); }); await m.waitForTimeout(200); assert.deepEqual([await bk(), await bk()], ['paused', 'hud']);
  await m.evaluate(() => { for (let i = 0; i < 20000 && game.mode === 'race'; i++) game.step(1 / 60); }); await m.waitForFunction(() => game.mode === 'end'); await m.evaluate(() => document.getElementById('rankE').click()); await m.waitForTimeout(200);
  assert.match(await bk(), /^end$/); assert.equal(await bk(), 'menu');
  await m.evaluate(() => document.getElementById('nwB').click()); await m.waitForTimeout(200); await m.evaluate(() => document.getElementById('nwX').click()); await m.waitForTimeout(500);
  assert.deepEqual(await m.evaluate(() => [game.back.armed, !!(history.state && history.state.sdc)]), [false, false]);
  await c.close();
  // 안드로이드 폰: 메뉴에 앱 설치 버튼이 있고, 누르면 설치 방법이 나온다. 한 번 연 뒤에는 인터넷이 끊겨도 혼자 달리기가 된다
  { const x = await b.newContext({ viewport: { width: 749, height: 360 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36' }), q = await x.newPage(); q.on('pageerror', e => errs.push('offline ' + e));
    await q.addInitScript(() => { if (!localStorage.getItem('winter-race')) localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })); });
    await q.goto(U); await q.waitForSelector('#start:not([disabled])', { timeout: 90000, state: 'attached' });
    assert.equal(await q.evaluate(() => document.getElementById('inB').hidden), false);
    for (const k of ['#inB', '#gfx1', '#start']) assert.ok(await q.evaluate(k => { const e = document.querySelector(k), r = e.getBoundingClientRect(), h = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && (!document.getElementById('tap').hidden || !!h && e.contains(h)); }, k), k + ' 화면 밖 (가로 폰)');
    if (process.env.SHOT) { await q.evaluate(() => document.getElementById('tap').click()); await q.waitForTimeout(500); await q.screenshot({ path: process.env.SHOT + '.install-btn.png' }); }
    assert.deepEqual(await q.evaluate(() => { document.getElementById('inB').click(); return [document.getElementById('inst').classList.contains('on'), document.getElementById('inH').textContent, document.getElementById('inG').hidden]; }), [true, '안드로이드', true]);
    if (process.env.SHOT) await q.screenshot({ path: process.env.SHOT + '.install-android.png' }); await q.evaluate(() => document.getElementById('inX').click());
    await q.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 60000 });
    await x.setOffline(true); await q.reload({ timeout: 90000 }); await q.waitForSelector('#start:not([disabled])', { timeout: 90000, state: 'attached' });
    assert.ok(await q.evaluate(() => { game.save.course = 0; game.startRace(); for (let i = 0; i < 300; i++) game.step(1 / 60); const ok = game.mode === 'race' && game.me.s > 5; document.getElementById('quit').click(); return ok; }), '오프라인 혼자 달리기');
    await x.setOffline(false); await x.close(); }
  // 차고: 폰 크기마다 모든 차를 넘겨 보고, 다른 창도 가로 폰에서 위아래로 안 잘리는지 본다
  { const x = await b.newContext({ viewport: { width: 799, height: 384 }, hasTouch: true, isMobile: true }), q = await x.newPage(); q.on('pageerror', e => errs.push('garage ' + e));
    await q.addInitScript(() => { if (!localStorage.getItem('winter-race')) localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low', view: 'port' })); });
    await q.goto(U); await q.waitForSelector('#start:not([disabled])', { timeout: 90000, state: 'attached' }); await q.evaluate(() => { document.getElementById('tap').hidden = true; });
    await garage(q); await garage(q, [[568, 320]], LONG);
    for (const [w, h] of [[799, 384], [568, 320], [384, 799]]) { await resize(q, w, h);
      for (const [o, c] of [['garageB', 'kC'], ['ptB', 'ptX'], ['nwB', 'nwX'], ['acB', 'acX'], ['msB', 'msX'], ['fqB', 'fqX'], ['rankB', 'rClose'], ['inB', 'inX'], ['duo', 'rmX']]) { await q.evaluate(o => document.getElementById(o).click(), o); await q.waitForTimeout(150);
        assert.deepEqual(await clipped(q), [], `${o} 창 ${w}x${h}`); await q.evaluate(c => { document.getElementById(c).click(); if (game.garage) document.getElementById('kC').click(); }, c); } }
    await x.close(); }
  // 카카오톡·인스타그램 안의 브라우저: 앱 설치 버튼을 누르면 크롬(아이폰은 사파리)에서 여는 안내와 버튼이 나온다
  for (const [ua, want] of [['Mozilla/5.0 (Linux; Android 14; SM-S921N Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36;KAKAOTALK 2610420', ['크롬에서 열어야 설치할 수 있어요', 'kakaotalk://web/openExternal?url=http', '브라우저에서 열기']],
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0', ['사파리에서 열어야 설치할 수 있어요', '#', '주소 복사']]]) {
    const x = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, userAgent: ua }), q = await x.newPage(); q.on('pageerror', e => errs.push('inapp ' + e));
    await q.addInitScript(() => { if (!localStorage.getItem('winter-race')) localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })); });
    await q.goto(U); await q.waitForSelector('#start:not([disabled])', { timeout: 90000, state: 'attached' });
    const r = await q.evaluate(() => { document.getElementById('inB').click(); const g = document.getElementById('inG'); return [document.getElementById('inB').hidden, document.getElementById('inH').textContent, g.hidden, g.getAttribute('href'), g.textContent, document.getElementById('kakao').hidden && getComputedStyle(document.getElementById('inK')).display === 'none']; });
    assert.deepEqual([r[0], r[1], r[2], r[3].startsWith(want[1]), r[4], r[5]], [false, want[0], false, true, want[2], true], JSON.stringify(r)); await x.close(); }
  // 아이폰 사파리: 공유 → 홈 화면에 추가 방법과 복구 코드를 보여 준다. 홈 화면 앱으로 열면 설치 버튼과 전체 화면 안내가 없다
  { const x = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' }), q = await x.newPage(); q.on('pageerror', e => errs.push('ios ' + e));
    await q.addInitScript(() => { if (!localStorage.getItem('winter-race')) localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })); });
    await q.goto(U); await q.waitForSelector('#start:not([disabled])', { timeout: 90000, state: 'attached' }); await q.waitForFunction(() => !!game.save.ac, null, { timeout: 60000 });
    assert.deepEqual(await q.evaluate(() => { document.getElementById('inB').click(); return [document.getElementById('inH').textContent, document.getElementById('inK').hidden, document.getElementById('inC').textContent.replace(/-/g, '') === game.save.ac]; }), ['아이폰·아이패드', false, true]);
    if (process.env.SHOT) await q.screenshot({ path: process.env.SHOT + '.install-ios.png' });
    await q.addInitScript(() => Object.defineProperty(Navigator.prototype, 'standalone', { get: () => true })); await q.reload({ timeout: 90000 }); await q.waitForSelector('#start:not([disabled])', { timeout: 90000, state: 'attached' });
    assert.deepEqual(await q.evaluate(() => [game.APP, document.getElementById('inB').hidden, document.getElementById('tap').hidden, [...document.querySelectorAll('.fs')].every(e => e.hidden)]), [true, true, true, true]); await x.close(); }
  // 팀전: 방 만들기 → 초대 링크로 입장 → 끊겨도 다시 붙기 → 준비 → 시작 → 서로 보이기 → 완주 → 크레딧 → 추방
  const phone = async (nick, url) => { const x = await b.newContext({ viewport: { width: 480, height: 270 } }), q = await x.newPage(); q.on('pageerror', e => errs.push(nick + ' ' + e)); await q.addInitScript(n => { if (!localStorage.getItem('winter-race')) localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low', course: 6, nick: n })); }, nick); await q.goto(url); await q.waitForSelector('#start:not([disabled])', { timeout: 90000, state: 'attached' }); return q; };
  const tap = (q, t) => q.waitForFunction(t => { const e = [...document.querySelectorAll('#roomC button')].find(e => e.textContent === t && !e.disabled); if (e) e.click(); return !!e; }, t, { timeout: 30000 }); // 느린 CI에서는 화면이 멈추길 기다리지 않고 바로 누른다
  const h = await phone('방장' + nick.slice(-3), U); await h.click('#duo'); await tap(h, '방 만들기'); await h.waitForFunction(() => game.net.dbg.R); const code = await h.evaluate(() => game.net.dbg.code);
  const g = await phone('친구', `${U}/?room=${code}`); await g.waitForFunction(() => game.net.dbg.R); await h.waitForFunction(() => game.net.dbg.R.pl.length === 2);
  await g.evaluate(() => game.net.dbg.ws.close()); await h.waitForFunction(() => game.net.dbg.R.pl.some(x => !x.on)); await h.waitForFunction(() => game.net.dbg.R.pl.length === 2 && game.net.dbg.R.pl.every(x => x.on));
  await g.waitForFunction(() => game.net.dbg.ws.readyState === 1); // 친구 화면에서도 다시 연결된 다음에 보낸다
  await g.evaluate(() => { document.getElementById('chB').click(); document.getElementById('chI').value = '<i>안녕</i>'; document.querySelector('#chF button').click(); });
  await h.waitForFunction(() => document.getElementById('chN').textContent === '1' && document.getElementById('chT').textContent === '친구<i>안녕</i>'); await g.waitForFunction(() => document.querySelector('#chL .mine')); await g.evaluate(() => document.getElementById('chX').click());
  // 방장만 테스터: 운영자가 만든 코드를 내 차고의 코드 칸에 넣는다. 테스터가 아닌 친구에게는 아무것도 안 보인다
  const tester = async o => (await fetch(U + '/api/admin', { method: 'POST', headers: { authorization: 'Bearer ' + ADMIN, 'content-type': 'application/json' }, body: JSON.stringify(o) })).json(), tc = (await tester({ op: 'tester-set', code: true })).set.code;
  await h.evaluate(c => { document.getElementById('acB').click(); document.getElementById('acV').value = c.slice(0, 4).toLowerCase() + '-' + c.slice(4); document.getElementById('acG').click(); }, tc);
  await h.waitForFunction(() => game.acct.tester && /테스터로 등록했어요/.test(document.getElementById('acM').textContent), null, { timeout: 20000 }); await h.evaluate(() => document.getElementById('acX').click());
  const gift = q => q.evaluate(() => { document.getElementById('msB').click(); const e = document.getElementById('tsB'), r = [getComputedStyle(e).display !== 'none', document.getElementById('tsN').textContent]; document.getElementById('msX').click(); return r; });
  assert.deepEqual([await gift(h), await gift(g)], [[true, '0/14일'], [false, '']]);
  await h.evaluate(() => { for (let i = 0; i < 3; i++) game.net.say({ t: 'course', n: 6 }); }); await tap(g, '준비!'); await tap(h, '시작!');
  for (const q of [h, g]) await q.waitForFunction(() => game.mode === 'race' && game.raceT() > 36, null, { timeout: 90000 });
  assert.ok(await h.evaluate(() => { const [q] = Object.values(game.net.by); return q.sm && q.s > 5; }), '상대 차 위치가 와야 한다');
  // 팀전에서도 두 번 연달아 떨어져도 길로 돌아온다 (눈사태 고개 420~503m는 난간이 없다)
  for (let t = 0; t < 2; t++) { await h.evaluate(() => { const o = game.feat.opens[0], s = (o.a + o.b) / 2, sd = o.sd || 1; Object.assign(game.me, { s, x: sd * (game.sample(s).w + 1), v: 40, vx: sd * 4, h: 0, vy: 0, air: false, inv: 0 }); });
    await h.waitForFunction(() => game.me.fall > 0, null, { timeout: 20000 }); await h.waitForFunction(() => game.me.fall === 0 && Math.abs(game.me.x) <= game.sample(game.me.s).w, null, { timeout: 20000 }); }
  for (const q of [g, h]) { await q.evaluate(() => { game.me.s = game.COURSES[6].len - 6; game.me.v = 50; }); await q.waitForFunction(() => game.mode === 'room', null, { timeout: 30000 }); }
  await h.waitForFunction(() => game.net.dbg.res); await g.waitForFunction(() => game.net.dbg.res); await g.waitForFunction(w => game.save.cr === 25 + w, WELCOME, { timeout: 10000 }); await h.waitForFunction(w => game.save.cr === 8 + w, WELCOME + TEST_CR, { timeout: 10000 });
  const said = q => q.evaluate(() => /테스터/.test(document.getElementById('roomC').textContent)); assert.deepEqual([await said(h), await said(g), await gift(h), await gift(g)], [true, false, [true, '1/14일'], [false, '']]);
  // 개인전: 방장이 대기실에서 고르면 친구 화면에도 바뀌고, 방장 화면에서 팀 바꾸기 버튼이 사라진다
  await tap(h, '대기실로'); await tap(h, '개인전'); await g.waitForFunction(() => game.net.dbg.R.solo);
  await h.waitForFunction(() => game.net.dbg.R.solo && document.querySelector('#roomC .teams.solo') && ![...document.querySelectorAll('#roomC button')].some(e => e.textContent === '팀 바꾸기'));
  // 대기실도 가로 폰에서 안 잘리고, 대기실에서 연 차고도 차가 전시대에 서며 닫으면 대기실로 돌아온다
  await resize(h, 799, 384); await h.waitForTimeout(300); assert.deepEqual(await clipped(h), [], '대기실 799x384');
  await tap(h, '차 바꾸기'); await h.waitForFunction(() => game.garage && game.showroom.look().solo);
  // 파츠가 꺼진 방에서 연 차고는 기본 능력치만 보여 주고 그렇다고 알린다
  assert.deepEqual(await h.evaluate(() => { const S = game.save, w = [S.pt, S.eq], q = game.net.dbg.R.parts; S.pt = { dawn: 3 }; S.eq = { engine: 'dawn' }; const see = on => { game.net.dbg.R.parts = on; document.getElementById('kX').click(); document.getElementById('kP').click(); return [document.querySelectorAll('#kB i.up').length, document.querySelectorAll('#kB i.dn').length, /꺼져/.test(document.getElementById('kE').textContent)]; }; const r = [see(false), see(true)]; game.net.dbg.R.parts = q; [S.pt, S.eq] = w; document.getElementById('kX').click(); document.getElementById('kP').click(); return [...r, document.getElementById('kE').hidden]; }), [[0, 0, true], [1, 1, false], true]);
   assert.deepEqual(await clipped(h), [], '대기실에서 연 차고 799x384');
  await h.evaluate(() => document.getElementById('kC').click()); await h.waitForFunction(() => document.getElementById('room').classList.contains('on') && !game.garage && !game.showroom.look().solo); await resize(h, 480, 270);
  await h.evaluate(() => { const r = game.net.dbg.R; game.net.say({ t: 'kick', i: r.pl.find(x => x.i !== r.host).i }); }); await g.waitForFunction(() => !game.net.dbg.R && game.net.dbg.view === 'door');
  // 열린 방 목록: 방장 화면에 공개 방 표시가 있고, 첫 화면으로 돌아온 친구의 목록에 그 방이 보인다
  assert.equal(await h.evaluate(() => document.getElementById('rmP').textContent), '공개 방');
  await g.waitForFunction(c => (game.net.dbg.rooms || []).some(o => o.code === c && o.n === 1) && [...document.querySelectorAll('#roomC .ro b')].some(e => e.textContent.startsWith('방장')), code, { timeout: 30000 });
  // 팀전 두 화면은 여기서 닫는다. 계속 그리면 느린 CI에서 다음 페이지가 화면을 못 그려 기다림이 끝나지 않는다
  for (const q of [g, h]) await q.context().close();
  // 주소 옮기기: 예전 주소(workers.dev)로 들어온 사람은 복구 코드를 들고 새 주소로 넘어가고, 새 주소에서 같은 계정을 불러온다
  { const OLD = 'https://winter-race.smoke.workers.dev', NEW = 'https://pocketrush.test', pid = 'p-' + '5a'.repeat(8), key = '7c'.repeat(24);
    const x = await b.newContext({ serviceWorkers: 'block', viewport: { width: 640, height: 360 } }), q = await x.newPage(); q.on('pageerror', e => errs.push('move ' + e));
    await x.route(/^https:\/\/(winter-race\.smoke\.workers\.dev|pocketrush\.test)\//, async r => {
      const u = new URL(r.request().url()), h = { ...r.request().headers() }; delete h.origin; // 테스트 서버는 localhost라서 주소를 바꿔 보낸다
      let res; try { res = await r.fetch({ url: U + u.pathname + u.search, headers: h }); } catch { return r.abort().catch(() => { }); }
      if (u.pathname !== '/' && u.pathname !== '/index.html') return r.fulfill({ response: res });
      r.fulfill({ response: res, body: (await res.text()).replace(/<meta name="race-home" content="[^"]*">/, `<meta name="race-home" content="${NEW}/">`) }); });
    await q.addInitScript(([pid, key]) => { if (location.host === 'winter-race.smoke.workers.dev' && !localStorage.getItem('winter-race')) localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low', nick: '이사왔음', pid, key, best: { dusk: 61000 } })); if (location.host === 'pocketrush.test' && !localStorage.getItem('winter-race')) localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })); }, [pid, key]);
    await q.goto(OLD + '/?from=old', { waitUntil: 'commit' }); await q.waitForURL(u => u.host === 'pocketrush.test', { waitUntil: 'commit', timeout: 60000 }); await q.waitForSelector('#start:not([disabled])', { timeout: 90000 });
    await q.waitForFunction(p => game.save.pid === p && game.save.nick === '이사왔음' && game.save.best.dusk === 61000 && document.getElementById('acct').classList.contains('on'), pid, { timeout: 30000 });
    const w = await q.evaluate(() => [location.search, location.hash, /^[A-HJ-NP-Z2-9]{12}$/.test(game.save.ac || '')]); assert.deepEqual(w, ['?from=old', '', true], '주소 옮기기: ' + JSON.stringify(w));
    // 기록이 없는 사람은 코드 없이 바로 넘어간다
    const y = await x.newPage(); await y.addInitScript(() => { if (location.host === 'winter-race.smoke.workers.dev') localStorage.clear(); });
    await y.goto(OLD + '/', { waitUntil: 'commit' }); await y.waitForURL(u => u.host === 'pocketrush.test' && !u.hash, { waitUntil: 'commit', timeout: 60000 }); await y.waitForSelector('#start:not([disabled])', { timeout: 90000 }); await x.unrouteAll({ behavior: 'ignoreErrors' }); await x.close(); }
  // 예전 GitHub Pages 주소의 기록 옮기기 페이지: 그 브라우저에 남은 기록을 #take=로 들고 새 주소로 가고, 새 주소가 그 계정을 불러온다
  { const NEW = 'https://pocketrush.test', GH = 'https://old.github.io/winter-race/', pid = 'p-' + '6b'.repeat(8), key = '8d'.repeat(24);
    execFileSync(process.execPath, ['scripts/movepage.mjs'], { env: { ...process.env, TARGET: NEW } }); const mp = readFileSync('dist-move/index.html', 'utf8');
    const x = await b.newContext({ serviceWorkers: 'block', viewport: { width: 640, height: 360 } }), q = await x.newPage(); q.on('pageerror', e => errs.push('take ' + e));
    await x.route(/^https:\/\/old\.github\.io\//, r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: mp }));
    await x.route(/^https:\/\/pocketrush\.test\//, async r => {
      const u = new URL(r.request().url()), h = { ...r.request().headers() }; delete h.origin;
      let res; try { res = await r.fetch({ url: U + u.pathname + u.search, headers: h }); } catch { return r.abort().catch(() => { }); }
      if (u.pathname !== '/' && u.pathname !== '/index.html') return r.fulfill({ response: res });
      r.fulfill({ response: res, body: (await res.text()).replace(/<meta name="race-home" content="[^"]*">/, `<meta name="race-home" content="${NEW}/">`) }); });
    // 기록 없는 브라우저: 분명히 알려 준다
    await q.goto(GH); assert.deepEqual(await q.evaluate(() => [document.getElementById('none').hidden, document.getElementById('has').hidden]), [false, true]);
    // 아주 옛 버전처럼 크레딧이 기기에만 있던 기록 + 계정 번호·키. 복구 코드는 없다
    await q.evaluate(([pid, key]) => localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low', nick: '깃허브에서', pid, key, best: { dusk: 62000 }, win: { dusk: 1 }, ce: 700, cs: 0 })), [pid, key]);
    await q.addInitScript(() => { if (location.host === 'pocketrush.test' && !localStorage.getItem('winter-race')) localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })); });
    await q.goto(GH); assert.deepEqual(await q.evaluate(() => [document.getElementById('has').hidden, document.getElementById('ac').hidden, document.getElementById('nc').hidden, /#take=/.test(document.getElementById('go').href)]), [false, true, false, true]);
    await q.click('#go'); await q.waitForURL(u => u.host === 'pocketrush.test' && !u.hash, { waitUntil: 'commit', timeout: 60000 }); await q.waitForSelector('#start:not([disabled])', { timeout: 90000 });
    await q.waitForFunction(p => game.save.pid === p && game.save.nick === '깃허브에서' && game.save.best.dusk === 62000 && game.save.cr >= 700 && document.getElementById('acct').classList.contains('on'), pid, { timeout: 30000 });
    await q.waitForFunction(() => /^[A-HJ-NP-Z2-9]{12}$/.test(game.save.ac || ''), null, { timeout: 30000 }); // 새 주소에서 복구 코드를 만든다
    // 복구 코드가 있는 기록이면 페이지가 코드를 크게 보여 준다
    const y = await x.newPage(); await y.goto(GH); await y.evaluate(() => { const s = JSON.parse(localStorage.getItem('winter-race')); s.ac = 'ABCDEFGHJKLM'; localStorage.setItem('winter-race', JSON.stringify(s)); }); await y.reload();
    assert.equal(await y.evaluate(() => document.getElementById('code').textContent), 'ABCD-EFGH-JKLM');
    // 새 주소에서 복구 코드를 못 찾으면 말없이 넘어가지 않고 내 차고 창에 알리고, 코드를 입력 칸에 넣어 둔다
    const z = await x.newPage(); await z.goto(NEW + '/#move=ZZZZ-ZZZZ-ZZZZ', { waitUntil: 'commit' }); await z.waitForSelector('#start:not([disabled])', { timeout: 90000 });
    await z.waitForFunction(() => document.getElementById('acct').classList.contains('on') && document.getElementById('acV').value === 'ZZZZ-ZZZZ-ZZZZ' && /못/.test(document.getElementById('acM').textContent), null, { timeout: 30000 });
    await x.unrouteAll({ behavior: 'ignoreErrors' }); await x.close(); }
  // 영어 화면: 브라우저 언어가 영어면 영어로 열리고, 메뉴에 한국어가 남지 않으며, 언어 버튼으로 한국어로 바뀐다
  { const x = await b.newContext({ locale: 'en-US', viewport: { width: 360, height: 640 } }), q = await x.newPage(); q.on('pageerror', e => errs.push('en ' + e));
    await q.addInitScript(() => { if (!localStorage.getItem('winter-race')) localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })); });
    await q.goto(U); await q.waitForSelector('#start:not([disabled])', { timeout: 90000 });
    const left = await q.evaluate(() => [document.documentElement.lang, document.getElementById('langB').textContent, (document.getElementById('menu').innerText.match(/[\uac00-\ud7a3][\uac00-\ud7a3 ]*/g) || []).join(' | '), document.querySelector('#menu h1').scrollWidth <= document.querySelector('#menu h1').parentElement.clientWidth + 1]);
    assert.deepEqual(left, ['en', 'KO', '', true]);
    await q.click('#langB'); await q.waitForSelector('#start:not([disabled])', { timeout: 90000 });
    assert.deepEqual(await q.evaluate(() => [document.documentElement.lang, document.getElementById('langB').textContent]), ['ko', 'EN']); await x.close(); }
  assert.deepEqual(errs, []); console.log('스모크 통과:', nick, j.rows.find(r => r.nick === nick).best);
} catch (e) { console.error('서버 기록 끝부분:\n' + log.slice(-6000)); throw e; } finally { if (errs.length) console.error('페이지 오류:', errs); await b?.close(); try { process.kill(-srv.pid); } catch { } }
