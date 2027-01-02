// 배포된 사이트 점검: HTTPS 인증서, 보안 헤더, 게임 파일, 랭킹 API.  node scripts/verify.mjs <host> [version]
import tls from 'node:tls';
// 새 버전이 퍼지는 순간의 요청은 답이 안 올 수 있다. 오래 기다리지 말고 다시 시도한다
const net = globalThis.fetch, fetch = (u, o = {}) => net(u, { ...o, signal: AbortSignal.timeout(10000) });
const [host, version] = process.argv.slice(2);
if (!host) { console.error('사용법: node scripts/verify.mjs <host> [version]'); process.exit(1); }
const cert = () => new Promise((ok, no) => {
  const s = tls.connect({ host, port: 443, servername: host, timeout: 10000 }, () => { const c = s.getPeerCertificate(), p = s.getProtocol(); s.end(); ok({ c, p }); }); // 신뢰할 수 없는 인증서면 여기서 실패한다
  s.on('error', no); s.on('timeout', () => s.destroy(new Error('TLS timeout')));
});
// 팀전: 다른 사이트(CROSS_ORIGIN, itch.io)에서 온 두 사람이 실제 서버에서 방을 만들고, 준비하고, 출발해서, 위치를 주고받는지 본다
async function room() {
  const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
  const site = process.env.CROSS_ORIGIN || `https://${host}`, code = [...crypto.getRandomValues(new Uint8Array(5))].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
  const join = (nick, make) => new Promise((ok, no) => {
    const late = setTimeout(() => no(new Error('팀전 연결 시간 초과')), 10000);
    const ws = new WebSocket(`wss://${host}/api/room?code=${code}&key=${hex(16)}&nick=${nick}&kart=bunny&color=0${make}`, { headers: { origin: site } }), q = [], w = new Set();
    const until = f => new Promise((ok, no) => { const go = () => { const k = q.findIndex(f); if (k >= 0) { w.delete(go); clearTimeout(t); ok(q.splice(0, k + 1).at(-1)); } }, t = setTimeout(() => no(new Error('팀전 응답이 없습니다: ' + f)), 10000); w.add(go); go(); });
    ws.onmessage = e => { q.push(JSON.parse(e.data)); for (const f of w) f(); }; ws.onerror = () => no(new Error('팀전 연결 실패')); ws.onopen = () => clearTimeout(late) || ok({ until, say: m => ws.send(JSON.stringify(m)) });
  });
  const a = await join('a', '&new=1'); await a.until(m => m.t === 'room'); const b = await join('b', ''); await a.until(m => m.t === 'room' && m.pl.length === 2);
  const lag = []; for (let i = 0; i < 5; i++) { const t = performance.now(); a.say({ t: 'c', a: i }); await a.until(m => m.t === 'c' && m.a === i); lag.push(performance.now() - t); }
  b.say({ t: 'ready', on: true }); await a.until(m => m.t === 'room' && m.pl.some(p => p.ready)); a.say({ t: 'start' }); await b.until(m => m.t === 'go');
  a.say({ t: 'p', d: [1, 42, 0, 9, 9, 0, 0, 0] }); if ((await b.until(m => m.t === 'p')).d[1] !== 42) throw new Error('위치가 다릅니다');
  a.say({ t: 'leave' }); b.say({ t: 'leave' }); await new Promise(r => setTimeout(r, 300));
  const cors = (await fetch(`https://${host}/api/scores`, { headers: { origin: site } })).headers.get('access-control-allow-origin'); if (process.env.CROSS_ORIGIN && cors !== site) throw new Error(`${site}에서 랭킹을 읽을 수 없습니다`);
  return `팀전 정상 (${site}에서 접속, 왕복 ${Math.round(lag.sort((x, y) => x - y)[2])}ms)`;
}
async function check() {
  const { c, p } = await cert(), days = Math.floor((new Date(c.valid_to) - Date.now()) / 864e5);
  if (days < 10) throw new Error(`인증서가 ${days}일 뒤 만료됩니다`);
  const get = async path => { const r = await fetch(`https://${host}${path}`); if (!r.ok) throw new Error(`${path} → ${r.status}`); return r; };
  const page = await get('/'), html = await page.text();
  if (!html.includes('Pocket Rush')) throw new Error('첫 화면이 다릅니다');
  for (const h of ['strict-transport-security', 'content-security-policy', 'x-content-type-options']) if (!page.headers.get(h)) throw new Error(`헤더 없음: ${h}`);
  await get('/' + html.match(/game\.js\?v=\w+/)[0]); await get('/vendor/three-0.147.0.min.js');
  const health = await (await get('/api/health')).json();
  if (version && health.version !== version) throw new Error(`아직 이전 버전입니다: ${health.version}`);
  if (!Array.isArray((await (await get('/api/scores')).json()).rows)) throw new Error('랭킹 응답이 이상합니다');
  const team = await room();
  console.log(`정상: https://${host} | ${p}, 발급자 ${c.issuer.O || c.issuer.CN}, 만료까지 ${days}일 | 버전 ${health.version} | ${team}`);
}
for (let i = 1; ; i++) try { await check(); break; } catch (e) { // 새 주소는 인증서와 DNS가 퍼지는 데 몇 분 걸릴 수 있다
  const max = Number(process.env.TRIES || 20); console.log(`[${i}/${max}] ${e.message}`);
  if (i >= max) process.exit(1); await new Promise(r => setTimeout(r, 15000));
}
