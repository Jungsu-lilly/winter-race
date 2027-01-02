// 운영자 도구. 서버에 ADMIN_TOKEN 비밀 값을 넣어 둔 뒤 같은 값으로 실행한다 (README '운영: 닉네임 필터와 차단' 절).
//   RACE_API=https://pocketrush.app/api ADMIN_TOKEN=... node scripts/admin.mjs <명령>
//   list                      최근 차단과 보류된 기록
//   find <이름>               이름으로 아이디 찾기
//   ban <아이디> <이유> [일수]  차단 (일수가 없으면 풀 때까지)
//   unban <아이디>
//   ok <아이디> [코스]          보류된 기록을 랭킹에 올리기
//   drop <아이디> [코스]        보류된 기록과 랭킹 기록 지우기
//   word <말> / unword <말> / words   금지어
//   wallet <아이디>             크레딧, 산 물건, 최근 50줄
//   credit <아이디> <크레딧> [이유]  크레딧 더하기(음수면 빼기, 한 번에 20,000까지)
//   testers                   테스터 코드와 설정, 테스터 목록
//   tester-code               새 테스터 코드 만들기 (전 코드는 못 쓴다)
//   tester-set open|pay on|off   코드로 새 테스터 받기 / 감사 크레딧 주기 켜고 끄기,  tester-set cap <인원>
//   tester-add <아이디> / tester-del <아이디>
//   log                       최근 운영자 기록 100줄
// 아이디 자리에는 게임 '내 차고'의 계정 번호 16자리를 그대로 넣어도 된다. 브라우저에서는 서버 주소/admin.html 운영자 페이지를 써도 된다
const { RACE_API, ADMIN_TOKEN } = process.env, [cmd, a, b, c] = process.argv.slice(2);
if (!RACE_API || !ADMIN_TOKEN || !cmd) { console.error('사용법: RACE_API=.../api ADMIN_TOKEN=... node scripts/admin.mjs list|find|ban|unban|ok|drop|word|unword|words|wallet|credit|testers|tester-code|tester-set|tester-add|tester-del|log'); process.exit(2); }
const body = { list: {}, words: {}, log: {}, find: { nick: a }, ban: { id: a, why: b, days: c && Number(c) }, unban: { id: a }, ok: { id: a, course: b }, drop: { id: a, course: b }, word: { word: a }, unword: { word: a }, wallet: { id: a }, credit: { id: a, amount: b && Number(b), why: c }, testers: {}, 'tester-code': { op: 'tester-set', code: true },
  'tester-set': a === 'cap' ? { cap: Number(b) } : ['open', 'pay'].includes(a) && ['on', 'off'].includes(b) ? { [a]: b === 'on' } : undefined, 'tester-add': { id: a }, 'tester-del': { id: a } }[cmd];
if (!body) { console.error('모르는 명령: ' + cmd); process.exit(2); }
const r = await fetch(RACE_API.replace(/\/$/, '') + '/admin', { method: 'POST', headers: { authorization: 'Bearer ' + ADMIN_TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ op: cmd, ...body }) });
const j = await r.json().catch(() => ({}));
const when = t => t ? new Date(t).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }) : '풀 때까지';
if (!r.ok) { console.error(r.status, j.error || '', r.status === 404 ? '(서버에 ADMIN_TOKEN이 없거나 16자보다 짧습니다)' : ''); process.exit(1); }
if (cmd === 'list') {
  console.log(`차단 ${j.bans.length}명`); for (const x of j.bans) console.log(`  ${x.id}  ${x.nick ?? ''}  ${x.why}  ~${when(x.until)}`);
  console.log(`보류된 기록 ${j.held.length}개`); for (const x of j.held) console.log(`  ${x.id}  ${x.nick ?? ''}  ${x.course}  ${(x.ms / 1000).toFixed(2)}초 (1등 ${x.top ? (x.top / 1000).toFixed(2) + '초' : '없음'})  ${x.why === 'speed' ? '불가능한 속도' : '1등보다 크게 빠름'}  ${when(x.at)}`);
} else console.log(JSON.stringify(j, null, 2));
