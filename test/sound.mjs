// 처음 접속했을 때의 소리: 처음 누르거나 키를 친 순간 켜져서 메뉴 음악이 나온다.
// 꺼 둔 사람은 그대로 조용하고, 멈춤 중에는 눌러도 켜지지 않는다. 서버 없이 dist/만 내보내서 본다 (npm run build 다음에 돌린다)
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const PORT = 8795, U = `http://localhost:${PORT}/`, TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webmanifest: 'application/manifest+json' };
const srv = createServer(async (q, r) => { const u = new URL(q.url, U).pathname, f = u === '/' ? '/index.html' : u;
  try { if (u.startsWith('/api')) throw 0; const b = await readFile('dist' + f); r.setHeader('content-type', TYPE[f.split('.').pop()] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = u.startsWith('/api') ? 503 : 404; r.end('{}'); } }).listen(PORT);
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const how of ['mouse', 'key', 'touch', 'mute']) {
    const c = await b.newContext({ locale: 'ko-KR', viewport: { width: 640, height: 400 }, hasTouch: how === 'touch', serviceWorkers: 'block' }), q = await c.newPage(), errs = []; q.on('pageerror', e => errs.push(String(e)));
    await q.addInitScript(m => localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low', fs: 0, mute: m })), how === 'mute');
    await q.goto(U, { waitUntil: 'domcontentloaded' }); await q.waitForSelector(how === 'touch' ? '#tap.rd' : '#start:not([disabled])', { timeout: 90000 });
    // 첫 동작 전에는 evaluate를 부르지 않는다: 브라우저가 그것도 사람이 누른 것으로 쳐 준다
    if (how === 'key') await q.keyboard.press('ArrowRight'); else if (how === 'touch') await q.touchscreen.tap(320, 200); else await q.mouse.click(4, 4);
    if (how === 'mute') { await q.waitForTimeout(500); assert.equal(await q.evaluate(() => game.S.ac), null, '소리를 꺼 두었는데 켜짐'); }
    else { await q.waitForFunction(() => game.S.ac && game.S.ac.state === 'running' && game.S.step > 0, null, { timeout: 30000 }).catch(() => { throw new Error('첫 동작 뒤 소리가 안 켜짐: ' + how); }); assert.equal(await q.evaluate(() => game.mode), 'menu'); }
    if (how === 'key') { await q.evaluate(() => { game.startRace(); document.getElementById('pause').click(); }); await q.waitForFunction(() => game.S.ac.state === 'suspended', null, { timeout: 30000 });
      await q.keyboard.press('KeyZ'); await q.waitForTimeout(500); assert.equal(await q.evaluate(() => game.S.ac.state), 'suspended', '멈춤 중에 소리가 켜짐'); }
    assert.deepEqual(errs, []); await c.close(); console.log('통과:', how);
  }
} finally { await b.close(); srv.close(); }
