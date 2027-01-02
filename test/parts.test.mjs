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
