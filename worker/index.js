// 랭킹 API. 정적 파일은 Cloudflare가 바로 내보내고, /api/* 만 이 코드로 온다.
//   GET  /api/health
//   GET  /api/room?code=&key=&nick=  팀전 방 WebSocket (new=1이면 새로 만든다, pub=1이면 열린 방 목록에 보인다)
//   GET  /api/rooms                  열린 방 목록 (방장이 공개로 둔 방)
//   GET  /api/scores?id=<내 id>      코스별 상위 50명과 내 순위
//   POST /api/scores                 {id, key, nick, car, best:{코스: 초}, by:{코스: 탄 차}}
//   POST /api/save                   {id, key, data?}  내 차고 읽기, data가 있으면 저장
//   POST /api/link                   {id, key, code, blob}  이어하기 코드 만들기 (code는 해시, blob은 암호문)
//   POST /api/open                   {code}  이어하기 코드로 암호문 받기
//   POST /api/invite                 {id, key, by}  초대 링크로 온 사람이 첫 판을 끝냈다고 알린다 (by는 초대한 사람)
//   POST /api/invites                {id, key}  내가 초대해서 보상을 받는 친구 수
//   POST /api/admin                  운영자 전용 (Authorization: Bearer <ADMIN_TOKEN>). 차단, 보류된 기록 확인, 금지어. scripts/admin.mjs 참고

import { JUMP, KARTS, SHORTCUT, SUS, badNick, banned, cleanNick, courseOf, extraWords, forgetWords, minMs } from './rules.js';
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
async function openLink(req, env, url) {
  const { b, res } = await read(req, env, url, 512); if (res) return res;
  if (!validCode(b.code)) return fail(400, 'code');
  const r = await env.DB.prepare('SELECT blob FROM links WHERE code_hash = ?').bind(b.code).first();
  return r ? json({ blob: r.blob }) : fail(404, 'no such code');
}

// 친구 초대. 초대받은 사람이 실제로 한 판을 끝내고 차고를 저장해야 기록된다.
// 초대한 사람은 하루 INVITE_DAY명까지, 같은 곳(접속 주소)에서 온 사람은 한 번만 보상을 받는다. 크레딧 자체는 기기가 더한다.
const INVITE_DAY = 5; // 진입 모듈은 처리기(Room, default)만 내보낼 수 있다
const dayOf = t => Math.floor((t + 9 * 3600e3) / 864e5); // 한국 시간 하루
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
  await env.DB.prepare('INSERT INTO invites (invitee, inviter, ip, day, ok, at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(invitee) DO NOTHING').bind(b.id, b.by, ip, day, ok, now).run();
  return json({ ok: true, counted: !!ok });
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
async function submit(req, env, url) {
  const { b, res } = await read(req, env, url, 4096); if (res) return res;
  if (!validMe(b)) return fail(400, 'player');
  const nick = cleanNick(b.nick); if (!nick) return fail(400, 'nick');
  const car = Number.isInteger(b.car) && b.car >= 0 && b.car < 4 ? b.car : 0;
  const best = Object.entries(b.best && typeof b.best === 'object' ? b.best : {})
    .filter(([c, t]) => courseOf(c) && typeof t === 'number' && b.by?.[c] !== 'kangpu' && t * 1000 >= minMs(c) && t < 3600)
    .map(([c, t]) => [c, Math.round(t * 1000), KARTS.has(b.by?.[c]) ? b.by[c] : 'rudolph']);
  if (!best.length) return fail(422, 'no valid record');
  if (await banned(env.DB, b.id)) return fail(403, 'banned');
  const bad = badNick(nick, await extraWords(env.DB)); if (bad) return json({ error: 'nick', why: bad }, 400);

  const hash = await sha256(b.key), now = Date.now(), cs = best.map(x => x[0]), q = cs.map((_, i) => '?' + (i + 2)).join(',');
  const [old, own, mine, top, trust] = (await env.DB.batch([
    ...['players WHERE id', 'saves WHERE player_id'].map(t => env.DB.prepare(`SELECT key_hash FROM ${t} = ?`).bind(b.id)),
    env.DB.prepare(`SELECT course, ms FROM scores WHERE player_id = ?1 AND course IN (${q})`).bind(b.id, ...cs),
    env.DB.prepare(`SELECT course, MIN(ms) AS top, COUNT(*) AS n FROM scores WHERE player_id != ?1 AND course IN (${q}) AND player_id NOT IN (SELECT player_id FROM bans) GROUP BY course`).bind(b.id, ...cs),
    env.DB.prepare('SELECT 1 AS y FROM trusted WHERE player_id = ?').bind(b.id),
  ])).map(r => r.results);
  if (old[0] && old[0].key_hash !== hash || own[0] && own[0].key_hash !== hash) return fail(403, 'not your record');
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
const same = async (a, b) => { const [x, y] = await Promise.all([sha256('admin:' + a), sha256('admin:' + b)]); let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i); return d === 0; };
async function admin(req, env) {
  if (!env.ADMIN_TOKEN || env.ADMIN_TOKEN.length < 16) return fail(404, 'not found');
  if (req.method !== 'POST') return fail(405, 'method', { allow: 'POST' });
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token || !await same(token, env.ADMIN_TOKEN)) return fail(401, 'token');
  let b; try { b = JSON.parse(await req.text()); } catch { return fail(400, 'json'); }
  if (!b || typeof b !== 'object') return fail(400, 'json');
  const db = env.DB, now = Date.now(), id = b.id, course = b.course;
  const needId = () => validId(id) ? null : fail(400, 'id');
  const memo = v => typeof v === 'string' ? v.slice(0, 200) : '';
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
      return json({ ok: true, until });
    }
    case 'unban': { const e = needId(); if (e) return e; const r = await db.prepare('DELETE FROM bans WHERE player_id = ?').bind(id).run(); return json({ ok: true, changed: r.meta.changes }); }
    case 'ok': {
      const e = needId(); if (e) return e; if (course !== undefined && !courseOf(course)) return fail(400, 'course');
      const { results } = await db.prepare('SELECT course, ms, kart FROM held WHERE player_id = ?1 AND (?2 IS NULL OR course = ?2)').bind(id, course ?? null).all();
      await db.batch([
        ...results.map(h => db.prepare('INSERT INTO scores (player_id, course, ms, updated_at, kart) SELECT id, ?2, ?3, ?4, ?5 FROM players WHERE id = ?1 ON CONFLICT(player_id, course) DO UPDATE SET ms = excluded.ms, kart = excluded.kart, updated_at = excluded.updated_at WHERE excluded.ms < scores.ms').bind(id, h.course, h.ms, now, h.kart)),
        db.prepare('DELETE FROM held WHERE player_id = ?1 AND (?2 IS NULL OR course = ?2)').bind(id, course ?? null),
        db.prepare('INSERT INTO trusted (player_id, at) VALUES (?, ?) ON CONFLICT(player_id) DO NOTHING').bind(id, now),
      ]);
      return json({ ok: true, moved: results.length });
    }
    case 'drop': {
      const e = needId(); if (e) return e; if (course !== undefined && !courseOf(course)) return fail(400, 'course');
      const r = await db.batch(['held', 'scores'].map(t => db.prepare(`DELETE FROM ${t} WHERE player_id = ?1 AND (?2 IS NULL OR course = ?2)`).bind(id, course ?? null)));
      return json({ ok: true, held: r[0].meta.changes, scores: r[1].meta.changes });
    }
    case 'word': case 'unword': {
      const w = typeof b.word === 'string' ? b.word.normalize('NFKC').toLowerCase().replace(/[^\p{L}]/gu, '').slice(0, 30) : '';
      if (w.length < 2) return fail(400, 'word');
      await (b.op === 'word' ? db.prepare('INSERT INTO words (word, at) VALUES (?, ?) ON CONFLICT(word) DO NOTHING').bind(w, now) : db.prepare('DELETE FROM words WHERE word = ?').bind(w)).run();
      forgetWords(); return json({ ok: true, word: w });
    }
    case 'words': return json({ words: (await db.prepare('SELECT word, at FROM words ORDER BY at DESC').all()).results });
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
      if (url.pathname === '/api/health') {
        await env.DB.prepare('SELECT COUNT(*) AS n FROM players').first();
        return json({ ok: true, version: env.VERSION || 'dev' });
      }
      if (['/api/scores', '/api/room', '/api/rooms', '/api/save', '/api/link', '/api/open', '/api/invite', '/api/invites', '/api/admin'].includes(url.pathname)) {
        if (env.LIMIT) {
          const { success } = await env.LIMIT.limit({ key: (url.pathname === '/api/scores' ? req.method : url.pathname) + ':' + (req.headers.get('cf-connecting-ip') || 'local') });
          if (!success) return fail(429, 'slow down', { 'retry-after': '60' });
        }
        if (url.pathname === '/api/admin') return await admin(req, env);
        if (url.pathname === '/api/room') return await room(req, env, url);
        if (url.pathname === '/api/rooms') return req.method === 'GET' ? await rooms(env) : fail(405, 'method', { allow: 'GET' });
        const own = { '/api/save': garage, '/api/link': link, '/api/open': openLink, '/api/invite': invite, '/api/invites': invited }[url.pathname];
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
