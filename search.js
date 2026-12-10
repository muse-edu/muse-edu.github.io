/* Muse — البحث الشامل في الهيدر.
   بيدوّر في عناوين الفصول + نص الشرح (الفهرس الثابت اللي البريرندر بيبنيه) + ملاحظات المستخدم،
   والنتيجة بتودّي للفصل وبالثانية. */
(function () {
  var IDX_URL = '/search-index.json';
  var idx = null, loading = null, lastQ = '', active = -1, items = [];
  var NOTES_KEY = 'ls-notes';

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648')
      .replace(/\u0626/g, '\u064A')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function fmt(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' + s : s);
  }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var CSS = ''
    + '.msrch{position:relative;flex:1 1 auto;min-width:0;max-width:420px;margin-inline-start:10px}'
    + '.msrch-in{display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.04);border:1px solid #3a3029;border-radius:999px;padding:0 10px;height:34px}'
    + '.msrch-in:focus-within{border-color:#c8a45c;box-shadow:0 0 0 3px rgba(200,164,92,.14)}'
    + '.msrch-in svg{flex:0 0 auto;color:#a08f7c}'
    + '.msrch-in input{flex:1 1 auto;min-width:0;background:none;border:0;outline:0;color:#f3e6c8;font:inherit;font-size:13px;padding:0}'
    + '.msrch-in input::placeholder{color:#8d8073}'
    + '.msrch-x{background:none;border:0;color:#8d8073;font-size:18px;line-height:1;cursor:pointer;padding:0 2px;display:none}'
    + '.msrch.has .msrch-x{display:block}'
    + '.msrch-pop{position:absolute;inset-inline-end:0;top:calc(100% + 8px);width:min(560px,92vw);max-height:min(62vh,440px);overflow:auto;background:#1b1613;border:1px solid #332a24;border-radius:16px;box-shadow:0 22px 54px rgba(0,0,0,.6);z-index:80;padding:6px}'
    + '.msrch-pop[hidden]{display:none}'
    + '.msrch-g{padding:8px 10px 4px;font-size:10.5px;letter-spacing:.4px;color:#8d8073}'
    + '.msrch-r{display:flex;gap:9px;align-items:flex-start;width:100%;text-align:start;background:none;border:0;border-radius:11px;padding:9px 10px;cursor:pointer;color:inherit;font:inherit}'
    + '.msrch-r:hover,.msrch-r.on{background:rgba(200,164,92,.12)}'
    + '.msrch-ic{flex:0 0 auto;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:rgba(200,164,92,.14);color:#e3c489;font-size:12px;margin-top:1px}'
    + '.msrch-tx{flex:1 1 auto;min-width:0}'
    + '.msrch-ti{display:block;font-size:13px;color:#f3e6c8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.msrch-su{display:block;font-size:11px;color:#9b8d7d;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.msrch-sn{display:block;font-size:11.5px;color:#b8ab99;margin-top:3px;line-height:1.6;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'
    + '.msrch-tm{flex:0 0 auto;font-size:10.5px;color:#1a1209;background:linear-gradient(160deg,#c8a45c,#8f6f34);border-radius:999px;padding:2px 7px;margin-top:2px;font-variant-numeric:tabular-nums}'
    + '.msrch-em{color:#e3c489;font-weight:700}'
    + '.msrch-empty{padding:14px 12px;font-size:12.5px;color:#9b8d7d;text-align:center}'
    + '@media(max-width:759px){.msrch{margin-inline-start:6px}.msrch-in{height:32px;padding:0 8px}.msrch-pop{position:fixed;inset-inline:8px;top:54px;width:auto;max-height:66vh}.ls-brand-tag{display:none}}';

  function injectCSS() {
    if (document.getElementById('msrchCSS')) return;
    var st = document.createElement('style');
    st.id = 'msrchCSS';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function loadIndex() {
    if (idx) return Promise.resolve(idx);
    if (loading) return loading;
    loading = fetch(IDX_URL, { cache: 'force-cache' }).then(function (r) {
      return r.ok ? r.json() : { chapters: [] };
    }).then(function (d) {
      idx = d || { chapters: [] };
      return idx;
    }).catch(function () { idx = { chapters: [] }; return idx; });
    return loading;
  }

  function readNotes() {
    try { return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}') || {}; } catch (e) { return {}; }
  }

  function snippet(text, q) {
    var t = String(text || '');
    var nt = norm(t), nq = norm(q);
    var at = nq ? nt.indexOf(nq) : -1;
    if (at < 0) return esc(t.slice(0, 120));
    var from = Math.max(0, at - 42);
    var cut = t.slice(from, from + 130);
    var ncut = norm(cut), pos = ncut.indexOf(nq);
    if (pos < 0) return esc(cut);
    var end = pos + nq.length;
    return (from > 0 ? '…' : '') + esc(cut.slice(0, pos)) + '<span class="msrch-em">' + esc(cut.slice(pos, end)) + '</span>' + esc(cut.slice(end)) + '…';
  }

  function search(q) {
    var nq = norm(q);
    if (!nq) return [];
    var out = [];
    var notes = readNotes();
    var data = idx || { chapters: [] };

    for (var i = 0; i < data.chapters.length; i++) {
      var c = data.chapters[i];
      var nt = norm(c.t), ns = norm(c.s);
      if (nt.indexOf(nq) > -1) {
        out.push({ kind: 'chapter', k: c.k, title: c.t, sub: c.s, score: 300 - nt.indexOf(nq) });
      } else if (ns.indexOf(nq) > -1) {
        out.push({ kind: 'chapter', k: c.k, title: c.t, sub: c.s, score: 120 });
      }
      var segs = c.segs || [];
      var hits = 0;
      for (var j = 0; j < segs.length && hits < 3; j++) {
        var txt = segs[j][1];
        if (norm(txt).indexOf(nq) > -1) {
          out.push({ kind: 'seg', k: c.k, title: c.t, sub: c.s, sec: segs[j][0], text: txt, score: 90 - hits });
          hits++;
        }
      }
    }

    var pages = data.pages || [];
    for (var pi = 0; pi < pages.length; pi++) {
      var pg = pages[pi], nt2 = norm(pg.t || ''), nd2 = norm(pg.d || '');
      if (nt2.indexOf(nq) > -1) out.push({ kind: 'page', url: pg.u, title: pg.t, sub: pg.d || 'صفحة', score: 260 });
      else if (nd2.indexOf(nq) > -1) out.push({ kind: 'page', url: pg.u, title: pg.t, sub: pg.d || 'صفحة', score: 110 });
    }

    Object.keys(notes).forEach(function (k) {
      var book = notes[k] || {};
      Object.keys(book).forEach(function (seg) {
        var n = book[seg];
        if (!n || !n.text) return;
        if (norm(n.text).indexOf(nq) > -1) {
          out.push({ kind: 'note', k: k, title: 'ملاحظة', sub: n.text, sec: (typeof n.t === 'number' ? n.t : null), text: n.text, score: 150 });
        }
      });
    });

    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, 14);
  }

  function go(item) {
    if (item.kind === 'page' && item.url) { location.href = item.url; return; }
    var url = '/chapter/' + item.k + '/';
    if (item.kind === 'seg' && typeof item.sec === 'number') url += '?t=' + Math.round(item.sec);
    if (item.kind === 'note' && typeof item.sec === 'number') url += '?t=' + Math.round(item.sec);
    location.href = url;
  }

  function render(box, q) {
    items = q ? search(q) : [];
    active = -1;
    box.innerHTML = '';
    if (!q) { box.hidden = true; return; }
    if (!items.length) {
      box.hidden = false;
      box.appendChild(el('div', 'msrch-empty', 'مفيش نتايج لـ «' + esc(q) + '»'));
      return;
    }
    box.hidden = false;
    var group = '';
    items.forEach(function (it, i) {
      var g = it.kind === 'note' ? 'ملاحظاتك' : (it.kind === 'page' ? 'صفحات' : 'الفصول والشرح');
      if (g !== group) { group = g; box.appendChild(el('div', 'msrch-g', g)); }
      var row = el('button', 'msrch-r');
      row.type = 'button';
      row.setAttribute('data-i', i);
      var ic = it.kind === 'note' ? '✎' : (it.kind === 'page' ? '★' : (it.kind === 'seg' ? '▶' : '≡'));
      row.appendChild(el('span', 'msrch-ic', ic));
      var tx = el('span', 'msrch-tx');
      var title = it.kind === 'note' ? (it.sub.length > 46 ? it.sub.slice(0, 44) + '…' : it.sub) : it.title;
      tx.appendChild(el('span', 'msrch-ti', esc(title)));
      var sub = it.kind === 'note' ? 'ملاحظتك على ' + it.k : (it.kind === 'page' ? (it.sub || '') : it.sub);
      tx.appendChild(el('span', 'msrch-su', esc(sub)));
      if (it.text && it.kind === 'seg') tx.appendChild(el('span', 'msrch-sn', snippet(it.text, q)));
      row.appendChild(tx);
      if (typeof it.sec === 'number') row.appendChild(el('span', 'msrch-tm', fmt(it.sec)));
      row.addEventListener('click', function () { go(it); });
      box.appendChild(row);
    });
  }

  function build() {
    var brand = document.querySelector('.ls-brand');
    if (!brand || brand.querySelector('.msrch')) return !!brand;
    var wrap = el('div', 'msrch');
    var inn = el('div', 'msrch-in');
    inn.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>';
    var input = el('input');
    input.type = 'search';
    input.placeholder = (window.innerWidth < 760) ? 'ابحث…' : 'ابحث في الفصول والشرح وملاحظاتك';
    input.setAttribute('aria-label', 'بحث في الموقع');
    input.autocomplete = 'off';
    var clear = el('button', 'msrch-x', '×');
    clear.type = 'button';
    clear.setAttribute('aria-label', 'مسح البحث');
    inn.appendChild(input);
    inn.appendChild(clear);
    var pop = el('div', 'msrch-pop');
    pop.hidden = true;
    wrap.appendChild(inn);
    wrap.appendChild(pop);
    var auth = brand.querySelector('[data-auth-slot]');
    if (auth && auth.parentNode === brand) brand.insertBefore(wrap, auth);
    else brand.appendChild(wrap);

    var t = null;
    function run() {
      var q = input.value.trim();
      lastQ = q;
      wrap.classList.toggle('has', !!q);
      clearTimeout(t);
      t = setTimeout(function () {
        loadIndex().then(function () { if (input.value.trim() === q) render(pop, q); });
      }, 110);
    }
    input.addEventListener('focus', function () { loadIndex(); });
    input.addEventListener('input', run);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { pop.hidden = true; input.blur(); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        var rows = pop.querySelectorAll('.msrch-r');
        if (!rows.length) return;
        e.preventDefault();
        active = e.key === 'ArrowDown' ? (active + 1) % rows.length : (active - 1 + rows.length) % rows.length;
        for (var i = 0; i < rows.length; i++) rows[i].classList.toggle('on', i === active);
        return;
      }
      if (e.key === 'Enter') {
        var pick = pop.querySelector('.msrch-r.on') || pop.querySelector('.msrch-r');
        if (pick) { e.preventDefault(); pick.click(); }
      }
    });
    clear.addEventListener('click', function () {
      input.value = '';
      wrap.classList.remove('has');
      pop.hidden = true;
      input.focus();
    });
    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) pop.hidden = true;
    });
    return true;
  }

  function seekFromQuery() {
    var m = /[?&]t=(\d+)/.exec(location.search);
    if (!m) return;
    var sec = parseInt(m[1], 10);
    if (!isFinite(sec) || sec < 0) return;
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var v = document.querySelector('.mp video, video');
      if (v && v.readyState >= 1) {
        clearInterval(timer);
        try { v.currentTime = sec; if (v.paused) { var p = v.play && v.play(); if (p && p.catch) p.catch(function () {}); } } catch (e) {}
      } else if (tries > 40) {
        clearInterval(timer);
      }
    }, 250);
  }

  function start() {
    injectCSS();
    try { build(); } catch (e) { window.__msrchErr = String(e && e.message || e); }
    try {
      var mo = new MutationObserver(function () {
        if (!document.querySelector('.msrch')) build();
      });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    var n = 0;
    var iv = setInterval(function () {
      n++;
      if (document.querySelector('.msrch')) { clearInterval(iv); return; }
      try { build(); } catch (e) { window.__msrchErr = String(e && e.message || e); }
      if (n > 300) clearInterval(iv);
    }, 250);
    seekFromQuery();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
