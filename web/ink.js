// 강제 다크 모드가 바꾸지 못하게 배경색을 그림으로 칠한다 (CSS Paint API). game.js가 어두운 모드의 브라우저에서만 불러온다.
// 이름과 색은 index.html의 :root 변수와 같아야 한다 (test/dark.mjs가 본다)
const INK = { hot: '#ff3b4e', blu: '#2f6bff', wht: '#fff' };
for (const a of ['08', '09', '10', '11', '12', '14', '16', '17', '20', '22', '28', '40']) INK['w' + a] = `rgba(255,255,255,.${a})`;
for (const k in INK) registerPaint(k, class { paint(x, s) { x.fillStyle = INK[k]; x.fillRect(0, 0, s.width, s.height); } });
