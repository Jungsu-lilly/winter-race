// 랭킹과 팀전이 함께 쓰는 규칙
// 코스 길이(m, 전체 바퀴). 이보다 빠른 기록은 물리적으로 불가능하므로 버린다 (부스터 최고 속도 약 105 m/s).
export const COURSES = { dusk2: 4400, dawn2: 4900, rain2: 4800, aurora2: 5275, forest2: 5304, port2: 4589, blizz2: 3487, ice2: 4863, volcano: 5150, whale: 6100, carnival2: 7658, carnivalx: 5146, whalex: 5332, giant2: 8118, glitch2: 7542 };
export const KARTS = new Set(['rudolph', 'bunny', 'bear', 'icicle', 'blizzard', 'blackice', 'comet', 'aurora', 'kangpu']);
// 파츠를 끼운 기록은 '코스~p'로 따로 겨룬다
export const PARTS_TAG = '~p';
export const courseOf = id => { const c = typeof id === 'string' && id.endsWith(PARTS_TAG) ? id.slice(0, -2) : id; return Object.hasOwn(COURSES, c) ? c : null; };
export const minMs = id => (COURSES[courseOf(id)] / 112) * 1000;

// 제어 문자와 방향 전환 문자를 걷어내고 n자로 자른다
export const clean = (v, n) => typeof v === 'string'
  ? [...v.normalize('NFC').replace(/\s+/g, ' ').replace(/[\p{C}\u2028\u2029]/gu, '').trim()].slice(0, n).join('').trim() : '';
export const cleanNick = v => clean(v, 12);
