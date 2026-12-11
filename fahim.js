/* Muse — فهيم في كل الصفحات: دليل يوصّلك للفصل الصح.
   صفحات الفصل عندها فهيم جوه المشغل، فالسكربت ده بيشتغل برة الفصول بس. */
(function () {
  'use strict';
  if (/^\/chapter\//.test(location.pathname)) return;
  if (window.__museFahim) return;
  window.__museFahim = 1;

  var CSS = '.fa-fab{position:fixed;inset-inline-start:16px;bottom:calc(18px + env(safe-area-inset-bottom));width:54px;height:54px;border-radius:50%;border:1px solid #3a3029;background:linear-gradient(160deg,#c8a45c,#8f6f34);display:grid;place-items:center;box-shadow:0 10px 24px rgba(0,0,0,.45);z-index:60;cursor:pointer;padding:0}'
    + '.fa-fab img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}'
    + '.fa-fab:active{transform:scale(.96)}'
    + '.fa-sheet[hidden]{display:none!important}'
    + '.fa-sheet{position:fixed;inset-inline:0;bottom:0;z-index:61;background:#191411;border-top:1px solid #322922;border-radius:20px 20px 0 0;box-shadow:0 -22px 60px rgba(0,0,0,.62);max-height:78vh;display:flex;flex-direction:column;direction:rtl;font-family:Tajawal,system-ui,sans-serif}'
    + '.fa-head{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid #2e2620}'
    + '.fa-ava{width:32px;height:32px;border-radius:50%;overflow:hidden;flex:0 0 auto;background:#2a221c}'
    + '.fa-ava img{width:100%;height:100%;object-fit:cover;display:block}'
    + '.fa-tt{display:flex;flex-direction:column;min-width:0}'
    + '.fa-t{font-size:14.5px;font-weight:700;color:#e8d3a4;line-height:1.2}'
    + '.fa-s{font-size:10.5px;color:#8d8073;margin-top:2px}'
    + '.fa-x{margin-inline-start:auto;border:0;background:#221b16;color:#cbb89c;width:30px;height:30px;border-radius:9px;font:inherit;font-size:17px;line-height:1;cursor:pointer}'
    + '.fa-log{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:9px;min-height:120px}'
    + '.fa-msg{max-width:88%;padding:10px 12px;border-radius:14px;font-size:13px;line-height:1.75;white-space:pre-wrap}'
    + '.fa-bot{background:#221b16;border:1px solid #2e2620;border-start-start-radius:5px;color:#ece1d1;align-self:flex-start}'
    + '.fa-wait{opacity:.62}'
    + '.fa-me{background:rgba(200,164,92,.18);border:1px solid rgba(200,164,92,.34);border-end-end-radius:5px;color:#f7efe2;align-self:flex-end}'
    + '.fa-lnk{display:block;margin-top:7px;padding:9px 11px;border:1px solid rgba(200,164,92,.28);border-radius:11px;background:rgba(200,164,92,.08);color:#f0dfbd;text-decoration:none}'
    + '.fa-lnk b{display:block;color:#e8d3a4;font-size:12.5px;font-weight:600;line-height:1.45}'
    + '.fa-lnk span{display:block;color:#8d8073;font-size:10.5px;margin-top:2px}'
    + '.fa-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 8px}'
    + '.fa-chip{border:1px solid #3d3229;background:#1f1915;color:#d9c7a8;border-radius:999px;padding:7px 11px;font:inherit;font-size:11.5px;cursor:pointer}'
    + '.fa-form{display:flex;gap:8px;padding:0 12px calc(12px + env(safe-area-inset-bottom))}'
    + '.fa-in{flex:1;min-width:0;background:#1f1915;border:1px solid #3a3029;border-radius:14px;padding:11px 13px;color:#f4ece0;font:inherit;font-size:13px}'
    + '.fa-in:focus{outline:none;border-color:rgba(200,164,92,.55)}'
    + '.fa-send{border:0;border-radius:14px;padding:0 16px;background:linear-gradient(160deg,#c8a45c,#8f6f34);color:#1a1209;font:inherit;font-size:13px;font-weight:700;cursor:pointer}'
    + '.fa-strip{margin-top:8px;font-size:11px;color:#cbb89c;border:1px solid rgba(217,178,100,.28);background:rgba(217,178,100,.08);border-radius:9px;padding:5px 9px;display:inline-block}'
    + '.fa-go{margin-top:9px;display:inline-block;border:1px solid rgba(200,164,92,.45);background:rgba(200,164,92,.12);color:#f0dfbd;border-radius:11px;padding:8px 12px;font:inherit;font-size:12px;cursor:pointer}'
    + '.fa-res{display:block;margin-top:7px;padding:9px 11px;border:1px solid rgba(200,164,92,.28);border-radius:11px;background:rgba(200,164,92,.08);color:#f0dfbd;text-decoration:none;font-size:12.5px;line-height:1.6}'
    + '@media(min-width:760px){.fa-fab{inset-inline-start:20px}.fa-sheet{inset-inline-start:20px;inset-inline-end:auto;width:400px;bottom:calc(88px + env(safe-area-inset-bottom));border-radius:20px;border:1px solid #322922}}';

  function css() {
    if (document.getElementById('fa-css')) return;
    var s = document.createElement('style');
    s.id = 'fa-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }

  function norm(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A')
      .replace(/[^\w\u0600-\u06FF\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var STOP = { 'فين': 1, 'ازاي': 1, 'ازاى': 1, 'ايه': 1, 'هو': 1, 'هي': 1, 'انا': 1, 'عايز': 1, 'عاوز': 1, 'ممكن': 1, 'من': 1, 'في': 1, 'على': 1, 'عن': 1, 'اذاكر': 1, 'ذاكر': 1, 'الفصل': 1, 'فصل': 1, 'ماده': 1, 'حاجه': 1, 'بتاع': 1, 'يعني': 1, 'ابدا': 1, 'ابدأ': 1, 'منين': 1, 'شرح': 1, 'اشرح': 1, 'عايزه': 1, 'عايزة': 1, 'دلوقتي': 1, 'كده': 1, 'ده': 1, 'دي': 1, 'او': 1, 'و': 1 };

  function all() {
    var out = [];
    if (typeof subjects === 'undefined' || !subjects) return out;
    for (var i = 0; i < subjects.length; i++) {
      var s = subjects[i], chs = s.chapters || [];
      for (var j = 0; j < chs.length; j++) {
        out.push({ key: s.slug + '/' + chs[j].slug, title: chs[j].title || ('فصل ' + (j + 1)), sub: s.name, slug: s.slug, no: j + 1 });
      }
    }
    return out;
  }

  function find(q) {
    var toks = norm(q).split(' ').filter(function (t) { return t.length > 1 && !STOP[t]; });
    if (!toks.length) return [];
    var scored = [];
    all().forEach(function (c) {
      var nt = norm(c.title), ns = norm(c.sub), sc = 0;
      toks.forEach(function (t) {
        if (nt.indexOf(t) > -1) sc += 4; else if (ns.indexOf(t) > -1) sc += 2;
      });
      if (sc > 0) scored.push({ sc: sc, c: c });
    });
    scored.sort(function (a, b) { return b.sc - a.sc; });
    return scored.slice(0, 3).map(function (x) { return x.c; });
  }

  function link(c) {
    var a = el('a', 'fa-lnk');
    a.href = '/chapter/' + c.key + '/';
    a.appendChild(el('b', null, c.title));
    a.appendChild(el('span', null, c.sub + ' · فصل ' + c.no));
    return a;
  }

  var log, chips, input, sheet;

  function say(who, text) {
    var b = el('div', 'fa-msg ' + (who === 'me' ? 'fa-me' : 'fa-bot'));
    b.textContent = text;
    log.appendChild(b);
    log.scrollTop = log.scrollHeight;
    return b;
  }
  function setChips(list) {
    chips.innerHTML = '';
    (list || []).forEach(function (t) {
      var c = el('button', 'fa-chip', t);
      c.type = 'button';
      c.addEventListener('click', function () { ask(t); });
      chips.appendChild(c);
    });
  }

  function answer(q) {
    var nq = norm(q);
    if (/^(سلام|اهلا|هاي|ازيك|ازيكم|هلا)/.test(nq) || nq === '') {
      return say('bot', 'أهلاً بيك. أنا فهيم.\nإنت مش جوه فصل دلوقتي، فدورتي أوصّلك للفصل الصح: اكتب اسم حاجة عايز تذاكرها، وأنا أديك الفصل اللي بتتكلم عنها.');
    }
    if (/(المواد|مواد|عندك ايه|فيه ايه)/.test(nq)) return subjects_();
    if (/(خطط|خطتي|ابدأ منين|ابدا منين|ازاي ابدا|ازاي ابدأ|منين ابدا)/.test(nq)) {
      var b = say('bot', 'أحسن بداية: اضغط «خطتي» فوق وحدّد دقايقك في اليوم (أو عدد الفصول في الأسبوع)، والموقع هيقسّم الـ٤١ فصل عليك ويقترح كل يوم فصلك.\nوبعدها افتح الفصل من صفحة المادة، وجوه الفصل اسألني في أي جزء وأنا أشرحلك من الشرح نفسه.');
      var a = el('a', 'fa-lnk');
      a.href = '/';
      a.appendChild(el('b', null, 'الرئيسية والمواد'));
      a.appendChild(el('span', null, 'من هنا تبدأ'));
      b.appendChild(a);
      return b;
    }
    var hits = find(q);
    if (hits.length) {
      var m = say('bot', hits.length === 1 ? 'الفصل ده هو اللي بتدور عليه:' : 'أقرب فصول لك:');
      hits.forEach(function (c) { m.appendChild(link(c)); });
      var t = el('div', 'fa-msg fa-bot', 'افتح الفصل، وجواه اسألني وأنا أجاوبك من شرحه بالظبط.');
      log.appendChild(t);
      log.scrollTop = log.scrollHeight;
      return m;
    }
    return say('bot', 'مش لاقي فصل بالاسم ده في المنهج.\nجرّب اسم المادة (زي: عروض، موسيقى عربية، مناهج، تاريخ الموسيقى) أو جزء من عنوان الفصل.');
  }

  function subjects_() {
    var b = say('bot', 'المنهج فيه ٦ مواد و٤١ فصل:');
    if (typeof subjects !== 'undefined' && subjects) {
      subjects.forEach(function (s) {
        var a = el('a', 'fa-lnk');
        a.href = '/subject/' + s.slug + '/';
        a.appendChild(el('b', null, s.name));
        a.appendChild(el('span', null, (s.chapters || []).length + ' فصل'));
        b.appendChild(a);
      });
    }
    log.scrollTop = log.scrollHeight;
    return b;
  }

  var WORKER = 'https://muse-assistant.muse-edu.workers.dev/';

  /* حقول فهيم: cantAnswer / degraded / fromChapter */
  var FLAGS = { cantAnswer: false, degraded: false, fromChapter: false, search: null };
  function resetFlags() { FLAGS = { cantAnswer: false, degraded: false, fromChapter: false, search: null }; }
  function noteFlags(d) {
    if (!d || typeof d !== 'object') return;
    if (d.cantAnswer) FLAGS.cantAnswer = true;
    if (d.degraded) FLAGS.degraded = true;
    if (d.fromChapter) FLAGS.fromChapter = true;
    if (d.search && typeof d.search.length === 'number' && d.search.length) FLAGS.search = d.search;
  }
  function openLocalSearch(q) {
    var box = document.querySelector('#msrch input, .msrch-in, [data-search] input, input[type=search]');
    if (!box) return false;
    box.focus();
    if (q) { box.value = q; box.dispatchEvent(new Event('input', { bubbles: true })); }
    try { box.scrollIntoView({ block: 'center' }); } catch (e) {}
    return true;
  }
  function renderFlags(out, q) {
    if (!out || !out.parentNode) return;
    var wrap = document.createElement('div');
    if (FLAGS.degraded || FLAGS.fromChapter) wrap.appendChild(el('div', 'fa-strip', 'إجابة محدودة — من نص الفصل'));
    if (FLAGS.cantAnswer) {
      var list = FLAGS.search;
      if (list && list.length) {
        list.slice(0, 3).forEach(function (r) {
          var a = el('a', 'fa-res', String(r.title || r.t || r.chapter || 'نتيجة'));
          a.href = r.url || r.href || '#';
          if (r.snippet || r.text) {
            var sp = el('span', null, String(r.snippet || r.text).slice(0, 90));
            sp.style.display = 'block'; sp.style.color = '#8d8073'; sp.style.fontSize = '10.5px'; sp.style.marginTop = '3px';
            a.appendChild(sp);
          }
          wrap.appendChild(a);
        });
      } else {
        var b = el('button', 'fa-go', 'دوّر في نص الفصل');
        b.type = 'button';
        b.addEventListener('click', function () {
          if (openLocalSearch(q)) return;
          b.textContent = 'افتح الفصل واستخدم البحث جواه';
          b.disabled = true;
        });
        wrap.appendChild(b);
      }
    }
    if (wrap.childNodes.length) out.appendChild(wrap);
  }
  function consumeSSE(res, out) {
    var reader = res.body.getReader(), dec = new TextDecoder(), buf = '', text = '';
    function line(raw) {
      raw = String(raw || '').trim();
      if (raw.indexOf('{') !== 0) return;
      var d;
      try { d = JSON.parse(raw); } catch (e) { return; }
      noteFlags(d);
      if (d && typeof d.delta === 'string' && d.delta) {
        text += d.delta;
        out.textContent = text;
        log.scrollTop = log.scrollHeight;
      }
    }
    return (function pump() {
      return reader.read().then(function (r) {
        if (r.done) { if (buf) line(buf); return text; }
        buf += dec.decode(r.value, { stream: true });
        var parts = buf.split('\n');
        buf = parts.pop();
        parts.forEach(line);
        return pump();
      });
    })();
  }

  function logAsk(q) {
    try {
      var did = (typeof window.getDid === 'function') ? window.getDid() : '';
      if (!did) return;
      var m = /^\/chapter\/([^\/]+)\/([^\/]+)/.exec(location.pathname);
      var key = m ? (m[1] + '/' + m[2]) : '';
      var h = document.querySelector('h1.file-title');
      var title = h ? h.textContent.replace(/\s+/g, ' ').trim().slice(0, 70) : '';
      fetch('https://muse-assistant.muse-edu.workers.dev/stats/log', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({ did: did, type: 'ask', chapter: key, title: title, question: String(q).slice(0, 240) })
      }).catch(function () {});
    } catch (e) {}
  }

  function general(q, out) {
    var did = (typeof window.getDid === 'function') ? window.getDid() : '';
    var payload = { messages: [{ role: 'user', content: q }], uid: did, did: did, chapter: '', stream: true, mode: 'general' };
    return fetch(WORKER, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'accept': 'text/event-stream' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      var ct = ((r.headers && r.headers.get && r.headers.get('content-type')) || '').toLowerCase();
      if (r.ok && r.body && ct.indexOf('event-stream') > -1) {
        return consumeSSE(r, out).then(function (t) { return t && t.trim() ? t : ''; });
      }
      return r.json().then(function (d) {
        noteFlags(d);
        var t = (d && (d.reply || d.answer || d.text)) || '';
        if (t) { out.textContent = t; log.scrollTop = log.scrollHeight; return t; }
        if (d && d.message) { out.textContent = d.message; log.scrollTop = log.scrollHeight; return '__shown'; }
        if (d && (d.limited || d.error || d.ok === false)) {
          out.textContent = 'فهيم مشغول شوية دلوقتي. جرّب تاني بعد شوية.';
          log.scrollTop = log.scrollHeight;
          return '__shown';
        }
        return '';
      });
    });
  }

  function ask(q) {
    q = String(q || '').trim();
    if (!q) return;
    say('me', q);
    logAsk(q);
    var out = say('bot', '…');
    out.classList.add('fa-wait');
    resetFlags();
    general(q, out).then(function (t) {
      out.classList.remove('fa-wait');
      if (t === '__shown' || (t && String(t).trim())) { renderFlags(out, q); return; }
      if (out.parentNode) out.parentNode.removeChild(out);
      answer(q);
    }).catch(function () {
      out.classList.remove('fa-wait');
      if (out.parentNode) out.parentNode.removeChild(out);
      answer(q);
    });
  }

  function cssOff() {
    var st = document.getElementById('fa-css');
    if (st && st.parentNode) st.parentNode.removeChild(st);
  }

  function mount() {
    if (document.getElementById('faFab')) return;
    if (document.getElementById('aiFab') || document.getElementById('aiSheet')) return;
    css();
    var fab = el('button', 'fa-fab');
    fab.id = 'faFab';
    fab.type = 'button';
    fab.setAttribute('aria-label', 'فهيم');
    var img = el('img', 'fa-fab-img');
    img.src = '/art/fahim-sm.jpg';
    img.alt = '';
    img.width = 58; img.height = 58;
    fab.appendChild(img);

    sheet = el('div', 'fa-sheet');
    sheet.id = 'faSheet';
    sheet.hidden = true;
    var head = el('div', 'fa-head');
    var ava = el('span', 'fa-ava');
    var av = el('img'); av.src = '/art/fahim-sm.jpg'; av.alt = '';
    ava.appendChild(av);
    var tt = el('div', 'fa-tt');
    tt.appendChild(el('span', 'fa-t', 'فهيم'));
    tt.appendChild(el('span', 'fa-s', 'مساعد المذاكرة'));
    var x = el('button', 'fa-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق');
    head.appendChild(ava); head.appendChild(tt); head.appendChild(x);

    log = el('div', 'fa-log');
    log.setAttribute('aria-live', 'polite');
    chips = el('div', 'fa-chips');
    var form = el('form', 'fa-form');
    input = el('input', 'fa-in');
    input.type = 'text';
    input.placeholder = 'اكتب اللي عايز تذاكره…';
    input.autocomplete = 'off';
    var send = el('button', 'fa-send', 'إرسال');
    send.type = 'submit';
    form.appendChild(input); form.appendChild(send);

    sheet.appendChild(head); sheet.appendChild(log); sheet.appendChild(chips); sheet.appendChild(form);
    document.body.appendChild(fab);
    document.body.appendChild(sheet);
    /* لو الصفحة فيها مساعد الصفحة الأصلي (#aiFab) نشيل الزرار المكرر */
    var dedupe = setInterval(function () {
      if (!document.getElementById('aiFab')) return;
      clearInterval(dedupe);
      if (fab.parentNode) fab.parentNode.removeChild(fab);
      if (sheet.parentNode) sheet.parentNode.removeChild(sheet);
      cssOff();
    }, 300);
    setTimeout(function () { clearInterval(dedupe); }, 6000);

    var opened = false;
    function open() {
      sheet.hidden = false;
      if (!opened) {
        opened = true;
        say('bot', 'أهلاً بيك. أنا فهيم.\nاسألني أي حاجة: عن المنهج، أو أي حاجة في الدراسة، وأنا أجاوبك. وجوه الفصل بشرحلك من شرح الفصل نفسه.');
        setChips(['المواد', 'أبدأ منين؟', 'إزاي أذاكر بفاعلية؟', 'عروض']);
      }
      setTimeout(function () { try { input.focus(); } catch (e) {} }, 60);
    }
    function close() { sheet.hidden = true; }
    fab.addEventListener('click', function (e) { e.preventDefault(); if (sheet.hidden) open(); else close(); });
    x.addEventListener('click', function (e) { e.preventDefault(); close(); });
    form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; ask(v); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
