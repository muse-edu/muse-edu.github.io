/* Muse — «خطتي»: خطة مذاكرة بسيطة على قد الوقت.
   ملف منفصل عن index.html (قرب من حد الحجم). بيقرا التقدم المحفوظ من player.v10.js. */
(function () {
  'use strict';
  var LS = 'muse-plan';
  var A = window.MUSE_PLAN || {};
  window.MUSE_PLAN = A;

  /* ---------- قراءة الفصول والتقدم ---------- */
  function chapters() {
    var out = [];
    if (typeof subjects === 'undefined' || !subjects) return out;
    for (var i = 0; i < subjects.length; i++) {
      var s = subjects[i], chs = s.chapters || [];
      for (var j = 0; j < chs.length; j++) {
        out.push({ key: s.slug + '/' + chs[j].slug, subject: s.name, slug: s.slug, title: chs[j].title || '' });
      }
    }
    return out;
  }

  function readMap(k) {
    try { var v = JSON.parse(localStorage.getItem(k) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
  }

  function progress() {
    var out = {}, keys = ['ls-pos'];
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
        if (!r || !r.t) continue;
        if (!out[key] || r.t > out[key].t) out[key] = r;
      }
    }
    return out;
  }

  function durations() { return readMap('ls-dur'); }

  function isDone(key, pos, dur) {
    var r = pos[key];
    if (!r) return false;
    if (typeof r.pct === 'number') return r.pct >= 88;
    var d = dur[key];
    return d ? r.p >= d - 25 : r.p >= 420;
  }

  function doneSet() {
    var pos = progress(), dur = durations(), out = {};
    chapters().forEach(function (c) { if (isDone(c.key, pos, dur)) out[c.key] = 1; });
    return out;
  }

  function doneOn(key, pos, dur) {
    var r = pos[key];
    if (!r || !r.t || !isDone(key, pos, dur)) return '';
    var d = new Date(r.t);
    return dayKey(d);
  }

  /* ---------- تواريخ ---------- */
  function dayKey(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function parseDay(k) {
    var p = String(k).split('-');
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }
  function today() { return dayKey(new Date()); }
  function addDays(k, n) {
    var d = parseDay(k);
    d.setDate(d.getDate() + n);
    return dayKey(d);
  }
  function fmtDay(k) {
    var d = parseDay(k);
    var names = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return names[d.getDay()] + ' ' + d.getDate() + ' ' + months[d.getMonth()];
  }

  /* ---------- التخزين ---------- */
  function load() {
    try { var v = JSON.parse(localStorage.getItem(LS) || 'null'); return v && typeof v === 'object' ? v : null; } catch (e) { return null; }
  }
  function save(p) {
    try { localStorage.setItem(LS, JSON.stringify(p)); } catch (e) {}
    try { if (typeof window.MUSE_SAVE_PLAN === 'function') window.MUSE_SAVE_PLAN(p); } catch (e) {}
  }
  A.load = load; A.save = save;

  /* ---------- التوزيع ---------- */
  function avgMinutes() {
    var dur = durations(), sum = 0, n = 0;
    for (var k in dur) {
      if (!Object.prototype.hasOwnProperty.call(dur, k)) continue;
      var v = Number(dur[k]);
      if (v >= 60 && v <= 3600) { sum += v; n++; }
    }
    return n ? Math.max(3, Math.round(sum / n / 60)) : 12;
  }

  function perDayFor(p) {
    if (p.mode === 'chapters') {
      var w = Math.max(1, Number(p.perWeek) || 5);
      return Math.max(1, Math.round(w / 7));
    }
    var mins = Math.max(5, Number(p.minutes) || 30);
    return Math.max(1, Math.floor(mins / avgMinutes()));
  }

  /* يوزّع الفصول الباقية على الأيام من النهاردة، من غير تراكم */
  function mix(list) {
    var groups = {}, order = [];
    list.forEach(function (c) {
      if (!groups[c.slug]) { groups[c.slug] = []; order.push(c.slug); }
      groups[c.slug].push(c);
    });
    var out = [], more = true;
    while (more) {
      more = false;
      for (var i = 0; i < order.length; i++) {
        var g = groups[order[i]];
        if (g.length) { out.push(g.shift()); more = true; }
      }
    }
    return out;
  }

  function build(p, done) {
    var list = mix(chapters().filter(function (c) { return !done[c.key]; }));
    var per = perDayFor(p);
    var plan = {}, day = today(), i = 0, guard = 0;
    while (i < list.length && guard < 400) {
      var chunk = [];
      for (var n = 0; n < per && i < list.length; n++) chunk.push(list[i++].key);
      if (chunk.length) plan[day] = chunk;
      day = addDays(day, 1);
      guard++;
    }
    p.plan = plan;
    p.total = list.length;
    p.end = list.length ? addDays(day, -1) : today();
    p.updated = Date.now();
    return p;
  }

  function todayKeys(p, done) {
    var t = today(), out = (p.plan && p.plan[t]) ? p.plan[t].slice() : [];
    if (!out.length) {
      /* خلص بدري: هات اللي بعده */
      var days = Object.keys(p.plan || {}).sort();
      for (var i = 0; i < days.length; i++) {
        if (days[i] > t) { out = (p.plan[days[i]] || []).slice(); break; }
      }
    }
    return out;
  }

  function remaining(p, done) {
    return chapters().filter(function (c) { return !done[c.key]; }).length;
  }

  function streak(done, p) {
    var pos = progress(), dur = durations();
    var byDay = {}, start = (p && p.start) || '';
    for (var k in done) {
      if (!Object.prototype.hasOwnProperty.call(done, k)) continue;
      var d = doneOn(k, pos, dur);
      if (!d || (start && d < start)) continue;
      byDay[d] = (byDay[d] || 0) + 1;
    }
    var t = today();
    if (!byDay[t] && p) {
      var tKeys = (p.plan && p.plan[t]) || [];
      var tDone = tKeys.filter(function (x) { return done[x]; }).length;
      if (!tDone) delete byDay[t];
    }
    var n = 0, day = t;
    if (!byDay[day]) day = addDays(day, -1);
    while (byDay[day] && n < 400) { n++; day = addDays(day, -1); }
    return { days: n, byDay: byDay };
  }

  function weekStats(done) {
    var pos = progress(), dur = durations(), byDay = {}, n = 0, mins = 0;
    for (var k in done) {
      if (!Object.prototype.hasOwnProperty.call(done, k)) continue;
      var d = doneOn(k, pos, dur);
      if (!d) continue;
      byDay[d] = (byDay[d] || 0) + 1;
      if (d >= addDays(today(), -6)) { n++; mins += Math.round((Number(dur[k]) || 0) / 60); }
    }
    return { chapters: n, minutes: mins, byDay: byDay };
  }

  /* يعيد التوزيع لو فات يوم (من غير تراكم) */
  function refresh(p) {
    var done = doneSet();
    var before = p.end || '';
    var endBefore = before;
    build(p, done);
    if (endBefore && p.end !== endBefore) p.shifted = true;
    return p;
  }
  A.refresh = refresh; A.doneSet = doneSet;

  /* ---------- عناصر وستايل ---------- */
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var CSS = ''
    + '.mpl-btn{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border-radius:11px;border:1px solid rgba(200,164,92,.35);background:rgba(200,164,92,.08);color:#e8dcc8;font:inherit;font-size:12.5px;cursor:pointer;white-space:nowrap}'
    + '.mpl-btn:hover{background:rgba(200,164,92,.16)}'
    + '.mpl-btn svg{opacity:.9}'
    + '@media(max-width:760px){.mpl-btn{padding:0 9px}.mpl-btn span{display:none}}'
    + '.mpl-ov{position:fixed;inset:0;z-index:9998;background:rgba(8,6,5,.72);backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center}'
    + '.mpl-sh{width:min(560px,100%);max-height:88vh;overflow:auto;background:#171210;border:1px solid rgba(200,164,92,.22);border-radius:20px 20px 0 0;padding:16px 16px 22px;color:#ece1d1;direction:rtl}'
    + '@media(min-width:761px){.mpl-ov{align-items:center}.mpl-sh{border-radius:20px;max-height:84vh}}'
    + '.mpl-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}'
    + '.mpl-tt{font-size:16px;font-weight:700;color:#f0e4d0}'
    + '.mpl-x{border:0;background:rgba(255,255,255,.06);color:#c9bcac;width:32px;height:32px;border-radius:10px;font-size:18px;line-height:1;cursor:pointer}'
    + '.mpl-sub{font-size:12px;color:#9c8f80;margin:0 0 14px}'
    + '.mpl-sec{font-size:12.5px;color:#c8a45c;margin:16px 0 8px;font-weight:700}'
    + '.mpl-chips{display:flex;flex-wrap:wrap;gap:8px}'
    + '.mpl-chip{border:1px solid rgba(200,164,92,.25);background:rgba(255,255,255,.03);color:#e4d8c6;border-radius:11px;padding:9px 13px;font:inherit;font-size:13px;cursor:pointer}'
    + '.mpl-chip[aria-pressed="true"]{background:rgba(200,164,92,.2);border-color:rgba(200,164,92,.6);color:#fff3dc}'
    + '.mpl-go{width:100%;margin-top:16px;height:46px;border-radius:13px;border:0;background:linear-gradient(180deg,#d8b46a,#b98f43);color:#1a1310;font:inherit;font-size:14.5px;font-weight:700;cursor:pointer}'
    + '.mpl-row{display:flex;align-items:center;gap:10px;padding:11px 12px;border:1px solid rgba(200,164,92,.16);border-radius:13px;background:rgba(255,255,255,.025);margin-bottom:8px}'
    + '.mpl-row-t{flex:1;min-width:0}'
    + '.mpl-row-a{font-size:13.5px;color:#efe6d5;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '.mpl-row-b{font-size:11.5px;color:#8d8073;display:block;margin-top:2px}'
    + '.mpl-run{border:0;background:rgba(200,164,92,.16);color:#f0dfbd;border-radius:10px;padding:8px 12px;font:inherit;font-size:12.5px;cursor:pointer;white-space:nowrap}'
    + '.mpl-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 4px}'
    + '.mpl-st{border:1px solid rgba(200,164,92,.14);border-radius:13px;padding:10px 8px;text-align:center;background:rgba(255,255,255,.02)}'
    + '.mpl-st b{display:block;font-size:15px;color:#f0e4d0}'
    + '.mpl-st i{display:block;font-size:10.5px;color:#8d8073;font-style:normal;margin-top:3px}'
    + '.mpl-bar{height:7px;border-radius:99px;background:rgba(255,255,255,.07);overflow:hidden;margin:10px 0 2px}'
    + '.mpl-bar i{display:block;height:100%;background:linear-gradient(90deg,#c8a45c,#e6c98d)}'
    + '.mpl-mut{font-size:11.5px;color:#8d8073;margin:6px 0 0}'
    + '.mpl-link{border:0;background:none;color:#c8a45c;font:inherit;font-size:12.5px;cursor:pointer;padding:6px 0}'
    + '.mpl-link+.mpl-link{margin-inline-start:16px}'
    + '.mpl-card{margin:0 0 22px;border:1px solid rgba(200,164,92,.22);border-radius:16px;background:linear-gradient(180deg,rgba(200,164,92,.09),rgba(255,255,255,.015));padding:14px 15px}'
    + '.mpl-card-h{display:flex;align-items:center;justify-content:space-between;gap:8px}'
    + '.mpl-card-t{font-size:14px;font-weight:700;color:#f0e4d0}'
    + '.mpl-card-s{font-size:11.5px;color:#9c8f80;margin-top:2px}'
    + '.mpl-empty{font-size:13px;color:#9c8f80;padding:8px 0}';

  function injectCSS() {
    if (document.getElementById('mpl-css')) return;
    var s = document.createElement('style');
    s.id = 'mpl-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  var ICON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="M8.5 14.5h3M8.5 17.5h6"/></svg>';

  /* ---------- الزرار جنب الإعدادات ---------- */
  function mountButton() {
    if (document.getElementById('mplBtn')) return true;
    var brand = document.querySelector('.ls-brand');
    if (!brand) return false;
    var b = el('button', 'mpl-btn');
    b.id = 'mplBtn';
    b.type = 'button';
    b.setAttribute('aria-label', 'خطتي');
    b.innerHTML = ICON + '<span>خطتي</span>';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openSheet(); });
    var slot = brand.querySelector('[data-auth-slot]');
    if (slot && slot.parentNode === brand) brand.insertBefore(b, slot);
    else brand.appendChild(b);
    return true;
  }

  /* ---------- الشيت ---------- */
  function openSheet() {
    injectCSS();
    var old = document.getElementById('mplOv');
    if (old) old.parentNode.removeChild(old);
    var ov = el('div', 'mpl-ov');
    ov.id = 'mplOv';
    var sh = el('div', 'mpl-sh');
    ov.appendChild(sh);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    document.body.appendChild(ov);
    var p = load();
    if (p && p.mode && !p.setup) renderPlan(sh, close, p);
    else renderSetup(sh, close, p);
  }

  function chip(txt, on, fn) {
    var c = el('button', 'mpl-chip', txt);
    c.type = 'button';
    c.setAttribute('aria-pressed', on ? 'true' : 'false');
    c.addEventListener('click', fn);
    return c;
  }

  function renderSetup(sh, close, p) {
    p = p || {};
    var mode = p.mode || 'minutes';
    var minutes = p.minutes || 30;
    var perWeek = p.perWeek || 5;
    sh.innerHTML = '';
    var hd = el('div', 'mpl-hd');
    hd.appendChild(el('div', 'mpl-tt', 'خطتي'));
    var x = el('button', 'mpl-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق');
    x.addEventListener('click', close);
    hd.appendChild(x);
    sh.appendChild(hd);
    sh.appendChild(el('p', 'mpl-sub', 'خطة مذاكرة على قد وقتك. بتتظبط لوحدها لو فاتك يوم.'));

    sh.appendChild(el('div', 'mpl-sec', 'عايز تذاكر قد إيه؟'));
    var c1 = el('div', 'mpl-chips');
    [15, 30, 60, 90].forEach(function (m) {
      var b = chip(m + ' دقيقة/يوم', mode === 'minutes' && minutes === m, function () {
        mode = 'minutes'; minutes = m; renderSetup(sh, close, { mode: mode, minutes: m, perWeek: perWeek });
      });
      c1.appendChild(b);
    });
    sh.appendChild(c1);

    sh.appendChild(el('div', 'mpl-sec', 'أو فصول في الأسبوع'));
    var c2 = el('div', 'mpl-chips');
    [3, 5, 7, 10].forEach(function (w) {
      var b = chip(w + ' فصول', mode === 'chapters' && perWeek === w, function () {
        mode = 'chapters'; perWeek = w; renderSetup(sh, close, { mode: mode, minutes: minutes, perWeek: w });
      });
      c2.appendChild(b);
    });
    sh.appendChild(c2);

    var done = doneSet();
    var left = chapters().filter(function (c) { return !done[c.key]; }).length;
    var avg = avgMinutes();
    var preview = build({ mode: mode, minutes: minutes, perWeek: perWeek }, done);
    sh.appendChild(el('p', 'mpl-mut', 'باقي ' + left + ' فصل من ' + chapters().length + ' · متوسط الفصل ~' + avg + ' دقيقة · هتخلص ' + fmtDay(preview.end)));

    var go = el('button', 'mpl-go', 'ابدأ الخطة');
    go.type = 'button';
    go.addEventListener('click', function () {
      var fresh = build({ mode: mode, minutes: minutes, perWeek: perWeek, start: today(), setup: 0 }, doneSet());
      fresh.setup = 0;
      save(fresh);
      close();
      paintCard();
      openSheet();
    });
    sh.appendChild(go);
  }

  function byKey(k) {
    var all = chapters();
    for (var i = 0; i < all.length; i++) if (all[i].key === k) return all[i];
    return { key: k, title: k, subject: '' };
  }

  function renderPlan(sh, close, p) {
    var done = doneSet();
    p = refresh(p);
    save(p);
    var st = streak(done, p);
    var wk = weekStats(done);
    var left = remaining(p, done);
    var todayK = todayKeys(p, done);
    var todaysDone = todayK.filter(function (k) { return done[k]; }).length;

    sh.innerHTML = '';
    var hd = el('div', 'mpl-hd');
    hd.appendChild(el('div', 'mpl-tt', 'خطتي'));
    var x = el('button', 'mpl-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'إغلاق');
    x.addEventListener('click', close);
    hd.appendChild(x);
    sh.appendChild(hd);
    sh.appendChild(el('p', 'mpl-sub', 'مذاكرة النهاردة، وباقي الخطة، من غير تراكم.'));

    var stt = el('div', 'mpl-stats');
    stt.innerHTML = '<div class="mpl-st"><b>' + left + '</b><i>باقي فصل</i></div>'
      + '<div class="mpl-st"><b>' + (p.end ? fmtDay(p.end).replace(/^[^ ]+ /, '') : '—') + '</b><i>هتخلص</i></div>'
      + '<div class="mpl-st"><b>' + st.days + '</b><i>سلسلة أيام</i></div>';
    sh.appendChild(stt);

    var totalN = chapters().length;
    var pct = totalN ? Math.round(((totalN - left) / totalN) * 100) : 0;
    var bar = el('div', 'mpl-bar');
    bar.innerHTML = '<i style="width:' + pct + '%"></i>';
    sh.appendChild(bar);
    sh.appendChild(el('p', 'mpl-mut', pct + '% من المادة خلص · ' + (p.mode === 'chapters' ? (p.perWeek + ' فصول/أسبوع') : (p.minutes + ' دقيقة/يوم'))));

    sh.appendChild(el('div', 'mpl-sec', 'مذاكرة النهاردة' + (todayK.length ? ' · ' + todaysDone + '/' + todayK.length : '')));
    if (!todayK.length) {
      sh.appendChild(el('div', 'mpl-empty', 'مفيش حاجة متبقية في خطتك — كل الفصول خلصت.'));
    } else {
      todayK.forEach(function (k) {
        var c = byKey(k);
        var row = el('div', 'mpl-row');
        var t = el('div', 'mpl-row-t');
        t.appendChild(el('span', 'mpl-row-a', c.title));
        t.appendChild(el('span', 'mpl-row-b', c.subject + (done[k] ? ' · خلصت' : '')));
        row.appendChild(t);
        if (!done[k]) {
          var run = el('button', 'mpl-run', 'ابدأ');
          run.type = 'button';
          run.addEventListener('click', function () { location.href = '/chapter/' + k + '/'; });
          row.appendChild(run);
        }
        sh.appendChild(row);
      });
    }

    sh.appendChild(el('div', 'mpl-sec', 'ملخص آخر ٧ أيام'));
    sh.appendChild(el('p', 'mpl-mut', wk.chapters + ' فصل خلص · ' + wk.minutes + ' دقيقة مشاهدة' + (left ? ' · اللي بعده: ' + byKey(todayK[0] || (Object.keys(p.plan || {})[0] || '')).title : '')));

    var ed = el('button', 'mpl-link', 'تعديل الخطة');
    ed.type = 'button';
    ed.addEventListener('click', function () { renderSetup(sh, close, p); });
    sh.appendChild(ed);
    var stp = el('button', 'mpl-link', 'إيقاف الخطة');
    stp.type = 'button';
    stp.addEventListener('click', function () {
      p.paused = 1; save(p); close(); paintCard();
    });
    sh.appendChild(stp);
  }

  /* ---------- كارت الرئيسية ---------- */
  function homeView() {
    var pth = location.pathname.replace(/\/index\.html$/, '/');
    return pth === '/' || pth === '';
  }

  function paintCard() {
    var old = document.getElementById('mplCard');
    if (!homeView()) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    var p = load();
    if (!p || !p.mode || p.paused) return;
    var host = document.getElementById('subjects');
    if (!host || !host.parentNode) return;
    var done = doneSet();
    var keys = todayKeys(p, done);
    var left = remaining(p, done);
    var sig = today() + '|' + keys.join(',') + '|' + left + '|' + (p.end || '');
    if (old && old.dataset.sig === sig) return;
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var card = el('div', 'mpl-card');
    card.id = 'mplCard';
    card.dataset.sig = sig;
    var top = el('div', 'mpl-card-h');
    var tl = el('div');
    tl.appendChild(el('div', 'mpl-card-t', 'مذاكرة النهاردة'));
    tl.appendChild(el('div', 'mpl-card-s', keys.length ? (keys.length - keys.filter(function (k) { return done[k]; }).length) + ' فصل · باقي ' + left + ' في الخطة' : 'مفيش حاجة النهاردة'));
    top.appendChild(tl);
    if (keys.length) {
      var go = el('button', 'mpl-run', 'ابدأ');
      go.type = 'button';
      var first = keys.filter(function (k) { return !done[k]; })[0] || keys[0];
      go.addEventListener('click', function () { location.href = '/chapter/' + first + '/'; });
      top.appendChild(go);
    }
    card.appendChild(top);
    if (keys.length) {
      var sub = el('div', 'mpl-card-s', byKey(keys[0]).title);
      sub.style.marginTop = '6px';
      card.appendChild(sub);
    }
    host.parentNode.insertBefore(card, host);
  }

  /* ---------- تشغيل ---------- */
  function boot() {
    injectCSS();
    mountButton();
    paintCard();
  }
  var pending = 0;
  function queue() {
    if (pending) return;
    pending = setTimeout(function () { pending = 0; boot(); }, 120);
  }
  var tries = 0;
  var timer = setInterval(function () { tries++; boot(); if (tries > 60) clearInterval(timer); }, 400);
  try { new MutationObserver(queue).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  document.addEventListener('click', function () { setTimeout(boot, 300); }, true);
  window.addEventListener('popstate', function () { setTimeout(boot, 300); });
  window.addEventListener('resize', queue);
  if (document.readyState !== 'loading') boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
