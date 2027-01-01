// 로컬 Worker를 띄우고 브라우저로 메뉴 → 출발 → 완주 → 랭킹 등록까지 확인한다
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { COURSES } from '../worker/rules.js';
const PORT = 8790, U = `http://localhost:${PORT}`, W = 'node_modules/.bin/wrangler', env = { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' };
execFileSync(W, ['d1', 'migrations', 'apply', 'DB', '--local', '--persist-to', '.wrangler/smoke'], { stdio: 'inherit', env });
const srv = spawn(W, ['dev', '--port', PORT, '--persist-to', '.wrangler/smoke'], { env, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let log = ''; srv.stdout.on('data', d => log += d); srv.stderr.on('data', d => log += d);
let b; const errs = [];
try {
  for (let i = 0; ; i++) { try { if ((await fetch(U + '/api/health')).ok) break; } catch { } if (i > 60) throw new Error('서버가 안 떴습니다\n' + log); await new Promise(r => setTimeout(r, 500)); }
  const home = await fetch(U + '/'); assert.ok(home.headers.get('content-security-policy')); assert.equal((await fetch(U + '/nope')).status, 404);
  b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // 아래 검사는 한국어 화면 기준이다. 영어 화면은 맨 끝에서 따로 본다
  { const nc = b.newContext.bind(b), np = b.newPage.bind(b); b.newContext = (o = {}) => nc({ locale: 'ko-KR', ...o }); b.newPage = (o = {}) => np({ locale: 'ko-KR', ...o }); }
  const p = await b.newPage({ viewport: { width: 320, height: 568 } });
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_FAILED|ERR_TUNNEL|ERR_CERT/.test(m.text() + m.location().url)) errs.push(m.text()); });
  await p.addInitScript(() => localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })));
  await p.goto(U); await p.waitForSelector('#start:not([disabled])', { timeout: 90000 });
  // 게임과 서버의 코스 목록(순서, 길이)이 같아야 팀전 코스 번호와 기록 검사가 맞는다
  assert.deepEqual(await p.evaluate(() => game.COURSES.map(c => [c.id, Math.round(c.len)])), Object.entries(COURSES).map(([k, v]) => [k, v]));
  // 모든 코스를 짓고 한 장씩 그려 본다 (셰이더 오류는 콘솔 오류로 잡힌다)
  for (let i = 0; i < Object.keys(COURSES).length; i++) assert.ok(await p.evaluate(i => { game.reset(i); game.me.s = 400; game.render(1 / 60); return Number.isFinite(game.me.car.position.y); }, i));
  // 추월할 차들이 실제로 길 위에 있다
  assert.deepEqual(await p.evaluate(() => { game.save.course = 0; game.startRace(); for (let i = 0; i < 400; i++) game.step(1 / 60); const r = [game.traf.length > 5, game.traf.every(q => Number.isFinite(q.s + q.x))]; document.getElementById('quit').click(); return r; }), [true, true]);
  // 파츠: 도전을 깨면 얻어서 끼워지고, 기록은 따로 남는다
  assert.deepEqual(await p.evaluate(() => { const i = game.COURSES.findIndex(c => c.id === 'whale'), run = () => { game.save.course = i; game.startRace(); for (let k = 0; k < 300; k++) game.step(1 / 60); game.run.ring = 10; game.me.s = game.COURSES[i].len - 3; game.me.v = 60; for (let k = 0; k < 600 && game.mode === 'race'; k++) game.step(1 / 60); }; run(); const a = [game.save.pt.whale, game.save.eq.nitro]; run(); return [...a, 'whale' in game.save.best, 'whale~p' in game.save.best]; }), [3, 'whale', true, true]);
  // 이어하기 코드: 새 기기에서 코드를 넣으면 파츠가 따라온다
  await p.evaluate(() => { game.save.nick = '차고주인'; }); const keyCode = await p.evaluate(() => game.acct.makeCode());
  { const c2 = await b.newContext(), q = await c2.newPage(); await q.goto(p.url()); await q.waitForFunction(() => window.game && game.acct.state === 'on', null, { timeout: 90000 });
    assert.equal(await q.evaluate(() => game.save.pt.whale | 0), 0); await q.evaluate(c => game.acct.useCode(c.toLowerCase()), keyCode);
    assert.deepEqual(await q.evaluate(() => [game.save.pt.whale, game.save.nick, game.eqStr()]), [3, '차고주인', '00a0']); assert.equal(await q.evaluate(() => game.save.pid), await p.evaluate(() => game.save.pid));
    await assert.rejects(q.evaluate(() => game.acct.useCode('ABCDEFGHJKLM'))); await c2.close(); }
  await p.evaluate(() => { game.save.pt = {}; game.save.eq = {}; game.save.win = {}; game.save.best = {}; game.save.by = {}; game.save.nick = ''; game.save.course = 0; document.getElementById('home').click(); }); await p.waitForTimeout(300);
  // 새 맵의 장치(피아노, 도미노, 발사, 가짜 벽, 맵 밖 추락)를 한 바퀴 지나도 값이 깨지지 않는다. 빠르기가 아니라 값을 보는 검사라 80초까지 준다
  { const lap1 = await p.evaluate(() => ['giant2', 'glitch2'].map(id => { game.save.course = game.COURSES.findIndex(c => c.id === id); game.startRace(); let ok = true, i = 0, fl = 0, mx = 0; for (; i < 4800 && game.me.s < game.lap + 50; i++) { game.me.v = Math.max(game.me.v, 60); game.step(1 / 60); if (i % 60 === 0) game.render(1 / 60); ok = ok && Number.isFinite(game.me.s + game.me.x + game.me.h); if (game.me.fall > 0) fl++; mx = Math.max(mx, game.me.s); } const r = { id, ok, done: game.me.s > game.lap, s: Math.round(game.me.s), mx: Math.round(mx), lap: Math.round(game.lap), i, fl }; document.getElementById('quit').click(); return r; }));
    assert.ok(lap1.every(r => r.ok && r.done), JSON.stringify(lap1)); }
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
  const nick = 'CI' + Date.now().toString(36).slice(-6); await p.fill('#nick', nick); await p.click('#nickF button');
  await p.waitForFunction(() => /전체 랭킹 \d+위/.test(document.getElementById('eR').textContent), null, { timeout: 20000 });
  const j = await (await fetch(U + '/api/scores')).json(); assert.ok(j.rows.some(r => r.nick === nick && r.best.dusk2 > 39));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  // 오늘의 미션: 판을 끝낼 때 세고, 받기를 눌러야 크레딧이 들어온다
  await p.click('#home'); await p.waitForTimeout(300);
  assert.deepEqual(await p.evaluate(() => { const m = game.dm(), cr = game.save.cr | 0, n = m.c.fin | 0; m.c.fin = 3; document.getElementById('msB').click(); const b = document.getElementById('ms-0'), ok = !b.disabled; b.click();
    return [n >= 1, m.ids[0], ok, game.save.cr - cr, m.got[0], document.getElementById('ms-0').disabled, document.getElementById('ms-a').disabled]; }), [true, 'fin', true, 30, 1, true, true]);
  // 유니크 파츠: 크레딧이 모자라면 못 사고, 모으면 사서 바로 끼운다
  assert.deepEqual(await p.evaluate(() => { const s = game.save; document.getElementById('msX').click(); s.ce = (s.cs | 0) + 5999; s.cr = 5999; document.getElementById('ptB').click(); document.getElementById('slot-engine').click(); document.getElementById('part-core').click();
    const no = document.getElementById('pdM').disabled; s.ce++; s.cr = 6000; document.getElementById('part-core').click(); document.getElementById('pdM').click();
    const r = [no, s.pt.core, s.eq.engine, s.cr, game.eqStr()[0], document.getElementById('pdM').hidden]; document.getElementById('ptX').click(); document.getElementById('kC').click(); return r; }), [true, 3, 'core', 0, 'g', true]);
  // 크레딧으로 사는 차: 모자라면 못 사고, 사면 차고에서 고를 수 있고 특기가 붙는다
  assert.deepEqual(await p.evaluate(() => { const s = game.save, K = game.KARTS, i = K.findIndex(k => k.id === 'bungeo'); game.garOpen(i); s.ce = (s.cs | 0) + 1199; s.cr = 1199; document.getElementById('kart-' + i).click();
    const no = [document.getElementById('kGo').disabled, game.open(K[i]), document.getElementById('kW').textContent]; s.ce++; s.cr = 1200; document.getElementById('kart-' + i).click(); document.getElementById('kGo').click();
    const yes = [game.open(K[i]), s.kb.bungeo, s.cr, document.getElementById('kGo').textContent]; document.getElementById('kGo').click();
    return [...no, ...yes, s.kart, game.me.k.dq, K.filter(k => k.buy).map(k => k.buy), K.at(-1).id]; }),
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
    await f.waitForFunction(() => game.save.rfd === 1, null, { timeout: 30000 }); assert.equal(await f.evaluate(() => game.save.cr), 100); await c3.close(); }
  { const was = await p.evaluate(() => game.save.cr); await p.evaluate(() => game.invPoll(true)); await p.waitForFunction(w => game.save.cr === w + 150, was, { timeout: 10000 }); }
  // 폰으로 접속하면 첫 화면을 누르는 것만으로 전체 화면이 되고 메뉴가 나온다
  const c = await b.newContext({ viewport: { width: 360, height: 749 }, hasTouch: true, isMobile: true }), m = await c.newPage(); m.on('pageerror', e => errs.push(String(e)));
  await m.addInitScript(() => localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })));
  await m.goto(U); await m.waitForSelector('#tap.rd', { timeout: 90000 }); if (process.env.SHOT) await m.screenshot({ path: process.env.SHOT + '.tap.png' });
  await m.touchscreen.tap(60, 700); await m.waitForSelector('#tap', { state: 'hidden' });
  assert.ok(await m.evaluate(() => !!document.fullscreenElement && game.mode === 'menu')); if (process.env.SHOT) await m.screenshot({ path: process.env.SHOT + '.menu.png' });
  // 화면을 돌려 그리는 폰에서 파츠 탭과 아래 버튼이 화면 안에 있고 손가락으로 눌린다
  const at = q => m.evaluate(q => { const e = document.querySelector(q), r = e.getBoundingClientRect(), x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2, h = document.elementFromPoint(x, y); return { x, y, ok: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && !!h && e.contains(h) }; }, q);
  const finger = async q => { const r = await at(q); assert.ok(r.ok, q + ' 가려지거나 화면 밖'); await m.touchscreen.tap(r.x, r.y); await m.waitForTimeout(300); };
  await m.evaluate(() => { game.save.pt = { cat: 1 }; }); await m.waitForTimeout(400);
  await finger('#ptB'); for (const k of ['tire', 'nitro', 'wing']) { await finger('#slot-' + k); assert.ok(await m.evaluate(k => document.getElementById('slot-' + k).classList.contains('f'), k)); }
  await finger('#part-cat'); assert.ok((await at('#pdM')).ok); await finger('#pdE'); assert.equal(await m.evaluate(() => game.save.eq.wing), 'cat'); await finger('#ptX'); await finger('#kC');
  await c.close();
  // 팀전: 방 만들기 → 초대 링크로 입장 → 끊겨도 다시 붙기 → 준비 → 시작 → 서로 보이기 → 완주 → 크레딧 → 추방
  const phone = async (nick, url) => { const x = await b.newContext({ viewport: { width: 480, height: 270 } }), q = await x.newPage(); q.on('pageerror', e => errs.push(nick + ' ' + e)); await q.addInitScript(n => { if (!localStorage.getItem('winter-race')) localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low', course: 6, nick: n })); }, nick); await q.goto(url); await q.waitForSelector('#start:not([disabled])', { timeout: 90000, state: 'attached' }); return q; };
  const tap = (q, t) => q.waitForFunction(t => { const e = [...document.querySelectorAll('#roomC button')].find(e => e.textContent === t && !e.disabled); if (e) e.click(); return !!e; }, t, { timeout: 30000 }); // 느린 CI에서는 화면이 멈추길 기다리지 않고 바로 누른다
  await p.close(); const h = await phone('방장' + nick.slice(-3), U); await h.click('#duo'); await tap(h, '방 만들기'); await h.waitForFunction(() => game.net.dbg.R); const code = await h.evaluate(() => game.net.dbg.code);
  const g = await phone('친구', `${U}/?room=${code}`); await g.waitForFunction(() => game.net.dbg.R); await h.waitForFunction(() => game.net.dbg.R.pl.length === 2);
  await g.evaluate(() => game.net.dbg.ws.close()); await h.waitForFunction(() => game.net.dbg.R.pl.some(x => !x.on)); await h.waitForFunction(() => game.net.dbg.R.pl.length === 2 && game.net.dbg.R.pl.every(x => x.on));
  await g.waitForFunction(() => game.net.dbg.ws.readyState === 1); // 친구 화면에서도 다시 연결된 다음에 보낸다
  await g.evaluate(() => { document.getElementById('chB').click(); document.getElementById('chI').value = '<i>안녕</i>'; document.querySelector('#chF button').click(); });
  await h.waitForFunction(() => document.getElementById('chN').textContent === '1' && document.getElementById('chT').textContent === '친구<i>안녕</i>'); await g.waitForFunction(() => document.querySelector('#chL .mine')); await g.evaluate(() => document.getElementById('chX').click());
  await h.evaluate(() => { for (let i = 0; i < 3; i++) game.net.say({ t: 'course', n: 6 }); }); await tap(g, '준비!'); await tap(h, '시작!');
  for (const q of [h, g]) await q.waitForFunction(() => game.mode === 'race' && game.raceT() > 36, null, { timeout: 90000 });
  assert.ok(await h.evaluate(() => { const [q] = Object.values(game.net.by); return q.sm && q.s > 5; }), '상대 차 위치가 와야 한다');
  for (const q of [g, h]) { await q.evaluate(() => { game.me.s = game.COURSES[6].len - 6; game.me.v = 50; }); await q.waitForFunction(() => game.mode === 'room', null, { timeout: 30000 }); }
  await h.waitForFunction(() => game.net.dbg.res); await g.waitForFunction(() => game.net.dbg.res); assert.deepEqual([await g.evaluate(() => game.save.cr), await h.evaluate(() => game.save.cr)], [25, 8]);
  // 개인전: 방장이 대기실에서 고르면 친구 화면에도 바뀌고, 방장 화면에서 팀 바꾸기 버튼이 사라진다
  await tap(h, '대기실로'); await tap(h, '개인전'); await g.waitForFunction(() => game.net.dbg.R.solo);
  await h.waitForFunction(() => game.net.dbg.R.solo && document.querySelector('#roomC .teams.solo') && ![...document.querySelectorAll('#roomC button')].some(e => e.textContent === '팀 바꾸기'));
  await h.evaluate(() => { const r = game.net.dbg.R; game.net.say({ t: 'kick', i: r.pl.find(x => x.i !== r.host).i }); }); await g.waitForFunction(() => !game.net.dbg.R && game.net.dbg.view === 'door');
  // 열린 방 목록: 방장 화면에 공개 방 표시가 있고, 첫 화면으로 돌아온 친구의 목록에 그 방이 보인다
  assert.equal(await h.evaluate(() => document.getElementById('rmP').textContent), '공개 방');
  await g.waitForFunction(c => (game.net.dbg.rooms || []).some(o => o.code === c && o.n === 1) && [...document.querySelectorAll('#roomC .ro b')].some(e => e.textContent.startsWith('방장')), code, { timeout: 30000 });
  // 팀전 두 화면은 여기서 닫는다. 계속 그리면 느린 CI에서 다음 페이지가 화면을 못 그려 기다림이 끝나지 않는다
  for (const q of [g, h]) await q.context().close();
  // 영어 화면: 브라우저 언어가 영어면 영어로 열리고, 메뉴에 한국어가 남지 않으며, 언어 버튼으로 한국어로 바뀐다
  { const x = await b.newContext({ locale: 'en-US', viewport: { width: 360, height: 640 } }), q = await x.newPage(); q.on('pageerror', e => errs.push('en ' + e));
    await q.addInitScript(() => { if (!localStorage.getItem('winter-race')) localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })); });
    await q.goto(U); await q.waitForSelector('#start:not([disabled])', { timeout: 90000 });
    const left = await q.evaluate(() => [document.documentElement.lang, document.getElementById('langB').textContent, (document.getElementById('menu').innerText.match(/[\uac00-\ud7a3][\uac00-\ud7a3 ]*/g) || []).join(' | '), document.querySelector('#menu h1').scrollWidth <= document.querySelector('#menu h1').parentElement.clientWidth + 1]);
    assert.deepEqual(left, ['en', 'KO', '', true]);
    await q.click('#langB'); await q.waitForSelector('#start:not([disabled])', { timeout: 90000 });
    assert.deepEqual(await q.evaluate(() => [document.documentElement.lang, document.getElementById('langB').textContent]), ['ko', 'EN']); await x.close(); }
  assert.deepEqual(errs, []); console.log('스모크 통과:', nick, j.rows.find(r => r.nick === nick).best);
} finally { if (errs.length) console.error('페이지 오류:', errs); await b?.close(); try { process.kill(-srv.pid); } catch { } }
