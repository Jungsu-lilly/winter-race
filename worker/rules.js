// 랭킹과 팀전이 함께 쓰는 규칙
// 코스 길이(m, 전체 바퀴). 이보다 빠른 기록은 물리적으로 불가능하므로 버린다 (유니크 파츠를 모두 끼운 차의 니트로 최고 속도 약 105 m/s).
export const COURSES = { dusk2: 4400, dawn2: 4900, rain2: 4800, aurora2: 5275, forest2: 5304, port2: 4589, blizz2: 3487, ice2: 4863, volcano: 5150, whale: 6100, carnival2: 7658, carnivalx: 5146, whalex: 5332, giant2: 8118, glitch2: 7542, tree2: 10216 };
export const KARTS = new Set(['rudolph', 'bunny', 'bear', 'icicle', 'blizzard', 'blackice', 'comet', 'aurora', 'sled', 'bungeo', 'clunker', 'flush', 'kangpu']);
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
export const FAKE = ['운영자', '운영진', '관리자', '개발자', '공식', '어드민', '지엠', '스노우드리프트', '스노드리프트', '겨울질주', '포켓러시', '포켓러쉬', 'admin', 'moderator', 'official', 'snowdrift', 'pocketrush', 'staff', 'developer'];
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
// 기록 검사: 전체 평균 속도가 이보다 빠르면 사실상 불가능 → 보류하고 경고 한 번
// 2027.01.02에 유니크 파츠가 세져서 1.12(평균 100 m/s)에서 늦췄다. 유니크 네 개를 끼우고 잘 달리면 하늘고래는 평균 96, EXTREME은 그보다 조금 더 나온다
export const SUS = 1.06; // minMs(112 m/s 기준) × 1.06 ≈ 평균 106 m/s
// 지름길이 있는 코스는 평균 속도로 가릴 수 없어 속도 검사를 하지 않는다
export const SHORTCUT = new Set(['giant2', 'glitch2']);
// 5명 이상 달린 코스에서 1등보다 이만큼 더 빠르면 사람이 확인할 때까지 보류한다 (경고는 없음)
// 2027.01.02 드리프트와 유니크 강화로 같은 차가 최대 20%쯤 빨라져서 0.8에서 늦췄다
export const JUMP = 0.75;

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

// ---------- 크레딧 지갑 (서버가 계산한다) ----------
// 기기는 크레딧을 더하거나 빼지 못하고, 서버 wallet 표의 줄을 더한 값이 그 사람의 크레딧이다.
// 상점 가격: web/game.js의 buy 값(차, 유니크 파츠)과 PRICE(캥푸)와 같아야 한다. test/wallet.test.mjs가 맞는지 본다
export const SHOP = { sled: 500, bungeo: 1200, clunker: 1600, flush: 2400, kangpu: 3000, core: 6000, diamond: 6000, meteor: 8000, crown: 12000 };
export const UNIQUE = new Set(['core', 'diamond', 'meteor', 'crown']); // 유니크 파츠 (나머지는 차)
export const MS_CR = 30, MS_ALL = 40, MS_DAY = 10, INV_GET = 150, INV_NEW = 100; // 미션, 초대 보상 (game.js와 같은 값)
export const RACE_DAY = 600; // 팀전·개인전으로 하루(한국 시간)에 받을 수 있는 크레딧 (한 판 8~37, 20판쯤)
export const dayOf = t => Math.floor((t + 9 * 3600e3) / 864e5); // 한국 시간 하루
// 기기에만 있던 크레딧을 서버로 처음 옮길 때의 상한. 12/30 문을 연 뒤 사흘 동안 팀전, 미션, 초대를 아주 열심히 해도 닿기 어려운 값이다.
// 산 차 네 대와 캥푸(5,700 + 3,000은 코드로도 열림) 또는 유니크 파츠 하나를 살 만큼이다
export const START_MAX = 6000;
// 기기 값(dev: ce 번 크레딧, cs 쓴 크레딧, kb 산 차, pt 파츠, kp 캥푸)을 믿을 만한 만큼만 받아들인다.
// 산 물건은 싼 것부터 '번 크레딧(상한 적용)' 안에 드는 것만 남기고, 남는 크레딧은 기기 잔액과 (번 크레딧 - 남긴 물건 값) 중 작은 쪽이다.
export function startCredit(dev) {
  const d = dev && typeof dev === 'object' && !Array.isArray(dev) ? dev : {}, n = v => Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
  const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const earned = Math.min(n(d.ce), START_MAX), kb = obj(d.kb), pt = obj(d.pt);
  const has = [...new Set([...Object.keys(kb).filter(k => kb[k] === 1 && Object.hasOwn(SHOP, k) && !UNIQUE.has(k) && k !== 'kangpu'),
    ...Object.keys(pt).filter(k => UNIQUE.has(k) && n(pt[k]) > 0)])].sort((a, b) => SHOP[a] - SHOP[b] || (a < b ? -1 : 1));
  let spent = 0; const keep = [], drop = [];
  for (const k of has) if (spent + SHOP[k] <= earned) { spent += SHOP[k]; keep.push(k); } else drop.push(k);
  if (d.kp === 1 || d.kp === true) keep.push('kangpu'); // 캥푸는 코드로도 열 수 있어서 그대로 둔다
  return { amount: Math.max(0, Math.min(earned - spent, n(d.ce) - n(d.cs))), keep, drop };
}

// ---------- 혼자 달리기 보상, 환영 선물, 토요일 선물 (game.js의 같은 이름 값과 같아야 한다) ----------
// 혼자 달리기: 완주 한 판에 SOLO_CR, 하루(한국 시간) SOLO_DAY까지. 평균 시속이 불가능하게 빠른 판(보류되는 기록과 같은 기준)은 주지 않는다.
// 환영 선물: 계정마다 딱 한 번, 처음 완주할 때(혼자 달리기나 대결). 첫 크레딧 차(썰매 택배 500)에 조금 못 미치게 둔다.
// 토요일 선물: 한국 시간 토요일에 들어오면 한 번. 유니크 파츠(6,000~)는 이런 선물로 빨리 닿지 않게 작게 둔다.
export const SOLO_CR = 10, SOLO_DAY = 200, WELCOME = 300, WEEK_CR = 100, GIFT_DOW = 6;
export const dowOf = t => (dayOf(t) + 4) % 7; // 한국 시간 요일. 0 일요일 ~ 6 토요일 (1970-01-01은 목요일)
// 운영자가 한 번에 더하거나 뺄 수 있는 크레딧 (잘못 누른 0 하나를 막는다)
export const ADM_MAX = 20000;

// ---------- Play 비공개 테스트 감사 크레딧 ----------
// 테스터(testers 표에 있는 계정)만 받는다. 그날(한국 시간) 혼자든 대결이든 한 판을 완주하면 TEST_CR, 받은 날이 TEST_DAYS가 되면 TEST_ALL을 한 번 더.
// 하루쯤 빠져도 이어서 센다. 계정마다 TEST_DAYS까지라 최대 200 × 14 + 1,000 = 3,800이다. 혼자 달리기·대결의 하루 상한과는 따로 센다.
// 설치, 리뷰, 평점에는 걸지 않는다 (Google Play 정책이 그 대가의 보상을 금지한다). 보상은 게임을 달린 것에만 준다
export const TEST_CR = 200, TEST_DAYS = 14, TEST_ALL = 1000;
export const TEST_CAP = 30, TEST_CAP_MAX = 200; // 코드로 들어올 수 있는 인원의 기본값과 운영자가 올릴 수 있는 한도
// 완주한 테스터 한 명에게 오늘 몫을 넣는 두 문장. 같은 batch(트랜잭션)에서 차례로 돌려야 14일째에 보너스가 같이 들어간다.
// 테스터가 아니거나, 운영자가 멈췄거나(pay 0), 차단됐거나, 오늘 이미 받았거나, 14일을 채웠으면 아무 줄도 안 들어간다
const TEST_OK = `EXISTS (SELECT 1 FROM testers WHERE player_id = ?1) AND EXISTS (SELECT 1 FROM tester_set WHERE id = 1 AND pay = 1)
  AND NOT EXISTS (SELECT 1 FROM bans WHERE player_id = ?1 AND (until = 0 OR until > ?4))`;
const TEST_N = "(SELECT COUNT(*) FROM wallet WHERE player_id = ?1 AND kind = 'tst')";
export const testerPay = (db, id, now) => [
  db.prepare(`INSERT OR IGNORE INTO wallet (player_id, kind, ref, amount, day, at) SELECT ?1, 'tst', CAST(CAST(?2 AS INTEGER) AS TEXT), ?3, ?2, ?4 WHERE ${TEST_OK} AND ${TEST_N} < ?5`).bind(id, dayOf(now), TEST_CR, now, TEST_DAYS),
  db.prepare(`INSERT OR IGNORE INTO wallet (player_id, kind, ref, amount, day, at) SELECT ?1, 'tsa', 'done', ?3, ?2, ?4 WHERE ${TEST_OK} AND ${TEST_N} >= ?5`).bind(id, dayOf(now), TEST_ALL, now, TEST_DAYS),
];
// 테스터에게만 보여 줄 상태. 테스터가 아니면 줄이 없다
export const testerRow = (db, id, day) => db.prepare(`SELECT ${TEST_N} AS n, EXISTS (SELECT 1 FROM wallet WHERE player_id = ?1 AND kind = 'tst' AND day = ?2) AS today,
  COALESCE((SELECT pay FROM tester_set WHERE id = 1), 0) AS pay FROM testers WHERE player_id = ?1`).bind(id, day);
export const testerView = r => r ? { n: r.n, max: TEST_DAYS, today: !!r.today, on: !!r.pay } : undefined;
