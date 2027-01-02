// 배포 전에 Cloudflare 쪽 준비를 끝낸다: workers.dev 주소 확인, D1 생성, 배포용 설정 작성.
// 여러 번 실행해도 결과가 같다.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
const { CLOUDFLARE_API_TOKEN, ACCOUNT_HINT, CUSTOM_DOMAIN, WORKERS_SUBDOMAIN, GITHUB_REPOSITORY_OWNER, GITHUB_SHA, GITHUB_OUTPUT, GITHUB_ENV } = process.env;
const token = (CLOUDFLARE_API_TOKEN || '').trim(); let acc = '';
if (!token) { console.error('CLOUDFLARE_API_TOKEN이 필요합니다.'); process.exit(1); }
async function cf(method, path, body) {
  const r = await fetch(`https://api.cloudflare.com/client/v4${acc && '/accounts/' + acc}${path}`, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (r.ok && j.success) return j.result;
  const e = new Error(`${method} ${path}: ${r.status} ${JSON.stringify(j.errors || [])}`); e.status = r.status; throw e;
}
const cfg = JSON.parse(readFileSync('wrangler.jsonc', 'utf8').replace(/^\s*\/\/.*$/gm, ''));

// 0. 계정. 토큰으로 볼 수 있는 계정에서 고르고, 여러 개일 때만 CLOUDFLARE_ACCOUNT_ID로 정한다
const list = await cf('GET', '/accounts?per_page=50'), hint = (ACCOUNT_HINT || '').toLowerCase().match(/[0-9a-f]{32}/)?.[0];
const mine = list.find(a => a.id === hint) || (list.length === 1 ? list[0] : null);
if (!mine) { console.error(list.length ? `계정이 ${list.length}개라 CLOUDFLARE_ACCOUNT_ID로 하나를 정해야 합니다.` : '이 토큰으로 볼 수 있는 계정이 없습니다. 토큰의 Account policy에서 계정을 골랐는지 확인하세요.'); process.exit(1); }
acc = mine.id; if (GITHUB_ENV) { console.log('::add-mask::' + acc); appendFileSync(GITHUB_ENV, `CLOUDFLARE_ACCOUNT_ID=${acc}\n`); }
if (hint !== acc) console.log('CLOUDFLARE_ACCOUNT_ID가 없거나 맞지 않아, 토큰의 계정을 씁니다.');

// 1. HTTPS 주소. 기본은 <Worker 이름>.<계정>.workers.dev, 도메인이 있으면 CUSTOM_DOMAIN
const domain = (CUSTOM_DOMAIN || '').trim().toLowerCase();
let host, old = '';
if (domain) {
  if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(domain)) throw new Error('CUSTOM_DOMAIN 형식이 올바르지 않습니다: ' + domain);
  cfg.routes = [{ pattern: domain, custom_domain: true }]; // DNS 레코드와 인증서를 Cloudflare가 만든다
  host = domain;
  // workers.dev 주소는 켜 둔다: 예전 주소로 온 사람을 게임이 새 주소로 보내고, 예전 itch.io 파일이 쓰는 API도 계속 받는다
  const cur = await cf('GET', '/workers/subdomain').catch(() => null);
  if (cur?.subdomain) old = `${cfg.name}.${cur.subdomain}.workers.dev`; else cfg.workers_dev = false;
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
// itch.io(게임 파일을 itch 전용 주소의 iframe에서 연다)에서 연 게임도 이 서버의 랭킹과 팀전을 쓴다.
// itch.io 주소가 바뀌면 저장소 변수 EXTRA_ORIGINS에 쉼표로 적는다.
const ITCH = ['https://html-classic.itch.zone', 'https://v6p9d9t4.ssl.hwcdn.net'];
const extra = (process.env.EXTRA_ORIGINS || '').split(',').map(s => s.trim().replace(/\/$/, '')).filter(s => /^https:\/\/[a-z0-9.-]+$/i.test(s));
const origins = [...ITCH, ...extra].filter(Boolean);
// Play 스토어 앱(TWA): /.well-known/assetlinks.json 에 넣을 앱 이름과 서명 키 지문(SHA-256). 지문은 저장소 변수 ANDROID_SHA256(Play 앱 서명 키)과
// 배포 단계가 업로드 키 시크릿에서 읽은 값(ANDROID_UPLOAD_SHA256)을 합친다
const fps = [process.env.ANDROID_SHA256, process.env.ANDROID_UPLOAD_SHA256].join(',').split(',').map(s => s.trim().toUpperCase()).filter(s => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(s));
cfg.vars = { VERSION: (GITHUB_SHA || 'manual').slice(0, 7), ALLOW_ORIGIN: [...new Set(origins)].join(','), ANDROID_APP_ID: (process.env.ANDROID_APP_ID || 'com.jungsulilly.pocketrush').trim(), ANDROID_SHA256: [...new Set(fps)].join(',') };
if (fps.length) console.log(`안드로이드 앱 연결 지문 ${new Set(fps).size}개`);
delete cfg.$schema;
writeFileSync('wrangler.deploy.json', JSON.stringify(cfg, null, 2));
if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `host=${host}\norigin=https://${host}\nold=${old}\n`);
console.log(`준비 완료: https://${host}`);
