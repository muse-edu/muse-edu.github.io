/* Muse — تنبيه «محتاج نت للفيديو» وقت الأوفلاين (أو لو الفيديو فشل يتحمّل). */
(function () {
  if (window.__museOfflineHint) return;
  window.__museOfflineHint = 1;
  var MSG = 'محتاج نت للفيديو';

  function css() {
    if (document.getElementById('museOfflineCSS')) return;
    var s = document.createElement('style');
    s.id = 'museOfflineCSS';
    s.textContent = ''
      + '.muse-offline-note{position:absolute;inset-inline:12px;top:12px;z-index:6;margin:auto;width:max-content;'
      + 'max-width:calc(100% - 24px);padding:7px 14px;border-radius:999px;background:rgba(20,16,14,.86);'
      + 'border:1px solid rgba(217,178,100,.5);color:#f3dca6;font:700 12.5px/1.6 Tajawal,system-ui,sans-serif;'
      + 'box-shadow:0 10px 26px rgba(0,0,0,.45);pointer-events:none;text-align:center}'
      + '.muse-offline-note::before{content:"⚠ ";color:#d9b264}';
    document.head.appendChild(s);
  }

  function target() {
    var mp = document.querySelector('.mp');
    if (mp) return mp;
    var v = document.querySelector('video');
    return v ? (v.parentNode || null) : null;
  }

  function refresh() {
    var box = target();
    if (!box) return;
    css();
    var video = document.querySelector('video');
    var need = (navigator.onLine === false) || !!(video && video.error);
    var el = box.querySelector('.muse-offline-note');
    if (need) {
      if (!el) {
        el = document.createElement('div');
        el.className = 'muse-offline-note';
        el.setAttribute('role', 'status');
        el.textContent = MSG;
        box.appendChild(el);
      }
    } else if (el) {
      el.remove();
    }
  }


  /* «اختبرني» محتاج نت: الزرار يقولها بدل ما يفتح لوحة فاضية */
  function quizGuard(e) {
    if (navigator.onLine !== false) return;
    var t = e.target && e.target.closest ? e.target.closest('.qz-btn') : null;
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    t.classList.add('is-offline');
    t.setAttribute('title', 'اختبرني محتاج نت');
    var old = document.querySelector('.muse-toast');
    if (!old) {
      old = document.createElement('div');
      old.className = 'muse-toast';
      old.setAttribute('role', 'status');
      old.style.cssText = 'position:fixed;inset-inline:0;bottom:26px;margin:auto;width:max-content;max-width:86vw;z-index:99999;'
        + 'padding:10px 18px;border-radius:999px;background:linear-gradient(160deg,#f7e6b4,#d9b264);color:#241a09;'
        + 'font:800 13px/1.6 Tajawal,system-ui,sans-serif;box-shadow:0 14px 34px rgba(0,0,0,.5);pointer-events:none;text-align:center';
      document.body.appendChild(old);
    }
    old.textContent = 'اختبرني محتاج نت';
    clearTimeout(old._t);
    old._t = setTimeout(function () { old.remove(); }, 2400);
  }
  document.addEventListener('click', quizGuard, true);

  document.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'VIDEO') refresh();
  }, true);
  window.addEventListener('online', refresh);
  window.addEventListener('offline', refresh);
  window.addEventListener('load', refresh);
  new MutationObserver(refresh).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState !== 'loading') refresh();
})();
