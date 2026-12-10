/* Muse — زرار «شارك» + لينك صفحة «عن الموقع».
   بيستخدم Web Share API على الموبايل، ولو مش مدعوم بينسخ اللينك ويقول «اتنسخ». */
(function () {
  if (window.__museShare) return;
  window.__museShare = 1;

  var CSS = ''
    + '.sh-btn{display:inline-flex;align-items:center;gap:7px;margin-top:10px;padding:8px 15px;border-radius:999px;border:1px solid rgba(240,193,105,.42);background:rgba(240,193,105,.1);color:#f3dca6;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}'
    + '.sh-btn:hover{background:rgba(240,193,105,.2);border-color:rgba(240,193,105,.7)}'
    + '.sh-btn svg{flex:0 0 auto}'
    + '.mp .mp-bar .sh-mp{color:#f3e6c8}'
    + '.sh-toast{position:fixed;inset-inline:0;bottom:26px;margin:auto;width:max-content;max-width:86vw;z-index:99999;'
    + 'padding:10px 18px;border-radius:999px;background:linear-gradient(160deg,#f7e6b4,#d9b264);color:#241a09;'
    + 'font-size:13px;font-weight:800;box-shadow:0 14px 34px rgba(0,0,0,.5);opacity:0;transform:translateY(10px);'
    + 'transition:opacity .18s,transform .18s;pointer-events:none}'
    + '.sh-toast.on{opacity:1;transform:translateY(0)}'
    + '.sh-about{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:16px 12px 4px;font-size:12px;color:#9b8d7d}'
    + '.sh-about a{color:#d9b264;text-decoration:none;border-bottom:1px solid rgba(217,178,100,.35);padding-bottom:1px}'
    + '.sh-about a:hover{color:#f7e6b4}';

  function injectCSS() {
    if (document.getElementById('museShareCSS')) return;
    var st = document.createElement('style');
    st.id = 'museShareCSS';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function toast(msg) {
    var el = document.querySelector('.sh-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'sh-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    void el.offsetWidth;
    el.classList.add('on');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('on'); }, 1900);
  }

  function url() {
    return location.origin + location.pathname;
  }

  function title() {
    var t = (document.title || 'Muse').replace(/\s+/g, ' ').trim();
    return t || 'Muse';
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      toast(ok ? 'اتنسخ اللينك' : 'مش قادر أنسخ، ده اللينك: ' + text);
    } catch (e) {
      toast('مش قادر أنسخ، ده اللينك: ' + text);
    }
  }

  function copy(text) {
    var done = false;
    function finish(ok) {
      if (done) return;
      done = true;
      if (ok) toast('اتنسخ اللينك'); else legacyCopy(text);
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        var p = navigator.clipboard.writeText(text);
        if (p && typeof p.then === 'function') {
          p.then(function () { finish(true); }, function () { finish(false); });
        } else {
          finish(false);
          return;
        }
        setTimeout(function () { finish(false); }, 900);
        return;
      }
    } catch (e) {}
    finish(false);
  }

  function share() {
    var data = { title: title(), text: title(), url: url() };
    if (navigator.share) {
      navigator.share(data).catch(function (err) {
        if (err && err.name === 'AbortError') return;
        copy(data.url);
      });
      return;
    }
    copy(data.url);
  }

  var ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>';

  function addToHeader() {
    var head = document.querySelector('.file-header');
    if (!head || head.querySelector('[data-muse-share]')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'sh-btn';
    b.setAttribute('data-muse-share', '1');
    var label = /^\/chapter\//.test(location.pathname) ? 'شارك الفصل' : (/^\/subject\//.test(location.pathname) ? 'شارك المادة' : 'شارك الصفحة');
    b.innerHTML = ICON + '<span>' + label + '</span>';
    head.appendChild(b);
  }

  function addToPlayer() {
    var bar = document.querySelector('.mp .mp-bar');
    if (!bar || bar.querySelector('[data-muse-share]')) return;
    var row = bar.querySelector('.mp-row:not(.mp-row-seek)') || bar;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'mp-btn sh-mp';
    b.setAttribute('data-muse-share', '1');
    b.setAttribute('aria-label', 'شارك الفصل');
    b.setAttribute('title', 'شارك الفصل');
    b.innerHTML = ICON;
    var gap = row.querySelector('.mp-gap');
    if (gap) row.insertBefore(b, gap); else row.appendChild(b);
  }

  function addAboutLink() {
    var foot = document.querySelector('.file-closing');
    if (!foot || foot.querySelector('.sh-about')) return;
    var box = document.createElement('div');
    box.className = 'sh-about';
    box.innerHTML = '<a href="/me/" data-link>ملفي</a><span>·</span><a href="/review/" data-link>مراجعة سريعة</a><span>·</span><a href="/about/" data-link>عن الموقع</a><span>·</span><a href="/about/#contact" data-link>تواصل</a>';
    foot.appendChild(box);
  }

  function scan() {
    injectCSS();
    addToHeader();
    addToPlayer();
    addAboutLink();
  }

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-muse-share]') : null;
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    try { share(); } catch (err) { copy(url()); }
  }, true);

  var mo = new MutationObserver(function () { scan(); });
  function start() {
    scan();
    mo.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
