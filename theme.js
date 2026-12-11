try{document.documentElement.setAttribute('data-muse-role', localStorage.getItem('muse-role') === 'owner' ? 'owner' : 'student');}catch(e){}
/* Muse — محرّك الإعدادات (theme engine)
   بيقرا إعدادات الطالب من localStorage ويطبّقها على <html>:
   data-theme / data-accent / data-size / data-motion.
   بيشتغل على كل الصفحات من غير ما يلمس أي وظيفة تانية. */
(function () {
  if (window.MuseSet) return;
  var KEY = 'muse-set';
  var DEFAULTS = {
    theme: 'auto',
    accent: 'gold',
    size: 'm',
    motion: true,
    namePublic: true,
    weekTab: true,
    notify: false,
    reminder: { on: false, time: '20:00' }
  };

  function read() {
    var v = {};
    try { v = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { v = {}; }
    var out = {};
    for (var k in DEFAULTS) if (Object.prototype.hasOwnProperty.call(DEFAULTS, k)) {
      out[k] = (v[k] === undefined || v[k] === null) ? DEFAULTS[k] : v[k];
    }
    for (var j in v) if (Object.prototype.hasOwnProperty.call(v, j) && !(j in out)) out[j] = v[j];
    return out;
  }

  function write(patch) {
    var cur = read();
    for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) cur[k] = patch[k];
    try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch (e) {}
    apply();
    try { window.dispatchEvent(new CustomEvent('museset', { detail: cur })); } catch (e) {}
    return cur;
  }

  function systemDark() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { return true; }
  }

  function apply() {
    var s = read();
    var html = document.documentElement;
    var dark = s.theme === 'dark' || (s.theme === 'auto' && systemDark());
    html.setAttribute('data-theme', dark ? 'dark' : 'light');
    html.setAttribute('data-accent', s.accent || 'gold');
    html.setAttribute('data-size', s.size || 'm');
    html.setAttribute('data-motion', s.motion === false ? 'off' : 'on');
    html.style.colorScheme = dark ? 'dark' : 'light';
    return s;
  }

  /* ---------- معرّف الجهاز (did) — مصدر واحد لكل الموقع ---------- */
  var DID_KEY = 'muse_did';
  var OLD_DID_KEY = 'muse-lb-id';

  function newUuid() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    } catch (e) {}
    var b = new Uint8Array(16);
    try { (window.crypto || window.msCrypto).getRandomValues(b); }
    catch (e) { for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256); }
    b[6] = (b[6] & 15) | 64;
    b[8] = (b[8] & 63) | 128;
    var h = '';
    for (var j = 0; j < 16; j++) h += ('0' + b[j].toString(16)).slice(-2);
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }

  /* المعرّف الرسمي للطالب: حساب جوجل أولاً (g + uid)، وإلا كود الجهاز.
     كل حاجة بتكتب للطالب — الحفظ، لوحة الشرف، الأسماء، الزيارات — بتستخدم نفس القيمة دي. */
  function canonicalId() {
    try {
      var g = (localStorage.getItem('muse-g-uid') || '').trim();
      if (/^[A-Za-z0-9_-]{6,64}$/.test(g)) return 'g' + g;
    } catch (e) {}
    return '';
  }

  function getDid() {
    var c = canonicalId();
    if (c) return c;
    var v = '';
    try {
      v = (localStorage.getItem(DID_KEY) || '').trim();
      if (v && /^[A-Za-z0-9_-]{6,64}$/.test(v)) return v;
      /* ترحيل: أي طالب عنده معرّف قديم في muse-lb-id بنحافظ عليه عشان نقاطه متضيعش */
      var old = (localStorage.getItem(OLD_DID_KEY) || '').trim();
      v = /^[A-Za-z0-9_-]{6,64}$/.test(old) ? old : newUuid();
      localStorage.setItem(DID_KEY, v);
      if (!(localStorage.getItem(OLD_DID_KEY) || '').trim()) localStorage.setItem(OLD_DID_KEY, v);
      return v;
    } catch (e) { return v || ''; }
  }

  window.getDid = getDid;
  window.MuseDid = { get: getDid, key: DID_KEY, fresh: newUuid };

  window.MuseSet = { get: read, set: write, apply: apply, key: KEY, defaults: DEFAULTS };

  /* حفظ التقدم التلقائي — بيتحمّل على كل صفحة إلا لوحة التحكم والشهادة */
  try {
    if (!/^\/(admin|certificate)\//.test(location.pathname) && !document.getElementById('muse-progress-js')) {
      var ps = document.createElement('script');
      ps.id = 'muse-progress-js';
      ps.src = '/progress.js';
      ps.defer = true;
      (document.head || document.documentElement).appendChild(ps);
    }
  } catch (e) {}

  apply();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
      if (read().theme === 'auto') apply();
    });
  } catch (e) {}
})();
