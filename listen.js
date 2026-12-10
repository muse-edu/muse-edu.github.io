/* Muse — «اسمع الشرح»: قراءة نص الفصل بصوت عربي من غير أي خدمة مدفوعة.
   بيستخدم Web Speech API الموجود في المتصفح (مجاني)، وبيرجّع رسالة واضحة
   لو الجهاز مش فيه صوت عربي. */
(function () {
  if (window.__museListen) return;
  window.__museListen = 1;

  var AR = /^ar/i;
  var S = { on: false, i: 0, parts: [], voice: null, utt: null };
  var synth = window.speechSynthesis || null;

  function css() {
    if (document.getElementById('museListenCSS')) return;
    var s = document.createElement('style');
    s.id = 'museListenCSS';
    s.textContent = ''
      + '.ls-listen{display:inline-flex;align-items:center;gap:8px;margin-top:10px;margin-inline-start:8px;'
      + 'padding:8px 15px;border-radius:999px;border:1px solid rgba(217,178,100,.42);'
      + 'background:rgba(217,178,100,.1);color:#f3dca6;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}'
      + '.ls-listen:hover{background:rgba(217,178,100,.2)}'
      + '.ls-listen.is-on{border-color:rgba(240,193,105,.85);background:rgba(240,193,105,.24);color:#fff3d6}'
      + '.ls-listen svg{flex:0 0 auto}'
      + '.ls-listen-note{display:block;margin-top:6px;font-size:11.5px;color:#9b8d7d}'
      + 'html[data-theme="light"] .ls-listen{background:rgba(217,178,100,.22);color:#4a3510;border-color:rgba(150,115,40,.55)}'
      + 'html[data-theme="light"] .ls-listen:hover{background:rgba(217,178,100,.34)}'
      + 'html[data-theme="light"] .ls-listen-note{color:#7b6a52}';
    document.head.appendChild(s);
  }

  function toast(msg) {
    var el = document.querySelector('.muse-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'muse-toast';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;inset-inline:0;bottom:26px;margin:auto;width:max-content;max-width:86vw;z-index:99999;'
        + 'padding:10px 18px;border-radius:999px;background:linear-gradient(160deg,#f7e6b4,#d9b264);color:#241a09;'
        + 'font:800 13px/1.6 Tajawal,system-ui,sans-serif;box-shadow:0 14px 34px rgba(0,0,0,.5);opacity:0;'
        + 'transform:translateY(10px);transition:opacity .18s,transform .18s;pointer-events:none;text-align:center';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    void el.offsetWidth;
    el.style.opacity = '1';
    el.style.transform = 'translateY(0)';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.style.opacity = '0'; el.style.transform = 'translateY(10px)'; }, 2600);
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
      var body = ls.slice(at + 1).join(' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      if (body) out.push(body);
    }
    return out;
  }

  function joinParts(lines) {
    var parts = [], buf = '';
    for (var i = 0; i < lines.length; i++) {
      buf += (buf ? ' ' : '') + lines[i];
      if (buf.length >= 170) { parts.push(buf); buf = ''; }
    }
    if (buf) parts.push(buf);
    return parts;
  }


  function lsGenderNote(list, v) {
    if (window.__lsNoteShown || !v) return;
    var want = 'female';
    try { want = localStorage.getItem('muse-voice') === 'male' ? 'male' : 'female'; } catch (e) {}
    var MALE = /majed|maged|naayf|shakir|hamed|khalid|khaled|tarik|tariq|mohamed|muhammad|ahmed|ali|omar|youssef|yusuf|\bmale\b|راجل|رجل/i;
    var FEMALE = /hala|laila|layla|salma|mona|mouna|zariyah|amany|amani|amira|sana|hoda|huda|nour|\bfemale\b|ست|سيدة/i;
    var nm = String(v.name || '');
    if (want === 'male' ? MALE.test(nm) : FEMALE.test(nm)) return;
    var ar = (list || []).filter(function (x) { return /^ar/i.test(x.lang || ''); });
    window.__lsNoteShown = 1;
    toast(ar.length <= 1
      ? 'جهازك فيه صوت عربي واحد بس، فالصوت مش هيتغير بين راجل وست.'
      : 'جهازك مش فيه صوت ' + (want === 'male' ? 'راجل' : 'ست') + ' عربي، فهيقرأ بصوت تاني.');
  }
  function pickVoice() {
    var list = [];
    try { list = synth.getVoices() || []; } catch (e) { list = []; }
    var ar = list.filter(function (v) { return /^ar/i.test(v.lang || ''); });
    if (!ar.length) return null;
    var want = 'female';
    try { want = localStorage.getItem('muse-voice') === 'male' ? 'male' : 'female'; } catch (e) {}
    var MALE = /majed|maged|naayf|shakir|hamed|khalid|khaled|tarik|tariq|mohamed|muhammad|ahmed|ali|omar|youssef|\bmale\b/i;
    var FEMALE = /hala|laila|layla|salma|mona|mouna|zariyah|amany|amani|amira|sana|hoda|huda|nour|\bfemale\b/i;
    var byG = ar.filter(function (v) { return (want === 'male' ? MALE : FEMALE).test(String(v.name || '')); });
    if (byG.length) return byG[0];
    return ar.filter(function (v) { return /^ar[-_]EG/i.test(v.lang); })[0]
      || ar.filter(function (v) { return /^ar[-_]SA/i.test(v.lang); })[0]
      || ar[0];
  }

  function setLabel(btn, on, note) {
    var noteEl = btn.parentNode ? btn.parentNode.querySelector('.ls-listen-note') : null;
    btn.classList.toggle('is-on', !!on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.innerHTML = (on
      ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg><span>إيقاف القراءة</span>'
      : '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 8.5a5 5 0 0 1 0 7"/><path d="M19.5 6a8.5 8.5 0 0 1 0 12"/></svg><span>اسمع الشرح</span>');
    if (noteEl) noteEl.textContent = note || '';
  }

  function stop(btn) {
    S.on = false;
    S.i = 0;
    S.utt = null;
    if (synth) synth.cancel();
    if (btn) setLabel(btn, false, '');
  }

  function speakNext(btn) {
    if (!S.on) return;
    if (S.i >= S.parts.length) { stop(btn); toast('خلص الشرح'); return; }
    var u = new SpeechSynthesisUtterance(S.parts[S.i]);
    u.lang = (S.voice && S.voice.lang) ? S.voice.lang : 'ar-EG';
    try { if (S.voice) u.voice = S.voice; } catch (e) { /* بعض المتصفحات بترفض كائن صوت مش أصلي */ }
    u.rate = (function(){ try{ var r=parseFloat(localStorage.getItem('muse-listen-rate')); return (r>=0.5&&r<=2)?r:0.97; }catch(e){ return 0.97; } })();
    u.pitch = (function(){ try { return localStorage.getItem('muse-voice') === 'male' ? 0.82 : 1.12; } catch (e) { return 1.12; } })();
    u.onend = function () { S.i += 1; speakNext(btn); };
    u.onerror = function () { S.i += 1; setTimeout(function () { speakNext(btn); }, 120); };
    S.utt = u;
    synth.speak(u);
  }

  function start(btn) {
    if (!synth) { toast('المتصفح ده مش بيدعم القراءة الصوتية'); return; }
    var noteEl = btn.parentNode ? btn.parentNode.querySelector('.ls-listen-note') : null;
    if (!S.parts.length) {
      var u = vttUrl();
      if (!u) { toast('نص الشرح لسه مش متاح للفصل ده'); return; }
      S.parts = [];
      fetch(u, { cache: 'force-cache' }).then(function (r) { return r.ok ? r.text() : ''; })
        .then(function (t) {
          var lines = parse(t);
          if (!lines.length) { toast('نص الشرح لسه مش متاح للفصل ده'); return; }
          S.parts = joinParts(lines);
          S.voice = pickVoice();
          if (!S.voice) {
            if (noteEl) noteEl.textContent = 'جهازك مش فيه صوت عربي — بنعرض النص بدلاً منه';
            toast('جهازك مش فيه صوت عربي متاح للمتصفح');
            return;
          }
          lsGenderNote(synth.getVoices(), S.voice);
          S.on = true; S.i = 0;
          setLabel(btn, true, 'بيقرأ الشرح بصوت ' + (/(EG)/i.test(S.voice.lang) ? 'مصري' : 'عربي') + '…');
          speakNext(btn);
        })
        .catch(function () { toast('مش قادر أجيب نص الشرح'); });
      return;
    }
    S.voice = pickVoice();
    if (!S.voice) { toast('جهازك مش فيه صوت عربي متاح للمتصفح'); return; }
    lsGenderNote(synth.getVoices(), S.voice);
    S.on = true; S.i = 0;
    setLabel(btn, true, 'بيقرأ الشرح…');
    speakNext(btn);
  }


  /* «اختبرني على الفصل ده» — زرار جنب «اسمع الشرح» بيفتح اختبار الفصل في صفحة المراجعة */
  function chapterKey() {
    var m = /^\/chapter\/([^\/]+)\/([^\/]+)/.exec(location.pathname);
    return m ? (m[1] + '/' + m[2]) : '';
  }
  function nextChapterPath(key) {
    try {
      var S = (typeof subjects !== 'undefined') ? subjects : window.subjects;
      if (!S || !key) return '';
      var parts = key.split('/'), i, j;
      for (i = 0; i < S.length; i++) {
        if (S[i].slug !== parts[0]) continue;
        var chs = S[i].chapters || [];
        for (j = 0; j < chs.length; j++) {
          if (chs[j].slug === parts[1] && chs[j + 1]) return '/chapter/' + parts[0] + '/' + chs[j + 1].slug + '/';
        }
      }
    } catch (e) {}
    return '';
  }
  function quizNode() {
    var key = chapterKey();
    if (!key) return null;
    var wrap = document.createElement('span');
    wrap.className = 'ls-quiz-wrap';
    function link() {
      var a = document.createElement('a');
      a.className = 'ls-listen';
      a.style.textDecoration = 'none';
      a.href = '/review/?k=' + encodeURIComponent(key) + '&mode=quiz'
        + '&back=' + encodeURIComponent(location.pathname)
        + (nextChapterPath(key) ? '&next=' + encodeURIComponent(nextChapterPath(key)) : '');
      a.textContent = 'اختبرني على الفصل ده';
      return a;
    }
    var a = link();
    wrap.appendChild(a);
    fetch('/data/review.json', { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var cards = (d && d.cards) || [], n = 0;
        cards.forEach(function (c) { if (c && c.k === key) n += 1; });
        if (!n) {
          var sp = document.createElement('span');
          sp.className = 'ls-listen-note';
          sp.textContent = 'مفيش أسئلة للفصل ده في بنك الأسئلة لسه';
          wrap.innerHTML = '';
          wrap.appendChild(sp);
        } else {
          var ARD = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
          var nn = String(n).split('').map(function (d) { return ARD[+d] || d; }).join('');
          a.title = nn + ' أسئلة من بنك الفصل';
        }
      })
      .catch(function () {});
    return wrap;
  }
  function mount() {
    var head = document.querySelector('.file-header');
    if (!head || head.querySelector('.ls-listen')) return;
    css();
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ls-listen';
    b.setAttribute('aria-pressed', 'false');
    setLabel(b, false, '');
    b.addEventListener('click', function () {
      if (S.on) { stop(b); return; }
      start(b);
    });
    head.appendChild(b);
    var q = quizNode();
    if (q) head.appendChild(q);
    var note = document.createElement('span');
    note.className = 'ls-listen-note';
    head.appendChild(note);
  }

  if (synth) {
    synth.addEventListener && synth.addEventListener('voiceschanged', function () { S.voice = pickVoice(); });
  }
  window.addEventListener('pagehide', function () { if (synth) synth.cancel(); });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
})();
