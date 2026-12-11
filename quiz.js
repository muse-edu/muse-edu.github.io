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
      + '.qz-wait{opacity:.55;pointer-events:none}'
      + '.qz-done{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}'
      + '.qz-done button,.qz-done a{font:inherit;font-size:12.5px;font-weight:700;padding:7px 13px;border-radius:999px;cursor:pointer;text-decoration:none}'
      + '.qz-again{border:0;background:linear-gradient(160deg,#f7e6b4,#d9b264);color:#2a1d08}'
      + '.qz-back{border:1px solid rgba(217,178,100,.5);color:#f7e6b4}'
      + 'html[data-theme="light"] .qz-back{color:#6b5a35;border-color:rgba(150,116,60,.45)}';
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

  /* ---------- بنك الأسئلة المحلي: الاختبار من غير أي نداء موديل ---------- */
  var QZ = { on: false, cards: [], i: 0, score: 0, key: '', title: '' };
  var BANK = null;

  function arNum(n) {
    var d = '٠١٢٣٤٥٦٧٨٩';
    return String(n).split('').map(function (c) { return /[0-9]/.test(c) ? d[+c] : c; }).join('');
  }
  function parsePick(raw) {
    var t = String(raw || '').trim();
    if (!t) return 0;
    var ar = '٠١٢٣٤٥٦٧٨٩';
    var out = '';
    for (var i = 0; i < t.length; i++) {
      var ch = t[i], a = ar.indexOf(ch);
      if (a >= 0) out += String(a);
      else if (/[0-9]/.test(ch)) out += ch;
      else if (out) break;
    }
    var n = parseInt(out, 10);
    return isFinite(n) ? n : 0;
  }
  function loadBank(cb) {
    if (BANK) { cb(BANK); return; }
    fetch('/data/review.json', { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : { cards: [] }; })
      .then(function (d) { BANK = (d && d.cards) || []; cb(BANK); })
      .catch(function () { BANK = []; cb(BANK); });
  }
  function chapterKey() {
    var sheet = document.getElementById('aiSheet');
    var k = sheet && sheet.getAttribute('data-key');
    if (k) return k;
    var m = location.pathname.match(/^\/chapter\/([^\/]+)\/([^\/]+)/);
    return m ? (m[1] + '/' + m[2]) : '';
  }
  function shuffled(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function askCurrent() {
    var c = QZ.cards[QZ.i];
    if (!c) return;
    var opts = (c.options || []).map(function (o, n) { return arNum(n + 1) + ') ' + o; }).join('\n');
    bubble('bot', 'سؤال ' + arNum(QZ.i + 1) + ' من ' + arNum(QZ.cards.length) + ':\n«' + c.q + '»\n' + opts
      + '\n\nاكتب رقم الإجابة (من ' + arNum(1) + ' لـ ' + arNum(c.options.length) + ').');
  }
  function finish() {
    var total = QZ.cards.length, score = QZ.score;
    var line = score === total ? 'ممتاز! كل الإجابات صح.' : (score === 0 ? 'كلها غلط — راجع الفصل تاني.' : 'كمّل كويس.');
    var b = bubble('bot', 'خلصت: ' + arNum(score) + ' صح من ' + arNum(total) + '. ' + line);
    if (b) {
      var bar = document.createElement('div');
      bar.className = 'qz-done';
      var again = document.createElement('button');
      again.type = 'button';
      again.className = 'qz-again';
      again.textContent = 'أعد الاختبار';
      again.addEventListener('click', function (e) { e.preventDefault(); run(); });
      var back = document.createElement('a');
      back.className = 'qz-back';
      back.href = '/subject/' + (QZ.key.split('/')[0] || '');
      back.textContent = 'ارجع للفصل';
      bar.appendChild(again);
      bar.appendChild(back);
      b.appendChild(bar);
    }
    QZ.on = false;
  }
  function answerLocal(raw) {
    var c = QZ.cards[QZ.i];
    if (!c) { QZ.on = false; return; }
    var pick = parsePick(raw);
    var n = (c.options || []).length || 4;
    if (!pick || pick < 1 || pick > n) {
      bubble('bot', 'اختار رقم من ' + arNum(1) + ' لـ ' + arNum(n) + ' زي ما مكتوب في الخيارات.');
      return;
    }
    var chosen = c.options[pick - 1];
    var right = c.a;
    var ok = String(chosen).trim() === String(right).trim();
    if (ok) QZ.score++;
    bubble('bot', (ok ? 'صح ✓' : 'غلط ✗') + '\n' + (ok
      ? 'الإجابة الصحيحة: ' + right + '.'
      : 'اللي اخترته: ' + chosen + '. الصح: ' + right + '.') + '\nمن نص الفصل: ' + (c.title || ''));
    QZ.i++;
    if (QZ.i >= QZ.cards.length) { finish(); return; }
    setTimeout(askCurrent, 350);
  }

  function run() {
    var btn = document.getElementById('qzBtn');
    if (btn) btn.classList.add('qz-wait');
    var fab = document.getElementById('aiFab');
    var sheet = document.getElementById('aiSheet');
    if (sheet && sheet.hidden && fab) fab.click();
    var key = chapterKey();
    loadBank(function (cards) {
      var mine = cards.filter(function (c) { return c && c.k === key; });
      if (!mine.length) {
        bubble('bot', 'مفيش أسئلة جاهزة للفصل ده لسه. اسألني في أي حاجة من الشرح وأنا أجاوبك.');
        if (btn) btn.classList.remove('qz-wait');
        return;
      }
      QZ.cards = shuffled(mine).slice(0, Math.min(3, mine.length));
      QZ.i = 0; QZ.score = 0; QZ.key = key; QZ.on = true;
      bubble('me', 'اختبرني في الفصل ده');
      askCurrent();
      if (btn) btn.classList.remove('qz-wait');
    });
  }

  /* الاختبار بيجاوب محليًا — بنوقف الفورم بتاع فهيم قبل ما يبعت للموديل */
  document.addEventListener('submit', function (e) {
    if (!QZ.on) return;
    var f = e.target;
    if (!f || f.id !== 'aiForm') return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    var inp = document.getElementById('aiInput');
    var v = inp ? inp.value : '';
    if (inp) inp.value = '';
    bubble('me', v);
    answerLocal(v);
  }, true);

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
