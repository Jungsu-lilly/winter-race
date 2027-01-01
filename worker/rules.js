// 랭킹과 팀전이 함께 쓰는 규칙
// 코스 길이(m, 전체 바퀴). 이보다 빠른 기록은 물리적으로 불가능하므로 버린다 (부스터 최고 속도 약 105 m/s).
export const COURSES = { dusk2: 4400, dawn2: 4900, rain2: 4800, aurora2: 5275, forest2: 5304, port2: 4589, blizz2: 3487, ice2: 4863, volcano: 5150, whale: 6100, carnival2: 7658, carnivalx: 5146, whalex: 5332, giant2: 8118, glitch2: 7542 };
export const KARTS = new Set(['rudolph', 'bunny', 'bear', 'icicle', 'blizzard', 'blackice', 'comet', 'aurora', 'sled', 'skipper', 'foxfire', 'clunker', 'glider', 'kangpu']);
// 파츠를 끼운 기록은 '코스~p'로 따로 겨룬다
export const PARTS_TAG = '~p';
export const courseOf = id => { const c = typeof id === 'string' && id.endsWith(PARTS_TAG) ? id.slice(0, -2) : id; return Object.hasOwn(COURSES, c) ? c : null; };
export const minMs = id => (COURSES[courseOf(id)] / 112) * 1000;

// 제어 문자와 방향 전환 문자를 걷어내고 n자로 자른다
export const clean = (v, n) => typeof v === 'string'
  ? [...v.normalize('NFC').replace(/\s+/g, ' ').replace(/[\p{C}\u2028\u2029]/gu, '').trim()].slice(0, n).join('').trim() : '';
export const cleanNick = v => clean(v, 12);

// ---------- 닉네임과 채팅 거르기 ----------
// 띄어쓰기, 기호, 숫자를 끼워 넣거나(씨1발, f.u.c.k) 비슷한 글자로 바꿔도(sh1t, 4dmin) 잡도록 두 가지로 접어서 본다.
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i', '|': 'i' };
const fold = v => v.normalize('NFKC').toLowerCase();
export const squash = v => { const f = fold(v); return [f.replace(/[^\p{L}]/gu, ''), f.replace(/[013457@$!|8]/g, c => LEET[c]).replace(/[^\p{L}]/gu, '')]; };
// 욕설과 혐오 표현 (어디에 끼어 있어도 안 된다). 흔한 낱말 속에 들어가는 짧은 말(ass, sex, 시바견 등)은 일부러 뺐다.
export const BAD = ['씨발', '시발', '씨빨', '씨팔', '시팔', '씨벌', '씨바', 'ㅅㅂ', 'ㅆㅂ', 'ㅂㅅ', 'ㅄ', 'ㅈㄹ', 'ㄱㅅㄲ', '병신', '븅신', '빙신', '좆', '좃', '존나', '졸라',
  '개새', '개색', '새끼', '쌍년', '썅', '미친놈', '미친년', '미친새', '지랄', '염병', '엠창', '니애미', '느금', '애미', '애비', '창녀', '보지', '자지', '섹스', '야동', '걸레년',
  '한남충', '김치녀', '된장녀', '메갈', '일베', '틀딱', '짱깨', '쪽바리', '깜둥', '흑형', '애자', '장애새',
  'fuck', 'fuk', 'fck', 'shit', 'bitch', 'cunt', 'nigger', 'nigga', 'faggot', 'retard', 'whore', 'slut', 'rapist', 'nazi', 'hitler', 'porn', 'penis', 'vagina',
  'pussy', 'asshole', 'bastard', 'dickhead', 'motherf', 'chink', 'wetback', 'tranny', 'kkk'];
// 운영자나 게임을 사칭하는 이름
export const FAKE = ['운영자', '운영진', '관리자', '개발자', '공식', '어드민', '지엠', '스노우드리프트', '스노드리프트', '겨울질주', 'admin', 'moderator', 'official', 'snowdrift', 'staff', 'developer'];
const FAKE_RE = /^(gm|mod|dev|cs)(?![a-z])|(?<![a-z])(gm|mod)$/;
// 광고와 연락처: 주소, 메신저, 전화번호
const LINK_RE = /https?:|www\.|\.(com|net|kr|io|gg|me|ly)\b|discord|t\.me|kakao|카톡|카카오|텔레|오픈채팅|오픈톡|텔레그램|\d{7,}|01[016789][-. ]?\d{3,4}[-. ]?\d{4}/i;
// 문제가 없으면 '', 있으면 'word'(욕설·혐오) | 'fake'(사칭) | 'link'(광고·연락처). extra는 운영자가 DB에 더한 말
export function badText(v, extra = []) {
  if (typeof v !== 'string' || !v) return '';
  const f = fold(v), [a, b] = squash(v), has = w => { const [x] = squash(w); return x && (a.includes(x) || b.includes(x)); };
  if (LINK_RE.test(f) || LINK_RE.test(f.replace(/\s+/g, ''))) return 'link';
  if (BAD.some(has) || extra.some(has)) return 'word';
  return '';
}
export function badNick(v, extra = []) {
  const w = badText(v, extra); if (w) return w;
  const [a, b] = squash(v), f = fold(v).replace(/\s+/g, '');
  if (FAKE.some(w => { const [x] = squash(w); return a.includes(x) || b.includes(x); }) || FAKE_RE.test(b) || FAKE_RE.test(f)) return 'fake';
  return '';
}
// 기록 검사: 전체 평균 시속이 이보다 빠르면(최고 속도 약 105 m/s) 사실상 불가능 → 보류하고 경고 한 번
export const SUS = 1.12; // minMs(112 m/s 기준) × 1.12 ≈ 평균 100 m/s
// 지름길이 있는 코스는 평균 속도로 가릴 수 없어 속도 검사를 하지 않는다
export const SHORTCUT = new Set(['giant2', 'glitch2']);
// 5명 이상 달린 코스에서 1등보다 이만큼 더 빠르면 사람이 확인할 때까지 보류한다 (경고는 없음)
export const JUMP = 0.8;

// 운영자가 더한 금지어. 요청마다 읽지 않게 잠깐(1분) 기억해 둔다. 표가 아직 없으면 기본 목록만 쓴다.
let words = { at: 0, list: [] };
export async function extraWords(db, now = Date.now()) {
  if (now - words.at < 60000) return words.list;
  try { words = { at: now, list: (await db.prepare('SELECT word FROM words').all()).results.map(r => r.word) }; }
  catch { words = { at: now, list: [] }; }
  return words.list;
}
export const forgetWords = () => { words.at = 0; };
// 지금 차단된 아이디인가. 표가 아직 없으면 아무도 차단되지 않은 것으로 본다
export async function banned(db, id, now = Date.now()) {
  if (!id) return false;
  try { return !!(await db.prepare('SELECT 1 AS y FROM bans WHERE player_id = ? AND (until = 0 OR until > ?)').bind(id, now).first()); }
  catch { return false; }
}
