// 차고 화면 시험: 모든 차가 한 바퀴 도는 동안 빈 자리 안에 온전히 보이고, 단추와 설명 칸이 화면을 벗어나지 않는다.
// 유니크 파츠를 모두 끼운 상태로 재서 능력치 숫자와 특수 효과 글이 가장 많을 때도 들어가는지 본다. eq로 다른 파츠를 넘길 수 있다 (LONG: 글이 가장 긴 일반 파츠).
// smoke.mjs가 부른다. page는 게임이 열린 메뉴 상태여야 한다.
import assert from 'node:assert/strict';
// 폰 가로(안드로이드 2340x1080이 799x384쯤 된다), 주소창이 있는 낮은 화면, 작은 폰, 폰 세로, PC
export const SIZES = [[799, 384], [740, 360], [915, 412], [800, 300], [667, 375], [568, 320], [384, 799], [360, 640], [1366, 768]];
// 창 크기를 바꾸고 게임이 새 크기에 맞출 때까지 기다린다 (느린 CI에서는 resize 이벤트가 늦게 온다)
export async function resize(page, w, h) { await page.setViewportSize({ width: w, height: h }); await page.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [w, h], { timeout: 90000 }); await page.evaluate(() => game.size()); }
const UNIQ = { engine: 'core', tire: 'diamond', nitro: 'meteor', wing: 'crown' };
export const LONG = { engine: 'port', tire: 'rain', nitro: 'blizz', wing: 'park' };
export async function garage(page, sizes = SIZES, eq = UNIQ) {
  await page.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await page.waitForTimeout(300); // 전체 화면이면 크기를 못 바꾼다
  for (const [w, h] of sizes) {
    await resize(page, w, h);
    const bad = await page.evaluate(([eq, uq]) => {
      const $ = i => document.getElementById(i), out = [], W = innerWidth, H = innerHeight, draw = game.R.render, N = ['kC', 'kP', 'kX', 'kN', 'kT', 'kS', 'kW', 'kB', 'kF', 'kE', 'kPt', 'kL', 'codeF', 'colors', 'kGo'];
      const S = game.save, was = [S.pt, S.eq]; S.pt = { ...S.pt, ...Object.fromEntries(Object.values(eq).map(i => [i, 3])) }; S.eq = { ...eq };
      game.save.view = 'port'; game.size(); game.R.render = () => { }; game.garOpen(0);
      game.KARTS.forEach((k, i) => {
        $('kart-' + i).click(); const no = t => out.push(`${k.id} ${W}x${H} ${t}`), m = [1e9, 1e9, -1e9, -1e9]; let q, wide = 0;
        for (let j = 0; j < 30; j++) game.render(.05);
        for (let j = 0; j < 32; j++) { game.render(.5); q = game.showroom.look(); m[0] = Math.min(m[0], q.car[0]); m[1] = Math.min(m[1], q.car[1]); m[2] = Math.max(m[2], q.car[2]); m[3] = Math.max(m[3], q.car[3]); wide = Math.max(wide, q.car[2] - q.car[0]); if (q.near < 2.5) { no('카메라가 차에 너무 가깝다 ' + q.near.toFixed(1)); break; } }
        if (!q.solo || q.cars !== 1) no('다른 차가 같이 보인다');
        const a = q.area; if (m[0] < a[0] - 1 || m[1] < a[1] - 1 || m[2] > a[2] + 1 || m[3] > a[3] + 1 || a[0] < 0 || a[1] < 0 || a[2] > W || a[3] > H) no('차가 빈 자리를 벗어난다 ' + m.map(Math.round) + ' / ' + a.map(Math.round));
        if (wide < 90) no('차가 너무 작다 ' + Math.round(wide));
        for (const n of N) { const e = $(n), r = e.getBoundingClientRect(); if (!r.width) continue; if (r.left < 0 || r.top < 0 || r.right > W + .5 || r.bottom > H + .5) no(n + ' 화면 밖 ' + [r.left, r.top, r.right, r.bottom].map(Math.round));
          if (e.tagName === 'BUTTON') { const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!t || t.closest('button') !== e) no(n + ' 가려짐'); } }
        for (const n of ['kC', 'kP', 'kX', 'kGo']) if (!$(n).getBoundingClientRect().width) no(n + ' 없음');
        if (uq && $('kB').querySelectorAll('i.up').length !== 4 || uq && $('kB').querySelector('.dn')) no('유니크 4개면 무게를 뺀 네 칸이 금색으로 오른다');
        if ($('kF').hidden || $('kF').children.length !== (uq ? 4 : 3)) no('특수 효과 글 ' + $('kF').textContent);
        for (const d of $('kB').children) { const b = d.querySelector('b'); if (!b || b.scrollWidth > b.clientWidth + 1) no('능력치 숫자가 잘린다 ' + d.textContent); }
        const I = $('kInfo'); if (getComputedStyle(I).overflowY === 'auto' && I.scrollHeight > I.clientHeight + 1) no('설명이 잘린다 ' + I.scrollHeight + '/' + I.clientHeight);
      });
      // 파츠 창에 다녀와도 차가 그 자리에 서고, 닫으면 차가 길로 돌아간다
      $('kPt').click(); for (let j = 0; j < 30; j++) game.render(.05); { const q = game.showroom.look(); if (q.car[0] < -1 || q.car[1] < -1 || q.car[2] > W + 1 || q.car[3] > H + 1) out.push(`${W}x${H} 파츠 창에서 차가 잘린다`); }
      $('ptX').click(); game.render(.05); $('kC').click(); game.R.render = draw; game.render(.05);
      if (game.garage || game.showroom.look().solo || !$('menu').classList.contains('on')) out.push('차고를 닫아도 차가 길로 안 돌아온다');
      [S.pt, S.eq] = was; game.dress(game.me.car, game.eqNow()); return out;
    }, [eq, eq === UNIQ]);
    assert.deepEqual(bad, [], `차고 ${w}x${h}`);
  }
}
// 지금 열린 창의 글자와 단추가 화면 밖으로 잘리지 않는다 (스크롤되는 칸 안은 빼고)
export const clipped = page => page.evaluate(() => {
  const W = innerWidth, H = innerHeight, out = [];
  for (const L of document.querySelectorAll('.layer.on')) for (const e of L.querySelectorAll('*')) {
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && !/^(BUTTON|INPUT)$/.test(e.tagName)) continue;
    const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (!r.width || !r.height || c.visibility === 'hidden' || c.opacity === '0') continue;
    let sc = false; for (let a = e.parentElement; a && a !== L; a = a.parentElement) { const s = getComputedStyle(a); if (/auto|scroll/.test(s.overflowX + s.overflowY)) sc = true; }
    if (!sc && (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1)) out.push(`${L.id} ${e.id || e.className || e.tagName} ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
  }
  return out;
});
