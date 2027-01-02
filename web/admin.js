// 운영자 페이지. /api/admin을 같은 주소에서 부른다. 비밀 값은 sessionStorage(이 탭)에만 둔다.
(() => {
  const $ = id => document.getElementById(id), K = 'winter-race-admin', MAX = 20000;
  let tk = sessionStorage.getItem(K) || '', cur = null;
  const when = t => t ? new Date(t).toLocaleString('ko-KR', { hour12: false, timeZone: 'Asia/Seoul' }) : '';
  const num = n => Number(n || 0).toLocaleString('ko-KR');
  const pretty = id => id ? id.slice(2).toUpperCase().replace(/(.{4})(?=.)/g, '$1-') : '';
  const WHY = { token: '비밀 값이 맞지 않아요.', 'too many tries': '여러 번 틀려서 한 시간 동안 막혔어요.', 'not found': '서버에 운영자 비밀 값이 아직 없어요. README의 운영자 도구 켜기를 보세요.', id: '계정 번호가 올바르지 않아요.', amount: '크레딧은 0이 아닌 정수, 20,000 이하로 적어 주세요.', 'no such player': '그런 계정이 없어요. 번호를 다시 확인해 주세요.', 'nothing to take': '뺄 크레딧이 없어요.', 'no code yet': '먼저 테스터 코드를 만들어 주세요.', cap: '인원은 1에서 200 사이로 적어 주세요.', 'slow down': '너무 빨리 눌렀어요. 1분 뒤에 다시 해 주세요.' };
  async function call(b) {
    const r = await fetch('/api/admin', { method: 'POST', headers: { authorization: 'Bearer ' + tk, 'content-type': 'application/json' }, body: JSON.stringify(b) });
    let j = {}; try { j = await r.json(); } catch { }
    if (!r.ok) { if (r.status === 401 || r.status === 429 && j.error === 'too many tries') out(); throw new Error(WHY[j.error] || '실패했어요 (' + r.status + ' ' + (j.error || '') + ')'); }
    return j;
  }
  // 표 그리기: cols는 [제목, 값 함수], 값 함수가 Node를 돌려주면 그대로 넣는다
  function table(rows, cols) {
    if (!rows || !rows.length) { const p = document.createElement('p'); p.className = 'm'; p.textContent = '없어요.'; return p; }
    const t = document.createElement('table'), h = t.insertRow();
    for (const [c] of cols) { const th = document.createElement('th'); th.textContent = c; h.append(th); }
    for (const r of rows) { const tr = t.insertRow(); for (const [, f] of cols) { const v = f(r), td = tr.insertCell(); if (v instanceof Node) td.append(v); else td.textContent = v ?? ''; } }
    return t;
  }
  const btn = (t, cls, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = cls; b.onclick = f; return b; };
  const say = (el, t, ok) => { el.textContent = t; el.className = ok ? 'good' : 'err'; };
  function out() { tk = ''; sessionStorage.removeItem(K); cur = null; $('login').hidden = false; for (const s of ['find', 'pl', 'ts', 'all']) $(s).hidden = true; }
  async function enter() {
    const j = await call({ op: 'list' }); sessionStorage.setItem(K, tk); $('login').hidden = true; $('find').hidden = false; $('ts').hidden = false; $('all').hidden = false; $('lm').textContent = '';
    drawAll(j); drawLog(); drawTs();
  }
  function drawAll(j) {
    $('aH').replaceChildren(table(j.held, [['계정', r => open_(r.id, r.nick)], ['코스', r => r.course], ['기록', r => (r.ms / 1000).toFixed(2) + '초'], ['1등', r => r.top ? (r.top / 1000).toFixed(2) + '초' : ''], ['이유', r => r.why], ['언제', r => when(r.at)]]));
    $('aB').replaceChildren(table(j.bans, [['계정', r => open_(r.id, r.nick)], ['이유', r => r.why], ['까지', r => r.until ? when(r.until) : '풀 때까지'], ['언제', r => when(r.at)]]));
  }
  async function drawLog() { try { const j = await call({ op: 'log' }); $('aL').replaceChildren(table(j.log, [['언제', r => when(r.at)], ['무엇', r => r.op], ['계정', r => r.id ? open_(r.id, r.nick) : ''], ['크레딧', r => r.amount ? num(r.amount) : ''], ['이유', r => r.why], ['누가(주소 해시)', r => r.ip]])); } catch (e) { $('aL').textContent = e.message; } }
  // Play 테스터: 코드 만들기·바꾸기, 새 테스터 받기와 감사 크레딧 켜고 끄기, 인원, 목록
  async function drawTs(b = { op: 'testers' }, ok) {
    let j; try { j = await call(b); } catch (e) { return say($('tm'), e.message); }
    const s = j.set, set = (o, t) => () => drawTs({ op: 'tester-set', ...o }, t); say($('tm'), ok || '', 1);
    $('tS').textContent = s ? `${num(j.testers.length)}명 등록 · 코드 받기 ${s.open ? '켜짐' : '꺼짐'} · 감사 크레딧 ${s.pay ? '켜짐' : '꺼짐'}` : '아직 코드가 없어요';
    $('tC').hidden = $('tf').hidden = !s; if (s) { $('tK').textContent = s.code.slice(0, 4) + '-' + s.code.slice(4); $('tn').value = s.cap; }
    $('tB').replaceChildren(...(!s ? [btn('테스터 코드 만들기', 'ok', set({ code: true }, '코드를 만들었어요. 테스터에게 보내 주세요.'))] : [
      btn('코드 복사', '', async () => { try { await navigator.clipboard.writeText($('tK').textContent); say($('tm'), '복사했어요.', 1); } catch { say($('tm'), '복사가 안 되면 코드를 길게 눌러 복사해 주세요.'); } }),
      btn('새 코드로 바꾸기', 'alt', () => confirm('새 코드로 바꿀까요? 지금 코드는 못 쓰게 돼요. 이미 등록한 테스터는 그대로예요.') && set({ code: true }, '새 코드로 바꿨어요.')()),
      btn(s.open ? '새 테스터 그만 받기' : '새 테스터 다시 받기', s.open ? 'alt' : 'ok', set({ open: !s.open }, s.open ? '이제 코드를 넣어도 등록되지 않아요.' : '다시 코드로 등록할 수 있어요.')),
      btn(s.pay ? '감사 크레딧 멈추기' : '감사 크레딧 다시 주기', s.pay ? 'no' : 'ok', () => (!s.pay || confirm('감사 크레딧을 멈출까요? 14일을 못 채운 테스터도 더는 받지 못해요. 받은 크레딧은 그대로예요.')) && set({ pay: !s.pay }, s.pay ? '감사 크레딧을 멈췄어요.' : '감사 크레딧을 다시 줘요.')()),
    ]));
    $('tL').replaceChildren(table(j.testers, [['계정', r => open_(r.id, r.nick)], ['받은 날', r => `${r.n}/${j.max}`], ['오늘', r => r.ban ? '차단됨' : r.today ? '받음' : ''], ['등록', r => when(r.at) + (r.via === 'admin' ? ' (직접)' : '')], ['', r => btn('빼기', 'no', () => confirm((r.nick || '이름 없음') + ' 계정을 테스터에서 뺄까요? 받은 크레딧은 그대로예요.') && drawTs({ op: 'tester-del', id: r.id }, '테스터에서 뺐어요.'))]]));
  }
  $('tf').onsubmit = e => { e.preventDefault(); drawTs({ op: 'tester-set', cap: Number($('tn').value) }, '인원을 바꿨어요.'); };
  const open_ = (id, nick) => btn((nick || '이름 없음') + ' · ' + pretty(id), 'alt', () => show(id));
  async function show(id) {
    const j = await call({ op: 'wallet', id }); cur = j.id; $('pl').hidden = false; $('pm').textContent = '';
    $('pN').textContent = j.nick || '이름 없음'; $('pI').textContent = '계정 번호 ' + pretty(j.id) + (j.known ? '' : ' (게임에서 연 적 없는 번호)');
    $('pB').replaceChildren(); if (j.ban) { const s = document.createElement('span'); s.className = 'tag'; s.textContent = '차단됨: ' + j.ban.why + (j.ban.until ? ' (' + when(j.ban.until) + '까지)' : ''); $('pB').append(s); }
    $('pC').textContent = num(j.cr) + ' 크레딧'; $('pT').textContent = `오늘 대결 ${num(j.race)} · 혼자 ${num(j.solo)}/${num(j.soloMax)}${j.wk ? ' · 토요일 선물 받음' : ''}`;
    $('ta').hidden = !!j.tester; $('tt').textContent = j.tester ? `테스터 · 감사 크레딧 ${j.tester.n}/${j.tester.max}일${j.tester.today ? ' · 오늘 받음' : ''}` : '';
    $('pO').textContent = '가진 것: ' + (j.own.length ? j.own.join(', ') : '없음');
    $('pH').replaceChildren(...(j.held.length ? [Object.assign(document.createElement('h2'), { textContent: '보류된 기록' }), table(j.held, [['코스', r => r.course], ['기록', r => (r.ms / 1000).toFixed(2) + '초'], ['이유', r => r.why], ['', r => { const d = document.createElement('span'); d.append(btn('올리기', 'ok', () => act({ op: 'ok', id: cur, course: r.course }, '랭킹에 올렸어요.')), ' ', btn('지우기', 'no', () => confirm(r.course + ' 기록을 지울까요?') && act({ op: 'drop', id: cur, course: r.course }, '지웠어요.'))); return d; }]])] : []));
    $('pW').replaceChildren(table(j.rows, [['언제', r => when(r.at)], ['종류', r => r.kind], ['내용', r => r.kind === 'adm' ? r.ref.split(':').slice(2).join(':') : r.ref], ['크레딧', r => num(r.amount)]]));
    $('pL').replaceChildren(table(j.log, [['언제', r => when(r.at)], ['무엇', r => r.op], ['크레딧', r => r.amount ? num(r.amount) : ''], ['이유', r => r.why]]));
  }
  async function act(b, ok) { try { await call(b); await show(cur); say($('pm'), ok, 1); drawLog(); } catch (e) { say($('pm'), e.message); } }
  $('lf').onsubmit = async e => { e.preventDefault(); tk = $('tk').value.trim(); $('tk').value = ''; try { await enter(); } catch (e) { say($('lm'), e.message); } };
  $('out').onclick = out; $('rf').onclick = async () => { try { drawAll(await call({ op: 'list' })); drawLog(); drawTs(); } catch (e) { } };
  $('ff').onsubmit = async e => {
    e.preventDefault(); const v = $('q').value.trim(), h = v.toLowerCase().replace(/^p-/, '').replace(/[\s-]/g, ''); $('fr').replaceChildren();
    try {
      if (/^[0-9a-f]{16}$/.test(h)) return await show('p-' + h);
      const j = await call({ op: 'find', nick: v });
      $('fr').replaceChildren(table(j.players, [['계정', r => open_(r.id, r.nick)], ['마지막 기록', r => when(r.updated_at)], ['차단', r => r.banned ? '예' : '']]));
    } catch (e) { const p = document.createElement('p'); say(p, e.message); $('fr').replaceChildren(p); }
  };
  $('cf').onsubmit = async e => {
    e.preventDefault(); if (!cur) return; const n = Number($('ca').value), why = $('cw').value.trim();
    if (!Number.isInteger(n) || !n || Math.abs(n) > MAX) return say($('pm'), WHY.amount);
    if (!confirm(`${$('pN').textContent} (${pretty(cur)}) 계정에 ${n > 0 ? '+' : ''}${num(n)} 크레딧을 ${n > 0 ? '더할' : '뺄'}까요?`)) return;
    try { const j = await call({ op: 'credit', id: cur, amount: n, why }); $('ca').value = ''; $('cw').value = ''; await show(cur); say($('pm'), `${j.amount > 0 ? '+' : ''}${num(j.amount)} 크레딧, 지금 ${num(j.cr)}`, 1); drawLog(); } catch (e) { say($('pm'), e.message); }
  };
  $('bf').onsubmit = e => { e.preventDefault(); if (!cur || !confirm(pretty(cur) + ' 계정을 차단할까요?')) return; const d = Number($('bd').value); act({ op: 'ban', id: cur, why: $('bw').value.trim() || '운영자', ...(d ? { days: d } : {}) }, '차단했어요.'); };
  $('ta').onclick = async () => { if (!cur) return; await act({ op: 'tester-add', id: cur }, '테스터로 넣었어요.'); drawTs(); };
  $('ub').onclick = () => cur && act({ op: 'unban', id: cur }, '차단을 풀었어요.');
  if (tk) enter().catch(e => say($('lm'), e.message));
})();
