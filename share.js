/* Muse — زرار «شارك» + لينك صفحة «عن الموقع».
   بيستخدم Web Share API على الموبايل، ولو مش مدعوم بينسخ اللينك ويقول «اتنسخ». */
(function () {
  if (window.__museShare) return;
  window.__museShare = 1;

  /* صفحات الفصل: بنرفع زرار فهيم فوق شريط التحميل وبنسب مكان تحته
     عشان مفيش زرار يتغطى على الموبايل. */
  try {
    if (/^\/chapter\//.test(location.pathname) && !document.getElementById('muse-chapter-spacing')) {
      var _cs = document.createElement('style');
      _cs.id = 'muse-chapter-spacing';
      _cs.textContent = '.ai-fab{bottom:calc(96px + env(safe-area-inset-bottom))!important}'
        + '.muse-fab{bottom:calc(96px + env(safe-area-inset-bottom))!important}'
        + 'body{padding-bottom:calc(26px + env(safe-area-inset-bottom))}';
      (document.head || document.documentElement).appendChild(_cs);
    }
  } catch (e) {}

  /* عدّاد فتح الفصول — محلي على الجهاز بس، بيقراه /stats/ */
  try {
    var _vm = /^\/chapter\/([^\/]+)\/([^\/]+)/.exec(location.pathname);
    if (_vm) {
      var _k = _vm[1] + '/' + _vm[2], _map = {};
      try { _map = JSON.parse(localStorage.getItem('muse-views') || '{}') || {}; } catch (e) { _map = {}; }
      _map[_k] = (Number(_map[_k]) || 0) + 1;
      localStorage.setItem('muse-views', JSON.stringify(_map));
    }
  } catch (e) {}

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

  /* ---------- القائمة الجانبية ---------- */
  var NAV = [
    { href: '/me/', label: 'ملفي' },
    { href: '/leaderboard/', label: 'لوحة الشرف' },
    { href: '/about/', label: 'عن الموقع' },
    { href: '/stats/', label: 'الإحصائيات' },
    { href: '/settings/', label: 'الإعدادات' },
    { href: '/about/#contact', label: 'التواصل مع المطور' }
  ];

  function recent() {
    var pos = {};
    try { pos = JSON.parse(localStorage.getItem('ls-pos') || '{}') || {}; } catch (e) { pos = {}; }
    var out = [];
    for (var k in pos) {
      if (!Object.prototype.hasOwnProperty.call(pos, k)) continue;
      var r = pos[k];
      if (!r || !r.t || k.indexOf('/') < 0) continue;
      out.push({ k: k, t: +r.t || 0 });
    }
    out.sort(function (a, b) { return b.t - a.t; });
    return out.slice(0, 3);
  }

  function chapTitle(key) {
    var parts = key.split('/');
    var sub = parts[0], ch = parts[1];
    try {
      if (typeof subjects !== 'undefined' && subjects) {
        for (var i = 0; i < subjects.length; i++) {
          var s = subjects[i];
          if (!s || s.id !== sub || !s.chapters) continue;
          for (var j = 0; j < s.chapters.length; j++) {
            var c = s.chapters[j];
            if (c && (c.id === ch || c.key === key)) return { t: c.title || ch, s: s.title || sub };
          }
          return { t: ch, s: s.title || sub };
        }
      }
    } catch (e) {}
    return { t: ch, s: sub };
  }

  function addMenu() {
    if (document.getElementById('museMenuBtn')) return;
    var css = document.getElementById('muse-menu-css');
    if (!css) {
      css = document.createElement('style');
      css.id = 'muse-menu-css';
      css.textContent = [
        '.muse-fab{position:fixed;inset-inline-end:14px;bottom:16px;z-index:8600;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:rgba(20,16,14,.94);color:#d9b264;border:1px solid rgba(217,178,100,.5);box-shadow:0 6px 20px rgba(0,0,0,.45);cursor:pointer;padding:0;transition:transform .25s ease,background .2s ease}',
        '.muse-fab:hover{background:#1d1714;color:#f7e6b4}',
        '.muse-back{position:fixed;inset:0;z-index:8700;background:rgba(6,5,4,.6);backdrop-filter:blur(2px)}',
        '.muse-drawer{position:fixed;top:0;bottom:0;inset-inline-start:0;z-index:8800;width:min(82vw,320px);background:#14100e;border-inline-end:1px solid rgba(217,178,100,.28);box-shadow:-18px 0 40px rgba(0,0,0,.5);transform:translateX(105%);transition:transform .26s ease;display:flex;flex-direction:column;overflow-y:auto;color:#efe4d2}',
        '.muse-drawer.is-open{transform:translateX(0)}',
        '.muse-drawer-head{display:flex;align-items:center;justify-content:space-between;padding:18px 18px 14px;border-bottom:1px solid rgba(217,178,100,.18)}',
        '.muse-drawer-head b{font-size:18px;color:#f7e6b4;letter-spacing:.5px}',
        '.muse-x{background:none;border:1px solid rgba(217,178,100,.35);color:#d9b264;width:32px;height:32px;border-radius:10px;font-size:18px;line-height:1;cursor:pointer}',
        '.muse-nav{display:flex;flex-direction:column;padding:10px 10px 4px}',
        '.muse-nav a{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:13px 12px;border-radius:12px;color:#efe4d2;text-decoration:none;font-size:15px;border-bottom:1px solid rgba(217,178,100,.08)}',
        '.muse-nav a:hover{background:rgba(217,178,100,.1);color:#f7e6b4}',
        '.muse-nav a.is-soon{opacity:.6;pointer-events:none}',
        '.muse-soon{font-size:11px;color:#14100e;background:#d9b264;border-radius:999px;padding:2px 8px}',
        '.muse-sec{padding:16px 22px 6px;font-size:11.5px;color:#9b8d7d;letter-spacing:.4px}',
        '.muse-recent{padding:0 10px 10px}',
        '.muse-recent a{display:block;padding:9px 12px;border-radius:10px;text-decoration:none;color:#cfc0a8;font-size:13px}',
        '.muse-recent a:hover{background:rgba(217,178,100,.08);color:#f7e6b4}',
        '.muse-recent small{display:block;color:#8a7d6d;font-size:11px;margin-top:2px}',
        '.muse-drawer-foot{margin-top:auto;padding:14px 18px 18px;font-size:11.5px;color:#8a7d6d;border-top:1px solid rgba(217,178,100,.14)}',
        '@media (max-width:760px){.muse-fab{width:44px;height:44px;inset-inline-end:12px;bottom:14px}}'
      ].join('\n');
      document.head.appendChild(css);
    }

    var items = NAV.map(function (n) {
      return '<a href="' + n.href + '"' + (n.soon ? ' class="is-soon" aria-disabled="true"' : '') + '><span>' + n.label + '</span>' + (n.soon ? '<span class="muse-soon">قريب</span>' : '') + '</a>';
    }).join('');

    var rows = recent();
    var recentHtml = '';
    if (rows.length) {
      recentHtml = '<div class="muse-sec">آخر فصول فتحتها</div><div class="muse-recent">' + rows.map(function (r) {
        var info = chapTitle(r.k);
        return '<a href="/chapter/' + r.k + '/"><span>' + info.t + '</span><small>' + info.s + '</small></a>';
      }).join('') + '</div>';
    }

    var back = document.createElement('div');
    back.className = 'muse-back';
    back.hidden = true;

    var panel = document.createElement('aside');
    panel.id = 'museDrawer';
    panel.className = 'muse-drawer';
    panel.setAttribute('dir', 'rtl');
    panel.setAttribute('aria-hidden', 'true');
    panel.innerHTML = '<div class="muse-drawer-head"><b>Muse</b><button type="button" class="muse-x" aria-label="إقفال القائمة">✕</button></div>'
      + '<nav class="muse-nav">' + items + '</nav>'
      + recentHtml
      + '<div class="muse-drawer-foot">منصّة Muse — شرح لمنهج الفرقة الأولى، قسم الموسيقى.</div>';

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'museMenuBtn';
    fab.className = 'muse-fab';
    fab.setAttribute('aria-label', 'القائمة');
    fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

    function open() {
      back.hidden = false;
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      fab.setAttribute('aria-expanded', 'true');
    }
    function close() {
      back.hidden = true;
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      fab.setAttribute('aria-expanded', 'false');
    }

    fab.addEventListener('click', function (e) { e.preventDefault(); open(); });
    back.addEventListener('click', close);
    panel.querySelector('.muse-x').addEventListener('click', close);
    panel.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a') : null;
      if (a && !a.classList.contains('is-soon')) close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    /* مايغطّيش المشغّل: يطلع فوق الفيديو لو اتقاطع معاه */
    function guard() {
      var mp = document.querySelector('.mp, video');
      if (!mp) { fab.style.transform = ''; return; }
      var r = mp.getBoundingClientRect();
      var b = fab.getBoundingClientRect();
      if (!r.width || !r.height) { fab.style.transform = ''; return; }
      var hit = !(r.bottom < b.top || r.top > b.bottom || r.right < b.left || r.left > b.right);
      fab.style.transform = hit ? 'translateY(-' + Math.round(b.bottom - r.top + 12) + 'px)' : '';
    }
    window.addEventListener('scroll', guard, { passive: true });
    window.addEventListener('resize', guard);
    setTimeout(guard, 600);

    document.body.appendChild(back);
    document.body.appendChild(panel);
    document.body.appendChild(fab);
  }

  function loadLb() {
    if (document.getElementById('muse-lb-js')) return;
    var el = document.createElement('script');
    el.id = 'muse-lb-js';
    el.src = '/lb.js';
    el.defer = true;
    document.head.appendChild(el);
  }

  function scan() {
    injectCSS();
    loadLb();
    addToHeader();
    addToPlayer();
    addMenu();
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
