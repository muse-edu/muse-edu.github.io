/* Muse — «اسمع الشرح»: قراءة نص الفصل بصوت عربي من غير أي خدمة مدفوعة.
   بيستخدم Web Speech API الموجود في المتصفح (مجاني)، وبيرجّع رسالة واضحة
   لو الجهاز مش فيه صوت عربي. */
(function () {
  if (window.__museListen) return;
  window.__museListen = 1;

  var AR = /^ar/i;
  var S = { on: false, i: 0, parts: [], voice: null, utt: null, retried: 0 };
  var synth = window.speechSynthesis || null;
  var TEXT = null, TEXT_P = null;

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

  /* تقسيم النص لجمل قصيرة: iOS بيقطع النص الطويل، وكمان الـpause/resume بيشتغل أحسن مع جمل قصيرة. */
  function joinParts(lines) {
    var text = (lines || []).join(' ').replace(/\s+/g, ' ').trim();
    var out = [], buf = '', END = '.!?؟،؛:';
    for (var i = 0; i < text.length; i++) {
      buf += text.charAt(i);
      var ch = text.charAt(i);
      var boundary = END.indexOf(ch) >= 0 && buf.length >= 45;
      if (boundary || buf.length >= 140) {
        out.push(buf.trim());
        buf = '';
      }
    }
    if (buf.trim()) out.push(buf.trim());
    return out.filter(function (x) { return x.length > 1; });
  }

  /* نص الشرح بيتحمّل بدري عشان أول speak() يبقى جوه نفس ضغطة المستخدم (شرط iOS). */
  function prefetch() {
    if (TEXT_P) return TEXT_P;
    var u = vttUrl();
    if (!u) { TEXT_P = Promise.resolve([]); return TEXT_P; }
    TEXT_P = fetch(u, { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (t) { TEXT = parse(t); return TEXT; })
      .catch(function () { TEXT = []; return TEXT; });
    return TEXT_P;
  }

  function voicesNow() {
    try { return synth.getVoices() || []; } catch (e) { return []; }
  }

  /* على iOS getVoices() بترجع فاضية أول ما الصفحة تفتح، ولازم نستنى voiceschanged. */
  function withVoices(cb) {
    var list = voicesNow();
    if (list.length) { cb(list); return; }
    var done = false, t0 = Date.now();
    function finish() {
      if (done) return;
      done = true;
      try { synth.removeEventListener('voiceschanged', finish); } catch (e) {}
      cb(voicesNow());
    }
    try { synth.addEventListener('voiceschanged', finish); } catch (e) {}
    synth.onvoiceschanged = finish;
    var iv = setInterval(function () {
      if (voicesNow().length || Date.now() - t0 > 2500) { clearInterval(iv); finish(); }
    }, 200);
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
  function pickVoice(given) {
    var list = given && given.length ? given : voicesNow();
    var ar = list.filter(function (v) { return AR.test(v.lang || ''); });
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
    if (S.failT) { clearTimeout(S.failT); S.failT = 0; }
    S.started = false;
    S.on = false;
    S.i = 0;
    S.utt = null;
    if (synth) synth.cancel();
    if (btn) setLabel(btn, false, '');
  }

  function rateNow() {
    try { var r = parseFloat(localStorage.getItem('muse-listen-rate')); return (r >= 0.5 && r <= 2) ? r : 0.97; } catch (e) { return 0.97; }
  }
  function pitchNow() {
    try { return localStorage.getItem('muse-voice') === 'male' ? 0.82 : 1.12; } catch (e) { return 1.12; }
  }

  function speakAt(btn, idx) {
    if (!S.on) return;
    if (idx >= S.parts.length) { stop(btn); toast('خلص الشرح'); return; }
    S.i = idx;
    var u = new SpeechSynthesisUtterance(S.parts[idx]);
    u.lang = (S.voice && S.voice.lang) ? S.voice.lang : 'ar-EG';
    if (!S.voice) u.lang = 'ar-EG';
    try { if (S.voice) u.voice = S.voice; } catch (e) { /* بعض المتصفحات بترفض كائن صوت مش أصلي */ }
    u.rate = rateNow();
    u.pitch = pitchNow();
    u.volume = 1;
    var moved = false;
    u.onstart = function () {
      S.started = true;
      if (S.failT) { clearTimeout(S.failT); S.failT = 0; }
      if (btn && !S.voice) setLabel(btn, true, 'بيقرأ الشرح بصوت الجهاز…');
    };
    u.onend = function () { if (moved) return; moved = true; speakAt(btn, idx + 1); };
    u.onerror = function (ev) {
      if (moved) return;
      moved = true;
      var err = ev && ev.error;
      if (err === 'interrupted' || err === 'canceled') return;
      if (err === 'not-allowed') { stop(btn); toast('المتصفح منع الصوت — دوس «اسمع الشرح» تاني'); return; }
      setTimeout(function () { speakAt(btn, idx + 1); }, 150);
    };
    S.utt = u;
    try { synth.speak(u); } catch (e) { setTimeout(function () { speakAt(btn, idx + 1); }, 200); return; }
    /* لو مفيش صوت بدأ بعد ثانية وأربع، بنعمل resume ونحاول تاني مرة واحدة */
    setTimeout(function () {
      if (!S.on || moved) return;
      if (synth.speaking || synth.pending) return;
      try { synth.resume(); } catch (e) {}
      if (S.retried >= 2) { stop(btn); toast(helpText()); return; }
      S.retried += 1;
      try { synth.cancel(); synth.speak(u); } catch (e) {}
    }, 1400);
  }

  function helpText() {
    return 'الصوت مش بيشتغل على الجهاز ده. فعّله من إعدادات الجهاز: '
      + 'آيفون: إمكانية الوصول ← المحتوى المنطوق ← الأصوات ← العربية. '
      + 'أندرويد: اللغة والإدخال ← تحويل النص لكلام ← تثبيت صوت عربي. '
      + 'وتقدر تشوف التشخيص على /tts/';
  }

  function beginRead(btn, list) {
    var v = pickVoice(list);
    /* لو مفيش صوت عربي بنجرّب أي صوت متاح مع تحديد اللغة العربية (بعض الأجهزة بتشتغل كده) */
    var any = (list && list.length) ? list[0] : null;
    S.voice = v || any;
    S.parts = joinParts(TEXT || []);
    S.i = 0;
    S.retried = 0;
    S.on = true;
    setLabel(btn, true, v
      ? 'بيقرأ الشرح بصوت ' + (/^ar[-_]EG/i.test(v.lang) ? 'مصري' : 'عربي') + '…'
      : 'بحاول أشغّل الصوت…');
    if (v) lsGenderNote(list, v);
    speakAt(btn, 0);
    if (!v) S.failT = setTimeout(function () {
      S.failT = 0;
      if (S.on && !S.started) { stop(btn); toast(helpText()); }
    }, 4500);
  }

  function start(btn) {
    if (!synth) { toast('المتصفح ده مش بيدعم القراءة الصوتية'); return; }
    /* لازم أول نداء صوتي يحصل جوه نفس ضغطة المستخدم (شرط iOS/Safari) */
    try { synth.cancel(); } catch (e) {}
    if (TEXT && TEXT.length) { withVoices(function (list) { beginRead(btn, list); }); return; }
    try { synth.speak(new SpeechSynthesisUtterance(' ')); } catch (e) {}
    prefetch().then(function (lines) {
      if (!lines || !lines.length) { toast('نص الشرح لسه مش متاح للفصل ده'); return; }
      withVoices(function (list) { beginRead(btn, list); });
    });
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
    try { synth.addEventListener('voiceschanged', function () { S.voice = pickVoice(); }); } catch (e) {}
  }
  window.addEventListener('pagehide', function () { if (synth) { try { synth.cancel(); } catch (e) {} } });
  document.addEventListener('visibilitychange', function () {
    if (!synth) return;
    try {
      if (document.hidden) { if (S.on) synth.pause(); }
      else if (S.on) synth.resume();
    } catch (e) {}
  });
  /* تشخيص: صفحة /tts/ بتقرا من هنا */
  window.__museTTS = {
    voices: voicesNow,
    pick: function () { return pickVoice(); },
    speakTest: function (text, done) {
      var u = new SpeechSynthesisUtterance(text || 'اختبار الصوت في منصة Muse. لو سمعت الجملة دي يبقى الصوت شغال.');
      var v = pickVoice();
      u.lang = v ? v.lang : 'ar-EG';
      try { if (v) u.voice = v; } catch (e) {}
      u.rate = rateNow(); u.pitch = pitchNow();
      if (done) { u.onend = function () { done('end'); }; u.onerror = function (e) { done('error:' + (e && e.error)); }; }
      try { synth.cancel(); synth.speak(u); return true; } catch (e) { return false; }
    }
  };
  setTimeout(prefetch, 1200);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  new MutationObserver(mount).observe(document.documentElement, { childList: true, subtree: true });
})();
