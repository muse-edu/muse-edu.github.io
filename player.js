/* Muse — شكل يوتيوب لمشغل صفحة الفصل.
   بيحسّن المشغل الموجود (.mp) من غير ما يبني مشغل تاني،
   ومن غير ما يلمس الترجمة أو الـresume. */
(function () {
  if (window.__mpYouTube) return;
  window.__mpYouTube = 1;

  var CSS = ''
    + '.mp{--mp-gold:#f0c169;--mp-buf:rgba(255,255,255,.45);--mp-rest:rgba(255,255,255,.28)}'
    + '.mp .mp-bar{position:absolute;inset-inline:0;bottom:0;z-index:4;padding:26px 10px 6px;direction:ltr;'
    + 'background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.55) 55%,rgba(0,0,0,.78));'
    + 'opacity:1;transition:opacity .22s ease}'
    + '.mp.is-idle .mp-bar{opacity:0;pointer-events:none}'
    + '.mp.is-idle{cursor:none}'
    + '.mp.is-idle .mp-big{opacity:0;pointer-events:none}'
    + '.mp .mp-row-seek{gap:8px;order:-1}'
    + '.mp .mp-row:not(.mp-row-seek){gap:2px;margin-top:2px}'
    + '.mp .mp-time{color:#f4ece0;font-size:11.5px;min-width:34px;opacity:.95}'
    + '.mp .mp-time.mp-dur{opacity:.8}'
    + '.mp .mp-seek{-webkit-appearance:none;appearance:none;flex:1;height:16px;margin:0 4px;background:transparent;cursor:pointer}'
    + '.mp .mp-seek::-webkit-slider-runnable-track{height:3px;border-radius:2px;background:var(--mp-track,var(--mp-rest));transition:height .12s ease}'
    + '.mp .mp-row-seek:hover .mp-seek::-webkit-slider-runnable-track{height:6px}'
    + '.mp .mp-seek::-webkit-slider-thumb{-webkit-appearance:none;width:0;height:0;border-radius:50%;background:var(--mp-gold);margin-top:0;'
    + 'box-shadow:0 0 0 0 rgba(0,0,0,0);transition:width .12s ease,height .12s ease,margin .12s ease}'
    + '.mp .mp-row-seek:hover .mp-seek::-webkit-slider-thumb{width:13px;height:13px;margin-top:-3.5px}'
    + '.mp .mp-seek::-moz-range-track{height:3px;border-radius:2px;background:var(--mp-track,var(--mp-rest))}'
    + '.mp .mp-seek::-moz-range-thumb{width:0;height:0;border:0;background:var(--mp-gold)}'
    + '.mp .mp-row-seek:hover .mp-seek::-moz-range-thumb{width:13px;height:13px}'
    + '.mp .mp-btn{min-width:34px;height:34px;border-radius:8px;color:#f4ece0;font-size:12px}'
    + '.mp .mp-btn:hover{background:rgba(255,255,255,.14)}'
    + '.mp .mp-vol{width:0;opacity:0;transition:width .18s ease,opacity .18s ease;height:20px}'
    + '.mp .mp-row:hover .mp-vol,.mp .mp-vol:focus{width:62px;opacity:1}'
    + '.mp .mp-big{width:66px;height:66px;background:rgba(20,14,10,.62);color:#f6e6c8;backdrop-filter:blur(6px);'
    + 'border:1px solid rgba(240,193,105,.55);transition:transform .15s ease,background .15s ease,opacity .2s ease}'
    + '.mp .mp-big:hover{transform:scale(1.06);background:rgba(20,14,10,.8)}'
    + '.mp .mp-menu{bottom:52px;inset-inline-end:10px;background:rgba(18,12,16,.97);border:1px solid rgba(255,255,255,.12);border-radius:12px}'
    + '.mp-toast{position:absolute;top:50%;transform:translateY(-50%);padding:9px 13px;border-radius:999px;'
    + 'background:rgba(0,0,0,.62);color:#fff;font-size:13px;opacity:0;transition:opacity .18s ease;pointer-events:none;z-index:5}'
    + '.mp-toast.show{opacity:1}'
    + '.mp-toast.l{inset-inline-start:11%}.mp-toast.r{inset-inline-end:11%}'
    + '@media (max-width:600px){.mp .mp-bar{padding:22px 8px 4px}.mp .mp-btn{min-width:30px;height:30px}.mp .mp-big{width:54px;height:54px}}'
    + '.nb-now .nb-play.nb-play-txt{width:auto;min-width:58px;padding:0 14px;border-radius:999px;font-size:13px;font-weight:700;font-family:inherit}'
    + '.nb-now .nb-now-s{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}'
    + '.mp .mp-chap{position:absolute;top:0;bottom:0;inset-inline-start:0;width:min(40%,300px);z-index:6;display:none;flex-direction:column;'
    + 'background:rgba(10,7,5,.88);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);'
    + 'border-inline-end:1px solid rgba(240,193,105,.28);box-shadow:0 0 26px rgba(0,0,0,.5)}'
    + '.mp .mp-chap.show{display:flex}'
    + '.mp .mp-chap-h{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;font-size:11.5px;color:#f0c169;border-bottom:1px solid rgba(255,255,255,.08)}'
    + '.mp .mp-chap-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}'
    + '.mp .mp-chap-x{background:none;border:0;color:#cbb89c;font-size:16px;line-height:1;padding:2px 6px;cursor:pointer}'
    + '.mp .mp-chap-item{display:flex;gap:8px;align-items:flex-start;width:100%;text-align:start;background:none;border:0;'
    + 'color:#efe3d2;font-family:inherit;font-size:12px;line-height:1.55;padding:8px 12px;cursor:pointer}'
    + '.mp .mp-chap-item:hover{background:rgba(255,255,255,.07)}'
    + '.mp .mp-chap-item.is-on{background:rgba(240,193,105,.15);color:#fff}'
    + '.mp .mp-chap-t{flex:none;min-width:32px;font-size:11px;color:#f0c169;font-variant-numeric:tabular-nums;padding-top:1px}'
    + '@media (max-width:600px){'
    + '.mp .mp-chap{position:fixed;inset-inline:0;top:auto;bottom:0;width:auto;height:auto;max-height:56vh;border-inline-end:0;'
    + 'border-top:1px solid rgba(240,193,105,.3);border-radius:16px 16px 0 0;box-shadow:0 -12px 34px rgba(0,0,0,.6);z-index:9999}'
    + '.mp .mp-chap-h{padding:14px 14px 10px;font-size:13px}'
    + '.mp .mp-chap-item{padding:11px 14px;font-size:12.5px}'
    + '.mp .mp-chap-body{padding-bottom:10px}}';

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' + s : s);
  }

  function trackBg(video, pct, segs) {
    var bufPct = pct;
    try {
      if (video.buffered.length) bufPct = Math.max(pct, (video.buffered.end(video.buffered.length - 1) / (video.duration || 1)) * 100);
    } catch (e) {}
    var ticks = '';
    if (segs && segs.length > 1 && video.duration) {
      for (var i = 1; i < segs.length; i++) {
        var p = (segs[i].s / video.duration) * 100;
        if (p <= 1.5 || p >= 98.5) continue;
        ticks += 'linear-gradient(to right,transparent ' + (p - 0.4).toFixed(2) + '%,rgba(10,7,5,.85) ' + (p - 0.4).toFixed(2) + '% ' + (p + 0.4).toFixed(2) + '%,transparent ' + (p + 0.4).toFixed(2) + '%),';
      }
    }
    return ticks + 'linear-gradient(to right,#f0c169 0 ' + pct.toFixed(2) + '%,rgba(255,255,255,.45) ' + pct.toFixed(2) + '% ' + bufPct.toFixed(2) + '%,rgba(255,255,255,.28) ' + bufPct.toFixed(2) + '% 100%)';
  }

  function escHtml(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function labelFrom(text) {
    var words = String(text).replace(/\s+/g, ' ').trim().split(' ');
    var out = '';
    for (var i = 0; i < words.length; i++) {
      var next = out ? out + ' ' + words[i] : words[i];
      if (next.length > 42) break;
      out = next;
    }
    if (!out) out = words.slice(0, 6).join(' ');
    if (out.length < String(text).trim().length) out += '…';
    return out;
  }

  function segmentsFromCues(cues, duration) {
    var arr = [];
    for (var i = 0; i < cues.length; i++) {
      var txt = String(cues[i].text || '').replace(/\s+/g, ' ').trim();
      if (!txt) continue;
      arr.push({ s: cues[i].startTime, e: cues[i].endTime, t: txt });
    }
    if (arr.length < 4 || !duration) return [];
    var want = Math.max(2, Math.min(10, Math.round(duration / 35)));
    var STRONG = /^(النموذج|أول|المثال|مثال)/;
    var WEAK = /^(خد بالك|طيب|دلوقتي|نبدأ|الخلاصة|المقدمة|ملاحظة|تاني|تالت|رابع|خامس|سادس|أخير)/;
    function far(at, cuts) {
      if (at < 20 || at > duration - 15) return false;
      for (var q = 0; q < cuts.length; q++) {
        if (Math.abs(at - arr[cuts[q]].s) < 18) return false;
      }
      return true;
    }
    var cuts = [0];
    var j;
    for (j = 1; j < arr.length && cuts.length < want; j++) {
      if (STRONG.test(arr[j].t) && far(arr[j].s, cuts)) cuts.push(j);
    }
    for (j = 1; j < arr.length && cuts.length < want; j++) {
      if (WEAK.test(arr[j].t) && far(arr[j].s, cuts)) cuts.push(j);
    }
    var cands = [];
    for (j = 1; j < arr.length; j++) cands.push({ i: j, gap: arr[j].s - arr[j - 1].e, at: arr[j].s });
    cands.sort(function (a, b) { return b.gap - a.gap; });
    for (var c = 0; c < cands.length && cuts.length < want; c++) {
      if (far(cands[c].at, cuts)) cuts.push(cands[c].i);
    }
    cuts.sort(function (a, b) { return a - b; });
    var out = [];
    for (var k = 0; k < cuts.length; k++) {
      var start = arr[cuts[k]].s;
      var end = k + 1 < cuts.length ? arr[cuts[k + 1]].s : duration;
      out.push({ s: start, e: end, label: labelFrom(arr[cuts[k]].t) });
    }
    return out;
  }

  function enhance(mp) {
    if (mp.dataset.mpy) return;
    mp.dataset.mpy = '1';
    var video = mp.querySelector('video');
    var seek = mp.querySelector('.mp-seek');
    if (!video || !seek) return;

    if (!mp.querySelector('.mp-toast')) {
      var t1 = document.createElement('div'); t1.className = 'mp-toast l';
      var t2 = document.createElement('div'); t2.className = 'mp-toast r';
      mp.appendChild(t1); mp.appendChild(t2);
    }
    var toastL = mp.querySelector('.mp-toast.l'), toastR = mp.querySelector('.mp-toast.r');

    if (video.hasAttribute('controls')) video.removeAttribute('controls');
    new MutationObserver(function () {
      if (video.hasAttribute('controls')) video.removeAttribute('controls');
    }).observe(video, { attributes: true, attributeFilter: ['controls'] });

    /* ---- فهرس الفصل من الترجمة ---- */
    var segs = [];
    var lastSeg = -1;
    var chapPanel = document.createElement('div');
    chapPanel.className = 'mp-chap';
    chapPanel.innerHTML = '<div class="mp-chap-h"><span>فهرس الفصل</span><button class="mp-chap-x" type="button" aria-label="قفل الفهرس">×</button></div><div class="mp-chap-body"></div>';
    mp.appendChild(chapPanel);
    var chapBody = chapPanel.querySelector('.mp-chap-body');
    var chapBtn = null;
    var rowMain = mp.querySelector('.mp-row');
    if (rowMain) {
      chapBtn = document.createElement('button');
      chapBtn.type = 'button';
      chapBtn.className = 'mp-btn mp-chapters';
      chapBtn.setAttribute('aria-label', 'فهرس الفصل');
      chapBtn.style.display = 'none';
      chapBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h9M4 12h9M4 18h9"/><path d="M18 5v13"/></svg>';
      var anchorBtn = rowMain.querySelector('.mp-toggle');
      if (anchorBtn && anchorBtn.nextSibling) rowMain.insertBefore(chapBtn, anchorBtn.nextSibling);
      else rowMain.appendChild(chapBtn);
      chapBtn.addEventListener('click', function () {
        chapPanel.classList.toggle('show');
        wake();
      });
    }
    chapPanel.querySelector('.mp-chap-x').addEventListener('click', function () { chapPanel.classList.remove('show'); });
    chapBody.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.mp-chap-item') : null;
      if (!b) return;
      var i = parseInt(b.getAttribute('data-i'), 10);
      if (segs[i]) { video.currentTime = segs[i].s + 0.05; paint(); wake(); }
      chapPanel.classList.remove('show');
    });

    function buildChapters() {
      var tr = video.textTracks && video.textTracks[0];
      var cues = tr && tr.cues;
      if (!cues || !cues.length || !video.duration) return false;
      segs = segmentsFromCues(cues, video.duration);
      if (segs.length < 2) return false;
      var html = '';
      for (var i = 0; i < segs.length; i++) {
        html += '<button class="mp-chap-item" type="button" data-i="' + i + '"><span class="mp-chap-t">' + fmt(segs[i].s) + '</span><span>' + escHtml(segs[i].label) + '</span></button>';
      }
      chapBody.innerHTML = html;
      if (chapBtn) chapBtn.style.display = '';
      paint();
      return true;
    }

    var cueTries = 0;
    (function waitCues() {
      if (buildChapters() || cueTries++ > 40) return;
      setTimeout(waitCues, 250);
    })();

    function paint() {
      var d = video.duration || 0, c = video.currentTime || 0;
      var pct = d ? (c / d) * 100 : 0;
      seek.style.setProperty('--mp-track', trackBg(video, pct, segs));
      if (segs.length) {
        var idx = 0;
        for (var i = 0; i < segs.length; i++) { if (c >= segs[i].s - 0.2) idx = i; }
        if (idx !== lastSeg) {
          lastSeg = idx;
          var items = chapBody.children;
          for (var j = 0; j < items.length; j++) {
            if (j === idx) items[j].classList.add('is-on');
            else items[j].classList.remove('is-on');
          }
        }
      }
    }

    var idleT;
    function wake() {
      mp.classList.remove('is-idle');
      clearTimeout(idleT);
      idleT = setTimeout(function () {
        if (!video.paused && !mp.querySelector('.mp-menu:not([hidden])')) mp.classList.add('is-idle');
      }, 2600);
    }
    mp.addEventListener('mousemove', wake);
    mp.addEventListener('touchstart', wake, { passive: true });
    mp.addEventListener('mouseleave', function () { if (!video.paused) mp.classList.add('is-idle'); });

    var chKey = video.getAttribute('data-key') || mp.getAttribute('data-key') || '';
    function noteDur() { noteDuration(chKey, video.duration); }
    video.addEventListener('pause', function () { flushPos(chKey, video); });
    window.addEventListener('pagehide', function () { if (!video.paused) flushPos(chKey, video); });
    video.addEventListener('loadedmetadata', noteDur);
    video.addEventListener('durationchange', noteDur);
    video.addEventListener('timeupdate', paint);
    video.addEventListener('loadedmetadata', paint);
    video.addEventListener('progress', paint);
    video.addEventListener('play', function () { paint(); wake(); });
    video.addEventListener('pause', function () { mp.classList.remove('is-idle'); });

    function toggle() { if (video.paused) video.play().catch(function () {}); else video.pause(); }
    function seekBy(s) {
      video.currentTime = Math.min(Math.max(0, video.currentTime + s), video.duration || 0);
      paint();
    }
    function toast(side, text) {
      var el = side === 'l' ? toastL : toastR;
      el.textContent = text; el.classList.add('show');
      clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('show'); }, 650);
    }
    function fullscreen() {
      var d = document;
      if (d.fullscreenElement) d.exitFullscreen();
      else if (mp.requestFullscreen) mp.requestFullscreen();
    }

    document.addEventListener('keydown', function (e) {
      if (!mp.isConnected) return;
      var t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      var r = mp.getBoundingClientRect();
      if (r.bottom < 40 || r.top > window.innerHeight - 40) return;
      if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); toggle(); wake(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); seekBy(5); toast('r', '+5 ث'); wake(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); seekBy(-5); toast('l', '-5 ث'); wake(); }
      else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); fullscreen(); }
      else if (e.key === 'm' || e.key === 'M') { e.preventDefault(); video.muted = !video.muted; toast(video.muted ? 'r' : 'l', video.muted ? 'كتم' : 'صوت'); }
    });

    var lastTap = 0, lastX = 0;
    mp.addEventListener('touchend', function (e) {
      if (e.target.closest('.mp-bar')) return;
      var now = Date.now(), x = e.changedTouches[0].clientX, r = mp.getBoundingClientRect();
      var third = r.width / 3;
      if (now - lastTap < 330 && Math.abs(x - lastX) < 70) {
        if (x < r.left + third) { seekBy(-10); toast('l', '-10 ث'); }
        else if (x > r.right - third) { seekBy(10); toast('r', '+10 ث'); }
        lastTap = 0;
      } else { lastTap = now; lastX = x; }
    }, { passive: true });

    paint();
    wake();
  }

  function scan() {
    var list = document.querySelectorAll('.mp');
    for (var i = 0; i < list.length; i++) enhance(list[i]);
  }

  /* ---------- تقدّم المشاهدة: مدة الفصل + كارت «كمّل» في الرئيسية ---------- */
  var DUR_KEY = 'ls-dur';

  function readMap(k) {
    try { var v = JSON.parse(localStorage.getItem(k) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
  }
  function writeMap(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function noteDuration(key, dur) {
    if (!key || !isFinite(dur) || dur < 5) return;
    var m = readMap(DUR_KEY), v = Math.round(dur);
    if (m[key] === v) return;
    m[key] = v;
    writeMap(DUR_KEY, m);
  }

  function posKeyFor() {
    var key = 'ls-pos';
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('ls-pos:') === 0) { key = k; break; }
      }
    } catch (e) {}
    return key;
  }

  function flushPos(key, video) {
    if (!key || !video || !isFinite(video.duration) || video.duration <= 0) return;
    var store = posKeyFor(), m = readMap(store);
    var pct = Math.min(100, Math.round((video.currentTime / video.duration) * 100));
    m[key] = { p: Math.max(0, Math.round(video.currentTime)), t: Date.now(), pct: pct };
    writeMap(store, m);
  }

  function allPos() {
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
        var rec = m[key];
        if (!rec || !rec.t || !rec.p) continue;
        if (!out[key] || rec.t > out[key].t) out[key] = rec;
      }
    }
    return out;
  }

  function chapterInfo(key) {
    if (typeof subjects === 'undefined' || !subjects) return null;
    var parts = String(key).split('/');
    for (var i = 0; i < subjects.length; i++) {
      if (subjects[i].slug !== parts[0]) continue;
      var chs = subjects[i].chapters || [];
      for (var j = 0; j < chs.length; j++) {
        if (chs[j].slug === parts[1]) return { subject: subjects[i], chapter: chs[j], index: j + 1 };
      }
    }
    return null;
  }

  function patchResume() {
    var card = document.querySelector('.nb-now');
    if (!card || card.dataset.mpyResume) return;
    var pos = allPos(), best = null;
    for (var key in pos) {
      if (!Object.prototype.hasOwnProperty.call(pos, key)) continue;
      var rec = pos[key];
      if (!best || rec.t > best.t) best = { key: key, t: rec.t, p: rec.p || 0, pct: rec.pct || 0 };
    }
    if (!best || !best.p) return;
    var info = chapterInfo(best.key);
    if (!info) return;
    card.dataset.mpyResume = '1';
    var pill = card.querySelector('.nb-play');
    if (pill) { pill.textContent = 'كمّل'; pill.classList.add('nb-play-txt'); }
    var line = card.querySelector('.nb-now-s');
    if (!line) return;
    var dur = readMap(DUR_KEY)[best.key] || 0;
    var left = dur ? Math.max(0, Math.round(dur - best.p)) : 0;
    if (left > 5 && best.pct < 96) {
      var wide = (window.innerWidth || 0) >= 520;
      line.textContent = 'فاضل ' + fmt(left) + (wide ? ' · ' + info.subject.name : '') + ' · الفصل ' + info.index;
    }
  }

  function watchResume() {
    patchResume();
    var root = document.getElementById('root');
    if (!root) return;
    new MutationObserver(patchResume).observe(root, { childList: true, subtree: true });
  }

  var st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);

  var mo = new MutationObserver(scan);
  function start() {
    scan();
    mo.observe(document.body, { childList: true, subtree: true });
    watchResume();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
