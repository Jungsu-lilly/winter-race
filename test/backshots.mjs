// 임시 검수: 폰·PC 크기에서 화면과 창을 하나씩 열어 닫기·뒤로 버튼이 화면 안에 있고 눌리는지 보고, 사진을 찍는다 (OUT 폴더)
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const PORT = 8790, U = `http://localhost:${PORT}`, W = 'node_modules/.bin/wrangler', env = { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' };
const OUT = process.env.OUT || 'shots', BACK = process.env.BACK === '1'; mkdirSync(OUT, { recursive: true });
execFileSync(W, ['d1', 'migrations', 'apply', 'DB', '--local', '--persist-to', '.wrangler/bs'], { stdio: 'inherit', env });
const srv = spawn(W, ['dev', '--port', PORT, '--persist-to', '.wrangler/bs'], { env, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
let log = ''; srv.stdout.on('data', d => log += d); srv.stderr.on('data', d => log += d);
const sizes = (process.env.SIZES || 'p360,p412,pL,pc').split(',');
const SZ = { p360: [360, 740, true], p412: [412, 915, true], p640: [360, 640, true], pL: [915, 412, true], pc: [1366, 768, false] };
const report = {}; let b;
// 닫기·뒤로 후보 버튼: 보이는 것만, 화면 안에 다 들어오는지(inV), 가운데를 누르면 그 버튼이 눌리는지(hit)
const AUD = () => { const vw = innerWidth, vh = innerHeight, out = {};
  for (const id of ['kC', 'ptX', 'nwX', 'acX', 'msX', 'fqX', 'inX', 'rClose', 'gBack', 'rmX', 'chX', 'resume', 'quit', 'home', 'pause']) { const e = document.getElementById(id); if (!e || !(e.offsetWidth || e.offsetHeight) || getComputedStyle(e).visibility === 'hidden') continue;
    const r = e.getBoundingClientRect(), inV = r.top >= -1 && r.left >= -1 && r.bottom <= vh + 1 && r.right <= vw + 1, h = document.elementFromPoint(Math.min(vw - 1, Math.max(0, r.left + r.width / 2)), Math.min(vh - 1, Math.max(0, r.top + r.height / 2)));
    out[id] = { inV, hit: !!h && (h === e || e.contains(h)), r: [r.left, r.top, r.width, r.height].map(Math.round) }; }
  const on = [...document.querySelectorAll('.layer.on')].map(l => l.id); if (document.getElementById('chat').classList.contains('on')) on.push('chat'); return { on, out }; };
// 맨 위 창 안의 스크롤 되는 곳을 모두 끝까지 내린다
const SCR = () => { const L = [...document.querySelectorAll('.layer.on')].filter(l => l.id !== 'hud'), top = document.getElementById('chat').classList.contains('on') ? document.getElementById('chat') : L[L.length - 1]; if (!top) return [];
  const s = [top, ...top.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)); s.forEach(e => e.scrollTop = e.scrollHeight); return s.map(e => e.id || e.className || e.tagName); };
const MASK = () => { for (const id of ['acC', 'acP', 'inC']) { const e = document.getElementById(id); if (e && e.textContent) e.textContent = id === 'acP' ? '●●●●●●' : '●●●●-●●●●-●●●●'; } };
try {
  for (let i = 0; ; i++) { try { if ((await fetch(U + '/api/health')).ok) break; } catch { } if (i > 90) throw new Error('서버가 안 떴습니다\n' + log); await new Promise(r => setTimeout(r, 500)); }
  b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const name of sizes) { const [w, h, touch] = SZ[name]; console.log(new Date().toISOString(), name); const rep = report[name] = {};
    const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'ko-KR', hasTouch: touch, isMobile: touch });
    const p = await ctx.newPage(); p.on('pageerror', e => (rep.errors ||= []).push(String(e)));
    const ev = (f, a) => p.evaluate(f, a);
    const look = async (s, scroll = true) => { await p.waitForTimeout(600); await ev(MASK); rep[s] = await ev(AUD); await p.screenshot({ path: `${OUT}/${name}-${s}.png`, timeout: 120000 });
      if (scroll) { const sc = await ev(SCR); if (sc.length) { await p.waitForTimeout(300); await ev(MASK); rep[s + '~scrolled'] = { ...(await ev(AUD)), sc }; await p.screenshot({ path: `${OUT}/${name}-${s}-scrolled.png`, timeout: 120000 }); } } };
    const click = id => ev(i => document.getElementById(i).click(), id);
    const step = async (s, f) => { try { await f(); } catch (e) { console.error(name, s, e); rep[s + '~error'] = String(e).slice(0, 300); await p.screenshot({ path: `${OUT}/${name}-${s}-error.png` }).catch(() => { }); await ev(() => { for (const i of ['chX', 'gBack', 'inX', 'fqX', 'msX', 'acX', 'nwX', 'ptX', 'rClose', 'kC']) { const e = document.getElementById(i); if (e && e.offsetWidth) e.click(); } }).catch(() => { }); } };
    await p.addInitScript(() => localStorage.getItem('winter-race') || localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low', view: 'port', nick: '검수' })));
    await p.goto(U, { waitUntil: 'domcontentloaded', timeout: 120000 }); await p.waitForSelector('#start:not([disabled])', { timeout: 120000, state: 'attached' });
    if (touch) await ev(() => { const t = document.getElementById('tap'); if (t) t.hidden = true; });
    await p.waitForFunction(() => !!game.save.ac, null, { timeout: 60000 }).catch(() => { }); await p.waitForTimeout(1200);
    await step('menu', () => look('menu'));
    await step('garage', async () => { await ev(() => game.garOpen(0)); await look('garage'); });
    await step('garage-parts', async () => { await click('kPt'); await look('garage-parts'); await click('ptX'); await look('garage-after-parts', false); await click('kC'); });
    await step('parts', async () => { await click('ptB'); await look('parts'); await click('ptX'); await click('kC'); });
    await step('news', async () => { await click('nwB'); await look('news'); await click('nwX'); });
    await step('acct', async () => { await click('acB'); await p.waitForTimeout(800); await look('acct'); await click('acX'); });
    await step('mission', async () => { await click('msB'); await look('mission'); await click('msX'); });
    await step('faq', async () => { await click('fqB'); await ev(() => document.querySelectorAll('#fqL details').forEach((d, i) => d.open = i < 3)); await look('faq'); await click('fqX'); });
    await step('install', async () => { await ev(() => game.instOpen()); await look('install'); await click('inX'); });
    await step('rank', async () => { await click('rankB'); await p.waitForTimeout(800); await look('rank'); await click('rClose'); });
    await step('gate', async () => { const x = await ev(() => game.COURSES.findIndex(c => c.id === 'carnivalx')); await click('course-' + x); await p.waitForTimeout(500); await click('start'); await look('gate'); await click('gBack'); await ev(() => document.getElementById('course-0').click()); await p.waitForTimeout(500); });
    await step('room', async () => { await click('duo'); await p.waitForTimeout(1500); await look('room-door');
      await p.waitForFunction(() => { const e = [...document.querySelectorAll('#roomC button')].find(e => e.textContent === '방 만들기' && !e.disabled); if (e) e.click(); return !!e; }, null, { timeout: 30000 });
      await p.waitForFunction(() => game.net.dbg.R, null, { timeout: 30000 }); await p.waitForTimeout(800); await look('room-lobby');
      await click('chB'); await look('room-chat', false); await click('chX');
      await click('rmX'); await p.waitForTimeout(800); await look('room-after-leave', false); if (await ev(() => document.getElementById('room').classList.contains('on'))) await click('rmX'); await p.waitForTimeout(500); });
    await step('race', async () => { await ev(() => { game.save.course = 0; game.reset(0); }); await click('start'); await p.waitForFunction(() => game.mode === 'race'); await p.waitForTimeout(1500); await look('race', false);
      await click('pause'); await look('pause', false); await click('resume');
      await ev(() => { for (let i = 0; i < 20000 && game.mode === 'race'; i++) game.step(1 / 60); }); await p.waitForFunction(() => game.mode === 'end'); await p.waitForTimeout(1500); await look('end');
      await click('rankE'); await p.waitForTimeout(600); await look('end-rank', false); await click('rClose'); await click('home'); });
    // 안드로이드 뒤로 키: 브라우저 기록 뒤로 가기로 한 단계씩 닫히는지
    if (BACK) { const bk = rep.back = []; const back = async () => { await ev(() => history.back()); await p.waitForTimeout(500); return ev(() => ({ on: [...document.querySelectorAll('.layer.on')].map(l => l.id), chat: document.getElementById('chat').classList.contains('on'), mode: game.mode, len: history.length })); };
      const seq = async (label, open, n) => { await step('back-' + label, async () => { await open(); await p.waitForTimeout(400); const r = [label]; for (let i = 0; i < n; i++) r.push(await back()); bk.push(r); }); };
      await seq('garage>parts', async () => { await ev(() => game.garOpen(0)); await click('kPt'); }, 2);
      for (const [o, l] of [['nwB', 'news'], ['acB', 'acct'], ['msB', 'mission'], ['fqB', 'faq'], ['rankB', 'rank']]) await seq(l, () => click(o), 1);
      await seq('install', () => ev(() => game.instOpen()), 1);
      await seq('race>pause>end', async () => { await ev(() => { game.save.course = 0; game.reset(0); }); await click('start'); await p.waitForFunction(() => game.mode === 'race'); }, 2);
      await step('back-end', async () => { await click('resume'); await ev(() => { for (let i = 0; i < 20000 && game.mode === 'race'; i++) game.step(1 / 60); }); await p.waitForFunction(() => game.mode === 'end'); await click('rankE'); await p.waitForTimeout(300); bk.push(['end>rank', await back(), await back()]); });
      await seq('room>chat', async () => { await click('duo'); await p.waitForTimeout(800); await p.waitForFunction(() => { const e = [...document.querySelectorAll('#roomC button')].find(e => e.textContent === '방 만들기' && !e.disabled); if (e) e.click(); return !!e; }, null, { timeout: 30000 }); await p.waitForFunction(() => game.net.dbg.R, null, { timeout: 30000 }); await click('chB'); }, 3);
      // 버튼으로 닫으면 쌓아 둔 기록을 치워서, 메뉴에서 뒤로 한 번에 나갈 수 있어야 한다
      await step('back-clean', async () => { const l0 = await ev(() => history.length); await click('nwB'); await p.waitForTimeout(300); await click('nwX'); await p.waitForTimeout(600); bk.push(['button close keeps one entry', await ev(() => ({ len: history.length, st: history.state }))]); }); }
    await ctx.close();
  }
  // 카카오톡(안드로이드)·인스타그램(아이폰) 안의 브라우저에서 앱 설치 버튼을 누른 화면
  for (const [name, ua] of [['kakao', 'Mozilla/5.0 (Linux; Android 14; SM-S921N Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36;KAKAOTALK 2610420'], ['insta-ios', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0']]) {
    try { const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, locale: 'ko-KR', hasTouch: true, isMobile: true, userAgent: ua }), p = await ctx.newPage();
      await p.addInitScript(() => localStorage.getItem('winter-race') || localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low', view: 'port' })));
      await p.goto(U, { waitUntil: 'domcontentloaded', timeout: 120000 }); await p.waitForSelector('#start:not([disabled])', { timeout: 120000, state: 'attached' }); await p.evaluate(() => { const t = document.getElementById('tap'); if (t) t.hidden = true; }); await p.waitForTimeout(1200);
      await p.screenshot({ path: `${OUT}/inapp-${name}-menu.png` }); await p.evaluate(() => document.getElementById('inB').click()); await p.waitForTimeout(600); await p.screenshot({ path: `${OUT}/inapp-${name}-install.png` });
      report['inapp-' + name] = await p.evaluate(() => ({ inB: !document.getElementById('inB').hidden, h: document.getElementById('inH').textContent, href: document.getElementById('inG').getAttribute('href') })); await ctx.close(); } catch (e) { console.error(name, e); } }
} finally { writeFileSync(`${OUT}/audit.json`, JSON.stringify(report, null, 1)); if (b) await b.close(); try { process.kill(-srv.pid); } catch { } }
