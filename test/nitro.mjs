// 휴대폰 니트로 버튼: 톡 누르면 켜져 있고, 길게 누르면 누르는 동안만 켜진다. 오른손 엄지 하나로 니트로와 드리프트를 같이 쓸 수 있는지 본다.
// 진짜 터치를 보내고 시각은 시험이 정한다. 게임 시간도 손으로 한 칸씩 넘겨서 느린 컴퓨터에서도 결과가 같다 (npm run build 다음에 돌린다)
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const PORT = 8796, U = `http://localhost:${PORT}/`, TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webmanifest: 'application/manifest+json' };
const srv = createServer(async (q, r) => { const u = new URL(q.url, U).pathname, f = u === '/' ? '/index.html' : u;
  try { if (u.startsWith('/api')) throw 0; const b = await readFile('dist' + f); r.setHeader('content-type', TYPE[f.split('.').pop()] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = u.startsWith('/api') ? 503 : 404; r.end('{}'); } }).listen(PORT);
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const c = await b.newContext({ locale: 'ko-KR', viewport: { width: 799, height: 384 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.addInitScript(() => localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low', fs: 0, mute: true })));
  await p.goto(U, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.game && game.mode === 'menu' && document.querySelector('#tap.rd'), null, { timeout: 90000 });
  await p.touchscreen.tap(400, 190); await p.waitForSelector('#tap', { state: 'hidden' });
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; }); await p.waitForTimeout(200);

  // 손가락: 누르기, 옮기기, 떼기. at은 초 단위의 시각
  const cdp = await c.newCDPSession(p), on = new Map(); let at = Date.now() / 1000;
  const send = (type, pts = [...on]) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([id, q]) => ({ id, x: q[0], y: q[1] })), timestamp: at });
  const down = (id, q) => { on.set(id, q); return send('touchStart'); }, move = (id, q) => { on.set(id, q); return send('touchMove'); }, up = id => { const q = on.get(id); on.delete(id); return send('touchEnd', on.size ? [[id, q]] : []); };
  const wait = ms => { at += ms / 1000; }, N = 'bN', D = 'bD', pos = {};
  const step = (n = 1, nit) => p.evaluate(([n, nit]) => { const g = game, m = g.me; for (let i = 0; i < n; i++) { if (nit !== undefined) m.nit = nit; m.inv = 9; m.x = 0; m.vx = 0; m.v = 50; if (m.fall > 0) break; g.step(1 / 60); } }, [n, nit]);
  const st = () => p.evaluate(() => ({ on: game.me.on, dr: game.me.dr, n: game.key.n, d: game.key.d, a: game.key.a, lk: game.nb.lk, nit: game.me.nit, shown: document.getElementById('bN').classList.contains('lk'), pr: document.getElementById('bN').classList.contains('dn') }));
  const tap = async (q = pos[N], ms = 90) => { await down(1, q); await step(); wait(ms); await up(1); wait(300); await step(); };
  const race = async () => { on.clear(); await p.evaluate(() => { game.save.course = 0; game.startRace(); for (let i = 0; i < 400 && game.cd > .3; i++) game.step(1 / 60); game.me.nit = 1; }); };
  const is = async (want, why) => { const s = await st(); for (const k in want) assert.equal(!!s[k], want[k], why + ': ' + k + ' ' + JSON.stringify(s)); return s; };
  const ON = { on: true, n: true, lk: true, shown: true }, OFF = { on: false, n: false, lk: false, shown: false, pr: false };
  await race(); for (const id of [N, D, 'stick']) pos[id] = await p.evaluate(id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, id);

  await tap(); await step(30); await is(ON, '톡 누르면 켜져 있다');
  await tap(); await is(OFF, '한 번 더 누르면 꺼진다');

  await down(1, pos[N]); await step(30); await is({ on: true, lk: false, pr: true }, '누르는 동안'); wait(600); await up(1); await step(); await is(OFF, '길게 눌렀다 떼면 꺼진다');

  // 왼손은 조이스틱, 오른손 엄지는 니트로를 켠 뒤 드리프트로
  await race(); await down(2, pos.stick); await move(2, [pos.stick[0] + 45, pos.stick[1]]); await tap(); await down(1, pos[D]); await step(20); await is({ ...ON, dr: true, a: true }, '니트로를 켠 채 드리프트');
  await up(1); await step(); await is({ ...ON, d: false, a: true }, '드리프트를 떼도 니트로는 그대로'); await up(2);
  assert.equal((await st()).a, 0, '조이스틱을 떼면 가운데로');

  // 누른 채 드리프트 버튼으로 밀고 간다 (오래 누른 뒤라도). 사이 빈틈을 지날 때도 끊기지 않는다
  await race(); await down(1, pos[N]); await step(); wait(900); const gap = [(pos[N][0] + pos[D][0]) / 2, pos[N][1]];
  for (let x = pos[N][0]; x > pos[D][0]; x -= 6) { await move(1, [x, pos[N][1]]); await step(); assert.ok((await st()).on, '밀고 가는 동안 끊김 ' + x); }
  await is({ ...ON, d: true }, '드리프트로 밀고 가도 니트로가 이어진다'); await up(1); await step(); await is({ ...ON, d: false }, '손을 떼도 니트로는 그대로');
  await tap(); await is(OFF, '다시 누르면 꺼진다');

  // 다 닳으면 끝. 드리프트로 다시 차도 저절로 켜지지 않는다
  await race(); await tap(); await step(3, 0); await is(OFF, '다 닳으면 꺼진다'); await step(30, .9); await is(OFF, '다시 차도 저절로 켜지지 않는다');
  await p.evaluate(() => { game.me.nit = .05; }); await tap(); await p.evaluate(() => { game.me.nit = .9; }); await step(5); await is(OFF, '니트로가 모자랄 때 누른 것은 남지 않는다');

  // 크게 부딪히면 잠깐 끊긴다(me.on=false). 남아 있으면 누르고 있을 때처럼 이어지고, 모자라면 거기서 끝난다
  await race(); await tap(); await p.evaluate(() => { game.me.on = false; }); await step(2); await is(ON, '부딪힌 뒤에도 이어진다'); await p.evaluate(() => { game.me.on = false; game.me.nit = .05; }); await step(2); await is(OFF, '부딪힌 뒤 모자라면 끝난다');

  // 추락, 멈춤, 화면을 벗어남, 나가기
  await race(); await tap(); await p.evaluate(() => { game.me.fall = .5; game.step(1 / 60); }); assert.equal((await st()).lk, 0, '추락하면 꺼진다');
  await race(); await tap(); await p.evaluate(() => { document.getElementById('pause').click(); document.getElementById('resume').click(); }); await step(5); await is(OFF, '멈췄다 돌아오면 꺼져 있다');
  await race(); await tap(); await p.evaluate(() => window.dispatchEvent(new Event('blur'))); await step(5); await is(OFF, '다른 창에 다녀오면 꺼져 있다');
  await race(); await tap(); await p.evaluate(() => { document.getElementById('pause').click(); document.getElementById('quit').click(); }); await race(); await step(5); await is(OFF, '나갔다 새로 시작하면 꺼져 있다');
  await race(); await down(1, pos[N]); on.clear(); await send('touchCancel'); await p.waitForFunction(() => !game.key.n, null, { polling: 20, timeout: 5000 }); await step(); await is(OFF, '터치가 취소되면 꺼진다');

  // 출발: [누른 때(출발까지 남은 초), 누른 시간(초)] → 완벽한 출발인지, 출발 뒤 니트로가 이어지는지
  for (const [when, hold, good, keep] of [[.3, .1, true, true], [.3, .7, true, false], [1.5, .1, false, false], [1.5, 2, false, false], [.44, .35, false, false]]) {
    await p.evaluate(w => { game.startRace(); while (game.cd - .6 > w) game.step(1 / 60); }, when); await down(1, pos[N]); const go = Math.round(hold * 60);
    const run = n => p.evaluate(n => { let t = 0; for (let i = 0; i < n; i++) { const was = game.me.tb; game.step(1 / 60); if (game.me.tb > was + .1) t = 1; } return t; }, n);
    const a = await run(go); wait(hold * 1000); await up(1); const z = await run(60 * 2 - go); assert.equal(!!(a || z), good, `출발 ${when}초 전에 ${hold}초 누름`);
    assert.equal(!!(await st()).lk, keep, `출발 뒤 이어짐 ${when}/${hold}`); wait(300);
  }
  // 너무 일찍 누른 사람도 다시 누르면 된다
  await p.evaluate(() => { game.startRace(); while (game.cd > 2) game.step(1 / 60); }); await tap(); assert.equal((await st()).lk, 0); await p.evaluate(() => { while (game.cd > .9) game.step(1 / 60); }); await tap(); await p.evaluate(() => { while (game.cd > .5) game.step(1 / 60); }); assert.ok(await p.evaluate(() => game.me.tb > 0), '일찍 누른 뒤 다시 눌러 완벽한 출발');

  // 마우스와 키보드는 누르는 동안만
  await race(); await p.mouse.move(...pos[N]); await p.mouse.down(); await step(3); await is({ on: true, lk: false }, '마우스로 누르는 동안'); await p.mouse.up(); await step(); await is(OFF, '마우스를 떼면 꺼진다');
  await race(); await p.keyboard.down('Shift'); await step(3); await is({ on: true, lk: false }, 'Shift를 누르는 동안'); await p.keyboard.up('Shift'); await step(); await is(OFF, 'Shift를 떼면 꺼진다');
  if (process.env.SHOT) { await race(); await tap(); await down(1, pos[D]); await step(20); await p.evaluate(() => game.render(1 / 60)); await p.screenshot({ path: process.env.SHOT + '-race.png' }); await up(1); await p.evaluate(() => document.getElementById('pause').click()); await p.screenshot({ path: process.env.SHOT + '-pause.png' }); }
  assert.deepEqual(errs, []); console.log('통과: 휴대폰 니트로');
} finally { await b.close(); srv.close(); }
