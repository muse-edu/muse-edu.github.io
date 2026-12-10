/* Muse — فهيم: streaming (SSE) للرد + رجوع تلقائي للـJSON لو الـstream مش شغال.
   بيتمسك بنداء الـWorker بتاع فهيم، ويعرض الكلام وهو بينزل بدل ما يستنى الرد كامل.
   ملف منفصل عن index.html عشان حد حجم الملف هناك. */
(function () {
  'use strict';
  var AI_HOST = 'muse-assistant.muse-edu.workers.dev';
  var orig = window.fetch;
  if (!orig) return;
  var stats = { mode: 'none', chunks: 0, chars: 0, firstMs: 0, totalMs: 0 };
  window.__museStream = stats;

  try {
    var st = document.createElement('style');
    st.textContent = '.ai-caret{display:inline-block;width:2px;height:.95em;vertical-align:-.12em;margin-inline-start:2px;background:currentColor;opacity:.55;animation:museCaret 1s steps(1) infinite}@keyframes museCaret{50%{opacity:0}}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}

  function bubble() {
    var log = document.getElementById('aiLog');
    if (!log) return null;
    return log.querySelector('.ai-msg.ai-typing') || null;
  }

  var caret = null;
  function show(el, text) {
    if (!el) return;
    el.classList.remove('ai-typing');
    var body = el.querySelector('.ai-txt');
    if (!body) {
      el.textContent = '';
      body = document.createElement('span');
      body.className = 'ai-txt';
      el.appendChild(body);
    }
    body.textContent = text;
    if (!caret) caret = document.createElement('span');
    caret.className = 'ai-caret';
    body.appendChild(caret);
    var log = el.parentNode;
    if (log) log.scrollTop = log.scrollHeight;
  }

  function pick(o) {
    if (typeof o === 'string') return o;
    if (!o || typeof o !== 'object') return '';
    var k = ['delta', 'text', 'token', 'chunk', 'content', 'reply', 'answer', 'message'];
    for (var i = 0; i < k.length; i++) {
      var v = o[k[i]];
      if (typeof v === 'string') return v;
      if (v && typeof v === 'object' && typeof v.text === 'string') return v.text;
    }
    if (o.choices && o.choices[0]) {
      var c = o.choices[0];
      var d = c.delta || c.message || {};
      if (typeof d.content === 'string') return d.content;
    }
    return '';
  }

  /* بيقرا الـstream ويكتب في فقاعة فهيم حرف حرف. بيرجع النص الكامل. */
  function consume(res, el) {
    var t0 = Date.now();
    var full = '';
    var buf = '';
    var dec = new TextDecoder();
    var reader = res.body.getReader();
    stats.mode = 'sse';
    stats.chunks = 0;
    stats.chars = 0;
    stats.firstMs = 0;
    stats.totalMs = 0;

    function line(raw) {
      var s = String(raw).replace(/\r$/, '');
      if (!s) return;
      var data;
      if (s.indexOf('data:') === 0) data = s.slice(5).trim();
      else if (s.charAt(0) === '{' || s.charAt(0) === '"') data = s.trim();
      else return;
      if (!data || data === '[DONE]' || data === 'done') return;
      var o;
      try { o = JSON.parse(data); } catch (e) { o = data; }
      if (o && o.error) throw new Error('stream error');
      var add = pick(o);
      if (!add) return;
      if (!stats.firstMs) stats.firstMs = Date.now() - t0;
      stats.chunks++;
      full += add;
      stats.chars = full.length;
      show(el, full);
    }

    function pump() {
      return reader.read().then(function (r) {
        if (r.done) {
          if (buf) line(buf);
          stats.totalMs = Date.now() - t0;
          if (caret && caret.parentNode) caret.parentNode.removeChild(caret);
          return full;
        }
        buf += dec.decode(r.value, { stream: true });
        var i;
        while ((i = buf.indexOf('\n')) > -1) {
          line(buf.slice(0, i));
          buf = buf.slice(i + 1);
        }
        return pump();
      });
    }
    return pump();
  }

  function fake(text) {
    return {
      ok: true, status: 200,
      headers: { get: function () { return 'application/json'; } },
      text: function () { return Promise.resolve(JSON.stringify({ ok: true, reply: text })); },
      json: function () { return Promise.resolve({ ok: true, reply: text }); }
    };
  }

  window.fetch = function (url, init) {
    try {
      var u = String(url);
      if (u.indexOf(AI_HOST) < 0 || !init || String(init.method || 'GET').toUpperCase() !== 'POST') {
        return orig.apply(window, arguments);
      }
      var body = init.body;
      var payload = {};
   بيتمسك بنداء الـWorker بتاع فهيم، ويعرض الكلام وهو بينزل بدل ما يستنى الرد كامل.
   ملف منفصل عن index.html عشان حد حجم الملف هناك. */
(function () {
  'use strict';
  var AI_HOST = 'muse-assistant.muse-edu.workers.dev';
  var orig = window.fetch;
  if (!orig) return;
  var stats = { mode: 'none', chunks: 0, chars: 0, firstMs: 0, totalMs: 0 };
  window.__museStream = stats;

  try {
    var st = document.createElement('style');
    st.textContent = '.ai-caret{display:inline-block;width:2px;height:.95em;vertical-align:-.12em;margin-inline-start:2px;background:currentColor;opacity:.55;animation:museCaret 1s steps(1) infinite}@keyframes museCaret{50%{opacity:0}}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}

  function bubble() {
    var log = document.getElementById('aiLog');
    if (!log) return null;
    return log.querySelector('.ai-msg.ai-typing') || null;
  }

  var caret = null;
  function show(el, text) {
    if (!el) return;
    el.classList.remove('ai-typing');
    var body = el.querySelector('.ai-txt');
    if (!body) {
      el.textContent = '';
      body = document.createElement('span');
      body.className = 'ai-txt';
      el.appendChild(body);
    }
    body.textContent = text;
    if (!caret) caret = document.createElement('span');
    caret.className = 'ai-caret';
    body.appendChild(caret);
    var log = el.parentNode;
    if (log) log.scrollTop = log.scrollHeight;
  }

  function pick(o) {
    if (typeof o === 'string') return o;
    if (!o || typeof o !== 'object') return '';
    var k = ['delta', 'text', 'token', 'chunk', 'content', 'reply', 'answer', 'message'];
    for (var i = 0; i < k.length; i++) {
      var v = o[k[i]];
      if (typeof v === 'string') return v;
      if (v && typeof v === 'object' && typeof v.text === 'string') return v.text;
    }
    if (o.choices && o.choices[0]) {
      var c = o.choices[0];
      var d = c.delta || c.message || {};
      if (typeof d.content === 'string') return d.content;
    }
    return '';
  }

  /* بيقرا الـstream ويكتب في فقاعة فهيم حرف حرف. بيرجع النص الكامل. */
  function consume(res, el) {
    var t0 = Date.now();
    var full = '';
    var buf = '';
    var dec = new TextDecoder();
    var reader = res.body.getReader();
    var errText = '';
    stats.mode = 'sse';
    stats.chunks = 0;
    stats.chars = 0;
    stats.firstMs = 0;
    stats.totalMs = 0;

    function line(raw) {
      var s = String(raw).replace(/\r$/, '');
      if (!s) return;
      var data;
      if (s.indexOf('data:') === 0) data = s.slice(5).trim();
      else if (s.charAt(0) === '{' || s.charAt(0) === '"') data = s.trim();
      else return;
      if (!data || data === '[DONE]' || data === 'done') return;
      var o;
      try { o = JSON.parse(data); } catch (e) { o = data; }
      if (o && o.error) { errText = String(o.error); return; }
      var add = pick(o);
      if (!add) return;
      if (!stats.firstMs) stats.firstMs = Date.now() - t0;
      stats.chunks++;
      full += add;
      stats.chars = full.length;
      show(el, full);
    }

    function pump() {
      return reader.read().then(function (r) {
        if (r.done) {
          if (buf) line(buf);
          stats.totalMs = Date.now() - t0;
          if (errText) full = full ? full + '\n\n' + errText : errText;
          if (caret && caret.parentNode) caret.parentNode.removeChild(caret);
          if (full) show(el, full);
          return full;
        }
        buf += dec.decode(r.value, { stream: true });
        var i;
        while ((i = buf.indexOf('\n')) > -1) {
          line(buf.slice(0, i));
          buf = buf.slice(i + 1);
        }
        return pump();
      });
    }
    return pump();
  }

  function fake(text) {
    return {
      ok: true, status: 200,
      headers: { get: function () { return 'application/json'; } },
      text: function () { return Promise.resolve(JSON.stringify({ ok: true, reply: text })); },
      json: function () { return Promise.resolve({ ok: true, reply: text }); }
    };
  }

  window.fetch = function (url, init) {
    try {
      var u = String(url);
      if (u.indexOf(AI_HOST) < 0 || !init || String(init.method || 'GET').toUpperCase() !== 'POST') {
        return orig.apply(window, arguments);
      }
      var body = init.body;
      var payload = {};
      try { payload = JSON.parse(body) || {}; } catch (e) { payload = {}; }
      payload.stream = true;
      var el = bubble();
      var ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
      var watchdog = setTimeout(function () {
        if (!stats.chunks && ctrl) { try { ctrl.abort(); } catch (e) {} }
      }, 15000);

      var asJson = function () {
        stats.mode = 'json';
        return orig.call(window, url, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: body,
          cache: 'no-store'
        });
      };

      return orig.call(window, url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'accept': 'text/event-stream' },
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined,
        cache: 'no-store'
      }).then(function (res) {
        var ct = ((res.headers && res.headers.get && res.headers.get('content-type')) || '').toLowerCase();
        var isStream = res.ok && res.body && (ct.indexOf('event-stream') > -1 || ct.indexOf('ndjson') > -1);
        if (!isStream) {
          clearTimeout(watchdog);
          if (res.ok) { stats.mode = 'json'; return res; }
          return asJson();
        }
        return consume(res, el).then(function (text) {
          clearTimeout(watchdog);
          if (!text) return asJson();
          try { console.info('[muse-stream] sse chars=' + text.length + ' chunks=' + stats.chunks + ' first=' + stats.firstMs + 'ms total=' + stats.totalMs + 'ms'); } catch (e) {}
          return fake(text);
        });
      }).catch(function (e) {
        clearTimeout(watchdog);
        try { console.warn('[muse-stream] fallback: ' + ((e && e.message) || e)); } catch (x) {}
        return asJson();
      });
    } catch (e) {
      return orig.apply(window, arguments);
    }
  };

  /* نقطة فحص للاختبار: نفس المسار بالظبط، بس بستريم محلي. */
  window.MUSE_STREAM = { stats: stats, consume: consume, show: show, bubble: bubble };
})();
