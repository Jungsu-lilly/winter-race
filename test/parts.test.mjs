// 유니크 파츠: 네 개를 모두 끼운 보통 차가 파츠 없는 캥푸와 엇비슷한지 본다 (web/game.js의 식과 숫자를 그대로 읽어 계산한다)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const s = readFileSync('web/game.js', 'utf8'), pick = (re, n) => { const m = re.exec(s); assert.ok(m, n + '을(를) 못 찾음'); return m[1]; };
const karts = [...s.matchAll(/\{id:'(\w+)',name:'[^']+',type:'[^']+',[^\n]*?st:(\[[\d,]+\])/g)].map(m => ({ id: m[1], st: JSON.parse(m[2]) }));
new Function('KARTS', pick(/\n(KARTS\.forEach\(k=>\{const \[a,b,c,d,e\]=k\.st;.*)\n/, '차 성능 식'))(karts);
const up = Object.fromEntries([...s.matchAll(/id:'(\w+)',slot:'\w+',buy:\d+.*?up:(\{[^}]*\}),dn:(\{[^}]*\})/g)].map(m => [m[1], [new Function('return ' + m[2])(), m[3]]]));
const full = k => { const o = { ...k }; for (const [u] of Object.values(up)) for (const f in u) if (f in o) o[f] *= 1 + u[f]; return o; };
// 시속 330km쯤(니트로)에서 드리프트로 버틸 수 있는 커브 반지름
const DV = +pick(/const DV=(\d+)/, 'DV'), R = k => (DV * DV + (k.vn * k.vn - DV * DV) * k.dh) * k.dp / k.dl;
const kp = karts.find(k => k.id === 'kangpu'), rest = karts.filter(k => k !== kp), avg = (f, l = rest) => l.reduce((a, k) => a + f(k), 0) / l.length;
test('차 13대와 유니크 파츠 4개를 읽었다', () => { assert.equal(karts.length, 13); assert.deepEqual(Object.keys(up), ['core', 'diamond', 'meteor', 'crown']); assert.ok(Object.values(up).every(([, d]) => d === '{}'), '유니크는 단점이 없다'); });
test('유니크 4개를 끼운 보통 차는 캥푸와 엇비슷하다', () => {
  for (const [f, tol] of [['v', .03], ['vn', .04], ['acc', .12], ['bacc', .1], ['drain', .2]]) { const a = avg(k => full(k)[f]), b = kp[f]; assert.ok(Math.abs(a / b - 1) <= tol, `${f}: 평균 ${a.toFixed(2)} / 캥푸 ${b.toFixed(2)}`); }
  const r = avg(k => R(full(k))); assert.ok(Math.abs(r / R(kp) - 1) < .2, `드리프트 반지름 ${r.toFixed(0)} / 캥푸 ${R(kp).toFixed(0)}`);
});
test('가장 빠른 차도 캥푸를 크게 넘지 않는다', () => { for (const k of rest) { const o = full(k); assert.ok(o.v < kp.v * 1.03 && o.vn < kp.vn * 1.03, `${k.id} ${o.v.toFixed(1)} ${o.vn.toFixed(1)}`); } });
test('드리프트 차이: 드리프트가 높은 차가 늘 더 좁게 돈다', () => { const l = [...rest].sort((a, b) => a.st[2] - b.st[2]); assert.ok(R(l[0]) > R(l.at(-1)) * 1.5); });

// 일반 파츠: 차고 막대(statUp)가 보여 주는 칸을 그대로 세어 유니크와 견준다. 무게는 빼고, 단점은 뺀 값이다
const SL = ['engine', 'tire', 'nitro', 'wing'], parts = [...s.matchAll(/\{i:\d+,id:'(\w+)',(map:'\w+',)?slot:'(\w+)'.*?up:(\{[^}]*\}),dn:(\{[^}]*\})/g)].map(m => ({ id: m[1], uq: !m[2], slot: m[3], up: new Function('return ' + m[4])(), dn: new Function('return ' + m[5])() }));
const LV = JSON.parse(pick(/const LV=(\[[\d.,]+\])/, 'LV').replace(/(^|[,[])\./g, '$10.')), wear = {};
new Function('o', 'let eq=[],lv=3;const eqNow=()=>eq,ptLv=p=>p.uq?3:lv,LV=' + JSON.stringify(LV) + ';' + pick(/\n(function withParts\(k\)\{[\s\S]*?return o\})\n/, 'withParts') + pick(/\n(function statUp\(k\)\{[\s\S]*?\]\})\n/, 'statUp') + ';o.up=(k,e,l)=>{eq=e;lv=l;return statUp(k)}')(wear);
const cells = (e, l = 3) => rest.map(k => wear.up(k, e, l)).reduce((a, b) => a.map((x, i) => x + b[i] / rest.length), [0, 0, 0, 0, 0]), sum = a => a[0] + a[1] + a[2] + a[4];
const uq4 = cells(parts.filter(p => p.uq)), slot = SL.map(n => parts.filter(p => !p.uq && p.slot === n)), combos = slot.reduce((a, l) => a.flatMap(c => l.map(p => [...c, p])), [[]]), name = c => c.map(p => p.id).join('+');
test('★★★ 일반 파츠 네 개는 어느 조합이든 유니크 네 개의 45~50%', () => {
  assert.equal(parts.length, 19); assert.equal(combos.length, 180);
  for (const c of combos) { const r = sum(cells(c)) / sum(uq4) * 100; assert.ok(r >= 44.5 && r < 50.5, `${name(c)} ${r.toFixed(1)}%`); }
});
test('일반 파츠 조합은 어떤 능력치도 유니크 네 개보다 더 올리지 않는다', () => { for (const c of combos) cells(c).forEach((x, i) => assert.ok(x <= uq4[i] + .05, `${name(c)} ${i}번째 능력치 ${x.toFixed(2)} / ${uq4[i].toFixed(2)}`)); });
test('일반 파츠는 하나만 끼워도 티가 난다: ★★★는 단점을 빼고 1칸 넘게, ★도 손해는 아니다', () => { for (const p of slot.flat()) { const a = cells([p]); assert.ok(sum(a) > 1.2 && Math.max(...a) > 1.1, `${p.id} ${a.map(x => x.toFixed(1))}`); assert.ok(sum(cells([p], 1)) > .2, p.id + ' ★'); } });
