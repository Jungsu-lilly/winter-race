// 임시: PC와 폰 크기에서 레이스 밖 화면을 찍는다 (OUT 폴더에 저장)
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
const PORT = 8790, U = `http://localhost:${PORT}`, W = 'node_modules/.bin/wrangler', env = { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' };
const OUT = process.env.OUT || 'shots'; mkdirSync(OUT, { recursive: true });
execFileSync(W, ['d1', 'migrations', 'apply', 'DB', '--local', '--persist-to', '.wrangler/shots'], { stdio: 'inherit', env });
const srv = spawn(W, ['dev', '--port', PORT, '--persist-to', '.wrangler/shots'], { env, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let log = ''; srv.stdout.on('data', d => log += d); srv.stderr.on('data', d => log += d);
const sizes = [['ko', 'pc1366', 1366, 768, false, 'all'], ['ko', 'pc1920', 1920, 1080, false, 'some'], ['ko', 'pc2560', 2560, 1440, false, 'some'], ['ko', 'pc1280x720', 1280, 720, false, ''], ['en', 'pc1366', 1366, 768, false, ''], ['ko', 'phone', 390, 844, true, ''], ['ko', 'phoneL', 844, 390, true, '']];
let b;
try {
  for (let i = 0; ; i++) { try { if ((await fetch(U + '/api/health')).ok) break; } catch { } if (i > 90) throw new Error('서버가 안 떴습니다\n' + log); await new Promise(r => setTimeout(r, 500)); }
  b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const [lang, name, w, h, touch, more] of sizes) { console.log(new Date().toISOString(), lang, name);
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: lang === 'ko' ? 'ko-KR' : 'en-US', hasTouch: touch, isMobile: touch });
    const p = await ctx.newPage(); const shot = async s => { await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/${lang}-${name}-${s}.png`, timeout: 120000 }); };
    await p.addInitScript(l => localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low', view: 'port' })) || localStorage.setItem('winter-race-lang', l), lang);
    try {
      await p.goto(U, { waitUntil: 'domcontentloaded', timeout: 120000 }); await p.waitForSelector('#start:not([disabled])', { timeout: 120000, state: 'attached' });
      if (touch) { await p.evaluate(() => { const t = document.getElementById('tap'); if (t) t.hidden = true; }); }
      await p.waitForTimeout(1500); await shot('menu');
      if (!more) { await ctx.close(); continue; }
      for (const [open, close, s] of (more === 'all' ? [['fqB', 'fqX', 'faq'], ['msB', 'msX', 'mission'], ['ptB', 'ptX', 'parts']] : [['fqB', 'fqX', 'faq']])) { await p.evaluate(i => document.getElementById(i).click(), open); await shot(s); await p.evaluate(i => document.getElementById(i).click(), close); }
      await p.evaluate(() => game.garOpen(0)); await shot('garage'); await p.evaluate(() => document.getElementById('kC').click());
      await p.evaluate(() => document.getElementById('duo').click()); await p.waitForTimeout(1500); await shot('room'); await p.evaluate(() => document.getElementById('rmX').click());
      await p.evaluate(() => document.getElementById('start').click()); await p.waitForTimeout(1200); await shot('race');
      if (more === 'all') { await p.keyboard.press('KeyP'); await shot('pause'); }
    } catch (e) { console.error(name, e); await p.screenshot({ path: `${OUT}/${lang}-${name}-error.png` }).catch(() => { }); }
    await ctx.close();
  }
} finally { if (b) await b.close(); try { process.kill(-srv.pid); } catch { } }
