/* Muse — تحدي الأسبوع + الشارات
   بيقرا من الـWorker: /lb/week (الهدف + المتصدّرين + بطل الأسبوع اللي فات)
   و /lb/progress?did= (نقاط الطالب وترتيبه). مفيش أي حساب للأسبوع على العميل. */
(function () {
  if (window.__museWeek) return;
  window.__museWeek = 1;

  var API = 'https://muse-assistant.muse-edu.workers.dev/lb';
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function fmt(n) {
    try { return Number(n || 0).toLocaleString('ar-EG'); } catch (e) {
      return String(n || 0).replace(/[0-9]/g, function (d) { return AR[+d]; });
    }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function did() {
    try {
      if (window.MuseSave && window.MuseSave.code) { var c = String(window.MuseSave.code() || ''); if (c) return c; }
      if (typeof window.getDid === 'function') { var d = window.getDid(); if (d) return d; }
    } catch (e) {}
    try { return (localStorage.getItem('muse_did') || localStorage.getItem('muse-lb-id') || '').trim(); } catch (e) { return ''; }
  }
  function jget(u) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
    return fetch(u, { cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error('bad'); return r.json(); })
      .then(function (d) { clearTimeout(t); return d && d.ok === false ? null : d; })
      .catch(function () { clearTimeout(t); return null; });
  }

  /* ---------- رسم الشارات ---------- */
  var DEFS = '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>'
    + '<linearGradient id="wkGold" x1="0" y1="0" x2="1" y2="1">'
    + '<stop offset="0" stop-color="#fff8e2"/><stop offset=".45" stop-color="#eccb8c"/>'
    + '<stop offset="1" stop-color="#a87c2a"/></linearGradient>'
    + '<radialGradient id="wkGloss" cx=".34" cy=".28" r=".82">'
    + '<stop offset="0" stop-color="#fffdf6" stop-opacity=".95"/>'
    + '<stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient>'
    + '</defs></svg>';

  function medalSvg() {
    return '<svg class="wk-ic" viewBox="0 0 24 24" aria-hidden="true">'
      + '<path d="M8.2 1.6h7.6v5.2a3.8 3.8 0 0 1-7.6 0z" fill="url(#wkGold)" opacity=".85"/>'
      + '<circle cx="12" cy="14.6" r="6.3" fill="url(#wkGold)" stroke="#fff3cc" stroke-width=".9"/>'
      + '<circle cx="12" cy="14.6" r="6.3" fill="url(#wkGloss)"/>'
      + '<path d="M12 10.9l1.15 2.45 2.65.32-1.95 1.85.5 2.65L12 16.85l-2.35 1.32.5-2.65-1.95-1.85 2.65-.32z" fill="#6d4a11" opacity=".5"/>'
      + '</svg>';
  }
  function crownSvg() {
    return '<svg class="wk-ic" viewBox="0 0 24 24" aria-hidden="true">'
      + '<path d="M2.6 18.4h18.8l-1.7-9.6-4.9 3.5L12 4.6 9.2 12.3 4.3 8.8z" fill="url(#wkGold)" stroke="#fff3cc" stroke-width=".85" stroke-linejoin="round"/>'
      + '<path d="M2.6 18.4h18.8l-1.7-9.6-4.9 3.5L12 4.6 9.2 12.3 4.3 8.8z" fill="url(#wkGloss)"/>'
      + '<circle cx="12" cy="3.4" r="1.5" fill="#fff6d8"/><circle cx="3.7" cy="8.2" r="1.2" fill="#fff6d8"/><circle cx="20.3" cy="8.2" r="1.2" fill="#fff6d8"/>'
      + '</svg>';
  }
  function badge(kind) {
    if (kind === 'week_champion') return '<span class="wk-badge champion" title="بطل الأسبوع اللي فات">' + medalSvg() + '</span>';
    if (kind === 'week_leader') return '<span class="wk-badge leader" title="متصرّف الأسبوع ده">' + crownSvg() + '</span>';
    return '';
  }

  /* ---------- ستايل ---------- */
  var CSS = ''
    + '.wk{margin:14px 0 18px;padding:16px;border-radius:20px;border:1px solid var(--m-line,rgba(217,178,100,.22));'
    + 'background:radial-gradient(120% 120% at 100% 0%,rgba(217,178,100,.12),rgba(217,178,100,0) 62%),var(--m-panel,#1b1512);'
    + 'box-shadow:var(--m-shadow-1,0 8px 22px rgba(0,0,0,.28))}'
    + '.wk-head{display:flex;align-items:center;gap:10px;margin-bottom:14px}'
    + '.wk-t{font-size:14px;font-weight:800;color:var(--m-txt,#efe4d2);letter-spacing:.02em}'
    + '.wk-t::before{content:"";display:inline-block;width:7px;height:7px;border-radius:2px;margin-inline-end:8px;'
    + 'background:linear-gradient(150deg,var(--m-accent-2,#f7e6b4),var(--m-accent-deep,#b98f3c));transform:rotate(45deg) translateY(-1px)}'
    + '.wk-goal{margin-inline-start:auto;font-size:11.5px;color:var(--m-txt-3,#8d8073)}'
    + '.wk-goal b{color:var(--m-accent,#d9b264);font-size:13px}'
    + '.wk-me-top{display:flex;align-items:baseline;justify-content:space-between;font-size:12px;color:var(--m-txt-3,#8d8073);margin-bottom:8px}'
    + '.wk-me-top b{color:var(--m-txt,#efe4d2);font-size:13.5px}'
    + '.wk-bar{height:9px;border-radius:999px;background:rgba(0,0,0,.35);overflow:hidden;box-shadow:inset 0 1px 2px rgba(0,0,0,.5)}'
    + '.wk-bar i{display:block;height:100%;border-radius:999px;'
    + 'background:linear-gradient(90deg,var(--m-accent-deep,#b98f3c),var(--m-accent,#d9b264) 55%,var(--m-accent-2,#f7e6b4));'
    + 'box-shadow:0 0 12px rgba(217,178,100,.5);transition:width .7s cubic-bezier(.22,.85,.2,1)}'
    + '.wk-left{margin-top:9px;font-size:12.5px;color:var(--m-txt-2,#b9a688)}'
    + '.wk-left b{color:var(--m-accent,#d9b264);font-size:14px}'
    + '.wk-left.done{color:var(--m-accent-2,#f7e6b4);font-weight:700}'
    + '.wk-foot{display:flex;align-items:center;gap:12px;margin-top:13px;padding-top:12px;border-top:1px solid var(--m-line-soft,rgba(255,255,255,.07));font-size:11.5px;color:var(--m-txt-3,#8d8073)}'
    + '.wk-foot b{color:var(--m-txt,#efe4d2);font-size:13px}'
    + '.wk-rank{margin-inline-start:auto}'
    + '.wk-note{font-size:10.5px;color:var(--m-txt-3,#8d8073);margin-inline-start:8px;opacity:.85}'
    + '.wk-prev{display:flex;align-items:center;gap:10px;margin:0 0 18px;padding:12px 14px;border-radius:16px;'
    + 'border:1px dashed var(--m-line,rgba(217,178,100,.24));background:rgba(217,178,100,.05);font-size:12.5px;color:var(--m-txt-2,#b9a688)}'
    + '.wk-prev b{color:var(--m-txt,#efe4d2);font-size:13.5px}'
    + '.wk-prev small{margin-inline-start:auto;font-size:11px;color:var(--m-txt-3,#8d8073)}'
    + '.wk-badge{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:22px;height:22px;vertical-align:-5px;margin-inline-end:4px;'
    + 'filter:drop-shadow(0 2px 5px rgba(217,178,100,.45))}'
    + '.wk-badge .wk-ic{width:100%;height:100%;display:block}'
    + '.wk-badge.champion{animation:wkGlow 3.6s ease-in-out infinite}'
    + '@keyframes wkGlow{0%,100%{filter:drop-shadow(0 2px 5px rgba(217,178,100,.4))}50%{filter:drop-shadow(0 3px 10px rgba(247,230,180,.8))}}'
    + '.wk-strip{display:flex;align-items:center;gap:12px;margin:16px 2px 0;padding:12px 14px;border-radius:16px;'
    + 'border:1px solid var(--m-line,rgba(217,178,100,.22));background:var(--m-panel,#1b1512);font-size:12.5px;color:var(--m-txt-2,#b9a688)}'
    + '.wk-strip .wk-bar{flex:1;height:8px}'
    + '.wk-strip b{color:var(--m-accent,#d9b264);font-size:13.5px}'
    + '.wk-strip a{flex:0 0 auto;font-size:11.5px;font-weight:800;color:#241a09;padding:7px 12px;border-radius:999px;'
    + 'background:linear-gradient(160deg,var(--m-accent-2,#f7e6b4),var(--m-accent,#d9b264));text-decoration:none}'
    + 'html[data-theme="light"] .wk{background:radial-gradient(120% 120% at 100% 0%,rgba(217,178,100,.22),rgba(217,178,100,0) 62%),#fffdf8;'
    + 'border-color:rgba(150,116,60,.22);box-shadow:0 2px 4px rgba(120,92,48,.06),0 14px 28px -22px rgba(120,92,48,.5)}'
    + 'html[data-theme="light"] .wk-t{color:#2c2419}'
    + 'html[data-theme="light"] .wk-bar{background:rgba(150,116,60,.16);box-shadow:none}'
    + 'html[data-theme="light"] .wk-me-top b,html[data-theme="light"] .wk-foot b,html[data-theme="light"] .wk-prev b{color:#2c2419}'
    + 'html[data-theme="light"] .wk-strip{background:#fffdf8;border-color:rgba(150,116,60,.22);color:#5f5140}'
    + '@media (max-width:520px){.wk{padding:14px;border-radius:18px}.wk-t{font-size:13.5px}.wk-strip{flex-wrap:wrap;gap:8px}'
    + '.wk-strip .wk-bar{flex:1 1 100%;order:3}}';

  function injectCss() {
    if (document.getElementById('museWeekCss')) return;
    var st = document.createElement('style');
    st.id = 'museWeekCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- لوحة الشرف ---------- */
  function renderCard(host, week, prog) {
    if (host.className.indexOf('wk') < 0) host.className = 'wk';
    var goal = Number(week.goal) || 100;
    var top = Array.isArray(week.top) ? week.top : [];
    var reached = top.filter(function (o) { return (Number(o.points) || 0) >= goal; }).length;
    var pts = prog && prog.points != null ? Number(prog.points) || 0 : null;
    var pct = prog && prog.percent != null ? Math.max(0, Math.min(100, Number(prog.percent) || 0))
      : (pts == null ? 0 : Math.max(0, Math.min(100, Math.round(pts / goal * 100))));

    var h = '<div class="wk-head"><span class="wk-t">تحدي الأسبوع</span>'
      + '<span class="wk-goal">الهدف <b>' + fmt(goal) + '</b> نقطة</span></div>';

    if (pts == null) {
      h += '<div class="wk-me-top"><span>تقدمك</span><span>—</span></div>'
        + '<div class="wk-bar"><i style="width:0%"></i></div>'
        + '<div class="wk-left">سجّل اسمك من <a href="/settings/">الإعدادات</a> عشان تتابع تقدمك في التحدي.</div>';
    } else {
      var left = Math.max(0, goal - pts);
      h += '<div class="wk-me-top"><span>تقدمك</span><span><b>' + fmt(pts) + '</b> / ' + fmt(goal) + '</span></div>'
        + '<div class="wk-bar"><i style="width:0%" data-w="' + pct + '"></i></div>'
        + (left > 0
          ? '<div class="wk-left">فاضل لك <b>' + fmt(left) + '</b> نقطة على هدف الأسبوع</div>'
          : '<div class="wk-left done">وصلت هدف الأسبوع — كمّل عشان تفضل فوق.</div>');
    }

    h += '<div class="wk-foot"><span><b>' + fmt(reached) + '</b> طالب وصلوا الهدف الأسبوع ده</span>'
      + (prog && prog.rank ? '<span class="wk-rank">ترتيبك <b>' + fmt(prog.rank) + '</b></span>' : '')
      + (prog && prog.byName ? '<span class="wk-note">النقاط من لوحة الشرف باسمك</span>' : '')
      + '</div>';

    host.innerHTML = h;
    var fill = host.querySelector('.wk-bar i');
    if (fill) requestAnimationFrame(function () { setTimeout(function () { fill.style.width = pct + '%'; }, 80); });
  }

  function renderPrev(week) {
    var host = document.getElementById('weekPrev');
    if (!host) return;
    var w = week.prev_winner;
    if (!w || !w.name) { host.remove(); return; }
    host.className = 'wk-prev';
    host.innerHTML = badge('week_champion')
      + '<b>' + esc(w.name) + '</b><span>بطل الأسبوع اللي فات</span>'
      + '<small>' + fmt(w.points) + ' نقطة</small>';
  }

  function decorateBadges() {
    if (!document.getElementById('stage')) return;
    jget(API + '/top').then(function (d) {
      if (!d) return;
      var map = {};
      (d.top || []).concat(d.week_top || []).forEach(function (o) {
        if (o && o.name && o.badge) map[String(o.name).trim()] = o.badge;
      });
      if (!Object.keys(map).length) return;
      var nodes = document.querySelectorAll('#stage .row .nm, #stage .pod .nm');
      Array.prototype.forEach.call(nodes, function (el) {
        if (el.querySelector('.wk-badge')) return;
        var key = (el.textContent || '').trim();
        var kind = map[key];
        if (!kind) return;
        var b = document.createElement('span');
        b.innerHTML = badge(kind);
        var node = b.firstChild;
        if (node) el.insertBefore(node, el.firstChild);
      });
    });
  }

  function myName() {
    try { return (localStorage.getItem('muse-name') || '').trim(); } catch (e) { return ''; }
  }

  function linkByName(prog, top) {
    if (prog && Number(prog.points) > 0) return prog;
    var name = myName();
    if (!name || !top) return prog;
    var rows = (top.top || []).filter(function (o) { return o && String(o.name || '').trim() === name; });
    if (rows.length !== 1) return prog;
    var row = rows[0];
    var idx = (top.top || []).indexOf(row);
    return { points: Number(row.points) || 0, rank: row.rank || (idx + 1), byName: true };
  }

  function onLeaderboard() {
    var card = document.getElementById('weekCard');
    if (!card) return;
    var id = did();
    Promise.all([
      jget(API + '/week'),
      id ? jget(API + '/progress?did=' + encodeURIComponent(id)) : Promise.resolve(null),
      jget(API + '/top')
    ]).then(function (res) {
      var week = res[0];
      if (!week || week.ok === false) { if (card.parentNode) card.parentNode.removeChild(card); return; }
      var prog = linkByName(res[1], res[2]);
      renderCard(card, week, prog);
      renderPrev(week);
      decorateBadges();
      var stage = document.getElementById('stage');
      if (stage && window.MutationObserver) {
        var mo = new MutationObserver(function () { mo.disconnect(); decorateBadges(); mo.observe(stage, { childList: true }); });
        mo.observe(stage, { childList: true });
      }
    });
  }

  /* ---------- شريط الرئيسية ---------- */
  function onHome() {
    var id = did();
    if (!id) return;
    var tries = 0;
    (function wait() {
      if (document.querySelector('.wk-strip')) return;
      var hero = document.querySelector('.nb-hero');
      if (!hero) { if (tries++ < 30) setTimeout(wait, 300); return; }
      renderStrip(hero, id);
    })();
  }

  function renderStrip(hero, id) {
    jget(API + '/progress?did=' + encodeURIComponent(id)).then(function (p) {
      if (!p || p.points == null) return;
      var goal = Number(p.goal) || 100;
      var pts = Number(p.points) || 0;
      var left = Math.max(0, goal - pts);
      var pct = p.percent != null ? Math.max(0, Math.min(100, Number(p.percent) || 0)) : Math.round(pts / goal * 100);
      var el = document.createElement('div');
      el.className = 'wk-strip';
      el.innerHTML = left > 0
        ? '<span>فاضل لك <b>' + fmt(left) + '</b> نقطة على تحدي الأسبوع</span>'
          + '<div class="wk-bar"><i style="width:0%" data-w="' + pct + '"></i></div>'
          + '<a href="/leaderboard/">التحدي</a>'
        : '<span>وصلت هدف الأسبوع <b>' + fmt(pts) + '</b> نقطة</span>'
          + '<div class="wk-bar"><i style="width:0%" data-w="100"></i></div>'
          + '<a href="/leaderboard/">لوحة الشرف</a>';
      hero.parentNode.insertBefore(el, hero.nextSibling);
      var fill = el.querySelector('.wk-bar i');
      requestAnimationFrame(function () { setTimeout(function () { fill.style.width = pct + '%'; }, 120); });
      /* الرئيسية بتترسم بـReact، فأي إعادة رسم بتشيل الشريط — نرجّعه مكانه */
      if (window.MutationObserver) {
        var mo = new MutationObserver(function () {
          if (el.isConnected) return;
          var h = document.querySelector('.nb-hero');
          if (h && h.parentNode) h.parentNode.insertBefore(el, h.nextSibling);
        });
        mo.observe(document.body, { childList: true, subtree: true });
        setTimeout(function () { mo.disconnect(); }, 60000);
      }
    });
  }

  function weekOn() {
    try { if (window.MuseSet && window.MuseSet.get().weekTab === false) return false; } catch (e) {}
    return true;
  }

  function start() {
    if (!weekOn()) return;
    injectCss();
    if (!document.getElementById('museWeekDefs')) {
      var d = document.createElement('div');
      d.id = 'museWeekDefs';
      d.innerHTML = DEFS;
      document.body.appendChild(d);
    }
    if (/^\/leaderboard\//.test(location.pathname)) onLeaderboard();
    else if (location.pathname === '/' || location.pathname === '/index.html') onHome();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
