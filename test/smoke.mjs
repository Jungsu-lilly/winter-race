// 로컬 Worker를 띄우고 브라우저로 메뉴 → 출발 → 완주 → 랭킹 등록까지 확인한다
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { chromium } from 'playwright';
const PORT = 8790, U = `http://localhost:${PORT}`, W = 'node_modules/.bin/wrangler', env = { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' };
execFileSync(W, ['d1', 'migrations', 'apply', 'DB', '--local', '--persist-to', '.wrangler/smoke'], { stdio: 'inherit', env });
const srv = spawn(W, ['dev', '--port', PORT, '--persist-to', '.wrangler/smoke'], { env, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let log = ''; srv.stdout.on('data', d => log += d); srv.stderr.on('data', d => log += d);
let b;
try {
  for (let i = 0; ; i++) { try { if ((await fetch(U + '/api/health')).ok) break; } catch { } if (i > 60) throw new Error('서버가 안 떴습니다\n' + log); await new Promise(r => setTimeout(r, 500)); }
  const home = await fetch(U + '/'); assert.ok(home.headers.get('content-security-policy')); assert.equal((await fetch(U + '/nope')).status, 404);
  b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 320, height: 568 } }), errs = [];
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_FAILED|ERR_TUNNEL|ERR_CERT/.test(m.text() + m.location().url)) errs.push(m.text()); });
  await p.addInitScript(() => localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })));
  await p.goto(U); await p.waitForSelector('#start:not([disabled])', { timeout: 90000 });
  await p.click('#start'); await p.waitForFunction(() => game.mode === 'race');
  // 화면 갱신을 기다리지 않고 물리만 빠르게 돌려 결승선까지 보낸다
  await p.evaluate(() => { for (let i = 0; i < 20000 && game.mode === 'race'; i++) game.step(1 / 60); });
  await p.waitForFunction(() => game.mode === 'end');
  const nick = 'CI' + Date.now().toString(36).slice(-6); await p.fill('#nick', nick); await p.click('#nickF button');
  await p.waitForFunction(() => /전체 랭킹 \d+위/.test(document.getElementById('eR').textContent), null, { timeout: 20000 });
  const j = await (await fetch(U + '/api/scores')).json(); assert.ok(j.rows.some(r => r.nick === nick && r.best.dusk2 > 39));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  // 폰으로 접속하면 첫 화면을 누르는 것만으로 전체 화면이 되고 메뉴가 나온다
  const c = await b.newContext({ viewport: { width: 412, height: 780 }, hasTouch: true, isMobile: true }), m = await c.newPage(); m.on('pageerror', e => errs.push(String(e)));
  await m.addInitScript(() => localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low' })));
  await m.goto(U); await m.waitForSelector('#tap.rd', { timeout: 90000 }); if (process.env.SHOT) await m.screenshot({ path: process.env.SHOT + '.tap.png' });
  await m.touchscreen.tap(60, 700); await m.waitForSelector('#tap', { state: 'hidden' });
  assert.ok(await m.evaluate(() => !!document.fullscreenElement && game.mode === 'menu')); if (process.env.SHOT) await m.screenshot({ path: process.env.SHOT + '.menu.png' });
  assert.deepEqual(errs, []); console.log('스모크 통과:', nick, j.rows.find(r => r.nick === nick).best);
} finally { await b?.close(); try { process.kill(-srv.pid); } catch { } }
