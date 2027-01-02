// 팀전·개인전 방. 방 하나가 Durable Object 하나이고, 폰들은 WebSocket으로 붙는다.
// 서버가 정하는 것: 방장, 경기 방식(팀전/개인전), 준비, 추방, 출발 시각, 순위, 팀 점수, 크레딧. 달리는 위치는 확인만 하고 그대로 나눠 준다.
import { DurableObject } from 'cloudflare:workers';
import { COURSES, KARTS, RACE_DAY, SHORTCUT, WELCOME, SUS, badNick, badText, banned, clean, cleanNick, dayOf, extraWords, minMs, testerPay, TEST_ALL, TEST_CR } from './rules.js';

export const MAX = 8, IDS = Object.keys(COURSES);
export const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];
const LEAD = 7000;       // 시작을 누른 뒤 출발 신호까지 (코스 불러오는 시간 포함)
const GRACE = 60000;     // 대기실에서 연결이 끊긴 사람을 기다려 주는 시간 (초대하러 카톡에 다녀오는 동안)
const LAST = 30000;      // 1등이 들어온 뒤 남은 사람에게 주는 시간
const LIMIT = 8 * 60000; // 한 판의 최대 길이
const LIST = 60000;      // 열린 방 목록에 '아직 있어요'를 다시 적는 간격 (목록은 2분 반 안에 적힌 방만 보여 준다)

// 크레딧: 양 팀에 실제 사람이 있고 끝까지 달린 판에서만. 캥푸(3,000)까지 이겨도 100판쯤 걸리게 잡았다.
export const credit = (n, win, first) => (win ? 20 : 8) + (first ? 5 : 0) + Math.max(0, n - 2) * 2;
// 개인전: 1등부터 꼴찌까지 순위대로 20에서 8까지 고르게 나눈다. 1등 +5와 인원 보너스는 팀전과 같아서 한 판 크레딧의 폭이 팀전과 같다.
// n은 출발한 사람 수(미완주 포함), k는 순위(0이 1등)
export const soloCredit = (n, k) => Math.round(8 + 12 * (n > 1 ? (n - 1 - k) / (n - 1) : 1)) + (k === 0 ? 5 : 0) + Math.max(0, n - 2) * 2;

// rows: [{i, team, ms|null, s}] → 순위, 점수, 이긴 팀. 인원이 다를 수 있어서 팀 점수는 평균으로 겨룬다.
// 개인전(solo)은 팀 없이 순위만 매기고, 실제 사람이 두 명 이상 출발한 판에서 완주한 사람에게 순위별 크레딧을 준다.
export function judge(rows, solo = false) {
  const r = [...rows].sort((a, b) => (a.ms ?? Infinity) - (b.ms ?? Infinity) || b.s - a.s);
  r.forEach((x, k) => x.pts = x.ms === null ? 0 : POINTS[k]);
  if (solo) { r.forEach((x, k) => x.cr = r.length > 1 && x.ms !== null ? soloCredit(r.length, k) : 0); return { rows: r, avg: [0, 0], win: -1, solo: true }; }
  const avg = [0, 1].map(t => { const m = r.filter(x => x.team === t); return m.length ? m.reduce((a, x) => a + x.pts, 0) / m.length : 0; });
  const done = r.some(x => x.ms !== null), win = !done ? -1 : avg[0] === avg[1] ? r[0].team : avg[0] > avg[1] ? 0 : 1;
  const real = [0, 1].every(t => r.some(x => x.team === t));
  r.forEach((x, k) => x.cr = real && x.ms !== null ? credit(r.length, x.team === win, k === 0) : 0);
  return { rows: r, avg, win };
}

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.last = {}; this.rate = new Map(); this.talk = new Map(); this.put = null; this.putAt = 0;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => { this.r = await ctx.storage.get('r') || null; });
  }
  save() { return this.ctx.storage.put('r', this.r); }
  sock(i) { return this.ctx.getWebSockets('p' + i).find(w => w.readyState === 1); }
  who(ws) { const a = ws.deserializeAttachment(); return a && this.r ? this.r.pl.find(p => p.i === a.i && p.c === a.c) : null; }
  to(ws, m) { try { ws.send(JSON.stringify(m)); } catch { } }
  all(m, not) { const s = JSON.stringify(m); for (const w of this.ctx.getWebSockets()) if (w !== not && w.readyState === 1 && w.deserializeAttachment()) try { w.send(s); } catch { } }
  view() { const r = this.r; return { t: 'room', code: r.code, host: r.host, course: r.course, parts: !!r.parts, solo: !!r.solo, pub: !!r.pub, phase: r.phase, pl: r.pl.filter(p => !p.left).map(p => ({ i: p.i, nick: p.nick, team: p.team, ready: p.ready, kart: p.kart, color: p.color, eq: p.eq, on: !p.off, race: p.race })) }; }
  async push() { await this.save(); this.all(this.view()); await this.list(); await this.wake(); }
  // 열린 방 목록(D1 rooms). 공개 방이고 연결된 사람이 있을 때만 올린다. 바뀐 게 없으면 LIST마다 한 번만 다시 적는다
  async list() {
    const r = this.r, db = this.env.DB; if (!db) return;
    const on = r ? r.pl.filter(p => !p.left) : [], show = r && r.pub && on.some(p => !p.off);
    const s = show ? [(r.pl.find(p => p.i === r.host) || on[0]).nick || '손님', on.length, r.course, r.solo ? 1 : 0, r.parts ? 1 : 0, r.phase === 'race' ? 1 : 0] : null, k = JSON.stringify(s);
    if (k === this.put && (!s || Date.now() - this.putAt < LIST - 5000)) return;
    try {
      if (s) await db.prepare('INSERT INTO rooms (code, host, n, course, solo, parts, race, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8) ON CONFLICT(code) DO UPDATE SET host = ?2, n = ?3, course = ?4, solo = ?5, parts = ?6, race = ?7, at = ?8').bind(r.code, ...s, Date.now()).run();
      else await db.prepare('DELETE FROM rooms WHERE code = ?').bind(this.code || r?.code || '').run();
    } catch (e) { console.error('rooms', e); return; }
    this.put = k; this.putAt = Date.now();
  }
  // 다음에 깨어나야 할 때를 하나의 알람으로 맞춘다
  async wake() {
    const r = this.r, t = []; if (!r) return;
    if (r.phase === 'race') t.push(r.end); else for (const p of r.pl) if (p.off) t.push(p.off + GRACE);
    if (this.put && this.put !== 'null') t.push(this.putAt + LIST);
    if (t.length) await this.ctx.storage.setAlarm(Math.max(Date.now() + 50, Math.min(...t))); else await this.ctx.storage.deleteAlarm();
  }
  async alarm() {
    if (!this.r) return;
    if (this.r.phase === 'race' && Date.now() >= this.r.end - 20) await this.finish();
    const gone = this.r.pl.filter(p => this.r.phase === 'lobby' && p.off && Date.now() >= p.off + GRACE - 20);
    for (const p of gone) this.drop(p);
    if (!this.r.pl.length) return this.close();
    if (gone.length) await this.push(); else { await this.list(); await this.wake(); }
  }
  async close() { this.code = this.r?.code; this.r = null; await this.list(); await this.ctx.storage.deleteAll(); }
  drop(p) {
    const r = this.r; r.pl = r.pl.filter(x => x !== p);
    if (r.host === p.i && r.pl.length) r.host = (r.pl.find(x => !x.off) || r.pl[0]).i;
  }

  async fetch(req) {
    const u = new URL(req.url), code = u.searchParams.get('code'), key = u.searchParams.get('key'), make = u.searchParams.get('new') === '1';
    const [a, b] = Object.values(new WebSocketPair());
    const no = why => { b.accept(); b.send(JSON.stringify({ t: 'bye', why })); b.close(4000, why); return new Response(null, { status: 101, webSocket: a }); };
    if (make && this.r && !this.r.pl.some(p => p.key === key)) return no('taken');
    if (!this.r) { if (!make) return no('none'); this.r = { code, host: 0, course: 3, phase: 'lobby', n: 0, ban: [], pl: [], pub: u.searchParams.get('pub') === '1' }; }
    const r = this.r; if (r.ban.includes(key)) return no('kick');
    this.extra = await extraWords(this.env.DB);
    let p = r.pl.find(x => x.key === key); const c = crypto.randomUUID();
    if (p) { const old = this.sock(p.i); p.c = c; p.off = 0; if (old) { this.to(old, { t: 'bye', why: 'dup' }); old.close(4000, 'dup'); } }
    else {
      if (r.pl.length >= MAX) return no('full');
      const [x, y] = [0, 1].map(t => r.pl.filter(q => q.team === t).length);
      p = { i: r.n++, key, c, nick: '', team: x <= y ? 0 : 1, ready: false, kart: 'rudolph', color: 0, eq: '0000', off: 0, race: false }; r.pl.push(p);
      if (r.pl.length === 1) r.host = p.i;
    }
    const bad = this.look(p, { nick: u.searchParams.get('nick'), kart: u.searchParams.get('kart'), eq: u.searchParams.get('eq'), color: +u.searchParams.get('color') });
    this.ctx.acceptWebSocket(b, ['p' + p.i]); b.serializeAttachment({ i: p.i, c });
    this.to(b, { t: 'hi', i: p.i, now: Date.now() }); if (bad) this.to(b, { t: 'no', why: 'nick' }); await this.push();
    if (r.phase === 'race' && p.race && p.ms === null) this.to(b, this.go());
    return new Response(null, { status: 101, webSocket: a });
  }
  // 이름에 금지어나 사칭이 있으면 '손님'으로 두고 true를 돌려준다
  look(p, m) {
    let bad = false;
    if (m.nick !== undefined) { const n = cleanNick(m.nick); bad = !!n && !!badNick(n, this.extra || []); p.nick = (!bad && n) || (bad ? '손님' : p.nick) || '손님'; }
    if (KARTS.has(m.kart)) p.kart = m.kart;
    if (typeof m.eq === 'string' && /^[0-9a-z]{4}$/.test(m.eq)) p.eq = m.eq; // 끼운 파츠 (겉모습)
    if (Number.isInteger(m.color) && m.color >= 0 && m.color < 4) p.color = m.color;
    return bad;
  }
  go() { const r = this.r; return { t: 'go', at: r.at, now: Date.now(), course: r.course, parts: !!r.parts, solo: !!r.solo, pl: r.pl.filter(p => p.race).sort((a, b) => a.slot - b.slot).map(p => ({ i: p.i, nick: p.nick, team: p.team, kart: p.kart, color: p.color, eq: p.eq })) }; }
  why() {
    const on = this.r.pl.filter(p => !p.off);
    if (this.r.solo ? on.length < 2 : ![0, 1].every(t => on.some(p => p.team === t))) return this.r.solo ? 'two' : 'team';
    if (this.r.pl.some(p => p.off)) return 'off';
    if (on.some(p => p.i !== this.r.host && !p.ready)) return 'ready';
  }

  async webSocketMessage(ws, raw) {
    const p = this.who(ws), r = this.r; if (!p || typeof raw !== 'string' || raw.length > 400) return ws.close(4001, 'bad');
    // 한 사람이 1초에 40번 넘게 보내면 끊는다
    const now = Date.now(), q = this.rate.get(p.i) || [now, 0]; if (now - q[0] > 1000) { q[0] = now; q[1] = 0; } this.rate.set(p.i, q); if (++q[1] > 40) return ws.close(4002, 'fast');
    let m; try { m = JSON.parse(raw); } catch { return; } if (!m || typeof m !== 'object') return;
    const host = p.i === r.host, lobby = r.phase === 'lobby';
    switch (m.t) {
      case 'p': // 위치: 숫자만 받아 다른 사람에게 그대로
        if (r.phase !== 'race' || !p.race || !Array.isArray(m.d) || m.d.length !== 8 || !m.d.every(Number.isFinite)) return;
        this.last[p.i] = m.d[1]; return this.all({ t: 'p', i: p.i, d: m.d }, ws);
      case 'c': return this.to(ws, { t: 'c', a: m.a, now });
      case 'me': { // 내 계정(아이디와 키). 확인되면 이 방에서 받은 크레딧이 서버 지갑에 들어간다
        if (typeof m.id !== 'string' || !/^p-[0-9a-f]{16}$/.test(m.id) || typeof m.key !== 'string' || !/^[0-9a-f]{48}$/.test(m.key)) return;
        const db = this.env.DB; if (!db) return; if (p.pid === m.id) return this.to(ws, { t: 'me', ok: true });
        try {
          const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(m.key)))].map(b => b.toString(16).padStart(2, '0')).join('');
          const keys = async () => (await db.batch(['saves WHERE player_id', 'players WHERE id'].map(t => db.prepare(`SELECT key_hash FROM ${t} = ?`).bind(m.id)))).map(r => r.results[0]);
          let [a, b] = await keys();
          if (!a && !b) { // 처음 보는 아이디: 지갑(/api/wallet)과 같이 이 키로 게스트 계정을 만든다
            await db.prepare("INSERT INTO saves (player_id, key_hash, data, updated_at) VALUES (?, ?, '{}', ?) ON CONFLICT(player_id) DO NOTHING").bind(m.id, h, Date.now()).run(); [a, b] = await keys();
          }
          if (a && a.key_hash !== h || b && b.key_hash !== h) return this.to(ws, { t: 'no', why: 'me' });
          if (await banned(db, m.id)) { this.to(ws, { t: 'bye', why: 'ban' }); return ws.close(4000, 'ban'); }
          p.pid = m.id; await this.save(); return this.to(ws, { t: 'me', ok: true });
        } catch (e) { console.error('me', e); return; }
      }
      case 'fin': {
        if (r.phase !== 'race' || !p.race || p.ms !== null) return;
        // 지름길 없는 코스에서 평균 100 m/s보다 빠른 완주는 받지 않는다 (랭킹의 속도 검사와 같은 기준)
        const real = now - r.at, id = IDS[r.course]; if (real < minMs(id) * (SHORTCUT.has(id) ? 1 : SUS)) return;
        // 폰이 잰 시간을 쓰되, 서버가 본 시간과 크게 다르면 서버 시간을 쓴다
        const ms = Number.isFinite(m.ms) && m.ms >= minMs(id) && Math.abs(real - m.ms) < 2500 ? Math.round(m.ms) : real;
        const first = !r.pl.some(x => x.race && x.ms !== null); p.ms = ms; if (first) r.end = Math.min(r.end, now + LAST);
        this.all({ t: 'fin', i: p.i, ms, end: r.end }); await this.save();
        if (r.pl.every(x => !x.race || x.ms !== null || x.off)) await this.finish(); else await this.wake(); return;
      }
      case 'chat': { // 저장하지 않고 지금 방에 있는 사람에게만 보낸다. 5초에 5번까지
        const x = clean(m.x, 60); if (!x) return;
        if (badText(x, this.extra = await extraWords(this.env.DB))) return this.to(ws, { t: 'no', why: 'word' });
        const t = (this.talk.get(p.i) || []).filter(v => now - v < 5000); if (t.length >= 5) return this.to(ws, { t: 'no', why: 'chat' });
        t.push(now); this.talk.set(p.i, t); return this.all({ t: 'chat', i: p.i, nick: p.nick, team: p.team, x });
      }
      case 'look': this.extra = await extraWords(this.env.DB); if (this.look(p, m)) this.to(ws, { t: 'no', why: 'nick' }); return this.push();
      case 'ready': if (!lobby) return; p.ready = !!m.on; return this.push();
      case 'team': if (!lobby || p.ready || r.solo) return; p.team = 1 - p.team; return this.push();
      case 'course': if (!host || !lobby || !IDS[m.n]) return; r.course = m.n; return this.push();
      case 'parts': if (!host || !lobby) return; r.parts = !!m.on; return this.push();
      case 'solo': if (!host || !lobby) return; r.solo = !!m.on; for (const x of r.pl) x.ready = false; return this.push();
      case 'pub': if (!host) return; r.pub = !!m.on; return this.push(); // 열린 방 목록에 보일지
      case 'kick': { const x = host && lobby && r.pl.find(y => y.i === m.i && y !== p); if (!x) return; r.ban.push(x.key); this.drop(x); const w = this.sock(x.i); if (w) { this.to(w, { t: 'bye', why: 'kick' }); w.close(4000, 'kick'); } return this.push(); }
      case 'leave':
        ws.close(1000, 'leave');
        // 달리다 나가면 미완주로 남겨 상대 팀이 크레딧을 잃지 않게 한다
        if (r.phase === 'race' && p.race) { p.off = now; p.left = true; p.key = ''; p.c = ''; if (r.host === p.i) r.host = (r.pl.find(x => !x.off) || p).i; if (r.pl.every(x => !x.race || x.ms !== null || x.off)) await this.finish(); }
        else this.drop(p);
        return this.r.pl.length ? this.push() : this.close();
      case 'start': {
        if (!host || !lobby) return; const e = this.why(); if (e) return this.to(ws, { t: 'no', why: e });
        // 출발 자리는 매번 섞되 팀전은 두 팀이 번갈아 선다. 개인전은 모두 한 줄에서 섞는다
        const mix = t => r.pl.filter(x => t < 0 || x.team === t).map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
        let [a, b] = r.solo ? [mix(-1), []] : [mix(0), mix(1)]; if (Math.random() < .5) [a, b] = [b, a]; let s = 0; while (a.length || b.length) { for (const l of [a, b]) if (l.length) l.shift().slot = s++; }
        r.phase = 'race'; r.at = now + LEAD; r.end = r.at + LIMIT; this.last = {}; for (const x of r.pl) { x.race = true; x.ms = null; x.ready = false; }
        await this.save(); this.all(this.go()); await this.list(); return this.wake();
      }
    }
  }
  // 크레딧을 서버 지갑에 넣는다. 한 판에 한 사람 한 번(같은 계정으로 두 창을 열어도), 하루 RACE_DAY까지, 차단된 사람은 0.
  // 실제로 들어간 만큼을 row.got에 적는다 (계정이 확인되지 않은 사람은 0). 처음 완주한 계정은 환영 선물(WELCOME)도 한 번 받고 row.wel에 적는다
  async pay(rows, pl) {
    const db = this.env.DB, now = Date.now(), day = dayOf(now), ref = this.r.code + ':' + this.r.at, pid = new Map(pl.map(p => [p.i, p.pid]));
    for (const x of rows) { x.got = 0; x.wel = 0; }
    const due = rows.filter(x => x.cr > 0 && pid.get(x.i)); if (!db || !due.length) return;
    try {
      await db.batch(due.map(x => db.prepare(`INSERT OR IGNORE INTO wallet (player_id, kind, ref, amount, day, at)
        SELECT ?1, 'race', ?2, MIN(?3, ?4 - t), ?5, ?6 FROM (SELECT COALESCE(SUM(amount), 0) AS t FROM wallet WHERE player_id = ?1 AND kind = 'race' AND day = ?5)
        WHERE ?4 - t > 0 AND NOT EXISTS (SELECT 1 FROM bans WHERE player_id = ?1 AND (until = 0 OR until > ?6))`).bind(pid.get(x.i), ref, x.cr, RACE_DAY, day, now)));
      const { results } = await db.prepare("SELECT player_id, amount FROM wallet WHERE kind = 'race' AND ref = ?").bind(ref).all(), got = new Map(results.map(r => [r.player_id, r.amount]));
      const seen = new Set(), one = due.filter(x => { const id = pid.get(x.i); if (seen.has(id)) return false; seen.add(id); x.got = got.get(id) || 0; return true; });
      const w = await db.batch(one.map(x => db.prepare(`INSERT OR IGNORE INTO wallet (player_id, kind, ref, amount, day, at) SELECT ?1, 'wel', 'launch', ?2, ?3, ?4
        WHERE NOT EXISTS (SELECT 1 FROM bans WHERE player_id = ?1 AND (until = 0 OR until > ?4))`).bind(pid.get(x.i), WELCOME, day, now)));
      one.forEach((x, k) => { if (w[k].meta.changes) x.wel = WELCOME; });
    } catch (e) { console.error('pay', e); }
    // 테스터 감사 크레딧: 완주한 테스터에게 하루 한 번. 모두에게 가는 결과(rows)에는 적지 않고 본인에게만 따로 알린다
    try {
      const ids = new Map(); for (const x of due) if (!ids.has(pid.get(x.i))) ids.set(pid.get(x.i), x.i);
      const { results } = await db.prepare(`SELECT player_id AS id FROM testers WHERE player_id IN (${[...ids].map(() => '?').join(',')})`).bind(...ids.keys()).all(); if (!results.length) return;
      const w = await db.batch(results.flatMap(r => testerPay(db, r.id, now)));
      results.forEach((r, k) => { const s = w[k * 2].meta.changes && this.sock(ids.get(r.id)); if (s) this.to(s, { t: 'tst', cr: TEST_CR, all: w[k * 2 + 1].meta.changes ? TEST_ALL : 0 }); });
    } catch (e) { console.error('tester', e); }
  }
  async finish() {
    const r = this.r, pl = r.pl.filter(p => p.race), j = judge(pl.map(p => ({ i: p.i, nick: p.nick, team: p.team, kart: p.kart, ms: p.ms, s: this.last[p.i] || 0 })), !!r.solo);
    await this.pay(j.rows, pl);
    for (const p of r.pl.filter(p => p.left)) this.drop(p);
    r.phase = 'lobby'; for (const p of r.pl) { p.race = false; p.ms = null; p.ready = false; }
    await this.save(); this.all({ t: 'end', ...j }); this.all(this.view()); await this.list(); await this.wake();
  }
  async gone(ws) {
    const p = this.who(ws); if (!p) return; p.off = Date.now(); p.ready = false;
    if (this.r.phase === 'race' && this.r.pl.every(x => !x.race || x.ms !== null || x.off) && this.r.pl.some(x => !x.off)) await this.finish();
    await this.push();
  }
  webSocketClose(ws, code) { try { ws.close(code === 1005 || code === 1006 ? 1000 : code); } catch { } return this.gone(ws); }
  webSocketError(ws) { return this.gone(ws); }
}
