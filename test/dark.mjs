// 브라우저의 강제 다크 모드(크롬의 자동 다크 테마, 삼성 인터넷의 다크 모드)를 켜도 게임 색이 그대로인지 본다.
// 1) 모든 화면이 켜기 전과 같다  2) 어두운 화면이라는 선언을 무시하는 브라우저에서도 막대, 차 색, 버튼, 밝은 칸은 제 색으로 나온다
// 서버 없이 dist/만 내보내서 본다 (npm run build 다음에 돌린다)
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const PORT = 8797, U = `http://localhost:${PORT}/`, TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webmanifest: 'application/manifest+json' };
const CSP = /Content-Security-Policy: (.+)/.exec(await readFile('dist/_headers', 'utf8'))[1]; // 실제 서버와 같은 제한을 건다
let deaf = false; // true면 선언을 지운 페이지를 내보낸다 = 선언을 무시하는 브라우저
const srv = createServer(async (q, r) => { const u = new URL(q.url, U).pathname, f = u === '/' ? '/index.html' : u, t = f.split('.').pop();
  try { if (u.startsWith('/api')) throw 0; let b = await readFile('dist' + f); if (deaf && t === 'html') b = String(b).replace(/<meta name="color-scheme"[^>]*>/, '').replace(/color-scheme:(only )?dark;?/g, ''); r.setHeader('content-type', TYPE[t] || 'application/octet-stream'); if (t === 'html') r.setHeader('content-security-policy', CSP); r.end(b); } catch { r.statusCode = u.startsWith('/api') ? 503 : 404; r.end('{}'); } }).listen(PORT);
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ locale: 'ko-KR', viewport: { width: 799, height: 384 }, hasTouch: true, colorScheme: 'dark', serviceWorkers: 'block' }), p = await c.newPage(), cdp = await c.newCDPSession(p), errs = []; p.on('pageerror', e => errs.push(String(e)));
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
const mid = (q, f = .5) => p.evaluate(([q, f]) => { const r = document.querySelector(q).getBoundingClientRect(); return [Math.round(r.x + r.width * f), Math.round(r.y + r.height / 2)]; }, [q, f]);
// 두 그림에서 눈에 띄게(한 색이 6 넘게) 다른 점의 수, 또는 몇 점의 색
const px = (pngs, pts) => p.evaluate(async ([us, pts]) => { const D = []; for (const u of us) { const i = await createImageBitmap(new Blob([Uint8Array.from(atob(u), c => c.charCodeAt(0))])), k = document.createElement('canvas'); k.width = i.width; k.height = i.height; const x = k.getContext('2d'); x.drawImage(i, 0, 0); D.push(x.getImageData(0, 0, i.width, i.height)); }
  if (pts) return pts.map(([a, b]) => [...D[0].data.slice((b * D[0].width + a) * 4, (b * D[0].width + a) * 4 + 3)]);
  const [A, B] = D.map(d => d.data); let n = 0; for (let i = 0; i < A.length; i++) if (Math.abs(A[i] - B[i]) > 6) n++; return n; }, [pngs.map(v => v.toString('base64')), pts]);
// 그림으로 칠하면 둥근 모서리와 글자 가장자리의 점 몇 개가 조금 다르다(100~300). 색이 바뀐 버튼 하나는 수천 개다
let most = 0; const same = async (a, b, why) => { const n = a.equals(b) ? 0 : await px([a, b]); most = Math.max(most, n); assert.ok(n < 600, `${why}: 다른 점 ${n}`); };
const pw = on => p.evaluate(on => document.documentElement.classList.toggle('pw', on), on);
try {
  // ink.js의 색은 index.html의 변수와 같다
  const got = {}, css = /:root\{color-scheme([^}]*)\}/.exec(await readFile('web/index.html', 'utf8'))[1], use = [.../:root\.pw\{([^}]*)\}/.exec(await readFile('web/index.html', 'utf8'))[1].matchAll(/--(\w+):paint\((\w+)\)/g)];
  new Function('registerPaint', await readFile('web/ink.js', 'utf8'))((n, C) => { const x = { fillRect() { } }; new C().paint(x, { width: 1, height: 1 }); got[n] = x.fillStyle; });
  const n8 = v => v.startsWith('#') ? v : v.replace(/[\d.]+(?=\))/, a => +a); assert.ok(use.length > 10); for (const [, a, b] of use) assert.equal(n8(got[b] || ''), n8(new RegExp(`--${a}:([^;]+);`).exec(css)[1]), a);

  await load(); assert.ok(await p.evaluate(() => CSS.paintWorklet && document.documentElement.classList.contains('pw')), 'ink.js를 못 불러옴');
  for (const s of ['메뉴', '차고', '차고 파츠', '파츠', '소식', '내 차고', '미션', 'FAQ', '랭킹', '레이스', '니트로', '멈춤', '결과']) { await open(s); await p.waitForTimeout(100);
    await p.emulateMedia({ colorScheme: 'light' }); await pw(false); await dark(false); const a = await shot(); await dark(true); await same(a, await shot(), s + ' (밝은 시스템)'); await p.emulateMedia({ colorScheme: 'dark' }); await pw(true); await same(a, await shot(), s + ' (어두운 시스템)'); }
  for (const f of ['privacy.html', 'admin.html', '404.html']) { await dark(false); await p.goto(U + f); const a = await shot(); await dark(true); await same(a, await shot(), f); }
  console.log('통과: 선언을 지키는 브라우저 (가장 많이 다른 화면도 ' + most + '개)');

  deaf = true; await load(); const say = {};
  for (const [s, L] of [['차고 파츠', { 막대: ['#kB i', .1], '막대 바탕': ['#kB div:nth-child(4) u', .95], 오름: ['#kB i.up', .5], '차 색': ['#color-0 i', .5], '파츠 버튼': ['#kPt', .1], '결정 버튼': ['#kGo', .1] }], ['미션', { 칸: ['#msC', .9], '막대 바탕': ['#msL u', .5], '받기 버튼': ['#ms-0', .1] }], ['니트로', { 게이지: ['#gauge i', .5], 조이스틱: ['#knob', .5] }]]) {
    await open(s); await p.waitForTimeout(100); const ks = Object.keys(L), pts = []; for (const k of ks) pts.push(await mid(...L[k])); pts.push(await mid(s === '차고 파츠' ? '#kC' : '#zone', .04));
    await dark(false); const a = await px([await shot()], pts); await dark(true); const d = await px([await shot()], pts);
    ks.forEach((k, i) => { say[s + ' ' + k] = d[i].join(); assert.ok(a[i].every((v, j) => Math.abs(v - d[i][j]) <= 6), `${s} ${k} 색이 바뀐다: ${a[i]} → ${d[i]}`); });
    if (s === '차고 파츠') assert.ok(Math.abs(a.at(-1)[0] - d.at(-1)[0]) > 60, '강제 다크 모드가 안 켜져서 시험이 뜻이 없다 ' + a.at(-1) + ' ' + d.at(-1)); }
  assert.deepEqual(errs, []); console.log('통과: 선언을 무시하는 브라우저', JSON.stringify(say));
} finally { await b.close(); srv.close(); }
