// 배포된 사이트 점검: HTTPS 인증서, 보안 헤더, 게임 파일, 랭킹 API.  node scripts/verify.mjs <host> [version]
import tls from 'node:tls';
const [host, version] = process.argv.slice(2);
if (!host) { console.error('사용법: node scripts/verify.mjs <host> [version]'); process.exit(1); }
const cert = () => new Promise((ok, no) => {
  const s = tls.connect({ host, port: 443, servername: host, timeout: 10000 }, () => { const c = s.getPeerCertificate(), p = s.getProtocol(); s.end(); ok({ c, p }); }); // 신뢰할 수 없는 인증서면 여기서 실패한다
  s.on('error', no); s.on('timeout', () => s.destroy(new Error('TLS timeout')));
});
async function check() {
  const { c, p } = await cert(), days = Math.floor((new Date(c.valid_to) - Date.now()) / 864e5);
  if (days < 10) throw new Error(`인증서가 ${days}일 뒤 만료됩니다`);
  const get = async path => { const r = await fetch(`https://${host}${path}`); if (!r.ok) throw new Error(`${path} → ${r.status}`); return r; };
  const page = await get('/'), html = await page.text();
  if (!html.includes('겨울질주')) throw new Error('첫 화면이 다릅니다');
  for (const h of ['strict-transport-security', 'content-security-policy', 'x-content-type-options']) if (!page.headers.get(h)) throw new Error(`헤더 없음: ${h}`);
  await get('/' + html.match(/game\.js\?v=\w+/)[0]); await get('/vendor/three-0.147.0.min.js');
  const health = await (await get('/api/health')).json();
  if (version && health.version !== version) throw new Error(`아직 이전 버전입니다: ${health.version}`);
  if (!Array.isArray((await (await get('/api/scores')).json()).rows)) throw new Error('랭킹 응답이 이상합니다');
  if ((await fetch(`https://${host}/api/room`)).status !== 426) throw new Error('팀전 서버가 응답하지 않습니다');
  console.log(`정상: https://${host} | ${p}, 발급자 ${c.issuer.O || c.issuer.CN}, 만료까지 ${days}일 | 버전 ${health.version}`);
}
for (let i = 1; ; i++) try { await check(); break; } catch (e) { // 새 주소는 인증서와 DNS가 퍼지는 데 몇 분 걸릴 수 있다
  const max = Number(process.env.TRIES || 20); console.log(`[${i}/${max}] ${e.message}`);
  if (i >= max) process.exit(1); await new Promise(r => setTimeout(r, 15000));
}
