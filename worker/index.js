// 랭킹 API. 정적 파일은 Cloudflare가 바로 내보내고, /api/* 만 이 코드로 온다.
//   GET  /api/health
//   GET  /api/room?code=&key=&nick=  팀전 방 WebSocket (new=1이면 새로 만든다)
//   GET  /api/scores?id=<내 id>      코스별 상위 50명과 내 순위
//   POST /api/scores                 {id, key, nick, car, best:{코스: 초}, by:{코스: 탄 차}}
//   POST /api/save                   {id, key, data?}  내 차고 읽기, data가 있으면 저장
//   POST /api/link                   {id, key, code, blob}  이어하기 코드 만들기 (code는 해시, blob은 암호문)
//   POST /api/open                   {code}  이어하기 코드로 암호문 받기
//   POST /api/invite                 {id, key, by}  초대 링크로 온 사람이 첫 판을 끝냈다고 알린다 (by는 초대한 사람)
//   POST /api/invites                {id, key}  내가 초대해서 보상을 받는 친구 수

import { KARTS, cleanNick, courseOf, minMs } from './rules.js';
import { Room } from './room.js';
export { Room };

const TOP = 50;
const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra } });
const fail = (status, error, extra) => json({ error }, status, extra);
const sha256 = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const validId = v => typeof v === 'string' && /^p-[0-9a-f]{16}$/.test(v);

// 코스마다 순위를 매겨 상위 50명과 내 줄만 가져온다 (무료 플랜은 요청 한 번에 쿼리 50개까지라 하나로 묶는다)
async function board(db, me) {
  const { results } = await db.prepare(`SELECT r.course, r.player_id AS id, r.ms, r.kart, r.rn, r.n, p.nick, p.car FROM (
      SELECT *, ROW_NUMBER() OVER (PARTITION BY course ORDER BY ms, updated_at) AS rn, COUNT(*) OVER (PARTITION BY course) AS n FROM scores
    ) r JOIN players p ON p.id = r.player_id WHERE r.rn <= ?1 OR r.player_id = ?2 ORDER BY r.course, r.rn`).bind(TOP, me || '').all();
  const rows = new Map(), total = {}, mine = {};
  for (const r of results) {
    if (!courseOf(r.course)) continue;
    total[r.course] = r.n; if (r.id === me) mine[r.course] = r.rn;
    if (r.rn > TOP) continue;
    if (!rows.has(r.id)) rows.set(r.id, { id: r.id, nick: r.nick, car: r.car, best: {}, by: {} });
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

async function submit(req, env, url) {
  const { b, res } = await read(req, env, url, 4096); if (res) return res;
  if (!validMe(b)) return fail(400, 'player');
  const nick = cleanNick(b.nick); if (!nick) return fail(400, 'nick');
  const car = Number.isInteger(b.car) && b.car >= 0 && b.car < 4 ? b.car : 0;
  const best = Object.entries(b.best && typeof b.best === 'object' ? b.best : {})
    .filter(([c, t]) => courseOf(c) && typeof t === 'number' && b.by?.[c] !== 'kangpu' && t * 1000 >= minMs(c) && t < 3600)
    .map(([c, t]) => [c, Math.round(t * 1000), KARTS.has(b.by?.[c]) ? b.by[c] : 'rudolph']);
  if (!best.length) return fail(422, 'no valid record');

  const hash = await sha256(b.key), now = Date.now();
  const [old, own] = (await env.DB.batch(['players WHERE id', 'saves WHERE player_id'].map(t => env.DB.prepare(`SELECT key_hash FROM ${t} = ?`).bind(b.id)))).map(r => r.results[0]);
  if (old && old.key_hash !== hash || own && own.key_hash !== hash) return fail(403, 'not your record');
  await env.DB.batch([
    env.DB.prepare('INSERT INTO players (id, key_hash, nick, car, updated_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT(id) DO UPDATE SET nick = ?3, car = ?4, updated_at = ?5 WHERE key_hash = ?2').bind(b.id, hash, nick, car, now),
    // 기존보다 빠를 때만, 그리고 키가 맞는 사람일 때만 갱신한다
    ...best.map(([c, ms, kart]) => env.DB.prepare('INSERT INTO scores (player_id, course, ms, updated_at, kart) SELECT id, ?2, ?3, ?4, ?6 FROM players WHERE id = ?1 AND key_hash = ?5 ON CONFLICT(player_id, course) DO UPDATE SET ms = excluded.ms, kart = excluded.kart, updated_at = excluded.updated_at WHERE excluded.ms < scores.ms').bind(b.id, c, ms, now, hash, kart)),
  ]);
  return json(await board(env.DB, b.id));
}

async function room(req, env, url) {
  if (req.headers.get('upgrade') !== 'websocket') return fail(426, 'websocket');
  if (!req.headers.get('origin') || !allowed(req, env, url)) return fail(403, 'origin');
  const code = url.searchParams.get('code') || '', key = url.searchParams.get('key') || '';
  if (!/^[A-HJ-NP-Z2-9]{5}$/.test(code) || !/^[0-9a-f]{32}$/.test(key)) return fail(400, 'room');
  return env.ROOM.get(env.ROOM.idFromName(code)).fetch(req);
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
      if (['/api/scores', '/api/room', '/api/save', '/api/link', '/api/open', '/api/invite', '/api/invites'].includes(url.pathname)) {
        if (env.LIMIT) {
          const { success } = await env.LIMIT.limit({ key: (url.pathname === '/api/scores' ? req.method : url.pathname) + ':' + (req.headers.get('cf-connecting-ip') || 'local') });
          if (!success) return fail(429, 'slow down', { 'retry-after': '60' });
        }
        if (url.pathname === '/api/room') return await room(req, env, url);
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
