// 랭킹 API. 정적 파일은 Cloudflare가 바로 내보내고, /api/* 만 이 코드로 온다.
//   GET  /api/health
//   GET  /api/room?code=&key=&nick=  팀전 방 WebSocket (new=1이면 새로 만든다, pub=1이면 열린 방 목록에 보인다)
//   GET  /api/rooms                  열린 방 목록 (방장이 공개로 둔 방)
//   GET  /api/scores?id=<내 id>      코스별 상위 50명과 내 순위
//   POST /api/scores                 {id, key, nick, car, best:{코스: 초}, by:{코스: 탄 차}}
//   POST /api/save                   {id, key, data?}  내 차고 읽기, data가 있으면 저장
//   POST /api/link                   {id, key, code, blob}  이어하기 코드 만들기 (code는 해시, blob은 암호문)
//   POST /api/open                   {code}  복구(이어하기) 코드로 암호문 받기. 한 곳에서 한 시간에 20번 넘게 틀리면 잠시 막는다
//   POST /api/wallet                 {id, key, op?, dev?, item?, day?, i?, course?, ms?}  내 크레딧과 산 물건. op: get(기본, 토요일이면 선물) | buy | mission | solo(혼자 달리기 완주) | tester(테스터 코드 넣기, code)
//   POST /api/invite                 {id, key, by}  초대 링크로 온 사람이 첫 판을 끝냈다고 알린다 (by는 초대한 사람)
//   POST /api/invites                {id, key}  내가 초대해서 보상을 받는 친구 수
//   POST /api/forget                 {id, key}  내 계정 지우기: 차고, 랭킹 기록, 크레딧, 복구 코드, 초대 기록, 테스터 등록. 차단 기록과 운영자 기록은 남긴다
//   GET  /.well-known/assetlinks.json  Play 스토어 앱(TWA)이 이 사이트 주인임을 확인하는 파일 (ANDROID_SHA256이 있을 때만)
//   POST /api/admin                  운영자 전용 (Authorization: Bearer <ADMIN_TOKEN>). 차단, 보류된 기록 확인, 금지어. scripts/admin.mjs 참고

import { ADM_MAX, GIFT_DOW, INV_GET, INV_NEW, JUMP, KARTS, MS_ALL, MS_CR, MS_DAY, SHOP, SHORTCUT, SOLO_CR, SOLO_DAY, SUS, TEST_ALL, TEST_CAP, TEST_CAP_MAX, TEST_CR, TEST_DAYS, UNIQUE, WEEK_CR, WELCOME, badNick, banned, cleanNick, courseOf, dayOf, dowOf, extraWords, forgetWords, minMs, startCredit, testerPay, testerRow, testerView } from './rules.js';
import { MAX, Room } from './room.js';
export { Room };

const TOP = 50;
const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra } });
const fail = (status, error, extra) => json({ error }, status, extra);
const sha256 = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const validId = v => typeof v === 'string' && /^p-[0-9a-f]{16}$/.test(v);

// 코스마다 순위를 매겨 상위 50명과 내 줄만 가져온다 (무료 플랜은 요청 한 번에 쿼리 50개까지라 하나로 묶는다)
// 차단된 사람의 기록은 빼고, 금지어가 든 옛 이름은 '레이서'로 보여 준다
async function board(db, me) {
  const [{ results }, extra] = await Promise.all([db.prepare(`SELECT r.course, r.player_id AS id, r.ms, r.kart, r.rn, r.n, p.nick, p.car FROM (
      SELECT *, ROW_NUMBER() OVER (PARTITION BY course ORDER BY ms, updated_at) AS rn, COUNT(*) OVER (PARTITION BY course) AS n FROM scores
        WHERE player_id NOT IN (SELECT player_id FROM bans WHERE until = 0 OR until > ?3)
    ) r JOIN players p ON p.id = r.player_id WHERE r.rn <= ?1 OR r.player_id = ?2 ORDER BY r.course, r.rn`).bind(TOP, me || '', Date.now()).all(), extraWords(db)]);
  const rows = new Map(), total = {}, mine = {};
  for (const r of results) {
    if (!courseOf(r.course)) continue;
    total[r.course] = r.n; if (r.id === me) mine[r.course] = r.rn;
    if (r.rn > TOP) continue;
    if (!rows.has(r.id)) rows.set(r.id, { id: r.id, nick: badNick(r.nick, extra) ? '레이서' : r.nick, car: r.car, best: {}, by: {} });
    rows.get(r.id).best[r.course] = r.ms / 1000; rows.get(r.id).by[r.course] = r.kart;
  }
  return { rows: [...rows.values()], total, me: mine };
}

// 같은 주소이거나, ALLOW_ORIGIN에 적어 둔 사이트(GitHub Pages)에서 온 요청만 받는다
const allowed = (req, env, url) => { const o = req.headers.get('origin'); return !o || o === url.origin || (env.ALLOW_ORIGIN || '').split(',').includes(o); };

// 요청 본문을 읽는다. 문제가 있으면 {res}, 없으면 {b}
async function read(req, env, url, max) {
  if (!allowed(req, env, url)) return { res: fail(403, 'origin') };
  if (!(req.headers.get('content-type') || '').startsWith('application/json')) return { res: fail(415, 'content-type') };
  const text = await req.text();
  if (text.length > max) return { res: fail(413, 'too large') };
  let b; try { b = JSON.parse(text); } catch { return { res: fail(400, 'json') }; }
  return b && typeof b === 'object' ? { b } : { res: fail(400, 'json') };
}
const validMe = b => validId(b.id) && typeof b.key === 'string' && /^[0-9a-f]{48}$/.test(b.key);

// 내 차고. 처음 저장한 키를 가진 사람만 읽고 쓸 수 있다
async function garage(req, env, url) {
  const { b, res } = await read(req, env, url, 9000); if (res) return res;
  if (!validMe(b)) return fail(400, 'player');
  const hash = await sha256(b.key), now = Date.now();
  // 랭킹에 먼저 올린 아이디라면 그 키와도 맞아야 한다
  const [a, p] = (await env.DB.batch([env.DB.prepare('SELECT key_hash, data, updated_at FROM saves WHERE player_id = ?').bind(b.id), env.DB.prepare('SELECT key_hash FROM players WHERE id = ?').bind(b.id)])).map(r => r.results[0]);
  if (a && a.key_hash !== hash || p && p.key_hash !== hash) return fail(403, 'not yours');
  if (b.data === undefined) return json({ data: a ? JSON.parse(a.data) : null, at: a ? a.updated_at : 0 });
  if (!b.data || typeof b.data !== 'object' || Array.isArray(b.data)) return fail(400, 'data');
  await env.DB.prepare('INSERT INTO saves (player_id, key_hash, data, updated_at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(player_id) DO UPDATE SET data = ?3, updated_at = ?4 WHERE key_hash = ?2').bind(b.id, hash, JSON.stringify(b.data), now).run();
  return json({ ok: true, at: now });
}
const validCode = v => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);
async function link(req, env, url) {
  const { b, res } = await read(req, env, url, 2048); if (res) return res;
  if (!validMe(b)) return fail(400, 'player');
  if (!validCode(b.code) || typeof b.blob !== 'string' || !/^[0-9a-f]{40,600}$/.test(b.blob)) return fail(400, 'code');
  const own = await env.DB.prepare('SELECT 1 AS y FROM saves WHERE player_id = ? AND key_hash = ?').bind(b.id, await sha256(b.key)).first();
  if (!own) return fail(403, 'not yours');
  // 새 코드를 만들면 전에 쓰던 코드는 못 쓰게 된다
  await env.DB.batch([env.DB.prepare('DELETE FROM links WHERE player_id = ?').bind(b.id), env.DB.prepare('INSERT INTO links (code_hash, player_id, blob, updated_at) VALUES (?, ?, ?, ?)').bind(b.code, b.id, b.blob, Date.now())]);
  return json({ ok: true });
}
// 코드는 60비트라 맞혀 보기로는 찾을 수 없지만, 한 곳(접속 주소)에서 한 시간에 TRY_MAX번 넘게 틀리면 그 시간이 지날 때까지 막는다
const TRY_MAX = 20, TRY_WIN = 3600e3;
// 틀린 횟수를 세는 표(tries): 막혀 있으면 429 응답을, 아니면 undefined를 준다 / 한 번 틀렸다고 적는다
const locked = async (db, k, now, max = TRY_MAX) => { const t = await db.prepare('SELECT n, at FROM tries WHERE k = ?').bind(k).first(); if (t && now - t.at < TRY_WIN && t.n >= max) return fail(429, 'too many tries', { 'retry-after': String(Math.ceil((t.at + TRY_WIN - now) / 1000)) }); };
const missed = (db, k, now) => db.prepare('INSERT INTO tries (k, n, at) VALUES (?1, 1, ?2) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN ?2 - at < ?3 THEN n + 1 ELSE 1 END, at = CASE WHEN ?2 - at < ?3 THEN at ELSE ?2 END').bind(k, now, TRY_WIN).run();
async function openLink(req, env, url) {
  const { b, res } = await read(req, env, url, 512); if (res) return res;
  if (!validCode(b.code)) return fail(400, 'code');
  const db = env.DB, now = Date.now(), k = await sha256('open:' + (req.headers.get('cf-connecting-ip') || 'local'));
  const shut = await locked(db, k, now); if (shut) return shut;
  const r = await db.prepare('SELECT blob FROM links WHERE code_hash = ?').bind(b.code).first();
  if (r) return json({ blob: r.blob });
  await missed(db, k, now);
  if (Math.random() < .02) await db.prepare('DELETE FROM tries WHERE at < ?').bind(now - TRY_WIN).run();
  return fail(404, 'no such code');
}

// ---------- 크레딧 지갑 ----------
// 크레딧은 wallet 표의 amount를 더한 값이다. 기기는 '받기', '사기'를 부탁할 뿐이고, 얼마를 주고 빼는지는 서버가 정한다.
const W = "INSERT OR IGNORE INTO wallet (player_id, kind, ref, amount, day, at) VALUES (?, ?, ?, ?, ?, ?)";
async function purse(db, id, day = dayOf(Date.now())) {
  const [a, o, r, t] = (await db.batch([
    db.prepare('SELECT COALESCE(SUM(amount), 0) AS cr FROM wallet WHERE player_id = ?').bind(id),
    db.prepare("SELECT ref FROM wallet WHERE player_id = ? AND kind = 'buy'").bind(id),
    db.prepare("SELECT COALESCE(SUM(CASE WHEN kind = 'race' THEN amount END), 0) AS race, COALESCE(SUM(CASE WHEN kind = 'solo' THEN amount END), 0) AS solo, COALESCE(SUM(kind = 'wk'), 0) AS wk FROM wallet WHERE player_id = ? AND kind IN ('race', 'solo', 'wk') AND day = ?").bind(id, day),
    testerRow(db, id, day),
  ])).map(x => x.results);
  return { cr: a[0].cr, own: o.map(x => x.ref).filter(k => Object.hasOwn(SHOP, k)), race: r[0].race, solo: r[0].solo, soloMax: SOLO_DAY, wk: !!r[0].wk, tester: testerView(t[0]) };
}
// 선물 요일. GIFT_DOW 변수는 시험에서만 쓴다 (7이면 선물 없음)
const giftDow = env => { const v = Number(env.GIFT_DOW); return Number.isInteger(v) && v >= 0 && v <= 7 && env.GIFT_DOW !== undefined && env.GIFT_DOW !== '' ? v : GIFT_DOW; };
// 혼자 달리기 완주 한 줄: 오늘 받은 합이 SOLO_DAY 아래이고, 직전 보상 뒤로 이 판을 달릴 만큼(기록의 90%) 시간이 지났을 때만 들어간다.
// 같은 계정으로 창을 여러 개 띄워도 실제로 달리는 속도보다 빨리 모을 수 없다
const SOLO_SQL = `INSERT OR IGNORE INTO wallet (player_id, kind, ref, amount, day, at)
  SELECT ?1, 'solo', ?2, MIN(?3, ?4 - t), ?5, ?6 FROM (SELECT COALESCE(SUM(amount), 0) AS t FROM wallet WHERE player_id = ?1 AND kind = 'solo' AND day = ?5)
  WHERE ?4 - t > 0 AND NOT EXISTS (SELECT 1 FROM wallet WHERE player_id = ?1 AND kind = 'solo' AND at > ?7)`;
// 'YYYY-MM-DD' → 날짜 번호 (UTC 기준 날짜 수). 잘못된 날짜면 null
const dayNo = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof s === 'string' ? s : ''); if (!m) return null; const t = Date.UTC(+m[1], +m[2] - 1, +m[3]), d = new Date(t); return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? t / 864e5 : null; };
const MS_24 = [6, 2]; // 24시간 안에 받을 수 있는 미션 보상 수 (하나씩, 모두 받기). 날짜는 기기 시계라서 하루치의 두 배까지만 허용한다
async function wallet(req, env, url) {
  const { b, res } = await read(req, env, url, 4096); if (res) return res;
  if (!validMe(b)) return fail(400, 'player');
  const db = env.DB, id = b.id, hash = await sha256(b.key), now = Date.now(), day = dayOf(now);
  const keys = () => db.batch(['saves WHERE player_id', 'players WHERE id'].map(t => db.prepare(`SELECT key_hash FROM ${t} = ?`).bind(id)));
  let [s, p] = (await keys()).map(r => r.results[0]);
  if (!s && !p) { // 처음 보는 아이디: 이 키로 계정을 만든다 (가입 없는 게스트 계정)
    await db.prepare("INSERT INTO saves (player_id, key_hash, data, updated_at) VALUES (?, ?, '{}', ?) ON CONFLICT(player_id) DO NOTHING").bind(id, hash, now).run();
    [s, p] = (await keys()).map(r => r.results[0]);
  }
  if (s && s.key_hash !== hash || p && p.key_hash !== hash) return fail(403, 'not yours');
  const ban = await banned(db, id);

  // 처음이면 기기에 있던 크레딧과 산 물건을 한 번만 옮긴다 (startCredit의 상한 적용)
  let moved;
  if (!await db.prepare("SELECT 1 AS y FROM wallet WHERE player_id = ? AND kind = 'start'").bind(id).first()) {
    const dev = b.dev && typeof b.dev === 'object' && !Array.isArray(b.dev) ? b.dev : {}, st = startCredit(dev);
    // 전에는 초대 보상을 기기가 더했다. 기기가 아직 못 받은 만큼(ci가 센 인원보다 많은 친구)만 더 준다
    const [old, was] = (await db.batch([
      db.prepare("SELECT COUNT(*) AS n FROM invites i WHERE inviter = ?1 AND ok = 1 AND NOT EXISTS (SELECT 1 FROM wallet w WHERE w.player_id = ?1 AND w.kind = 'inv' AND w.ref = i.invitee)").bind(id),
      db.prepare("SELECT 1 AS y FROM invites WHERE invitee = ?1 AND NOT EXISTS (SELECT 1 FROM wallet WHERE player_id = ?1 AND kind = 'invd')").bind(id),
    ])).map(r => r.results[0]);
    const ci = dev.ci && typeof dev.ci === 'object' && Number.isFinite(dev.ci[id]) ? Math.max(0, Math.floor(dev.ci[id])) : 0;
    const cr = st.amount + Math.max(0, old.n - ci) * INV_GET + (was && dev.rfd !== 1 ? INV_NEW : 0);
    await db.batch([db.prepare(W).bind(id, 'start', '', cr, day, now), ...st.keep.map(k => db.prepare(W).bind(id, 'buy', k, 0, day, now))]);
    moved = { cr, drop: st.drop };
  }

  let add = 0, streak, gift, wel, why, tst, tsa;
  // 토요일(한국 시간) 선물: 그날 처음 지갑을 열 때 한 번
  if ((b.op === undefined || b.op === 'get') && !ban && dowOf(now) === giftDow(env)) {
    const r = await db.prepare(W).bind(id, 'wk', String(day), WEEK_CR, day, now).run(); if (r.meta.changes) gift = WEEK_CR;
  }
  if (b.op === 'solo') {
    // 혼자 달리기 완주. 기록(ms)이 불가능하게 빠르면(랭킹에서 보류하는 기준) 아무것도 주지 않는다. 처음 완주면 환영 선물도 준다
    const c = courseOf(b.course), ms = b.ms;
    if (!c || b.course !== c || !Number.isInteger(ms) || ms <= 0 || ms >= 3600e3) return fail(400, 'solo');
    if (ban) why = 'ban';
    else if (ms < minMs(c) * (SHORTCUT.has(c) ? 1 : SUS)) why = 'fast';
    else {
      const ref = String(now), [w, r] = await db.batch([db.prepare(W).bind(id, 'wel', 'launch', WELCOME, day, now), db.prepare(SOLO_SQL).bind(id, ref, SOLO_CR, SOLO_DAY, day, now, now - Math.round(ms * .9))]);
      if (w.meta.changes) { wel = WELCOME; add += WELCOME; }
      if (r.meta.changes) add += (await db.prepare("SELECT amount FROM wallet WHERE player_id = ? AND kind = 'solo' AND ref = ?").bind(id, ref).first()).amount;
      else why = 'wait';
      // 테스터 감사 크레딧: 오늘 첫 완주면 혼자 달리기 상한과 따로 들어간다. add에는 넣지 않고 따로 알려 준다
      const [d, all] = await db.batch(testerPay(db, id, now)); if (d.meta.changes) tst = TEST_CR; if (all.meta.changes) tsa = TEST_ALL;
    }
  } else if (b.op === 'tester') {
    // 테스터 코드 넣기. 코드는 운영자 페이지에서 만들고 바꾸고 끈다. 틀린 횟수는 접속 주소마다 센다
    if (ban) return fail(403, 'banned');
    const k = await sha256('tester:' + (req.headers.get('cf-connecting-ip') || 'local')), shut = await locked(db, k, now); if (shut) return shut;
    const v = typeof b.code === 'string' ? b.code.toUpperCase().replace(/[^A-Z0-9]/g, '') : '', [set, was] = (await db.batch([
      db.prepare('SELECT code, open, cap FROM tester_set WHERE id = 1'), db.prepare('SELECT 1 AS y FROM testers WHERE player_id = ?').bind(id),
    ])).map(r => r.results[0]);
    if (!set || v !== set.code) { await missed(db, k, now); return fail(404, 'no such code'); }
    if (!was) {
      if (!set.open) return fail(410, 'closed');
      const r = await db.prepare("INSERT OR IGNORE INTO testers (player_id, via, at) SELECT ?1, 'code', ?2 WHERE (SELECT COUNT(*) FROM testers) < (SELECT cap FROM tester_set WHERE id = 1)").bind(id, now).run();
      if (!r.meta.changes && !await db.prepare('SELECT 1 AS y FROM testers WHERE player_id = ?').bind(id).first()) return fail(409, 'full');
    }
  } else if (b.op === 'buy') {
    if (ban) return fail(403, 'banned');
    const k = b.item; if (typeof k !== 'string' || !Object.hasOwn(SHOP, k)) return fail(400, 'item');
    // 잔액이 값 이상일 때만 한 줄을 넣는다. 같은 물건은 한 번만 (이미 있으면 그대로 성공)
    const r = await db.prepare("INSERT OR IGNORE INTO wallet (player_id, kind, ref, amount, day, at) SELECT ?1, 'buy', ?2, -?3, ?4, ?5 WHERE (SELECT COALESCE(SUM(amount), 0) FROM wallet WHERE player_id = ?1) >= ?3").bind(id, k, SHOP[k], day, now).run();
    if (!r.meta.changes) { const w = await purse(db, id, day); if (!w.own.includes(k)) return json({ error: 'credit', ...w, moved }, 402); }
    else add = -SHOP[k];
  } else if (b.op === 'mission') {
    if (ban) return fail(403, 'banned');
    const d = dayNo(b.day), i = b.i;
    if (d === null || Math.abs(d - Math.floor(now / 864e5)) > 1 || ![0, 1, 2, 'a'].includes(i)) return fail(400, 'mission');
    const ref = i === 'a' ? b.day : b.day + ':' + i, kind = i === 'a' ? 'msa' : 'ms';
    const [had, w24, n3, prev] = (await db.batch([
      db.prepare('SELECT amount FROM wallet WHERE player_id = ? AND kind = ? AND ref = ?').bind(id, kind, ref),
      db.prepare("SELECT COALESCE(SUM(kind = 'ms'), 0) AS ms, COALESCE(SUM(kind = 'msa'), 0) AS msa FROM wallet WHERE player_id = ? AND kind IN ('ms', 'msa') AND at > ?").bind(id, now - 864e5),
      db.prepare("SELECT COUNT(*) AS n FROM wallet WHERE player_id = ? AND kind = 'ms' AND ref IN (?, ?, ?)").bind(id, b.day + ':0', b.day + ':1', b.day + ':2'),
      db.prepare("SELECT ref FROM wallet WHERE player_id = ? AND kind = 'msa' AND ref < ? ORDER BY ref DESC LIMIT 8").bind(id, b.day),
    ])).map(r => r.results);
    // 연속 기록: 어제까지 '세 개 모두 받기'를 며칠 이어 했는지 + 오늘
    streak = 1; for (const r of prev[0] ? prev : []) { if (dayNo(r.ref) === d - streak) streak++; else break; }
    if (!had[0]) {
      if (i === 'a' && n3[0].n < 3) return fail(409, 'not yet');
      if (w24[0][kind] >= MS_24[i === 'a' ? 1 : 0]) return fail(409, 'limit');
      const amt = i === 'a' ? MS_ALL + MS_DAY * Math.min(streak, 7) : MS_CR;
      const r = await db.prepare(W).bind(id, kind, ref, amt, day, now).run(); if (r.meta.changes) add = amt;
    }
    if (i !== 'a') streak = undefined;
  } else if (b.op !== undefined && b.op !== 'get') return fail(400, 'op');
  const w = await purse(db, id, day);
  if (why === 'wait' && w.solo >= SOLO_DAY) why = 'cap';
  return json({ ...w, add, streak, moved, gift, wel, why, tst, tsa, ban: ban || undefined });
}

// 친구 초대. 초대받은 사람이 실제로 한 판을 끝내고 차고를 저장해야 기록된다.
// 초대한 사람은 하루 INVITE_DAY명까지, 같은 곳(접속 주소)에서 온 사람은 한 번만 보상을 받는다. 크레딧은 서버 지갑에 바로 들어간다.
const INVITE_DAY = 5; // 진입 모듈은 처리기(Room, default)만 내보낼 수 있다
const finished = data => { let best = {}; try { best = JSON.parse(data).best || {}; } catch { } return Object.entries(best).some(([c, t]) => courseOf(c) && typeof t === 'number' && t * 1000 >= minMs(c) && t < 3600); };
async function invite(req, env, url) {
  const { b, res } = await read(req, env, url, 512); if (res) return res;
  if (!validMe(b) || !validId(b.by) || b.by === b.id) return fail(400, 'player');
  if (await banned(env.DB, b.id) || await banned(env.DB, b.by)) return fail(403, 'banned');
  const [me, s, p, done] = (await env.DB.batch([
    env.DB.prepare('SELECT key_hash, data FROM saves WHERE player_id = ?').bind(b.id),
    env.DB.prepare('SELECT 1 AS y FROM saves WHERE player_id = ?').bind(b.by),
    env.DB.prepare('SELECT 1 AS y FROM players WHERE id = ?').bind(b.by),
    // 이미 누군가의 초대로 기록됐거나, 내가 그 사람을 초대한 사이면 다시 받지 않는다
    env.DB.prepare('SELECT 1 AS y FROM invites WHERE invitee = ?1 OR (invitee = ?2 AND inviter = ?1)').bind(b.id, b.by),
  ])).map(r => r.results[0]);
  if (!me || me.key_hash !== await sha256(b.key)) return fail(403, 'not yours');
  if (!s && !p) return fail(404, 'no such player');
  if (done) return fail(409, 'done');
  if (!finished(me.data)) return fail(422, 'finish a race first');
  const now = Date.now(), day = dayOf(now), ip = await sha256('invite:' + (req.headers.get('cf-connecting-ip') || 'local') + ':' + b.by);
  const [n, same] = (await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) AS n FROM invites WHERE inviter = ? AND day = ? AND ok = 1').bind(b.by, day),
    env.DB.prepare('SELECT 1 AS y FROM invites WHERE inviter = ? AND ip = ? AND ok = 1').bind(b.by, ip),
  ])).map(r => r.results[0]);
  const ok = n.n < INVITE_DAY && !same ? 1 : 0;
  const r = await env.DB.prepare('INSERT INTO invites (invitee, inviter, ip, day, ok, at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(invitee) DO NOTHING').bind(b.id, b.by, ip, day, ok, now).run();
  // 크레딧은 서버가 준다: 초대받아 온 사람은 늘, 초대한 사람은 보상 받는 줄(ok)일 때만
  if (r.meta.changes) await env.DB.batch([env.DB.prepare(W).bind(b.id, 'invd', b.by, INV_NEW, day, now), ...(ok ? [env.DB.prepare(W).bind(b.by, 'inv', b.id, INV_GET, day, now)] : [])]);
  return json({ ok: true, counted: !!ok, got: r.meta.changes ? INV_NEW : 0 });
}
async function invited(req, env, url) {
  const { b, res } = await read(req, env, url, 512); if (res) return res;
  if (!validMe(b)) return fail(400, 'player');
  const hash = await sha256(b.key);
  const [s, p] = (await env.DB.batch(['saves WHERE player_id', 'players WHERE id'].map(t => env.DB.prepare(`SELECT key_hash FROM ${t} = ?`).bind(b.id)))).map(r => r.results[0]);
  if (s && s.key_hash !== hash || p && p.key_hash !== hash) return fail(403, 'not yours');
  const r = await env.DB.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(day = ?2), 0) AS today FROM invites WHERE inviter = ?1 AND ok = 1').bind(b.id, dayOf(Date.now())).first();
  return json({ n: r.n, today: r.today, max: INVITE_DAY });
}

// 기록 올리기. 이름에 금지어가 있으면 거절하고, 너무 빠른 기록은 운영자가 볼 때까지 보류한다.
const AUTO_BAN = 3; // 서로 다른 코스에서 불가능한 기록이 이만큼 쌓이면 자동으로 막는다
// 계정 지우기 (Play 스토어 정책: 사용자가 계정과 데이터를 지울 수 있어야 한다). 키가 맞는 사람만 지운다
async function forget(req, env, url) {
  const { b, res } = await read(req, env, url, 400); if (res) return res;
  if (!validMe(b)) return fail(400, 'player');
  const hash = await sha256(b.key), db = env.DB;
  const [s, p] = (await db.batch(['saves WHERE player_id', 'players WHERE id'].map(t => db.prepare(`SELECT key_hash FROM ${t} = ?`).bind(b.id)))).map(r => r.results[0]);
  if (s && s.key_hash !== hash || p && p.key_hash !== hash) return fail(403, 'not yours');
  await db.batch([
    ...['scores', 'held', 'trusted', 'wallet', 'testers', 'links', 'saves'].map(t => db.prepare(`DELETE FROM ${t} WHERE player_id = ?`).bind(b.id)),
    db.prepare('DELETE FROM invites WHERE invitee = ?1 OR inviter = ?1').bind(b.id),
    db.prepare('DELETE FROM players WHERE id = ?').bind(b.id),
  ]);
  return json({ ok: true });
}

// 안드로이드 앱 연결 파일. 지문은 저장소 변수 ANDROID_SHA256(쉼표로 여러 개)과 업로드 키에서 배포 때 채운다
function assetlinks(env) {
  const fp = String(env.ANDROID_SHA256 || '').split(',').map(x => x.trim().toUpperCase()).filter(x => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(x));
  const pkg = String(env.ANDROID_APP_ID || '');
  if (!fp.length || !/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/i.test(pkg)) return fail(404, 'not found');
  return new Response(JSON.stringify([{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: pkg, sha256_cert_fingerprints: [...new Set(fp)] } }], null, 2), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=300', 'access-control-allow-origin': '*' } });
}

async function submit(req, env, url) {
  const { b, res } = await read(req, env, url, 4096); if (res) return res;
  if (!validMe(b)) return fail(400, 'player');
  const nick = cleanNick(b.nick); if (!nick) return fail(400, 'nick');
  const car = Number.isInteger(b.car) && b.car >= 0 && b.car < 4 ? b.car : 0;
  let best = Object.entries(b.best && typeof b.best === 'object' ? b.best : {})
    .filter(([c, t]) => courseOf(c) && typeof t === 'number' && b.by?.[c] !== 'kangpu' && t * 1000 >= minMs(c) && t < 3600)
    .map(([c, t]) => [c, Math.round(t * 1000), KARTS.has(b.by?.[c]) ? b.by[c] : 'rudolph']);
  if (!best.length) return fail(422, 'no valid record');
  if (await banned(env.DB, b.id)) return fail(403, 'banned');
  const bad = badNick(nick, await extraWords(env.DB)); if (bad) return json({ error: 'nick', why: bad }, 400);

  const hash = await sha256(b.key), now = Date.now(), cs = best.map(x => x[0]), q = cs.map((_, i) => '?' + (i + 2)).join(',');
  const [old, own, mine, top, trust, bag] = (await env.DB.batch([
    ...['players WHERE id', 'saves WHERE player_id'].map(t => env.DB.prepare(`SELECT key_hash FROM ${t} = ?`).bind(b.id)),
    env.DB.prepare(`SELECT course, ms FROM scores WHERE player_id = ?1 AND course IN (${q})`).bind(b.id, ...cs),
    env.DB.prepare(`SELECT course, MIN(ms) AS top, COUNT(*) AS n FROM scores WHERE player_id != ?1 AND course IN (${q}) AND player_id NOT IN (SELECT player_id FROM bans) GROUP BY course`).bind(b.id, ...cs),
    env.DB.prepare('SELECT 1 AS y FROM trusted WHERE player_id = ?').bind(b.id),
    env.DB.prepare("SELECT kind, ref FROM wallet WHERE player_id = ? AND kind IN ('start', 'buy')").bind(b.id),
  ])).map(r => r.results);
  if (old[0] && old[0].key_hash !== hash || own[0] && own[0].key_hash !== hash) return fail(403, 'not your record');
  // 크레딧으로 사는 차의 기록은 그 차를 산 사람만 올린다 (지갑을 아직 안 옮긴 옛 기기는 그대로 받는다)
  if (bag.some(r => r.kind === 'start')) { const has = new Set(bag.map(r => r.ref)); best = best.filter(([, , k]) => !Object.hasOwn(SHOP, k) || has.has(k)); if (!best.length) return fail(422, 'kart'); }
  const have = Object.fromEntries(mine.map(r => [r.course, r.ms])), tops = Object.fromEntries(top.map(r => [r.course, r]));
  // 새로 빨라진 기록만 본다. 운영자가 옮겨 준 기록을 다시 올려도 또 보류되지 않는다
  const why = ([c, ms]) => !(ms < (have[c] ?? Infinity)) ? '' : !SHORTCUT.has(courseOf(c)) && ms < minMs(c) * SUS ? 'speed'
    : !trust.length && tops[c]?.n >= 5 && ms < tops[c].top * JUMP ? 'jump' : '';
  const hold = best.filter(x => why(x)), pass = best.filter(x => !why(x));
  await env.DB.batch([
    env.DB.prepare('INSERT INTO players (id, key_hash, nick, car, updated_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(id) DO UPDATE SET nick = ?3, car = ?4, updated_at = ?5 WHERE key_hash = ?2').bind(b.id, hash, nick, car, now),
    // 기존보다 빠를 때만, 그리고 키가 맞는 사람일 때만 갱신한다
    ...pass.map(([c, ms, kart]) => env.DB.prepare('INSERT INTO scores (player_id, course, ms, updated_at, kart) SELECT id, ?2, ?3, ?4, ?6 FROM players WHERE id = ?1 AND key_hash = ?5 ON CONFLICT(player_id, course) DO UPDATE SET ms = excluded.ms, kart = excluded.kart, updated_at = excluded.updated_at WHERE excluded.ms < scores.ms').bind(b.id, c, ms, now, hash, kart)),
    ...hold.map(x => env.DB.prepare('INSERT INTO held (player_id, course, ms, kart, why, at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(player_id, course) DO UPDATE SET ms = excluded.ms, kart = excluded.kart, why = excluded.why, at = excluded.at WHERE excluded.ms < held.ms').bind(b.id, x[0], x[1], x[2], why(x), now)),
  ]);
  if (hold.some(x => why(x) === 'speed')) {
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM held WHERE player_id = ? AND why = 'speed'").bind(b.id).first();
    if (n.n >= AUTO_BAN) await env.DB.prepare('INSERT INTO bans (player_id, why, until, at) VALUES (?, ?, 0, ?) ON CONFLICT(player_id) DO NOTHING').bind(b.id, 'auto: 불가능한 기록 ' + n.n + '곳', now).run();
  }
  return json({ ...await board(env.DB, b.id), held: hold.map(x => x[0]) });
}

// 열린 방 목록. 방이 1분마다 at을 새로 적으니, 2분 반 넘게 소식이 없는 줄은 없는 방으로 본다.
// 들어갈 수 있는 방(대기 중, 자리 있음)을 먼저, 사람이 많은 방을 먼저 보여 준다.
const FRESH = 150000;
async function rooms(env) {
  const now = Date.now();
  if (Math.random() < .05) await env.DB.prepare('DELETE FROM rooms WHERE at < ?').bind(now - 3600e3).run(); // 오래된 줄을 가끔 치운다
  const { results } = await env.DB.prepare('SELECT code, host, n, course, solo, parts, race FROM rooms WHERE at > ?1 ORDER BY race, n >= ?2, n DESC, at DESC LIMIT 30').bind(now - FRESH, MAX).all();
  return json({ rooms: results.filter(r => /^[A-HJ-NP-Z2-9]{5}$/.test(r.code)).map(r => ({ code: r.code, host: (n => n && !badNick(n, []) ? n : '손님')(cleanNick(r.host)), n: r.n, max: MAX, course: r.course, solo: !!r.solo, parts: !!r.parts, race: !!r.race })) });
}

async function room(req, env, url) {
  if (req.headers.get('upgrade') !== 'websocket') return fail(426, 'websocket');
  if (!req.headers.get('origin') || !allowed(req, env, url)) return fail(403, 'origin');
  const code = url.searchParams.get('code') || '', key = url.searchParams.get('key') || '';
  if (!/^[A-HJ-NP-Z2-9]{5}$/.test(code) || !/^[0-9a-f]{32}$/.test(key)) return fail(400, 'room');
  // 차단된 아이디(랭킹 아이디를 같이 보낸 경우)는 방에 들이지 않는다
  const pid = url.searchParams.get('pid');
  if (validId(pid) && await banned(env.DB, pid)) {
    const [a, w] = Object.values(new WebSocketPair()); w.accept(); w.send(JSON.stringify({ t: 'bye', why: 'ban' })); w.close(4000, 'ban');
    return new Response(null, { status: 101, webSocket: a });
  }
  return env.ROOM.get(env.ROOM.idFromName(code)).fetch(req);
}

// 운영자 도구. ADMIN_TOKEN 비밀 값을 정해야 켜진다 (없으면 없는 주소처럼 404).
//   {op:'list'}                         최근 차단과 보류된 기록
//   {op:'find', nick}                   이름으로 아이디 찾기 (랭킹에 보이는 이름)
//   {op:'ban', id, why, days?}          차단 (days가 없으면 풀 때까지). 랭킹에서 바로 사라진다
//   {op:'unban', id}
//   {op:'ok', id, course?}              보류된 기록을 랭킹에 올리고 이 사람을 믿을 만한 사람으로 둔다
//   {op:'drop', id, course?}            보류된 기록과 랭킹 기록을 지운다 (course가 없으면 모두)
//   {op:'word', word} / {op:'unword', word} / {op:'words'}   금지어 더하기, 빼기, 보기
//   {op:'wallet', id}                   크레딧, 산 물건, 최근 50줄
//   {op:'credit', id, amount, why}      크레딧을 더하거나(양수) 뺀다(음수). 한 번에 ADM_MAX까지. 지갑에 'adm' 줄로 남는다
//   {op:'testers'}                      테스터 코드와 설정, 테스터 목록(받은 날 수, 오늘 받았는지)
//   {op:'tester-set', code?, open?, pay?, cap?}  code:true면 새 코드를 만든다(전 코드는 못 쓴다, 이미 들어온 테스터는 그대로). open 코드로 새 테스터 받기, pay 감사 크레딧 주기, cap 인원
//   {op:'tester-add', id} / {op:'tester-del', id}  테스터로 넣기, 빼기. 빼도 받은 크레딧과 받은 날 수는 남아서, 다시 넣으면 이어서 센다
//   {op:'log'}                          운영자 기록 최근 100줄 (누가: 접속 주소 해시, 언제, 무엇을, 얼마나, 이유)
// id는 'p-' 뒤 16자리, 또는 게임의 '내 차고'에 보이는 계정 번호(16자리, 하이픈은 있어도 된다)로 준다.
// 비밀 값이 틀리면 한 곳(접속 주소)에서 한 시간에 ADM_TRY번까지만 받고 그 뒤로는 막는다. 관리자 페이지는 /admin.html
const same = async (a, b) => { const [x, y] = await Promise.all([sha256('admin:' + a), sha256('admin:' + b)]); let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i); return d === 0; };
const ADM_TRY = 10;
const testers = async (db, now) => {
  const [set, list] = (await db.batch([
    db.prepare('SELECT code, open, pay, cap FROM tester_set WHERE id = 1'),
    db.prepare(`SELECT t.player_id AS id, p.nick, t.via, t.at, EXISTS (SELECT 1 FROM bans WHERE player_id = t.player_id AND (until = 0 OR until > ?2)) AS ban,
      (SELECT COUNT(*) FROM wallet WHERE player_id = t.player_id AND kind = 'tst') AS n, EXISTS (SELECT 1 FROM wallet WHERE player_id = t.player_id AND kind = 'tst' AND day = ?1) AS today
      FROM testers t LEFT JOIN players p ON p.id = t.player_id ORDER BY t.at LIMIT 500`).bind(dayOf(now), now),
  ])).map(r => r.results);
  return { set: set[0] ? { ...set[0], open: !!set[0].open, pay: !!set[0].pay } : null, max: TEST_DAYS, testers: list.map(r => ({ ...r, ban: !!r.ban, today: !!r.today })) };
};
const normId = v => { if (typeof v !== 'string') return v; const h = v.trim().toLowerCase().replace(/^p-/, '').replace(/[\s-]/g, ''); return /^[0-9a-f]{16}$/.test(h) ? 'p-' + h : v; };
async function admin(req, env) {
  if (!env.ADMIN_TOKEN || env.ADMIN_TOKEN.length < 16) return fail(404, 'not found');
  if (req.method !== 'POST') return fail(405, 'method', { allow: 'POST' });
  const db = env.DB, now = Date.now(), ipk = await sha256('admtry:' + (req.headers.get('cf-connecting-ip') || 'local'));
  const shut = await locked(db, ipk, now, ADM_TRY); if (shut) return shut;
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token || !await same(token, env.ADMIN_TOKEN)) {
    await missed(db, ipk, now);
    return fail(401, 'token');
  }
  let b; try { b = JSON.parse(await req.text()); } catch { return fail(400, 'json'); }
  if (!b || typeof b !== 'object') return fail(400, 'json');
  const id = normId(b.id), course = b.course;
  const needId = () => validId(id) ? null : fail(400, 'id');
  const memo = v => typeof v === 'string' ? v.slice(0, 200) : '';
  const who = ipk.slice(6, 18), note = (op, amount = 0, why = '') => db.prepare('INSERT INTO admin_log (at, op, player_id, amount, why, ip) VALUES (?, ?, ?, ?, ?, ?)').bind(now, op, validId(id) ? id : '', amount, why, who).run().catch(e => console.error('admin_log', e));
  switch (b.op) {
    case 'list': {
      const [bans, held] = (await db.batch([
        db.prepare('SELECT b.player_id AS id, p.nick, b.why, b.until, b.at FROM bans b LEFT JOIN players p ON p.id = b.player_id ORDER BY b.at DESC LIMIT 100'),
        db.prepare('SELECT h.player_id AS id, p.nick, h.course, h.ms, h.kart, h.why, h.at, (SELECT MIN(ms) FROM scores s WHERE s.course = h.course) AS top FROM held h LEFT JOIN players p ON p.id = h.player_id ORDER BY h.at DESC LIMIT 100'),
      ])).map(r => r.results);
      return json({ bans, held });
    }
    case 'find': {
      if (typeof b.nick !== 'string' || !b.nick.trim()) return fail(400, 'nick');
      const { results } = await db.prepare('SELECT p.id, p.nick, p.updated_at, (SELECT json_group_object(course, ms) FROM scores s WHERE s.player_id = p.id) AS best, EXISTS(SELECT 1 FROM bans WHERE player_id = p.id) AS banned FROM players p WHERE p.nick LIKE ?1 ORDER BY p.updated_at DESC LIMIT 50').bind('%' + b.nick.trim() + '%').all();
      return json({ players: results.map(r => ({ ...r, best: JSON.parse(r.best || '{}'), banned: !!r.banned })) });
    }
    case 'ban': {
      const e = needId(); if (e) return e;
      const days = Number(b.days), until = Number.isFinite(days) && days > 0 ? now + Math.round(days * 864e5) : 0;
      await db.prepare('INSERT INTO bans (player_id, why, until, at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(player_id) DO UPDATE SET why = ?2, until = ?3, at = ?4').bind(id, memo(b.why) || '운영자', until, now).run();
      await note('ban', 0, (memo(b.why) || '운영자') + (until ? ' (' + days + '일)' : '')); return json({ ok: true, until });
    }
    case 'unban': { const e = needId(); if (e) return e; const r = await db.prepare('DELETE FROM bans WHERE player_id = ?').bind(id).run(); await note('unban'); return json({ ok: true, changed: r.meta.changes }); }
    case 'ok': {
      const e = needId(); if (e) return e; if (course !== undefined && !courseOf(course)) return fail(400, 'course');
      const { results } = await db.prepare('SELECT course, ms, kart FROM held WHERE player_id = ?1 AND (?2 IS NULL OR course = ?2)').bind(id, course ?? null).all();
      await db.batch([
        ...results.map(h => db.prepare('INSERT INTO scores (player_id, course, ms, updated_at, kart) SELECT id, ?2, ?3, ?4, ?5 FROM players WHERE id = ?1 ON CONFLICT(player_id, course) DO UPDATE SET ms = excluded.ms, kart = excluded.kart, updated_at = excluded.updated_at WHERE excluded.ms < scores.ms').bind(id, h.course, h.ms, now, h.kart)),
        db.prepare('DELETE FROM held WHERE player_id = ?1 AND (?2 IS NULL OR course = ?2)').bind(id, course ?? null),
        db.prepare('INSERT INTO trusted (player_id, at) VALUES (?, ?) ON CONFLICT(player_id) DO NOTHING').bind(id, now),
      ]);
      await note('ok', results.length, course || ''); return json({ ok: true, moved: results.length });
    }
    case 'drop': {
      const e = needId(); if (e) return e; if (course !== undefined && !courseOf(course)) return fail(400, 'course');
      const r = await db.batch(['held', 'scores'].map(t => db.prepare(`DELETE FROM ${t} WHERE player_id = ?1 AND (?2 IS NULL OR course = ?2)`).bind(id, course ?? null)));
      await note('drop', r[1].meta.changes, course || ''); return json({ ok: true, held: r[0].meta.changes, scores: r[1].meta.changes });
    }
    case 'word': case 'unword': {
      const w = typeof b.word === 'string' ? b.word.normalize('NFKC').toLowerCase().replace(/[^\p{L}]/gu, '').slice(0, 30) : '';
      if (w.length < 2) return fail(400, 'word');
      await (b.op === 'word' ? db.prepare('INSERT INTO words (word, at) VALUES (?, ?) ON CONFLICT(word) DO NOTHING').bind(w, now) : db.prepare('DELETE FROM words WHERE word = ?').bind(w)).run();
      forgetWords(); await note(b.op, 0, w); return json({ ok: true, word: w });
    }
    case 'words': return json({ words: (await db.prepare('SELECT word, at FROM words ORDER BY at DESC').all()).results });
    case 'wallet': {
      const e = needId(); if (e) return e;
      const [rows, who_, ban, held, logs, s] = (await db.batch([
        db.prepare('SELECT kind, ref, amount, day, at FROM wallet WHERE player_id = ? ORDER BY at DESC LIMIT 50').bind(id),
        db.prepare('SELECT nick, updated_at FROM players WHERE id = ?').bind(id),
        db.prepare('SELECT why, until, at FROM bans WHERE player_id = ?').bind(id),
        db.prepare('SELECT course, ms, kart, why, at FROM held WHERE player_id = ?').bind(id),
        db.prepare('SELECT at, op, amount, why FROM admin_log WHERE player_id = ? ORDER BY at DESC LIMIT 20').bind(id),
        db.prepare('SELECT updated_at FROM saves WHERE player_id = ?').bind(id),
      ])).map(r => r.results);
      return json({ id, known: !!(s[0] || who_[0] || rows[0]), nick: who_[0] ? who_[0].nick : '', ban: ban[0] || null, held, log: logs, ...await purse(db, id), rows });
    }
    case 'credit': {
      const e = needId(); if (e) return e; const n = b.amount; if (!Number.isInteger(n) || !n || Math.abs(n) > ADM_MAX) return fail(400, 'amount');
      // 없는 계정(게임에서 한 번도 열지 않은 번호)에는 넣지 않는다. 오타로 엉뚱한 줄이 생기지 않게
      const [a, p] = (await db.batch([db.prepare('SELECT 1 AS y FROM saves WHERE player_id = ?').bind(id), db.prepare('SELECT 1 AS y FROM players WHERE id = ?').bind(id)])).map(r => r.results[0]);
      if (!a && !p) return fail(404, 'no such player');
      const why = memo(b.why).slice(0, 60) || '운영자';
      // 빼는 경우에도 잔액은 0 아래로 내려가지 않는다
      const cur = (await purse(db, id)).cr, amt = n < 0 ? -Math.min(-n, Math.max(0, cur)) : n;
      if (!amt) return fail(409, 'nothing to take');
      await db.prepare(W).bind(id, 'adm', now + ':' + crypto.randomUUID().slice(0, 8) + ':' + why, amt, dayOf(now), now).run();
      await note('credit', amt, why);
      return json({ ok: true, amount: amt, ...await purse(db, id) });
    }
    case 'testers': return json(await testers(db, now));
    case 'tester-set': {
      const old = await db.prepare('SELECT code, open, pay, cap FROM tester_set WHERE id = 1').first(), flag = (v, d) => v === undefined ? d : v ? 1 : 0;
      if (!old && b.code !== true) return fail(409, 'no code yet');
      const cap = b.cap === undefined ? old?.cap ?? TEST_CAP : b.cap; if (!Number.isInteger(cap) || cap < 1 || cap > TEST_CAP_MAX) return fail(400, 'cap');
      const code = b.code === true ? [...crypto.getRandomValues(new Uint8Array(8))].map(x => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join('') : old.code;
      const open = flag(b.open, old?.open ?? 1), pay = flag(b.pay, old?.pay ?? 1);
      await db.prepare('INSERT INTO tester_set (id, code, open, pay, cap, at) VALUES (1, ?1, ?2, ?3, ?4, ?5) ON CONFLICT(id) DO UPDATE SET code = ?1, open = ?2, pay = ?3, cap = ?4, at = ?5').bind(code, open, pay, cap, now).run();
      // 코드 자체는 기록에 남기지 않는다
      await note('tester', 0, [b.code === true ? '새 코드' : '', `받기 ${open ? '켬' : '끔'}`, `크레딧 ${pay ? '켬' : '끔'}`, `${cap}명`].filter(Boolean).join(', ')); return json(await testers(db, now));
    }
    case 'tester-add': {
      const e = needId(); if (e) return e;
      const [a, p] = (await db.batch([db.prepare('SELECT 1 AS y FROM saves WHERE player_id = ?').bind(id), db.prepare('SELECT 1 AS y FROM players WHERE id = ?').bind(id)])).map(r => r.results[0]);
      if (!a && !p) return fail(404, 'no such player');
      const r = await db.prepare("INSERT OR IGNORE INTO testers (player_id, via, at) VALUES (?, 'admin', ?)").bind(id, now).run();
      if (r.meta.changes) await note('tester', 0, '넣기'); return json(await testers(db, now));
    }
    case 'tester-del': {
      const e = needId(); if (e) return e; const r = await db.prepare('DELETE FROM testers WHERE player_id = ?').bind(id).run();
      if (r.meta.changes) await note('tester', 0, '빼기'); return json(await testers(db, now));
    }
    case 'log': return json({ log: (await db.prepare('SELECT l.at, l.op, l.player_id AS id, p.nick, l.amount, l.why, l.ip FROM admin_log l LEFT JOIN players p ON p.id = l.player_id ORDER BY l.at DESC LIMIT 100').all()).results });
  }
  return fail(400, 'op');
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), res = await route(req, env, url), o = req.headers.get('origin');
    if (res.status === 101 || !o || o === url.origin || !allowed(req, env, url)) return res;
    const r = new Response(res.body, res); r.headers.set('access-control-allow-origin', o); r.headers.set('access-control-allow-headers', 'content-type'); r.headers.append('vary', 'origin'); return r;
  },
};

async function route(req, env, url) {
    try {
      if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'access-control-allow-methods': 'GET, POST', 'access-control-max-age': '86400' } });
      if (url.pathname === '/.well-known/assetlinks.json') return req.method === 'GET' || req.method === 'HEAD' ? assetlinks(env) : fail(405, 'method', { allow: 'GET' });
      if (url.pathname === '/api/health') {
        await env.DB.prepare('SELECT COUNT(*) AS n FROM players').first();
        return json({ ok: true, version: env.VERSION || 'dev' });
      }
      if (['/api/scores', '/api/room', '/api/rooms', '/api/save', '/api/link', '/api/open', '/api/invite', '/api/invites', '/api/wallet', '/api/forget', '/api/admin'].includes(url.pathname)) {
        if (env.LIMIT) {
          const { success } = await env.LIMIT.limit({ key: (url.pathname === '/api/scores' ? req.method : url.pathname) + ':' + (req.headers.get('cf-connecting-ip') || 'local') });
          if (!success) return fail(429, 'slow down', { 'retry-after': '60' });
        }
        if (url.pathname === '/api/admin') return await admin(req, env);
        if (url.pathname === '/api/room') return await room(req, env, url);
        if (url.pathname === '/api/rooms') return req.method === 'GET' ? await rooms(env) : fail(405, 'method', { allow: 'GET' });
        const own = { '/api/save': garage, '/api/link': link, '/api/open': openLink, '/api/invite': invite, '/api/invites': invited, '/api/wallet': wallet, '/api/forget': forget }[url.pathname];
        if (own) return req.method === 'POST' ? await own(req, env, url) : fail(405, 'method', { allow: 'POST' });
        if (req.method === 'GET') { const id = url.searchParams.get('id'); return json(await board(env.DB, validId(id) ? id : null)); }
        if (req.method === 'POST') return await submit(req, env, url);
        return fail(405, 'method', { allow: 'GET, POST' });
      }
      return fail(404, 'not found');
    } catch (e) {
      console.error(e);
      return fail(503, 'unavailable');
    }
}
