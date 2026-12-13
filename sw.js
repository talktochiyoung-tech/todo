// 할 일 폰 화면: 화면 파일을 폰에 담아 두어 인터넷이 느려도 바로 열린다. 할 일 자료(구글)는 담지 않는다.
var C = 'todo-v3';
var FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(C).then(function (c) { // 사이트의 HTTP 캐시를 거치지 않고 새로 받아 담는다 (옛 화면이 다시 담기지 않게)
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// 같은 사이트의 화면 파일만: 담아 둔 것을 먼저 보여 주고 뒤에서 새 것으로 바꿔 둔다
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(e.request).then(function (r) {
        if (r.ok && !u.search) c.put(e.request, r.clone());
        return r;
      }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
