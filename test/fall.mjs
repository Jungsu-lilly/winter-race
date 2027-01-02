// 추락 시험: 난간 없는 길 옆과 끊어진 길에서 세 번 연달아 떨어뜨려도 늘 길 위로 돌아온다.
// (한 번 떨어졌다 돌아온 뒤에는 추락을 못 알아채서 맵 밖을 계속 떠다니던 버그를 막는다)
// smoke.mjs가 부른다. page는 게임이 열린 메뉴 상태여야 한다.
import assert from 'node:assert/strict';
// EXTREME 맵은 한 번 들어가면 열린 것으로 저장되므로(save.ext) 기본 목록에서 뺐다. 추락 처리는 모든 맵이 같은 코드다
export const MAPS = ['aurora2', 'port2', 'blizz2', 'ice2', 'volcano', 'whale', 'carnival2', 'tree2'];
export async function falls(page, ids = MAPS) {
  const r = await page.evaluate(ids => {
    const g = game, m = g.me, bad = [], was = g.save.course; let n = 0;
    for (const id of ids) {
      g.save.course = g.COURSES.findIndex(c => c.id === id); g.startRace(); for (let i = 0; i < 260; i++) g.step(1 / 60);
      const spots = [...g.feat.opens.filter(o => !o.br).map(o => ['길 옆', o]), ...g.feat.gaps.filter(o => !o.br && !o.can).map(o => ['끊어진 길', o])];
      for (const [kind, o] of spots) for (let t = 1; t <= 3; t++) {
        const side = kind === '길 옆', s = side ? (o.a + o.b) / 2 : o.a + 2, sd = o.sd || (t % 2 ? 1 : -1);
        Object.assign(m, { s, x: side ? sd * (g.sample(s).w + 1) : 0, v: side ? 50 : 25, vx: side ? sd * 4 : 0, h: side ? 0 : -1, vy: side ? 0 : -4, air: !side, inv: 0, br: null }); g.tl = 99;
        // 3초면 떨어졌다 돌아오기에 넉넉하다. 돌아온 뒤 차는 길 폭 안에 있고 땅 아래로 꺼지지 않는다
        let fell = 0, i = 0; for (; i < 180; i++) { g.step(1 / 60); if (m.fall > 0) fell = 1; else if (fell) break; }
        if (!fell || m.fall !== 0 || Math.abs(m.x) > g.sample(m.s).w || m.h < -1) bad.push(`${id} ${kind} ${Math.round(o.a)}m ${t}번째: ${fell ? '떨어진 뒤' : '추락을 못 알아챔'} x ${m.x.toFixed(1)} h ${m.h.toFixed(1)} fall ${m.fall}`);
        n++;
      }
      document.getElementById('quit').click();
    }
    g.save.course = was; return { n, bad };
  }, ids);
  assert.deepEqual(r.bad, [], '추락'); assert.ok(r.n > 40, '추락 시험 횟수 ' + r.n);
}
