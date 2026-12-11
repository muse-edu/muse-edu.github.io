/* Muse — service worker v6
   هدف واحد: أي صفحة في الموقع تفتح أوفلاين بعد أول زيارة.
   - الـshell كله (HTML/CSS/JS/الخطوط) بيتكاش وقت التثبيت.
   - أي تنقّل (navigate) بيتقدّم من الكاش الأول، ولو مش موجود بيرجع للـshell،
     فالـSPA بيرسم صفحة الفصل من العنوان حتى لو الفصل ما اتزارش قبل كده.
   - الفيديو مش جزء من الشرط: بيتكاش آخر 3 فيديوهات بس، ولو مش موجود بيقول للطالب. */
var V = 'muse-v72';
var SHELL = V + '-shell';
var PAGES = V + '-pages';
var MEDIA = V + '-media';
var MAX_VIDEOS = 3;

var SHELL_URLS = [
  '/',
  '/index.html',
  '/offline.html',
  '/offline-hint.js',
  '/player.v10.js',
  '/fahim.js',
  '/plan.js',
  '/subject.js',
  '/quiz.js',
  '/search.js',
  '/stream.js',
  '/voice.js',
  '/share.js',
  '/listen.js',
  '/lb.js',
  '/progress.js',
  '/week.js',
  '/chapter-dl.css',
  '/theme.css',
  '/theme.js',
  '/muse-ui.css',
  '/hero-fonts.css',
  '/data/chapters.js',
  '/about/',
  '/me/',
  '/leaderboard/',
  '/stats/',
  '/review/',
  '/settings/',
  '/duel/',
  '/cert-core.js',
  '/data/review.json',
  '/fonts/tajawal-400-ar.woff2',
  '/fonts/tajawal-700-ar.woff2',
  '/fonts/tajawal-400-latin.woff2',
  '/fonts/tajawal-700-latin.woff2',
  '/fonts/hero-ar.woff2',
  '/fonts/hero-lat.woff2'
];

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    var c = await caches.open(SHELL);
    await Promise.allSettled(SHELL_URLS.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' }));
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    var ks = await caches.keys();
    await Promise.all(ks.filter(function (k) { return k.indexOf(V) !== 0; })
      .map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

function timeout(ms) {
  return new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); });
}

async function trimMedia() {
  var c = await caches.open(MEDIA);
  var keys = await c.keys();
  while (keys.length > MAX_VIDEOS) { await c.delete(keys.shift()); }
}

async function rangeOrFull(res, req) {
  var range = req.headers.get('range');
  if (!range) return res;
  var buf = await res.clone().arrayBuffer();
  var m = /bytes=(\d+)-(\d*)/.exec(range);
  if (!m) return res;
  var start = Number(m[1]);
  var end = m[2] ? Number(m[2]) : buf.byteLength - 1;
  if (start >= buf.byteLength) {
    return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + buf.byteLength } });
  }
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': 'video/mp4',
      'Content-Range': 'bytes ' + start + '-' + end + '/' + buf.byteLength,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}

async function video(req) {
  var c = await caches.open(MEDIA);
  var hit = await c.match(req.url);
  if (hit) return rangeOrFull(hit, req);
  try {
    var res = await fetch(req);
    if (res.status === 200) {
      await c.put(req.url, res.clone());
      await trimMedia();
    }
    return res;
  } catch (err) {
    return new Response('', { status: 503, statusText: 'offline-video' });
  }
}

async function precacheFrom(html, base) {
  var urls = new Set();
  var re = /(?:src|href)="([^"]+)"/g;
  var m;
  while ((m = re.exec(html))) {
    try {
      var u = new URL(m[1], base);
      if (u.origin === location.origin && /\.(js|css|vtt|jpg|jpeg|png|webp|woff2)$/.test(u.pathname)) urls.add(u.href);
    } catch (e) { }
  }
  var list = Array.from(urls).slice(0, 24);
  var c = await caches.open(PAGES);
  await Promise.allSettled(list.map(function (u) { return c.add(new Request(u, { cache: 'reload' })); }));
}

/* تنقّل: كاش الأول، وبعدين شبكة، وبعدين الـshell، وبعدين صفحة الأوفلاين. */
async function nav(req) {
  var pages = await caches.open(PAGES);
  var net = fetch(req).then(function (res) {
    if (res && res.ok) {
      pages.put(req, res.clone());
      res.clone().text().then(function (html) { return precacheFrom(html, req.url); }).catch(function () { });
    }
    return res;
  });
  try {
    return await Promise.race([net, timeout(4000)]);
  } catch (err) {
    net.catch(function () { });
    var hit = await pages.match(req, { ignoreSearch: true });
    if (hit) return hit;
    var shell = await caches.open(SHELL);
    var s = await shell.match('/index.html') || await shell.match('/');
    if (s) return s;
    var off = await shell.match('/offline.html');
    return off || new Response('\u0627\u0646\u062a \u0623\u0648\u0641\u0644\u0627\u064a\u0646', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

/* ملفات: كاش الأول (الـshell متكاش وقت التثبيت)، وبعدين شبكة. */
async function asset(req) {
  var shell = await caches.open(SHELL);
  var pages = await caches.open(PAGES);
  var code = /\.(js|css|json)(\?|$)/.test(new URL(req.url).pathname);
  if (code) {
    var net = fetch(req).then(function (res) { if (res && res.ok) pages.put(req, res.clone()); return res; });
    try { return await Promise.race([net, timeout(3000)]); }
    catch (err) {
      net.catch(function () { });
      var sh2 = await shell.match(req, { ignoreSearch: true });
      if (sh2) return sh2;
      var h2 = await pages.match(req, { ignoreSearch: true });
      if (h2) return h2;
      return new Response('', { status: 504 });
    }
  }
  var sh = await shell.match(req, { ignoreSearch: true });
  if (sh) return sh;
  var hit = await pages.match(req, { ignoreSearch: true });
  if (hit) return hit;
  try {
    var res2 = await fetch(req);
    if (res2 && res2.ok) pages.put(req, res2.clone());
    return res2;
  } catch (err2) {
    return new Response('', { status: 504 });
  }
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== location.origin) return;
  if (/\.mp4$/.test(url.pathname)) { e.respondWith(video(req)); return; }
  /* robots.txt و sitemap.xml: شبكة على طول، عشان الـshell مياكلهمش */
  if (/\.(xml|txt)$/.test(url.pathname)) { e.respondWith(fetch(req).catch(function () { return new Response('', { status: 504 }); })); return; }
  if (req.mode === 'navigate') { e.respondWith(nav(req)); return; }
  if (/\.(js|css|vtt|json|jpg|jpeg|png|webp|woff2?|ttf|svg)$/.test(url.pathname)) { e.respondWith(asset(req)); return; }
});
