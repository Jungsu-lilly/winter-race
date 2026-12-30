// 배포 전에 Cloudflare 쪽 준비를 끝낸다: workers.dev 주소 확인, D1 생성, 배포용 설정 작성.
// 여러 번 실행해도 결과가 같다.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
const { CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: acc, CUSTOM_DOMAIN, WORKERS_SUBDOMAIN, GITHUB_REPOSITORY_OWNER, GITHUB_SHA, GITHUB_OUTPUT } = process.env;
if (!token || !acc) { console.error('CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID가 필요합니다.'); process.exit(1); }
async function cf(method, path, body) {
  const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${acc}${path}`, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (r.ok && j.success) return j.result;
  const e = new Error(`${method} ${path}: ${r.status} ${JSON.stringify(j.errors || [])}`); e.status = r.status; throw e;
}
const cfg = JSON.parse(readFileSync('wrangler.jsonc', 'utf8').replace(/^\s*\/\/.*$/gm, ''));

// 1. HTTPS 주소. 기본은 <Worker 이름>.<계정>.workers.dev, 도메인이 있으면 CUSTOM_DOMAIN
const domain = (CUSTOM_DOMAIN || '').trim().toLowerCase();
let host;
if (domain) {
  if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(domain)) throw new Error('CUSTOM_DOMAIN 형식이 올바르지 않습니다: ' + domain);
  cfg.routes = [{ pattern: domain, custom_domain: true }]; // DNS 레코드와 인증서를 Cloudflare가 만든다
  cfg.workers_dev = false; host = domain;
} else {
  const cur = await cf('GET', '/workers/subdomain').catch(e => { if (e.status === 404) return null; throw e; });
  let sub = cur?.subdomain;
  if (!sub) {
    sub = (WORKERS_SUBDOMAIN || GITHUB_REPOSITORY_OWNER || '').toLowerCase().replace(/[^a-z0-9-]/g, '-');
    console.log(`workers.dev 주소가 아직 없어 "${sub}"로 등록합니다.`);
    sub = (await cf('PUT', '/workers/subdomain', { subdomain: sub })).subdomain;
  }
  host = `${cfg.name}.${sub}.workers.dev`;
}

// 2. 랭킹 DB
const db = cfg.d1_databases[0];
const found = (await cf('GET', `/d1/database?name=${db.database_name}`)).find(d => d.name === db.database_name) || await cf('POST', '/d1/database', { name: db.database_name });
db.database_id = found.uuid;
// GitHub Pages로 연 게임도 이 서버의 랭킹과 팀전을 쓴다
cfg.vars = { VERSION: (GITHUB_SHA || 'manual').slice(0, 7), ALLOW_ORIGIN: GITHUB_REPOSITORY_OWNER ? `https://${GITHUB_REPOSITORY_OWNER.toLowerCase()}.github.io` : '' };
delete cfg.$schema;
writeFileSync('wrangler.deploy.json', JSON.stringify(cfg, null, 2));
if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `host=${host}\norigin=https://${host}\n`);
console.log(`준비 완료: https://${host}`);
