/* Muse — service worker: offline shell + visited chapters + last videos */
var V = 'muse-v5';
var SHELL = V + '-shell';
var PAGES = V + '-pages';
var MEDIA = V + '-media';
var MAX_VIDEOS = 3;
var SHELL_URLS = [
  '/',
  '/index.html',
  '/offline.html',
  '/player.v10.js',
  '/fahim.js',
  '/plan.js',
  '/subject.js',
  '/search.js',
  '/stream.js',
  '/voice.js',
  '/share.js',
  '/about/',
  '/data/chapters.js'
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
    await Promise.all(ks.filter(function (k) { return k.indexOf(V) !== 0; }).map(function (k) { return caches.delete(k); }));
    await self.clients.claim();
  })());
});

function timeout(ms) {
  return new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); });
}

async function trimMedia() {
  var c = await caches.open(MEDIA);
  var keys = await c.keys();
  while (keys.length > MAX_VIDEOS) {
    await c.delete(keys.shift());
  }
}

async function rangeOrFull(res, req) {
  var range = req.headers.get('range');
  if (!range) return res;
  var buf = await res.clone().arrayBuffer();
  var m = /bytes=(\d+)-(\d*)/.exec(range);
  if (!m) return res;
  var start = Number(m[1]);
  var end = m[2] ? Number(m[2]) : buf.byteLength - 1;
  if (start >= buf.byteLength) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + buf.byteLength } });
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
    return new Response('', { status: 504 });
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

async function page(req) {
  var c = await caches.open(PAGES);
  try {
    var res = await Promise.race([fetch(req), timeout(3000)]);
    if (res && res.ok) {
      var copy = res.clone();
      c.put(req, copy);
      copy.text().then(function (html) { return precacheFrom(html, req.url); }).catch(function () { });
    }
    return res;
  } catch (err) {
    var hit = await c.match(req);
    if (hit) return hit;
    var shell = await caches.open(SHELL);
    var off = await shell.match('/offline.html');
    return off || new Response('انت أوفلاين', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

async function asset(req) {
  var c = await caches.open(PAGES);
  try {
    var res = await fetch(req);
    if (res && res.ok) c.put(req, res.clone());
    return res;
  } catch (err) {
    var hit = await c.match(req);
    if (hit) return hit;
    var shell = await caches.open(SHELL);
    hit = await shell.match(req);
    if (hit) return hit;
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
  if (req.mode === 'navigate') { e.respondWith(page(req)); return; }
  if (/\.(js|css|vtt|jpg|jpeg|png|webp|woff2)$/.test(url.pathname)) { e.respondWith(asset(req)); return; }
});
