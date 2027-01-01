// web/ 를 dist/ 로 복사하면서 사이트 주소와 스크립트 해시를 채운다
import { createHash } from 'node:crypto';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const origin = (process.env.SITE_ORIGIN || 'http://localhost:8787').replace(/\/$/, '');
rmSync('dist', { recursive: true, force: true });
cpSync('web', 'dist', { recursive: true });
const hashOf = f => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 10), hash = hashOf('web/game.js');
writeFileSync('dist/index.html', readFileSync('web/index.html', 'utf8').replaceAll('%ORIGIN%', origin).replaceAll('%HASH%', hash).replaceAll('%I18N%', hashOf('web/i18n.js')).replaceAll('%API%', process.env.RACE_API || '/api').replaceAll('%SHARE%', process.env.SHARE_URL || '').replaceAll('%CONTACT%', /^(https:\/\/|mailto:)[^"<>\s]+$/.test(process.env.CONTACT_URL || '') ? process.env.CONTACT_URL : ''));
// 운영자 페이지는 서버(Worker)와 같은 주소에서만 돈다. GitHub Pages와 itch.io용 빌드에는 넣지 않는다
if ((process.env.RACE_API || '/api') !== '/api') for (const f of ['admin.html', 'admin.js']) rmSync('dist/' + f, { force: true });
console.log(`built dist/ for ${origin} (game.js ${hash})`);
