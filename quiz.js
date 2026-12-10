/* Muse — «اختبرني»: يفتح فهيم في وضع أسئلة على الجزء اللي واقف فيه. */
(function () {
  'use strict';
  var WORKER = 'https://muse-assistant.muse-edu.workers.dev/';
  function isChapter() { return /^\/chapter\/[^\/]+\/[^\/]+\/?$/.test(location.pathname); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function css() {
    if (document.getElementById('qz-css')) return;
    var s = document.createElement('style');
    s.id = 'qz-css';
    s.textContent = '.qz-btn{display:inline-flex;align-items:center;gap:5px}'
      + '.qz-btn svg{opacity:.9}'
      + '.qz-wait{opacity:.55;pointer-events:none}';
    (document.head || document.documentElement).appendChild(s);
  }

  function vttUrl() {
    var t = document.querySelector('video track[src]');
    return t ? t.getAttribute('src') : '';
  }
  function parse(text) {
    var out = [], blocks = String(text || '').replace(/\r/g, '').split(/\n{2,}/);
    for (var i = 0; i < blocks.length; i++) {
      var ls = blocks[i].split('\n'), at = -1;
      for (var j = 0; j < ls.length; j++) if (ls[j].indexOf('-->') >= 0) { at = j; break; }
      if (at < 0) continue;
      var p = ls[at].split('-->');
      var to = function (raw) {
        var h = String(raw || '').trim().split(/\s+/)[0].split(':'), sec = parseFloat(h[h.length - 1]) || 0,
          m = parseFloat(h[h.length - 2]) || 0, hr = h.length > 2 ? parseFloat(h[h.length - 3]) || 0 : 0;
        return hr * 3600 + m * 60 + sec;
      };
      var body = ls.slice(at + 1).join(' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      if (body) out.push({ s: to(p[0]), e: to(p[1]), t: body });
    }
    return out;
  }
  var cuesCache = {};
  function cues(cb) {
    var u = vttUrl();
    if (!u) { cb([]); return; }
    if (cuesCache[u]) { cb(cuesCache[u]); return; }
    fetch(u, { cache: 'force-cache' }).then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (t) { cuesCache[u] = parse(t); cb(cuesCache[u]); })
      .catch(function () { cb([]); });
  }
  function segAt(list, sec) {
    var best = '';
    for (var i = 0; i < list.length; i++) {
      if (list[i].s <= sec + 0.3) best = list[i].t; else break;
    }
    return best || (list[0] ? list[0].t : '');
  }

  function bubble(who, text) {
    var log = document.getElementById('aiLog');
    if (!log) return null;
    var b = el('div', 'ai-msg ' + (who === 'me' ? 'ai-me' : 'ai-bot'));
    var sp = el('span', 'ai-txt ai-rich');
    sp.textContent = text;
    b.appendChild(sp);
    log.appendChild(b);
    log.scrollTop = log.scrollHeight;
    return b;
  }

  function run() {
    var btn = document.getElementById('qzBtn');
    if (!btn) return;
    btn.classList.add('qz-wait');
    var video = document.querySelector('video');
    var at = video ? (video.currentTime || 0) : 0;
    cues(function (list) {
      var segment = segAt(list, at);
      var chapterText = list.map(function (c) { return c.t; }).join('\n').slice(0, 80000);
      var fab = document.getElementById('aiFab');
      var sheet = document.getElementById('aiSheet');
      if (sheet && sheet.hidden && fab) fab.click();
      setTimeout(function () {
        var titleEl = document.querySelector('h1.file-title');
        var title = titleEl ? titleEl.textContent.replace(/\s+/g, ' ').trim().slice(0, 70) : 'الفصل';
        bubble('me', 'اختبرني في الجزء اللي واقف فيه');
        var out = bubble('bot', '');
        out.innerHTML = '<i></i>';
        var res = null;
        var did = (typeof window.getDid === 'function') ? window.getDid() : '';
        var payload = {
          messages: [
            { role: 'system', content: 'الفصل: ' + title },
            { role: 'user', content: 'اختبرني في الجزء ده بسؤال واحد قصير' }
          ],
          uid: did, did: did, chapter: chapterText, stream: true, mode: 'quiz', segment: segment
        };
        fetch(WORKER, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'accept': 'text/event-stream' },
          body: JSON.stringify(payload)
        }).then(function (r) {
          res = r;
          var ct = ((r.headers && r.headers.get && r.headers.get('content-type')) || '').toLowerCase();
          if (r.ok && r.body && ct.indexOf('event-stream') > -1 && window.MUSE_STREAM) {
            return window.MUSE_STREAM.consume(r, out).then(function (text) {
              if (!text) throw new Error('empty');
              out.textContent = text;
            });
          }
          return r.json().then(function (d) {
            out.textContent = (d && (d.reply || d.answer || d.text)) || 'مش قادر أجهّز سؤال دلوقتي.';
          });
        }).catch(function () {
          out.textContent = 'مش قادر أجهّز سؤال دلوقتي. جرّب تاني بعد شوية.';
        }).then(function () {
          btn.classList.remove('qz-wait');
          var log = document.getElementById('aiLog');
          if (log) log.scrollTop = log.scrollHeight;
        });
      }, 500);
    });
  }

  function mount() {
    if (!isChapter()) return;
    if (document.getElementById('qzBtn')) return;
    var notes = document.querySelector('.mp-notes');
    if (!notes || !notes.parentNode) return;
    css();
    var b = el('button', 'mp-btn qz-btn');
    b.id = 'qzBtn';
    b.type = 'button';
    b.setAttribute('aria-label', 'اختبرني');
    b.setAttribute('title', 'اختبرني على الجزء ده');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.2 9a2.8 2.8 0 1 1 3.8 2.6c-.7.3-1 .9-1 1.6v.4"/><circle cx="12" cy="17.4" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="9"/></svg>';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); run(); });
    notes.parentNode.insertBefore(b, notes.nextSibling);
  }
  var t = 0;
  function queue() { if (t) return; t = setTimeout(function () { t = 0; mount(); }, 200); }
  try { new MutationObserver(queue).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  window.addEventListener('popstate', queue);
  if (document.readyState !== 'loading') queue(); else document.addEventListener('DOMContentLoaded', queue);
  setInterval(mount, 1500);
})();
