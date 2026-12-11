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
        + 'body{padding-bottom:calc(30px + env(safe-area-inset-bottom))}';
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
    + '.sh-about a:hover{color:#f7e6b4}'
    + '.sh-rem{position:fixed;inset-inline:12px;bottom:78px;margin:auto;max-width:420px;z-index:8500;display:flex;align-items:center;gap:12px;'
    + 'padding:13px 14px;border-radius:16px;border:1px solid var(--m-line,rgba(217,178,100,.35));'
    + 'background:var(--m-panel,#1b1512);color:var(--m-txt,#efe4d2);box-shadow:0 20px 44px -18px rgba(0,0,0,.9);'
    + 'opacity:0;transform:translateY(14px);transition:opacity .3s ease,transform .3s ease}'
    + '.sh-rem.on{opacity:1;transform:none}'
    + '.sh-rem-ic{flex:0 0 auto;width:36px;height:36px;border-radius:12px;display:grid;place-items:center;'
    + 'background:linear-gradient(160deg,var(--m-accent-2,#f7e6b4),var(--m-accent,#d9b264));color:#241a09}'
    + '.sh-rem-tx{flex:1;min-width:0;font-size:13px;line-height:1.6}'
    + '.sh-rem-tx b{display:block;font-size:14px;font-weight:800;margin-bottom:2px}'
    + '.sh-rem a{flex:0 0 auto;font-size:12.5px;font-weight:800;color:#241a09;background:linear-gradient(160deg,var(--m-accent-2,#f7e6b4),var(--m-accent,#d9b264));'
    + 'padding:8px 14px;border-radius:999px;text-decoration:none}'
    + '.sh-rem-x{flex:0 0 auto;background:none;border:0;color:var(--m-txt-3,#8d8073);font-size:17px;cursor:pointer;padding:0 2px;line-height:1}'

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
  var MDICON = {
    home: '<path d="M4 5.6A2.6 2.6 0 0 1 6.6 3H20v15.2H6.6A2.6 2.6 0 0 0 4 20.8z"/><path d="M4 20.8A2.6 2.6 0 0 1 6.6 18H20v3H6.6A2.6 2.6 0 0 1 4 20.8z"/>',
    me: '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/>',
    review: '<rect x="3.2" y="7" width="11.6" height="13.6" rx="2.6"/><path d="M8 4.6h9.4A2.6 2.6 0 0 1 20 7.2v8.4"/><path d="M6.6 12.6h4.8M6.6 16.2h3.2"/>',
    trophy: '<path d="M8 3.8h8v4.4a4 4 0 0 1-8 0z"/><path d="M8 5H5.4a2.6 2.6 0 0 0 2.6 4.6M16 5h2.6A2.6 2.6 0 0 1 16 9.6"/><path d="M12 12.2v3.6M8.8 20h6.4M10.2 20l.6-4.2h2.4l.6 4.2"/>',
    chart: '<path d="M4 20h16"/><rect x="5.8" y="11" width="3.1" height="6" rx="1.1"/><rect x="10.5" y="6.6" width="3.1" height="10.4" rx="1.1"/><rect x="15.2" y="13" width="3.1" height="4" rx="1.1"/>',
    admin: '<path d="M12 3 4.6 5.8v5.1c0 4.3 3 8 7.4 9.6 4.4-1.6 7.4-5.3 7.4-9.6V5.8L12 3Z"/><path d="M9.3 12.1l1.9 1.9 3.5-3.7"/>',
    sliders: '<path d="M4 7.2h8.4M17.2 7.2H20M4 16.8h2.8M11.6 16.8H20"/><circle cx="14.8" cy="7.2" r="2.4"/><circle cx="9.2" cy="16.8" r="2.4"/>',
    info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.2M12 7.9v.1"/>',
    mail: '<rect x="3" y="5.6" width="18" height="12.8" rx="2.8"/><path d="m4.2 7.4 7.8 5.6 7.8-5.6"/>',
    duel: '<path d="M4.6 4.6 14.4 14.4M19.4 4.6 9.6 14.4"/><path d="M12.6 15.6 15.6 12.6 20 17l-3 3z"/><path d="M11.4 15.6 8.4 12.6 4 17l3 3z"/>'
  };

  var SECTIONS = [
    { t: 'المذاكرة', items: [
      { href: '/', label: 'كل المواد', icon: 'home' },
      { href: '/me/', label: 'ملفي', icon: 'me' },
      { href: '/review/', label: 'المراجعة', icon: 'review' },
      { href: '/duel/', label: 'تحدي', icon: 'duel' }
    ] },
    { t: 'التقدّم', items: [
      { href: '/leaderboard/', label: 'لوحة الشرف', icon: 'trophy' },
      { href: '/stats/', label: 'الإحصائيات', icon: 'chart' }
    ] },
    { t: 'الموقع', items: [
      { href: '/settings/', label: 'الإعدادات', icon: 'sliders' },
      { href: '/about/', label: 'عن الموقع', icon: 'info' },
      { href: '/dev/', label: 'تواصل مع المطور', icon: 'mail' },
      { href: '/admin/', label: 'لوحة التحكم', icon: 'admin', owner: true }
    ] }
  ];

  function mdSvg(k) {
    return '<svg class="md-ic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" '
      + 'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (MDICON[k] || '') + '</svg>';
  }

  function here() {
    var p = location.pathname.replace(/\/+$/, '') + '/';
    if (/^\/(subject|chapter)\//.test(p)) return '/';
    return p;
  }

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
        '.muse-fab{position:fixed;inset-inline-end:16px;bottom:18px;z-index:8600;width:48px;height:48px;border-radius:16px;display:grid;place-items:center;background:rgba(20,16,14,.94);color:#d9b264;border:1px solid rgba(217,178,100,.45);cursor:pointer;padding:0}',
        '.muse-back{position:fixed;inset:0;z-index:8700;background:rgba(6,5,4,.62);backdrop-filter:blur(3px);opacity:0;transition:opacity .28s ease}',
        '.muse-back.is-open{opacity:1}',
        '.muse-drawer{position:fixed;top:0;bottom:0;inset-inline-start:0;z-index:8800;width:min(86vw,336px);background:linear-gradient(180deg,#171210,#100d0b 60%);border-inline-end:1px solid rgba(217,178,100,.22);transform:translateX(-104%);transition:transform .32s cubic-bezier(.22,.85,.2,1);display:flex;flex-direction:column;overflow-y:auto;overscroll-behavior:contain;color:#efe4d2;box-shadow:24px 0 70px rgba(0,0,0,.6)}',
        '[dir="rtl"] .muse-drawer{transform:translateX(104%)}',
        '.muse-drawer.is-open{transform:translateX(0)}',
        '.muse-drawer-head{display:flex;align-items:flex-start;gap:12px;padding:20px 18px 16px;border-bottom:1px solid rgba(217,178,100,.14);background:radial-gradient(120% 100% at 100% 0%,rgba(217,178,100,.14),transparent 62%)}',
        '.md-ava{flex:0 0 auto;width:42px;height:42px;border-radius:14px;display:grid;place-items:center;font-size:17px;font-weight:800;color:#241a09;background:linear-gradient(150deg,#f7e6b4,#d9b264 52%,#b98f3c);box-shadow:0 8px 18px -6px rgba(217,178,100,.6),inset 0 1px 0 rgba(255,255,255,.55)}',
        '.md-id{flex:1;min-width:0}',
        '.md-id b{display:block;font-size:16px;line-height:1.2;color:#f7e6b4;letter-spacing:.14em}',
        '.md-id small{display:block;margin-top:4px;font-size:11px;line-height:1.5;color:#8d8073}',
        '.muse-x{flex:0 0 auto;width:32px;height:32px;border-radius:11px;border:1px solid rgba(217,178,100,.28);background:rgba(255,255,255,.03);color:#d9b264;font-size:16px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0;transition:background .2s ease,color .2s ease,border-color .2s ease}',
        '.muse-x:hover{background:rgba(217,178,100,.14);color:#f7e6b4;border-color:rgba(217,178,100,.5)}',
        '.muse-nav{display:flex;flex-direction:column;gap:2px;padding:8px 10px 6px}',
        '.md-sec{padding:14px 10px 6px;font-size:10.5px;font-weight:700;letter-spacing:.16em;color:#8d8073}',
        '.md-sec:first-child{padding-top:8px}',
        '.muse-nav a{position:relative;display:flex;align-items:center;gap:11px;padding:11px 12px;border-radius:13px;color:#d8cbb8;text-decoration:none;font-size:14.5px;font-weight:600;line-height:1.3;transition:background .2s ease,color .2s ease}',
        '.md-ic{flex:0 0 auto;color:#a08f7c;transition:color .2s ease,transform .25s ease}',
        '.muse-nav a:hover{background:rgba(217,178,100,.09);color:#f7e6b4}',
        '.muse-nav a:hover .md-ic{color:#d9b264;transform:translateY(-1px)}',
        '.muse-nav a[aria-current="page"]{background:linear-gradient(90deg,rgba(217,178,100,.2),rgba(217,178,100,.05));color:#fff3d6;font-weight:800}',
        '.muse-nav a[aria-current="page"] .md-ic{color:#f7e6b4}',
        '.muse-nav a[aria-current="page"]::before{content:"";position:absolute;inset-inline-start:0;top:50%;transform:translateY(-50%);width:3px;height:22px;border-radius:3px;background:linear-gradient(180deg,#f7e6b4,#b98f3c)}',
        '.muse-nav a.is-soon{opacity:.55;pointer-events:none}',
        '.muse-soon{font-size:10.5px;color:#14100e;background:#d9b264;border-radius:999px;padding:2px 8px;margin-inline-start:auto}',
        '.muse-recent{padding:4px 10px 10px}',
        '.muse-recent a{display:block;padding:9px 12px;border-radius:11px;text-decoration:none;color:#cfc0a8;font-size:13px;transition:background .2s ease,color .2s ease}',
        '.muse-recent a:hover{background:rgba(217,178,100,.08);color:#f7e6b4}',
        '.muse-recent small{display:block;color:#8a7d6d;font-size:11px;margin-top:2px}',
        '.muse-drawer-foot{margin-top:auto;padding:14px 18px 18px;font-size:11px;line-height:1.6;color:#7d7164;border-top:1px solid rgba(217,178,100,.12)}',
        'html[data-theme="light"] .muse-drawer{background:linear-gradient(180deg,#fffdf8,#fbf3e4);border-inline-end-color:rgba(150,116,60,.24);color:#2c2419;box-shadow:24px 0 70px rgba(90,70,40,.28)}',
        'html[data-theme="light"] .muse-drawer-head{border-bottom-color:rgba(150,116,60,.18);background:radial-gradient(120% 100% at 100% 0%,rgba(217,178,100,.22),transparent 62%)}',
        'html[data-theme="light"] .md-id b{color:#8a6320}',
        'html[data-theme="light"] .md-id small{color:#8c7c66}',
        'html[data-theme="light"] .md-sec{color:#6f5f49}',
        'html[data-theme="light"] .muse-nav a{color:#4a3d2c}',
        'html[data-theme="light"] .md-ic{color:#9a8a72}',
        'html[data-theme="light"] .muse-nav a:hover{background:rgba(217,178,100,.16);color:#7a5518}',
        'html[data-theme="light"] .muse-nav a[aria-current="page"]{background:linear-gradient(90deg,rgba(217,178,100,.3),rgba(217,178,100,.08));color:#5f4310}',
        'html[data-theme="light"] .muse-nav a[aria-current="page"] .md-ic{color:#8a6320}',
        'html[data-theme="light"] .muse-recent a{color:#5f5140}',
        'html[data-theme="light"] .muse-recent small{color:#5f5140}',
        'html[data-theme="light"] .muse-drawer-foot{color:#6b5b46}',
        'html[data-theme="light"] .muse-drawer-foot{color:#8c7c66;border-top-color:rgba(150,116,60,.16)}',
        '.sh-duel{display:block;position:relative;margin:14px 0 18px;padding:18px 18px 16px;border-radius:20px;overflow:hidden;text-decoration:none;color:#f6ecdb;border:1px solid rgba(217,178,100,.42);background:radial-gradient(420px 200px at 85% -30%,rgba(217,178,100,.34),transparent 62%),linear-gradient(160deg,#241a10,#14100e 72%);box-shadow:0 16px 40px rgba(0,0,0,.42),inset 0 1px 0 rgba(247,230,180,.14)}',
        '.sh-duel:before{content:"";position:absolute;inset:0;background:radial-gradient(220px 140px at 12% 120%,rgba(143,209,158,.18),transparent 70%);pointer-events:none}',
        '.sh-duel-t{position:relative;display:flex;align-items:center;gap:9px;font-size:19px;font-weight:700;color:#f7e6b4;margin:0 0 4px}',
        '.sh-duel-t svg{width:22px;height:22px;flex:none;stroke:#f7e6b4}',
        '.sh-duel-p{position:relative;margin:0 0 12px;font-size:13.5px;line-height:1.75;color:#c8b9a3}',
        '.sh-duel-b{position:relative;display:inline-flex;align-items:center;gap:7px;padding:9px 16px;border-radius:12px;font-size:14.5px;font-weight:700;color:#2a1d08;background:linear-gradient(160deg,#f7e6b4,#d9b264)}',
        '.sh-duel-n{position:relative;display:inline-block;margin-inline-start:10px;font-size:12px;color:#9fd66b}',
        'html[data-theme="light"] .sh-duel{color:#2c2419;border-color:rgba(150,116,60,.34);background:radial-gradient(420px 200px at 85% -30%,rgba(217,178,100,.34),transparent 62%),linear-gradient(160deg,#fffaf0,#f6ecd8 72%);box-shadow:0 14px 34px rgba(90,70,40,.16)}',
        'html[data-theme="light"] .sh-duel-t{color:#6b4a12}',
        'html[data-theme="light"] .sh-duel-p{color:#6f6250}',
        'html[data-theme="light"] .muse-x{background:rgba(150,116,60,.06);color:#8a6320}',
        '@media (max-width:760px){.muse-fab{width:46px;height:46px;inset-inline-end:13px;bottom:15px}}'
      ].join('\n');
      document.head.appendChild(css);
    }

    var now = here();
    var navHtml = SECTIONS.map(function (sec) {
      var links = sec.items.map(function (n) {
        var cur = n.href === now ? ' aria-current="page"' : '';
        return '<a href="' + n.href + '"' + cur + (n.owner ? ' data-owner-only' : '') + '>'
          + mdSvg(n.icon) + '<span>' + n.label + '</span></a>';
      }).join('');
      return '<div class="md-sec">' + sec.t + '</div>' + links;
    }).join('');

    var rows = recent();
    var recentHtml = '';
    if (rows.length) {
      recentHtml = '<div class="md-sec">آخر فصول فتحتها</div><div class="muse-recent">' + rows.map(function (r) {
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
    panel.setAttribute('aria-label', 'القائمة الرئيسية');
    panel.innerHTML = '<div class="muse-drawer-head">'
      + '<span class="md-ava" aria-hidden="true">M</span>'
      + '<div class="md-id"><b>Muse</b><small>الفرقة الأولى · قسم الموسيقى</small></div>'
      + '<button type="button" class="muse-x" aria-label="إقفال القائمة">✕</button>'
      + '</div>'
      + '<nav class="muse-nav">' + navHtml + '</nav>'
      + recentHtml
      + '<div class="muse-drawer-foot">منصّة Muse — شرح لمنهج الفرقة الأولى، قسم الموسيقى.<span class="muse-save-state" data-muse-saved>تقدمك محفوظ تلقائيًا</span></div>';

    var fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'museMenuBtn';
    fab.className = 'muse-fab';
    fab.setAttribute('aria-label', 'القائمة');
    fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

    function open() {
      back.hidden = false;
      void back.offsetWidth;
      back.classList.add('is-open');
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      fab.setAttribute('aria-expanded', 'true');
    }
    function close() {
      back.classList.remove('is-open');
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      fab.setAttribute('aria-expanded', 'false');
      setTimeout(function () { back.hidden = true; }, 280);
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

  /* ---------- تذكير المراجعة اليومي ---------- */
  function showReminder() {
    if (document.querySelector('.sh-rem')) return;
    var el = document.createElement('div');
    el.className = 'sh-rem';
    el.setAttribute('role', 'status');
    el.innerHTML = '<span class="sh-rem-ic" aria-hidden="true">'
      + '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/></svg>'
      + '</span>'
      + '<span class="sh-rem-tx"><b>وقت المراجعة</b>٥ دقايق على بطاقات المراجعة وهتفضل فاكر.</span>'
      + '<a href="/review/">راجع دلوقتي</a>'
      + '<button type="button" class="sh-rem-x" aria-label="إقفال التذكير">×</button>';
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('on'); });
    el.querySelector('.sh-rem-x').addEventListener('click', function () { el.remove(); });
  }

  function maybeRemind() {
    try {
      var s = JSON.parse(localStorage.getItem('muse-set') || '{}') || {};
      var r = s.reminder;
      if (!r || !r.on || !r.time) return;
      if (/^\/(review|settings)\//.test(location.pathname)) return;
      var now = new Date();
      var stamp = now.getFullYear() + '-' + ('0' + (now.getMonth() + 1)).slice(-2) + '-' + ('0' + now.getDate()).slice(-2);
      if (localStorage.getItem('muse-remind-last') === stamp) return;
      var hm = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
      if (hm < r.time) return;
      localStorage.setItem('muse-remind-last', stamp);
      setTimeout(showReminder, 1200);
      if (s.notify === true) {
        try {
          if (window.Notification && window.Notification.permission === 'granted') {
            var n = new window.Notification('وقت المراجعة', {
              body: '٥ دقايق على بطاقات المراجعة وهتفضل فاكر.',
              icon: '/favicon.ico',
              tag: 'muse-remind'
            });
            n.onclick = function () { try { window.focus(); n.close(); } catch (e) {} };
          }
        } catch (e) {}
      }
    } catch (e) {}
  }

  function loadLb() {
    if (!document.getElementById('muse-lb-js')) {
      var el = document.createElement('script');
      el.id = 'muse-lb-js';
      el.src = '/lb.js';
      el.defer = true;
      document.head.appendChild(el);
    }
    if (!document.getElementById('muse-week-js')) {
      var wk = document.createElement('script');
      wk.id = 'muse-week-js';
      wk.src = '/week.js';
      wk.defer = true;
      document.head.appendChild(wk);
    }
  }

  /* كارت «تحدي» على الرئيسية */
  function addDuelCard() {
    if (!/^\/(index\.html)?$/.test(location.pathname)) return;
    if (document.querySelector('.sh-duel')) return;
    var hero = document.querySelector('.ls-page .nb-hero') || document.querySelector('.ls-page .nb-now');
    if (!hero || !hero.parentNode) return;
    var a = document.createElement('a');
    a.className = 'sh-duel';
    a.href = '/duel/';
    a.innerHTML = '<div class="sh-duel-t">' + mdSvg('duel') + 'تحدي</div>'
      + '<p class="sh-duel-p">اعمل غرفة على أي مادة، ابعت الكود لزمايلك، والكل يجاوب نفس السؤال في نفس اللحظة. الأول تطلعله شهادة.</p>'
      + '<span class="sh-duel-b">ابدأ تحدي</span><span class="sh-duel-n">لحد ١٠٠ لاعب</span>';
    hero.parentNode.insertBefore(a, hero.nextSibling);
  }

  function scan() {
    injectCSS();
    loadLb();
    addToHeader();
    addToPlayer();
    addMenu();
    addDuelCard();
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
    maybeRemind();
    mo.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
