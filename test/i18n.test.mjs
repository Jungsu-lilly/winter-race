// 영어 화면: game.js와 index.html의 한국어 문구가 모두 영어로 바뀌는지, 숫자가 끼는 문장도 자연스러운지 본다
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const HG = /[\u3131-\u318e\uac00-\ud7a3]/;
const load = lang => { const c = { localStorage: { getItem: () => lang, setItem() { } }, navigator: { language: 'en' } }; c.globalThis = c; vm.runInNewContext(readFileSync('web/i18n.js', 'utf8'), c); return c.I18N; };
const en = load('en'), ko = load('ko');

// JS 문자열과 템플릿 조각을 뽑는다 (주석, 정규식은 건너뛴다)
function strings(s) {
  const out = [], st = []; let i = 0, prev = '';
  const KW = /^(return|typeof|case|do|else|in|of|new|delete|void|throw|yield|await)$/;
  const reOk = p => p === '' || '(,=:[!&|?{};+-*%<>~^'.includes(p) || KW.test(p);
  while (i < s.length) {
    if (st.at(-1) === 'tpl') {
      let j = i;
      for (; j < s.length; j++) {
        if (s[j] === '\\') { j++; continue; }
        if (s[j] === '`') { out.push(s.slice(i, j)); st.pop(); prev = ')'; break; }
        if (s[j] === '$' && s[j + 1] === '{') { out.push(s.slice(i, j)); st.push('expr'); prev = '('; j++; break; }
      }
      i = j + 1; continue;
    }
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (s.startsWith('//', i)) { const j = s.indexOf('\n', i); i = j < 0 ? s.length : j; continue; }
    if (s.startsWith('/*', i)) { const j = s.indexOf('*/', i + 2); i = j < 0 ? s.length : j + 2; continue; }
    if (c === '\'' || c === '"') { let j = i + 1; for (; j < s.length && s[j] !== c; j++) if (s[j] === '\\') j++; out.push(s.slice(i + 1, j)); i = j + 1; prev = ')'; continue; }
    if (c === '`') { st.push('tpl'); i++; continue; }
    if (c === '{') { if (st.length) st.push('{'); i++; prev = '{'; continue; }
    if (c === '}') { if (st.at(-1) === 'expr') { st.pop(); i++; continue; } if (st.at(-1) === '{') st.pop(); i++; prev = '}'; continue; }
    if (c === '/' && reOk(prev)) { let j = i + 1, cls = false; for (; j < s.length && s[j] !== '\n'; j++) { if (s[j] === '\\') { j++; continue; } if (s[j] === '[') cls = true; else if (s[j] === ']') cls = false; else if (s[j] === '/' && !cls) break; } j++; while (/[a-z]/i.test(s[j] || '')) j++; i = j; prev = ')'; continue; }
    const w = /^[A-Za-z_$][\w$]*|^\d[\w.]*/.exec(s.slice(i, i + 64));
    if (w) { i += w[0].length; prev = KW.test(w[0]) ? w[0] : ')'; continue; }
    prev = c; i++;
  }
  return out;
}

// 다른 글자와 합쳐질 때만 쓰는 조각 (아래 문장 예시에서 확인한다)과 화면에 그대로 두는 글자
const PIECE = new Set(['높이 ', '출발할 때 니트로 ', '초마다 저절로 부스터', '드리프트 부스터 ', '% 더 오래', '보호막 ', '공중 조향 +', '추락 복귀 ', '배 빠름', ' 링!', '등!', ' 모음, 별 ', ' 이상', ' 이하', ', 1등 해 본 코스 ', '0번 으로', '0번으로', 'm 뒤', 'm 벌었다!', '개', '개">', '개, 크레딧 ', '곳', '끔', '등 통과', '마감까지 ', '명', '바퀴째', '번', '번 남음', '번 만에 살아서 나왔어요. ', '별 ', '보라 ', '초록 ', '연속!', '연속 ', '일째', '일', '명 · 오늘 ', '초대로 온 친구 ', ' 크레딧: 초대한 친구가 첫 판을 끝냈어요!', '위 / ', '위 완주', '으로 열기', '으로 완주', '으로 탈출', '이상', '이상으로', '이하', '초', '초 남았어요.', '초 줄였어요.', '최고 기록까지 ', '최고 기록을 ', '캥푸까지 ', '켬',
  '가눈', '가나다라마캥푸ABC123★♥♪']); // 글꼴 확인용, 장식 글자

test('game.js와 index.html의 문구가 모두 영어로 바뀐다', () => {
  const js = strings(readFileSync('web/game.js', 'utf8')).filter(t => HG.test(t) && !/uniform |void main|gl_|vec[234]/.test(t));
  const html = readFileSync('web/index.html', 'utf8'), h = [];
  for (const m of html.matchAll(/>([^<>{}]*[\uac00-\ud7a3][^<>{}]*)</g)) h.push(m[1].trim());
  for (const m of html.matchAll(/(?:placeholder|aria-label|title)="([^"]*[\uac00-\ud7a3][^"]*)"/g)) h.push(m[1]);
  assert.ok(js.length > 400, '문구를 찾지 못함');
  const miss = [...new Set([...js, ...h])].filter(t => !PIECE.has(t) && HG.test(en.tr(t)));
  assert.deepEqual(miss, []);
});

test('숫자가 끼는 문장', () => {
  const cases = {
    '내 순위 3위 / 20명': 'My rank #3 of 20', '4위 완주': 'Finished #4', '2 / 3 바퀴': 'Lap 2/3', '6.2 km · 3바퀴': '6.2 km · 3 laps',
    '파츠 3개, 크레딧 1,200, 1등 해 본 코스 2곳': 'Parts 3 · Credits 1,200 · 1st places 2', '크레딧 3,000으로 열기': 'Unlock for 3,000 credits',
    '출발할 때 니트로 84%': 'Starts with 84% nitro', '11초마다 저절로 부스터': 'Free boost every 11 s', '드리프트 부스터 45% 더 오래': 'Drift boosts 45% longer', '보호막 5번': '5 shields', '공중 조향 +110%': 'Air steering +110%', '추락 복귀 2.5배 빠름': '2.5x fall recovery',
    '벽 충돌 3번 이하': 'Wall hits ≤ 3', '완주 시간 53초 이하': 'Finish time ≤ 53 s', '벽 충돌 0번으로 완주': 'Wall hits = 0',
    '잠김: 한 경기에서 드리프트 부스터 8번 (3/8)': 'Locked: 8 drift boosts in one race (3/8)', '하늘고래 달리러 가기': 'Race Sky Whale',
    'Jun님이 팀전에 초대했어요! 방 코드 ABCDE': 'Jun invited you to a team race! Room code ABCDE', '마감까지 12초': 'Closing in 12 s',
    '입구에서 잡혔어요. 캥푸가 하품했어요. 그래도 12% 더 갔어요.': 'Caught at the entrance. Kangpu yawned. Still, you got 12% further than before.',
    '난이도 보라 별 5개': 'Difficulty purple 5 stars', '5/12 모음, 별 9/36': '5/12 collected, 9/36 stars', '빨강 팀 3': 'Red team 3', '캥푸 120m 뒤': 'Kangpu 120 m behind',
    '초대로 온 친구 3명 · 오늘 1/5': 'Friends who joined: 3 · today 1/5', '연속 3일째': 'Streak: 3 days', '+300 크레딧: 초대한 친구가 첫 판을 끝냈어요!': '+300 credits: a friend you invited finished their first race!',
    '12,000 크레딧': '12,000 credits', '3등!': '#3!', '철수 1등!': '철수 wins!', 'Jun님이 개인전에 초대했어요! 방 코드 ABCDE': 'Jun invited you to a solo race! Room code ABCDE', '+40 크레딧': '+40 credits', '크레딧 1,234 / 6,000': 'Credits 1,234 / 6,000', '크레딧 6,000으로 열기': 'Unlock for 6,000 credits',
    '배달 버기 · 운전사 뽀득': 'Delivery buggy · driver Ppodeuk', '특기: 드리프트 부스터가 더 오래 가요': 'Perk: Drift boosts last longer', '크레딧 500으로 열기': 'Unlock for 500 credits',
    '혼자 달리기 오늘 60/200': 'Solo today 60/200', '테스터 감사 선물 5/14일': 'Tester thank-you gift 5/14 days', '5/14일': '5/14 days', '+100 크레딧: 토요일 선물을 받았어요!': '+100 credits: your Saturday gift is here!', '+10': '+10'
  };
  for (const [k, v] of Object.entries(cases)) assert.equal(en.tr(k), v);
});

test('한국어 화면은 그대로 둔다', () => { assert.equal(ko.lang, 'ko'); assert.equal(ko.tr('내 순위 3위 / 20명'), '내 순위 3위 / 20명'); });
