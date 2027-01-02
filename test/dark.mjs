// 브라우저의 강제 다크 모드(크롬의 자동 다크 테마, 삼성 인터넷의 다크 모드)를 켜도 게임 색이 그대로인지 본다.
// 1) 모든 화면이 켜기 전과 점 하나까지 같다  2) 어두운 화면이라는 선언을 무시하는 브라우저에서도 막대와 차 색은 제 색으로 나온다
// 서버 없이 dist/만 내보내서 본다 (npm run build 다음에 돌린다)
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const PORT = 8797, U = `http://localhost:${PORT}/`, TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webmanifest: 'application/manifest+json' };
let deaf = false; // true면 선언을 지운 페이지를 내보낸다 = 선언을 무시하는 브라우저
const srv = createServer(async (q, r) => { const u = new URL(q.url, U).pathname, f = u === '/' ? '/index.html' : u, t = f.split('.').pop();
  try { if (u.startsWith('/api')) throw 0; let b = await readFile('dist' + f); if (deaf && t === 'html') b = String(b).replace(/<meta name="color-scheme"[^>]*>/, '').replaceAll('color-scheme:dark', ''); r.setHeader('content-type', TYPE[t] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = u.startsWith('/api') ? 503 : 404; r.end('{}'); } }).listen(PORT);
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ locale: 'ko-KR', viewport: { width: 799, height: 384 }, hasTouch: true, serviceWorkers: 'block' }), p = await c.newPage(), cdp = await c.newCDPSession(p), errs = []; p.on('pageerror', e => errs.push(String(e)));
await c.route(/fonts\.g/, r => r.abort()); await c.addInitScript(() => localStorage.setItem('winter-race', JSON.stringify({ gfx: 'low', fs: 0, mute: true })));
const dark = on => cdp.send('Emulation.setAutoDarkModeOverride', { enabled: on }), shot = () => p.screenshot({ animations: 'disabled' });
const load = async () => { await p.goto(U, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.game && game.mode === 'menu' && document.querySelector('#tap.rd'), null, { timeout: 90000 }); await p.touchscreen.tap(400, 190); await p.waitForSelector('#tap', { state: 'hidden' });
  // 3D 그림은 캔버스라서 안 바뀐다. 가리고 멈춰서 글자와 버튼만 본다
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; document.getElementById('c').style.visibility = 'hidden'; }); await p.waitForTimeout(300); };
const open = s => p.evaluate(s => { const $ = i => document.getElementById(i), g = game, S = g.save, race = n => { g.startRace(); for (let i = 0; i < n; i++) g.step(1 / 60); g.me.nit = .6; g.render(1 / 60); };
  for (const x of ['ptX', 'nwX', 'acX', 'msX', 'fqX', 'rClose', 'kC']) if ($(x).closest('.layer').classList.contains('on')) $(x).click();
  if (s === '차고') g.garOpen(0);
  else if (s === '차고 파츠') { const P = ['engine', 'tire', 'nitro', 'wing'].map(k => g.PTS.find(q => q.slot === k && !q.buy)); S.pt = Object.fromEntries(P.map(q => [q.id, 3])); S.eq = Object.fromEntries(P.map(q => [q.slot, q.id])); g.garOpen(0); }
  else if (s === '레이스') race(400); else if (s === '니트로') { race(400); g.me.on = true; g.render(1 / 60); $('gauge').classList.add('hot'); }
  else if (s === '멈춤') { race(400); $('pause').click(); } else if (s === '결과') { $('quit').click(); $('menu').classList.remove('on'); $('end').classList.add('on'); }
  else if (s !== '메뉴') { $('end').classList.remove('on'); $('menu').classList.add('on'); $({ 파츠: 'ptB', 소식: 'nwB', '내 차고': 'acB', 미션: 'msB', FAQ: 'fqB', 랭킹: 'rankB' }[s]).click(); if (s === '미션') $('tsB').hidden = false; } }, s);
// 화면의 한 점 색
const at = async (png, pts) => p.evaluate(async ([u, pts]) => { const i = new Image(); i.src = u; await i.decode(); const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; const x = k.getContext('2d'); x.drawImage(i, 0, 0); return pts.map(([a, b]) => [...x.getImageData(a, b, 1, 1).data].slice(0, 3)); }, ['data:image/png;base64,' + png.toString('base64'), pts]);
const mid = (q, f = .5) => p.evaluate(([q, f]) => { const r = document.querySelector(q).getBoundingClientRect(); return [Math.round(r.x + r.width * f), Math.round(r.y + r.height / 2)]; }, [q, f]);
const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 6);
try {
  await load();
  for (const s of ['메뉴', '차고', '차고 파츠', '파츠', '소식', '내 차고', '미션', 'FAQ', '랭킹', '레이스', '니트로', '멈춤', '결과']) { await open(s); await p.waitForTimeout(150); await dark(false); const a = await shot(); await dark(true); const d = await shot(); assert.ok(a.equals(d), s + ' 화면 색이 강제 다크 모드에서 바뀐다'); }
  for (const f of ['privacy.html', 'admin.html', '404.html']) { await dark(false); await p.goto(U + f); const a = await shot(); await dark(true); assert.ok(a.equals(await shot()), f + ' 색이 강제 다크 모드에서 바뀐다'); }
  console.log('통과: 선언을 지키는 브라우저');
  deaf = true; await dark(true); await load(); await open('차고 파츠');
  const q = { 막대: ['#kB i', .03, [63, 140, 255]], 금색: ['#kB i.up', .5, [255, 201, 51]], '차 색': ['#color-0 i', .5], 바닥: ['#kGo', .1, [255, 59, 78]] }, keys = Object.keys(q);
  q['차 색'][2] = await p.evaluate(() => document.querySelector('#color-0 .ink').dataset.c.match(/\w\w/g).map(v => parseInt(v, 16)));
  const pts = []; for (const k of keys) pts.push(await mid(q[k][0], q[k][1]));
  const got = await at(await shot(), pts), say = JSON.stringify(Object.fromEntries(keys.map((k, i) => [k, got[i]])));
  assert.ok(!near(got[3], q.바닥[2]), '강제 다크 모드가 안 켜져서 시험이 뜻이 없다 ' + say);
  for (const i of [0, 1, 2]) assert.ok(near(got[i], q[keys[i]][2]), keys[i] + ' 색이 어두워진다 ' + say);
  assert.deepEqual(errs, []); console.log('통과: 선언을 무시하는 브라우저', say);
} finally { await b.close(); srv.close(); }
