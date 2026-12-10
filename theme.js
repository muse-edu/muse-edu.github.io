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

  window.MuseSet = { get: read, set: write, apply: apply, key: KEY, defaults: DEFAULTS };

  apply();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
      if (read().theme === 'auto') apply();
    });
  } catch (e) {}
})();
