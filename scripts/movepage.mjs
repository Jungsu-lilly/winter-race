// 예전 GitHub Pages 주소(…github.io/winter-race/)에 올리는 기록 옮기기 페이지. 게임이 아니다.
// 그 주소의 브라우저 저장소에 남은 기록(계정 번호·키, 기록, 기기에만 있던 크레딧, 복구 코드)을 새 주소로 들고 간다.
// 서버를 부르지 않는다: 기록을 주소 뒤(#take=, 서버로 가지 않는다)에 붙여 새 주소로 보내고, 새 주소의 게임이 그 계정을 불러온다.
//   TARGET=https://pocketrush.app node scripts/movepage.mjs  → dist-move/
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
const target = (process.env.TARGET || 'https://pocketrush.app').replace(/\/$/, '');
if (!/^https:\/\/[a-z0-9.-]+$/.test(target)) { console.error('TARGET은 https://도메인 형식이어야 합니다.'); process.exit(1); }
const host = target.replace(/^https:\/\//, '');
const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>Pocket Rush 주소가 바뀌었어요</title>
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<style>
:root{color-scheme:dark;color-scheme:only dark}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#24124f;color:#fff;font:500 17px/1.5 "Apple SD Gothic Neo","Noto Sans KR",sans-serif;text-align:center}
main{max-width:460px;padding:28px 22px}h1{font-size:24px;margin:0 0 10px}p{margin:10px 0;color:#e7defa}
.code{font:800 30px/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:2px;background:#0000004d;border-radius:14px;padding:16px 10px;margin:14px 0 8px;user-select:all;word-break:break-all}
a.go,button{display:block;width:100%;box-sizing:border-box;border:0;border-radius:14px;padding:16px;margin:12px 0;font:inherit;font-weight:800;cursor:pointer;text-decoration:none}
a.go{background:#ff3b4e;color:#fff}button{background:#ffffff26;color:#fff}.s{font-size:14px;color:#cbbbef}[hidden]{display:none!important}
</style>
</head>
<body>
<main>
<h1>게임 주소가 ${host}으로 바뀌었어요</h1>
<div id="has" hidden>
  <p>이 브라우저에 남아 있던 기록을 찾았어요. 아래 버튼을 누르면 크레딧과 차, 파츠, 기록을 가지고 새 주소로 가요.</p>
  <a class="go" id="go" href="${target}/">내 기록 가지고 ${host}으로 가기</a>
  <div id="ac" hidden>
    <p>이 계정의 복구 코드예요. 다른 브라우저나 설치한 앱에서 하려면 복사해서 그쪽 내 차고(사람 모양 버튼)에 붙여 넣으세요.</p>
    <div class="code" id="code"></div>
    <button id="copy" type="button">복구 코드 복사</button>
  </div>
  <p class="s" id="nc" hidden>복구 코드는 새 주소에서 만들어져요. 다른 브라우저나 앱에서도 하려면, 새 주소의 내 차고(사람 모양 버튼)에서 복구 코드를 복사해 그쪽에 붙여 넣으세요.</p>
  <p class="s" id="inapp" hidden>지금은 메신저 앱 안의 브라우저예요. 여기서 옮기면 이 앱 안에서 연 게임에만 옮겨져요. 크롬이나 설치한 앱에서 하려면 복구 코드를 그쪽에 넣어 주세요.</p>
</div>
<div id="none" hidden>
  <p><b>이 브라우저에는 기록이 없어요.</b></p>
  <p>전에 하던 브라우저(크롬, 삼성 인터넷, 카카오톡 안 브라우저 등)로 이 주소를 다시 열어 주세요. 같은 브라우저여야 기록이 보여요.</p>
  <a class="go" href="${target}/">새 주소에서 그냥 시작하기</a>
</div>
</main>
<script>
(function(){
  var T=${JSON.stringify(target)},s=null;
  try{s=JSON.parse(localStorage.getItem('winter-race')||'null')}catch(e){}
  // 예전 게임의 서비스 워커와 캐시를 지운다 (남아 있으면 오프라인용 옛 게임이 뜰 수 있다)
  try{navigator.serviceWorker&&navigator.serviceWorker.getRegistrations().then(function(r){r.forEach(function(x){x.unregister()})})}catch(e){}
  try{window.caches&&caches.keys().then(function(k){k.forEach(function(n){caches.delete(n)})})}catch(e){}
  var O=function(o){return o&&typeof o==='object'?Object.keys(o).length:0};
  var has=!!s&&typeof s==='object'&&((/^p-[0-9a-f]{16}$/.test(s.pid||'')&&/^[0-9a-f]{48}$/.test(s.key||''))||O(s.best)||O(s.kb)||(s.ce|0)>0);
  document.getElementById(has?'has':'none').hidden=false;
  if(!has)return;
  var b=new TextEncoder().encode(JSON.stringify(s)),t='';for(var i=0;i<b.length;i++)t+=String.fromCharCode(b[i]);
  document.getElementById('go').href=T+'/#take='+btoa(t).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');
  var ac=typeof s.ac==='string'&&/^[A-HJ-NP-Z2-9]{12}$/.test(s.ac)?s.ac:'';
  if(ac){var p=ac.replace(/(.{4})(?=.)/g,'$1-');document.getElementById('ac').hidden=false;document.getElementById('code').textContent=p;
    document.getElementById('copy').onclick=function(){var c=document.getElementById('copy');(navigator.clipboard?navigator.clipboard.writeText(p):Promise.reject()).then(function(){c.textContent='복사했어요'},function(){c.textContent='길게 눌러 코드를 복사하세요'})}}
  else document.getElementById('nc').hidden=false;
  if(/KAKAOTALK|Instagram|FBAN|FBAV|NAVER\\(inapp|\\bLine\\//i.test(navigator.userAgent))document.getElementById('inapp').hidden=false;
})();
</script>
</body>
</html>
`;
rmSync('dist-move', { recursive: true, force: true }); mkdirSync('dist-move', { recursive: true });
for (const f of ['index.html', '404.html']) writeFileSync('dist-move/' + f, html);
writeFileSync('dist-move/.nojekyll', '');
writeFileSync('dist-move/robots.txt', 'User-agent: *\nDisallow: /\n');
console.log(`built dist-move/ → ${target}`);
