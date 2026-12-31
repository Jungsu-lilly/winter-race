// web/ 를 dist/ 로 복사하면서 사이트 주소와 스크립트 해시를 채운다
import { createHash } from 'node:crypto';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const origin = (process.env.SITE_ORIGIN || 'http://localhost:8787').replace(/\/$/, '');
rmSync('dist', { recursive: true, force: true });
cpSync('web', 'dist', { recursive: true });
const hash = createHash('sha256').update(readFileSync('web/game.js')).digest('hex').slice(0, 10);
writeFileSync('dist/index.html', readFileSync('web/index.html', 'utf8').replaceAll('%ORIGIN%', origin).replaceAll('%HASH%', hash).replaceAll('%API%', process.env.RACE_API || '/api').replaceAll('%SHARE%', process.env.SHARE_URL || ''));
console.log(`built dist/ for ${origin} (game.js ${hash})`);
