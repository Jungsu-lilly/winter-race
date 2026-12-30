// 랭킹 API. 정적 파일은 Cloudflare가 바로 내보내고, /api/* 만 이 코드로 온다.
//   GET  /api/health
//   GET  /api/room?code=&key=&nick=  팀전 방 WebSocket (new=1이면 새로 만든다)
//   GET  /api/scores?id=<내 id>      코스별 상위 50명과 내 순위
//   POST /api/scores                 {id, key, nick, car, best:{코스: 초}, by:{코스: 탄 차}}

import { COURSES, KARTS, cleanNick, minMs } from './rules.js';
import { Room } from './room.js';
export { Room };

const IDS = Object.keys(COURSES), TOP = 50;
const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...extra } });
const fail = (status, error, extra) => json({ error }, status, extra);
const sha256 = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const validId = v => typeof v === 'string' && /^p-[0-9a-f]{16}$/.test(v);

async function board(db, me) {
  const q = [];
  for (const c of IDS) {
    q.push(db.prepare('SELECT s.player_id AS id, p.nick, p.car, s.ms, s.kart FROM scores s JOIN players p ON p.id = s.player_id WHERE s.course = ? ORDER BY s.ms, s.updated_at LIMIT ?').bind(c, TOP));
    q.push(db.prepare('SELECT COUNT(*) AS n FROM scores WHERE course = ?').bind(c));
    q.push(db.prepare('SELECT (SELECT COUNT(*) FROM scores o WHERE o.course = m.course AND (o.ms < m.ms OR (o.ms = m.ms AND o.updated_at < m.updated_at))) + 1 AS r FROM scores m WHERE m.course = ? AND m.player_id = ?').bind(c, me || ''));
  }
  const res = await db.batch(q), rows = new Map(), total = {}, mine = {};
  IDS.forEach((c, i) => {
    for (const r of res[i * 3].results) {
      if (!rows.has(r.id)) rows.set(r.id, { id: r.id, nick: r.nick, car: r.car, best: {}, by: {} });
      rows.get(r.id).best[c] = r.ms / 1000; rows.get(r.id).by[c] = r.kart;
    }
    total[c] = res[i * 3 + 1].results[0].n;
    const m = res[i * 3 + 2].results[0];
    if (m) mine[c] = m.r;
  });
  return { rows: [...rows.values()], total, me: mine };
}

// 같은 주소이거나, ALLOW_ORIGIN에 적어 둔 사이트(GitHub Pages)에서 온 요청만 받는다
const allowed = (req, env, url) => { const o = req.headers.get('origin'); return !o || o === url.origin || (env.ALLOW_ORIGIN || '').split(',').includes(o); };

async function submit(req, env, url) {
  if (!allowed(req, env, url)) return fail(403, 'origin');
  if (!(req.headers.get('content-type') || '').startsWith('application/json')) return fail(415, 'content-type');
  const text = await req.text();
  if (text.length > 2048) return fail(413, 'too large');
  let b; try { b = JSON.parse(text); } catch { return fail(400, 'json'); }
  if (!b || !validId(b.id) || typeof b.key !== 'string' || !/^[0-9a-f]{48}$/.test(b.key)) return fail(400, 'player');
  const nick = cleanNick(b.nick); if (!nick) return fail(400, 'nick');
  const car = Number.isInteger(b.car) && b.car >= 0 && b.car < 4 ? b.car : 0;
  const best = Object.entries(b.best && typeof b.best === 'object' ? b.best : {})
    .filter(([c, t]) => Object.hasOwn(COURSES, c) && typeof t === 'number' && b.by?.[c] !== 'kangpu' && t * 1000 >= minMs(c) && t < 3600)
    .map(([c, t]) => [c, Math.round(t * 1000), KARTS.has(b.by?.[c]) ? b.by[c] : 'rudolph']);
  if (!best.length) return fail(422, 'no valid record');

  const hash = await sha256(b.key), now = Date.now();
  const old = await env.DB.prepare('SELECT key_hash FROM players WHERE id = ?').bind(b.id).first();
  if (old && old.key_hash !== hash) return fail(403, 'not your record');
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
      if (url.pathname === '/api/scores' || url.pathname === '/api/room') {
        if (env.LIMIT) {
          const { success } = await env.LIMIT.limit({ key: (url.pathname === '/api/room' ? 'ROOM' : req.method) + ':' + (req.headers.get('cf-connecting-ip') || 'local') });
          if (!success) return fail(429, 'slow down', { 'retry-after': '60' });
        }
        if (url.pathname === '/api/room') return await room(req, env, url);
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
