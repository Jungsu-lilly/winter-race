// 앱 설치용 서비스 워커: 게임 파일을 담아 두어 인터넷이 없어도 혼자 달리기 화면이 열린다.
// 서버 요청(/api: 랭킹, 팀전·개인전, 지갑, 계정)과 운영자 페이지(/admin), 다른 주소로 가는 요청은 건드리지 않고 늘 인터넷으로 보낸다.
// VERSION은 빌드(scripts/build.mjs)가 게임 파일 내용으로 채운다. 새로 배포하면 값이 바뀌어 새 파일을 받고 옛 보관함을 지운다.
const VERSION = '%SWV%', BOX = 'sdc-' + VERSION;
const CORE = ['./', 'i18n.js?v=%I18N%', 'vendor/three-0.147.0.min.js', 'game.js?v=%HASH%', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(BOX).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sdc-') && k !== BOX).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const keep = async (req, res) => { if (res && res.ok && res.type === 'basic') { const c = await caches.open(BOX); await c.put(req, res.clone()); } return res; };
const late = (ms, v) => new Promise(ok => setTimeout(() => ok(v), ms));

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || /\/(api|admin)(\/|\.|$)/.test(u.pathname)) return; // 운영자 페이지도 담지 않는다
  // 첫 화면: 먼저 인터넷에서 받아 새 배포가 바로 보이게 한다. 인터넷이 없거나 너무 느리면 담아 둔 첫 화면을 연다
  if (r.mode === 'navigate') {
    e.respondWith((async () => {
      const net = fetch(r), old = await caches.match('./', { cacheName: BOX }); net.catch(() => { });
      try { const res = await (old ? Promise.race([net, late(8000, null)]) : net); if (res) return res; } catch (err) { if (!old) throw err; }
      return old;
    })());
    return;
  }
  // 버전이 붙은 파일(?v=)과 vendor는 내용이 바뀌지 않으니 담아 둔 것을 먼저 쓴다. 나머지는 인터넷을 먼저 본다
  if (u.search.startsWith('?v=') || u.pathname.includes('/vendor/')) {
    e.respondWith(caches.match(r, { cacheName: BOX }).then(hit => hit || fetch(r).then(res => keep(r, res))));
    return;
  }
  e.respondWith(fetch(r).then(res => keep(r, res)).catch(() => caches.match(r, { cacheName: BOX, ignoreSearch: true }).then(hit => hit || Response.error())));
});
