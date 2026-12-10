/* Muse — حفظ التقدم تلقائي
   بيلمّ تقدم الطالب من localStorage (مواضع الفيديو، مدد الفصول، الملاحظات،
   بطاقات المراجعة) وبيبعته للـWorker بهدوء، وبيرجّعه أول ما الطالب يفتح الموقع.
   - مفيش تسجيل ولا ربط حساب: معرّف الجهاز (getDid) هو كود الطالب.
   - مش بيبعت غير لما في تغيير، وبين حد أدنى دقيقتين بين أي حفظين.
   - لو النت قطع: التقدم بيفضل في localStorage، والطلب بيتعلّق ويتجرّب تاني.
   - أول مرة: أي تقدم قديم موجود محليًا بيترفع لوحده (ترحيل). */
(function () {
  if (window.MuseSave) return;

  var API = 'https://muse-assistant.muse-edu.workers.dev';
  var UID = 'muse-uid', SNAP = 'muse-save-snap', AT = 'muse-save-at', PEND = 'muse-save-pend';
  var MIN_GAP = 120000;  /* حفظة كل دقيقتين على الأكثر */
  var DEBOUNCE = 8000;   /* بنستنى الطالب يخلص حركة قبل ما نبعت */
  var TICK = 20000;      /* كل ٢٠ ثانية بنبص هل في جديد */
  var MAX_TRY = 3;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[d]; }); }

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function readMap(k) {
    try { var v = JSON.parse(ls(k) || '{}'); return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {}; } catch (e) { return {}; }
  }
  function readJson(k) {
    try { var v = JSON.parse(ls(k) || 'null'); return (v && typeof v === 'object') ? v : null; } catch (e) { return null; }
  }

  /* ---------- كود الطالب ---------- */
  function code() {
    /* حساب جوجل أولاً: الـuid بتاع Firebase هو نفس الـsub، مش إيميل */
    var g = '';
    try { g = String(ls('muse-g-uid') || '').trim(); } catch (e) {}
    if (/^[A-Za-z0-9_-]{6,64}$/.test(g)) return 'g' + g;
    var c = '';
    try { if (typeof window.getDid === 'function') c = String(window.getDid() || ''); } catch (e) {}
    if (!c) c = String(ls(UID) || '');
    if (!/^[A-Za-z0-9_-]{4,64}$/.test(c)) {
      var s = '', a = new Uint8Array(9);
      try { (window.crypto || window.msCrypto).getRandomValues(a); } catch (e) {}
      for (var i = 0; i < a.length; i++) s += ('0' + a[i].toString(36)).slice(-2);
      c = s.replace(/[^A-Za-z0-9]/g, '').slice(0, 14) || ('u' + Date.now().toString(36));
      lset(UID, c);
    }
    return c;
  }

  /* ---------- جمع التقدم من المتصفح ---------- */
  function allPos() {
    var pos = {}, keys = ['ls-pos'];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('ls-pos:') === 0 && keys.indexOf(k) < 0) keys.push(k);
      }
    } catch (e) {}
    for (var j = 0; j < keys.length; j++) {
      var m = readMap(keys[j]);
      for (var key in m) {
        if (!Object.prototype.hasOwnProperty.call(m, key)) continue;
        var r = m[key];
        if (!r || typeof r !== 'object') continue;
        if (!pos[key] || (Number(r.t) || 0) > (Number(pos[key].t) || 0)) pos[key] = r;
      }
    }
    return pos;
  }

  function collect() {
    var rev = readJson('muse-review');
    return {
      v: 1,
      at: Date.now(),
      name: String(ls('muse-name') || '').slice(0, 24),
      pos: allPos(),
      dur: readMap('ls-dur'),
      notes: readMap('ls-notes'),
      review: (rev && rev.cards && typeof rev.cards === 'object') ? { v: 1, cards: rev.cards } : { v: 1, cards: {} },
      views: readMap('muse-views')
    };
  }

  function hasProgress(d) {
    if (!d) return false;
    var i;
    for (i in d.pos) if (Object.prototype.hasOwnProperty.call(d.pos, i)) return true;
    for (i in d.dur) if (Object.prototype.hasOwnProperty.call(d.dur, i)) return true;
    for (i in d.notes) if (Object.prototype.hasOwnProperty.call(d.notes, i)) return true;
    var cards = (d.review && d.review.cards) || {};
    for (i in cards) if (Object.prototype.hasOwnProperty.call(cards, i)) return true;
    return false;
  }

  /* بصمة المحتوى: من غير الوقت، عشان نقارن نسختين ونعرف هل في جديد */
  function sig(d) {
    try {
      return JSON.stringify([d.name || '', d.pos || {}, d.dur || {}, d.notes || {}, (d.review || {}).cards || {}, d.views || {}]);
    } catch (e) { return ''; }
  }

  /* ---------- دمج نسختين ---------- */
  function mergeMaps(a, b, pick) {
    var out = {}, k;
    a = a || {}; b = b || {};
    for (k in a) if (Object.prototype.hasOwnProperty.call(a, k)) out[k] = a[k];
    for (k in b) {
      if (!Object.prototype.hasOwnProperty.call(b, k)) continue;
      if (!Object.prototype.hasOwnProperty.call(out, k)) { out[k] = b[k]; continue; }
      out[k] = pick ? pick(out[k], b[k]) : out[k];
    }
    return out;
  }

  function merge(local, remote) {
    var out = { v: 1, at: Date.now(), name: '', pos: {}, dur: {}, notes: {}, review: { v: 1, cards: {} }, views: {} };
    if (!local) local = {};
    if (!remote) remote = {};

    out.name = local.name || remote.name || '';

    out.pos = mergeMaps(local.pos, remote.pos, function (x, y) {
      var tx = Number(x && x.t) || 0, ty = Number(y && y.t) || 0;
      if (tx === ty) return (Number(x && x.p) || 0) >= (Number(y && y.p) || 0) ? x : y;
      return ty > tx ? y : x;
    });

    out.dur = mergeMaps(local.dur, remote.dur, function (x, y) {
      return (Number(x) || 0) >= (Number(y) || 0) ? x : y;
    });

    out.notes = mergeMaps(local.notes, remote.notes, function (x, y) {
      var mx = (x && typeof x === 'object') ? x : {}, my = (y && typeof y === 'object') ? y : {};
      return mergeMaps(mx, my, function (p, q) {
        return (Number(q && q.at) || 0) > (Number(p && p.at) || 0) ? q : p;
      });
    });

    var cx = (local.review && local.review.cards) || {}, cy = (remote.review && remote.review.cards) || {};
    out.review.cards = mergeMaps(cx, cy, function (x, y) {
      var lx = Number(x && x.last) || 0, ly = Number(y && y.last) || 0;
      if (lx === ly) {
        var nx = (Number(x && x.r) || 0) + (Number(x && x.w) || 0);
        var ny = (Number(y && y.r) || 0) + (Number(y && y.w) || 0);
        return ny > nx ? y : x;
      }
      return ly > lx ? y : x;
    });

    out.views = mergeMaps(local.views, remote.views, function (x, y) {
      return (Number(x) || 0) >= (Number(y) || 0) ? x : y;
    });

    return out;
  }

  /* ---------- كتابة الدمج في المتصفح ---------- */
  function put(k, val) {
    var next = JSON.stringify(val);
    if (ls(k) === next) return false;
    lset(k, next);
    return true;
  }

  function applyTo(m) {
    var changed = false;
    if (hasProgress({ pos: m.pos })) changed = put('ls-pos', m.pos) || changed;
    if (m.dur && Object.keys(m.dur).length) changed = put('ls-dur', m.dur) || changed;
    if (m.notes && Object.keys(m.notes).length) changed = put('ls-notes', m.notes) || changed;
    if (m.review && m.review.cards && Object.keys(m.review.cards).length) changed = put('muse-review', { v: 1, cards: m.review.cards }) || changed;
    if (m.views && Object.keys(m.views).length) changed = put('muse-views', m.views) || changed;
    if (m.name && String(ls('muse-name') || '') !== String(m.name)) { lset('muse-name', m.name); changed = true; }
    return changed;
  }

  /* ---------- علامة «تقدمك محفوظ» ---------- */
  var pill = null, pillT = 0, toldOnce = false, styled = false;
  function stylePill() {
    if (styled) return;
    styled = true;
    try {
      var st = document.createElement('style');
      st.id = 'muse-save-css';
      st.textContent = '.muse-save-pill{position:fixed;inset-inline:0;bottom:calc(18px + env(safe-area-inset-bottom,0px));margin-inline:auto;width:max-content;max-width:88vw;z-index:9200;display:flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;font:inherit;font-size:13px;font-weight:700;color:#f7e6b4;background:rgba(24,18,14,.94);border:1px solid rgba(217,178,100,.42);box-shadow:0 12px 34px rgba(0,0,0,.42);opacity:0;transform:translateY(14px);pointer-events:none;transition:opacity .3s,transform .3s}.muse-save-pill.on{opacity:1;transform:none}.muse-save-dot{width:8px;height:8px;border-radius:50%;background:#8fd9a2;box-shadow:0 0 0 3px rgba(143,217,162,.18)}html[data-theme="light"] .muse-save-pill{background:#fffdf8;color:#2c2419;border-color:rgba(150,116,60,.34)}.muse-save-state{display:block;margin-top:6px;font-weight:700;color:#9fd0a8;opacity:.85}.muse-save-state.on{color:#8fd9a2}html[data-theme="light"] .muse-save-state{color:#3f7a52}';
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
  }
  function clock() {
    var d = new Date(), h = d.getHours(), m = d.getMinutes();
    var ap = h < 12 ? 'ص' : 'م';
    h = h % 12; if (!h) h = 12;
    return ar(h) + ':' + ar(m < 10 ? '0' + m : m) + ' ' + ap;
  }
  function markSaved() {
    var at = clock();
    try {
      var els = document.querySelectorAll('[data-muse-saved]');
      for (var i = 0; i < els.length; i++) {
        els[i].textContent = 'تقدمك محفوظ · ' + at;
        els[i].classList.add('on');
      }
    } catch (e) {}
    /* إشعار صغير أول حفظة في الزيارة، وبعد كده سكوت */
    if (toldOnce) return;
    toldOnce = true;
    try {
      stylePill();
      if (!pill) {
        pill = document.createElement('div');
        pill.className = 'muse-save-pill';
        pill.setAttribute('role', 'status');
        pill.setAttribute('aria-live', 'polite');
        document.body.appendChild(pill);
      }
      pill.innerHTML = '<span class="muse-save-dot"></span>تقدمك محفوظ تلقائيًا · ' + at;
      pill.classList.add('on');
      clearTimeout(pillT);
      pillT = setTimeout(function () { if (pill) pill.classList.remove('on'); }, 4200);
    } catch (e) {}
  }

  /* ---------- الحفظ ---------- */
  var busy = false, timer = 0, tries = 0;

  function schedule(ms) {
    if (timer) return;
    timer = setTimeout(function () { timer = 0; save('auto'); }, Math.max(1000, ms || DEBOUNCE));
  }

  /* mode: 'auto' (بينتظر وقته) | 'flush' (عند الخروج من الصفحة) */
  function save(mode) {
    if (busy) return;
    var d = collect();
    if (!hasProgress(d)) return;
    var s = sig(d);
    if (s === (ls(SNAP) || '')) return;
    var now = Date.now(), prev = Number(ls(AT) || 0);
    if (mode !== 'flush' && prev && now - prev < MIN_GAP) { schedule(MIN_GAP - (now - prev) + 500); return; }
    busy = true;
    var body;
    try { body = JSON.stringify({ code: code(), data: d }); } catch (e) { busy = false; return; }
    fetch(API + '/api/progress/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body,
      keepalive: true
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || j.ok !== true) throw new Error('bad');
      lset(SNAP, s);
      lset(AT, String(Date.now()));
      lset(PEND, '0');
      tries = 0;
      markSaved();
    }).catch(function () {
      lset(PEND, '1');
      if (tries < MAX_TRY) { tries++; schedule(30000 * tries); }
    }).then(function () { busy = false; });
  }

  /* ---------- الاسترجاع ---------- */
  function restore() {
    var c = code();
    if (!c) return;
    var url = API + '/api/progress/load?code=' + encodeURIComponent(c);
    fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (j) {
      var remote = (j && j.data && typeof j.data === 'object') ? j.data : null;
      var local = collect();
      if (!remote || !hasProgress(remote)) {
        /* مفيش نسخة سحابية: نرفع اللي على الجهاز (ترحيل التقدم القديم) */
        if (hasProgress(local)) save('flush');
        return;
      }
      var m = merge(local, remote);
      applyTo(m);
      lset(SNAP, sig(remote));       /* اللي على السيرفر دلوقتي */
      lset(AT, String(Date.now()));
      /* لو الدمج زوّد حاجة عن السيرفر، الحفظة الجاية هترفعها لوحدها */
    }).catch(function () { /* أوفلاين: التقدم محلي زي ما هو */ });
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    restore();

    var lastCode = code();
    setInterval(function () {
      if (busy) return;
      var c = code();
      if (c !== lastCode) {           /* الطالب سجّل دخول أو خرج: نسترجع حسابه الأول */
        lastCode = c;
        lset(SNAP, '');
        restore();
        return;
      }
      var d = collect();
      if (!hasProgress(d)) return;
      if (sig(d) === (ls(SNAP) || '')) return;
      schedule(DEBOUNCE);
    }, TICK);

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') save('flush');
    });
    window.addEventListener('pagehide', function () { save('flush'); });
    window.addEventListener('online', function () {
      if (ls(PEND) === '1') { tries = 0; save('auto'); }
    });
    window.addEventListener('storage', function (e) {
      if (!e || !e.key) return;
      if (/^(ls-pos|ls-dur|ls-notes|muse-review|muse-name|muse-views)/.test(e.key)) schedule(DEBOUNCE);
    });
  }

  window.MuseSave = { code: code, collect: collect, save: save, restore: restore, merge: merge, sig: sig };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
