// web/ 를 dist/ 로 복사하면서 사이트 주소와 스크립트 해시를 채운다
import { createHash } from 'node:crypto';
import { cpSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
const origin = (process.env.SITE_ORIGIN || 'http://localhost:8787').replace(/\/$/, '');
rmSync('dist', { recursive: true, force: true });
cpSync('web', 'dist', { recursive: true });
const hashOf = f => createHash('sha256').update(readFileSync(f)).digest('hex').slice(0, 10), hash = hashOf('web/game.js');
writeFileSync('dist/index.html', readFileSync('web/index.html', 'utf8').replaceAll('%ORIGIN%', origin).replaceAll('%HASH%', hash).replaceAll('%I18N%', hashOf('web/i18n.js')).replaceAll('%API%', process.env.RACE_API || '/api').replaceAll('%SHARE%', process.env.SHARE_URL || '').replaceAll('%CONTACT%', /^(https:\/\/|mailto:)[^"<>\s]+$/.test(process.env.CONTACT_URL || '') ? process.env.CONTACT_URL : ''));
// 개인정보처리방침: 연락처(CONTACT_URL)를 채운다. 없으면 게임 페이지 댓글로 안내한다
{ const c = /^(https:\/\/|mailto:)[^"<>\s]+$/.test(process.env.CONTACT_URL || '') ? process.env.CONTACT_URL : '';
  const t = c.replace(/^mailto:/, '').replace(/&/g, '&amp;');
  writeFileSync('dist/privacy.html', readFileSync('web/privacy.html', 'utf8').replace('<p id="c">문의: <a href="%CONTACT%">%CONTACT_TEXT%</a></p>', c ? `<p id="c">문의: <a href="${c.replace(/&/g, '&amp;')}">${t}</a></p>` : '<p id="c">문의: 게임을 올린 페이지(itch.io, Play 스토어)의 개발자 연락처나 댓글</p>')); }
// 운영자 페이지는 서버(Worker)와 같은 주소에서만 돈다. itch.io용 빌드에는 넣지 않는다
if ((process.env.RACE_API || '/api') !== '/api') for (const f of ['admin.html', 'admin.js']) rmSync('dist/' + f, { force: true });
// 서비스 워커(앱 설치): 담아 둘 파일 이름과, 게임 파일이 하나라도 바뀌면 달라지는 버전 값을 채운다
const all = d => readdirSync(d).sort().flatMap(f => statSync(d + '/' + f).isDirectory() ? all(d + '/' + f) : [d + '/' + f]);
const swv = createHash('sha256'); for (const f of all('dist')) if (f !== 'dist/sw.js') swv.update(f).update(readFileSync(f)); swv.update(readFileSync('web/sw.js'));
writeFileSync('dist/sw.js', readFileSync('web/sw.js', 'utf8').replaceAll('%SWV%', swv.digest('hex').slice(0, 12)).replaceAll('%HASH%', hash).replaceAll('%I18N%', hashOf('web/i18n.js')));
console.log(`built dist/ for ${origin} (game.js ${hash})`);
