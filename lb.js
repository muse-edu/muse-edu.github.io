/* Muse — مزامنة النقاط مع لوحة الشرف.
   بيقرا نفس مفاتيح الموقع اللي «ملفي» بيقراها (ls-pos / ls-dur / ls-notes)،
   بيحسب نفس النقاط (١٠ لكل فصل تخلّصه + ٢ لكل ملاحظة)، وبيبعتهم للـWorker.
   مش بيبعت غير لما النقاط تتغيّر، وبحد أقصى مرة كل دقيقتين، ولو فشل بيسيب
   الطلب معلّق ويجرّب تاني في الزيارة اللي بعدها. */
(function () {
  var API = 'https://muse-assistant.muse-edu.workers.dev/lb/submit';
  var ID_KEY = 'muse-lb-id', NAME_KEY = 'muse-name', LAST_KEY = 'muse-lb-last', PEND_KEY = 'muse-lb-pending';
  var MIN_GAP = 120000; // دقيقتين

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function readMap(k) {
    try { var v = JSON.parse(ls(k) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
  }

  function id() {
    try { if (window.MuseSave && window.MuseSave.code) { var c0 = String(window.MuseSave.code() || ''); if (c0) { lset(ID_KEY, c0); return c0; } } } catch (e) {}
    try { if (typeof window.getDid === 'function') { var d0 = window.getDid(); if (d0) { lset(ID_KEY, d0); return d0; } } } catch (e) {}
    var v = ls(ID_KEY);
    if (v && /^[A-Za-z0-9_-]{4,}$/.test(v)) return v;
    var s = '';
    try {
      var a = new Uint8Array(9);
      (window.crypto || window.msCrypto).getRandomValues(a);
      for (var i = 0; i < a.length; i++) s += ('0' + a[i].toString(36)).slice(-2);
    } catch (e) {
      s = 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    }
    s = s.replace(/[^A-Za-z0-9]/g, '').slice(0, 14) || ('u' + Date.now().toString(36));
    lset(ID_KEY, s);
    return s;
  }

  function collect() {
    var pos = {}, dur = readMap('ls-dur'), notes = readMap('ls-notes');
    try {
      var keys = ['ls-pos'];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('ls-pos:') === 0 && keys.indexOf(k) < 0) keys.push(k);
      }
      keys.forEach(function (kk) {
        var m = readMap(kk);
        for (var key in m) {
          if (!Object.prototype.hasOwnProperty.call(m, key)) continue;
          var r = m[key];
          if (!r || !r.t) continue;
          if (!pos[key] || r.t > pos[key].t) pos[key] = r;
        }
      });
    } catch (e) {}
    return { pos: pos, dur: dur, notes: notes };
  }

  function isDone(pos, dur, key) {
    var r = pos[key];
    if (!r) return false;
    if (typeof r.pct === 'number') return r.pct >= 88;
    var d = Number(dur[key]) || 0;
    return d ? r.p >= d - 25 : r.p >= 420;
  }
  function notesCount(notes, key) {
    var n = notes[key];
    if (!n) return 0;
    if (Array.isArray(n)) return n.length;
    if (typeof n === 'object') return Object.keys(n).length;
    return 1;
  }

  function compute() {
    var c = collect(), pos = c.pos, dur = c.dur, notes = c.notes;
    var subs = {};
    var bySlug = { madkhal: 'مدخل العلوم التربوية والنفسية', tarikh: 'تاريخ الموسيقى العالمية', manahij: 'المناهج وتنظيماتها',
                   nazariya: 'قواعد الموسيقى النظرية', arabiyya: 'قواعد الموسيقى العربية (١)', urud: 'عروض موسيقى' };
    var S = null;
    try { if (typeof subjects !== 'undefined' && Array.isArray(subjects)) S = subjects; } catch (e) {}
    if (!S && Array.isArray(window.subjects)) S = window.subjects;
    if (!S && window.subjects && typeof window.subjects === 'object') {
      var vals = Object.keys(window.subjects).map(function (k) { return window.subjects[k]; });
      if (vals.length && vals[0] && vals[0].slug) S = vals;
    }
    if (S && S.forEach) S.forEach(function (s) { if (s && s.slug) bySlug[s.slug] = s.name || s.title || s.slug; });

    var points = 0;
    for (var key in pos) {
      if (!Object.prototype.hasOwnProperty.call(pos, key)) continue;
      var sub = key.split('/')[0];
      if (!subs[sub]) subs[sub] = 0;
      if (isDone(pos, dur, key)) { points += 10; subs[sub] += 10; }
    }
    for (var k2 in notes) {
      if (!Object.prototype.hasOwnProperty.call(notes, k2)) continue;
      var n = notesCount(notes, k2);
      var s2 = k2.split('/')[0];
      if (!subs[s2]) subs[s2] = 0;
      points += n * 2; subs[s2] += n * 2;
    }
    var best = '', bestPts = 0;
    for (var s3 in subs) {
      if (subs[s3] > bestPts) { bestPts = subs[s3]; best = s3; }
    }
    var subject = best ? (bySlug[best] || '') : '';
    return { points: Math.max(0, Math.min(100000, Math.round(points))), subject: subject.slice(0, 32) };
  }

  function send(force) {
    var pub = true;
    try { var _s = JSON.parse(ls('muse-set') || '{}'); if (_s && _s.namePublic === false) pub = false; } catch (e) {}
    if (!pub) return; // الطالب قافل ظهوره في لوحة الشرف
    var name = (ls(NAME_KEY) || '').trim().slice(0, 24);
    if (!name) return;
    var d = compute();
    if (d.points <= 0) return;
    var last = {};
    try { last = JSON.parse(ls(LAST_KEY) || '{}') || {}; } catch (e) { last = {}; }
    var now = Date.now();
    var pending = ls(PEND_KEY) === '1';
    if (!force && !pending) {
      if (last.p === d.points) return;                    // مفيش تغيير
      if (last.at && now - last.at < MIN_GAP) return;      // لسه بدري
    }
    if (last.at && now - last.at < 15000 && !force) return; // حماية من التكرار السريع

    var body = { id: id(), name: name, points: d.points, did: id() };
    if (d.subject) body.subject = d.subject;

    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true
    }).then(function (r) {
      if (!r.ok) throw new Error('http');
      return r.json();
    }).then(function (j) {
      if (!j || j.ok !== true) throw new Error('bad');
      lset(LAST_KEY, JSON.stringify({ p: d.points, at: Date.now() }));
      lset(PEND_KEY, '0');
    }).catch(function () {
      lset(PEND_KEY, '1'); // يتحاول تاني في الزيارة الجاية
    });
  }

  function boot() {
    setTimeout(function () { send(false); }, 3500);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') send(true);
    });
    window.addEventListener('pagehide', function () { send(true); });
    window.addEventListener('muse-name', function () { setTimeout(function () { send(true); }, 400); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
