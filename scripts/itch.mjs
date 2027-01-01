// itch.io에 올릴 HTML5 파일을 만든다: itch-dist/ (그대로 압축하면 업로드 파일) 와 itch/winter-race-itch.zip
// RACE_API=https://<서버 주소>/api 가 필요하다. SHARE_URL에 itch.io 게임 페이지 주소를 주면 공유·초대 링크가 그 페이지로 간다.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
const api = (process.env.RACE_API || '').trim();
if (!/^https:\/\/[^/]+\/api$/.test(api) && api !== 'off') { console.error('RACE_API를 https://.../api 형식으로 주세요 (혼자 달리기만: off).'); process.exit(1); }
execFileSync(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit', env: { ...process.env, RACE_API: api, SITE_ORIGIN: process.env.SITE_ORIGIN || api.replace(/\/api$/, '') } });
rmSync('itch-dist', { recursive: true, force: true });
cpSync('dist', 'itch-dist', { recursive: true });
for (const f of ['_headers', '404.html', 'sw.js']) rmSync('itch-dist/' + f, { force: true }); // Cloudflare 전용 파일과 서비스 워커(iframe 안에서는 앱 설치를 하지 않는다)
let n = 0, size = 0; const walk = d => { for (const f of readdirSync(d)) { const p = d + '/' + f; if (statSync(p).isDirectory()) walk(p); else { n++; size += statSync(p).size } } };
walk('itch-dist');
if (n > 1000 || size > 500e6) { console.error(`itch.io 한도 초과: 파일 ${n}개, ${size} 바이트`); process.exit(1); }
mkdirSync('itch', { recursive: true }); rmSync('itch/winter-race-itch.zip', { force: true });
try { execFileSync('zip', ['-qr', '../itch/winter-race-itch.zip', '.'], { cwd: 'itch-dist', stdio: 'inherit' }); console.log(`itch/winter-race-itch.zip 완성 (파일 ${n}개, ${(size / 1e6).toFixed(1)} MB)`); }
catch (e) { console.log(`zip 명령이 없어 itch-dist/ 폴더만 만들었어요. 폴더 안의 파일을 압축해서 올리세요. (파일 ${n}개)`); }
