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
    + '.mp .mp-time{color:#f4ece0;font-size:12px;min-width:0;opacity:.95;font-variant-numeric:tabular-nums}'
    + '.mp .mp-chap-dot{flex:none;width:6px;height:6px;border-radius:50%;background:#f0c169;margin-top:6px;box-shadow:0 0 6px rgba(240,193,105,.8)}'
    + '.mp .mp-btn.mp-notes{position:relative}'
    + '.mp .mp-note-bdot{position:absolute;top:4px;inset-inline-end:4px;width:6px;height:6px;border-radius:50%;background:#f0c169;box-shadow:0 0 5px rgba(240,193,105,.85)}'
    + '.mp-notes-sec{max-width:980px;margin:16px auto 0;padding:0 14px;direction:rtl}'
    + '.mp-notes-head{display:flex;align-items:center;gap:8px;margin:0 0 10px}'
    + '.mp-notes-head h3{margin:0;font-size:13.5px;font-weight:700;color:#f0c169;letter-spacing:.2px}'
    + '.mpn-ic{width:24px;height:24px;border-radius:9px;display:grid;place-items:center;background:rgba(240,193,105,.12);border:1px solid rgba(240,193,105,.26);color:#f0c169}'
    + '.mpn-count{margin-inline-start:auto;font-size:11px;color:#cbb89c;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:999px;padding:2px 9px;min-width:18px;text-align:center}'
    + '.mpn-count:empty{display:none}'
    + '.mpn-card{background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,.012));border:1px solid rgba(240,193,105,.18);border-radius:18px;padding:14px;box-shadow:0 22px 44px -30px rgba(0,0,0,.95),inset 0 1px 0 rgba(255,255,255,.03)}'
    + '.mpn-list{display:flex;flex-direction:column;gap:10px;max-height:340px;overflow-y:auto;padding:2px 2px 0}'
    + '.mpn-item{position:relative;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07);border-radius:14px;padding:11px 34px 9px 13px;color:#f4ece0}'
    + '.mpn-item p{margin:0 0 7px;font-size:13px;line-height:1.95;white-space:pre-wrap;word-break:break-word}'
    + '.mpn-meta{display:flex;align-items:center;gap:8px;font-size:10.5px;color:#9b8d7d}'
    + '.mpn-chip{display:inline-flex;align-items:center;gap:4px;font-family:inherit;font-size:10.5px;font-variant-numeric:tabular-nums;color:#f0c169;background:rgba(240,193,105,.12);border:1px solid rgba(240,193,105,.3);border-radius:999px;padding:2px 9px;cursor:pointer;transition:background .15s ease}'
    + '.mpn-chip:hover{background:rgba(240,193,105,.22)}'
    + '.mpn-del{position:absolute;top:7px;inset-inline-end:8px;background:none;border:0;color:#6f6257;font-size:15px;line-height:1;cursor:pointer;padding:2px 5px;border-radius:7px}'
    + '.mpn-del:hover{color:#e6b7a6;background:rgba(255,255,255,.06)}'
    + '.mpn-empty{text-align:center;color:#8a7d6e;font-size:12px;padding:16px 8px 6px}'
    + '.mpn-form{display:flex;align-items:flex-end;gap:8px;margin-top:12px;border-top:1px solid rgba(255,255,255,.07);padding-top:12px}'
    + '.mpn-input{flex:1;min-width:0;resize:none;overflow:hidden;min-height:44px;max-height:120px;border-radius:14px;border:1px solid rgba(240,193,105,.22);background:rgba(0,0,0,.3);color:#f4ece0;font-family:inherit;font-size:13px;line-height:1.75;padding:11px 13px;outline:none;direction:rtl}'
    + '.mpn-input::placeholder{color:#8a7d6e}'
    + '.mpn-input:focus{border-color:rgba(240,193,105,.62);background:rgba(0,0,0,.42)}'
    + '.mpn-send{flex:none;width:42px;height:42px;border-radius:50%;border:0;background:#f0c169;color:#14100e;display:grid;place-items:center;cursor:pointer;box-shadow:0 10px 22px -12px rgba(240,193,105,.9);transition:transform .12s ease,filter .12s ease}'
    + '.mpn-send:hover{filter:brightness(1.06)}'
    + '.mpn-send:active{transform:scale(.94)}'
    + '.mpn-status{display:flex;align-items:center;gap:6px;font-size:11px;color:#9b8d7d;margin-top:9px;min-height:15px;opacity:0;transition:opacity .2s ease}'
    + '.mpn-status.show{opacity:1}'
    + '.mpn-status .dot{width:6px;height:6px;border-radius:50%;background:#f0c169;box-shadow:0 0 6px rgba(240,193,105,.85)}'
    + '@media (max-width:600px){.mp-notes-sec{margin-top:14px;padding:0 10px}.mpn-card{padding:12px;border-radius:16px}.mpn-list{max-height:none;overflow:visible}.mpn-item{padding:10px 32px 8px 12px}.mpn-item p{font-size:12.5px;line-height:1.9}.mpn-send{width:40px;height:40px}}'
    + '.mp .mp-rip{position:absolute;top:0;bottom:0;width:50%;display:grid;place-items:center;pointer-events:none;opacity:0;z-index:4}'
    + '.mp .mp-rip.l{inset-inline-start:0}.mp .mp-rip.r{inset-inline-end:0}'
    + '.mp .mp-rip span{width:80px;height:80px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;display:grid;place-items:center;'
    + 'font-size:15px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.5px;transform:scale(.7)}'
    + '.mp .mp-rip.show{animation:mprip .62s ease}'
    + '.mp .mp-rip.show span{animation:mprips .62s ease}'
    + '@keyframes mprip{0%{opacity:0}18%{opacity:1}100%{opacity:0}}'
    + '@keyframes mprips{0%{transform:scale(.7)}40%{transform:scale(1)}100%{transform:scale(1.08)}}'
    + '.mp .mp-tgroup{display:inline-flex;align-items:center;gap:3px;padding:0 4px;direction:ltr}'
    + '.mp .mp-tgroup .mp-sep{opacity:.6;margin:0 1px}'
    + '.mp .mp-row-seek{height:14px;margin-bottom:-2px}'
    + '.mp .mp-row-seek .mp-seek{margin:0 2px}'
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
    + '.mp .mp-btn{min-width:36px;height:36px;border-radius:50%;color:#f4ece0;font-size:12px;transition:background .12s ease,transform .12s ease}'
    + '.mp .mp-btn:active{transform:scale(.94)}'
    + '.mp .mp-btn:hover{background:rgba(255,255,255,.16)}'
    + '.mp .mp-btn svg{width:20px;height:20px}'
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
    + '@media (max-width:520px){.mp .mp-row:not(.mp-row-seek){flex-wrap:wrap;gap:2px;justify-content:flex-end}'
    + '.mp .mp-row:not(.mp-row-seek) .mp-btn{min-width:30px;height:30px}'
    + '.mp .mp-row:not(.mp-row-seek) .mp-gap{flex:1 1 100%;height:0;margin:0}}'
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

  CSS += ''
    + '.mp .mp-chap-tabs{display:flex;align-items:center;gap:6px}'
    + '.mp .mp-tab{border:1px solid rgba(240,193,105,.3);background:transparent;color:#cbb89c;font-family:inherit;font-size:11px;padding:4px 10px;border-radius:999px;cursor:pointer;line-height:1.4}'
    + '.mp .mp-tab.is-on{background:rgba(240,193,105,.18);color:#ffe9bd;border-color:rgba(240,193,105,.62)}'
    + '.mp .mp-chap-search{flex:none;display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.07)}'
    + '.mp .mp-chap-search[hidden]{display:none}'
    + '.mp .mp-chap-q{flex:1;min-width:0;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.13);border-radius:8px;color:#f4ece0;font-family:inherit;font-size:12px;padding:7px 9px}'
    + '.mp .mp-chap-q:focus{outline:none;border-color:rgba(240,193,105,.72);background:rgba(255,255,255,.1)}'
    + '.mp .mp-chap-n{font-size:10.5px;color:#9b8d7d;white-space:nowrap}'
    + '.mp .mp-chap-txt{display:block}'
    + '.mp .mp-chap-txt[hidden]{display:none}'
    + '.mp .mp-line{display:flex;gap:8px;align-items:flex-start;width:100%;text-align:start;background:none;border:0;color:#e6dccb;font-family:inherit;font-size:12px;line-height:1.75;padding:6px 12px;cursor:pointer}'
    + '.mp .mp-line:hover{background:rgba(255,255,255,.06)}'
    + '.mp .mp-line-t{flex:none;min-width:34px;color:#f0c169;font-size:11px;font-variant-numeric:tabular-nums;padding-top:3px}'
    + '.mp .mp-line-x{flex:1}'
    + '.mp .mp-line.is-on{background:rgba(240,193,105,.15);color:#fff}'
    + '.mp .mp-line.is-dim{opacity:.32}'
    + '.mp .mp-line.is-hit .mp-line-x{background:rgba(240,193,105,.18);border-radius:4px}'
    + '.mp .mp-chap-msg{padding:14px 12px;font-size:12px;color:#9b8d7d;line-height:1.9;margin:0}'
    + '@media (max-width:600px){.mp .mp-line{padding:9px 14px;font-size:12.5px}.mp .mp-chap-q{font-size:13px;padding:9px 10px}}';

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
    chapPanel.innerHTML = '<div class="mp-chap-h">'
      + '<div class="mp-chap-tabs" role="tablist">'
      + '<button class="mp-tab is-on" type="button" role="tab" data-tab="idx">الفهرس</button>'
      + '<button class="mp-tab" type="button" role="tab" data-tab="txt">نص الشرح</button>'
      + '</div>'
      + '<button class="mp-chap-x" type="button" aria-label="قفل اللوحة">×</button></div>'
      + '<div class="mp-chap-search" hidden><input class="mp-chap-q" type="search" placeholder="دوّر على كلمة في الشرح…" aria-label="بحث في نص الشرح"><span class="mp-chap-n"></span></div>'
      + '<div class="mp-chap-body"><div class="mp-chap-idx"></div><div class="mp-chap-txt" hidden></div></div>';
    mp.appendChild(chapPanel);
    var chapBody = chapPanel.querySelector('.mp-chap-body');
    var chapIdx = chapPanel.querySelector('.mp-chap-idx');
    var chapTxt = chapPanel.querySelector('.mp-chap-txt');
    var tabs = chapPanel.querySelectorAll('.mp-tab');
    var searchRow = chapPanel.querySelector('.mp-chap-search');
    var searchInput = chapPanel.querySelector('.mp-chap-q');
    var searchCount = chapPanel.querySelector('.mp-chap-n');
    var mode = 'idx';
    var lastLine = -1;
    var chapBtn = null;
    var rowMain = mp.querySelector('.mp-row:not(.mp-row-seek)') || mp.querySelector('.mp-row');
    if (rowMain) {
      chapBtn = document.createElement('button');
      chapBtn.type = 'button';
      chapBtn.className = 'mp-btn mp-chapters';
      chapBtn.setAttribute('aria-label', 'فهرس الفصل');
      chapBtn.setAttribute('title', 'فهرس الفصل');
      chapBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h9M4 12h9M4 18h9"/><path d="M18 5v13"/></svg>';
      var anchorBtn = rowMain.querySelector('.mp-toggle');
      if (anchorBtn && anchorBtn.nextSibling) rowMain.insertBefore(chapBtn, anchorBtn.nextSibling);
      else rowMain.appendChild(chapBtn);
      chapBtn.addEventListener('click', function () {
        if (!chapPanel.classList.contains('show')) {
          if (!segs.length) buildChapters();
          loadCues();
        }
        chapPanel.classList.toggle('show');
        if (chapPanel.classList.contains('show') && mode === 'txt') renderTxt();
        wake();
      });
    }
    chapPanel.querySelector('.mp-chap-x').addEventListener('click', function () { closePanel(); });
    chapIdx.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.mp-chap-item') : null;
      if (!b) return;
      var i = parseInt(b.getAttribute('data-i'), 10);
      if (segs[i]) { video.currentTime = segs[i].s + 0.05; paint(); wake(); }
      closePanel();
    });

    function noteFor(k, i) {
      var seg = segs[i];
      if (!seg) return false;
      var list = notesFor(k), end = (i + 1 < segs.length) ? segs[i + 1].s : Infinity;
      for (var q = 0; q < list.length; q++) {
        if (list[q].t != null && list[q].t >= seg.s && list[q].t < end) return true;
      }
      return false;
    }

    function buildChapters() {
      if (!video.duration) return false;
      var list = cueList();
      if (!list.length) return false;
      var raw = [];
      for (var q = 0; q < list.length; q++) raw.push({ startTime: list[q].s, endTime: list[q].e, text: list[q].t });
      segs = segmentsFromCues(raw, video.duration);
      if (segs.length < 2) return false;
      var html = '';
      for (var i = 0; i < segs.length; i++) {
        html += '<button class="mp-chap-item' + (noteFor(keyNow(), i) ? ' has-note' : '') + '" type="button" data-i="' + i + '"><span class="mp-chap-t">' + fmt(segs[i].s) + '</span><span>' + escHtml(segs[i].label) + '</span>' + (noteFor(keyNow(), i) ? '<span class="mp-chap-dot"></span>' : '') + '</button>';
      }
      chapIdx.innerHTML = html;
      paint();
      return true;
    }

    /* ---- نص الشرح من ملف الترجمة ---- */
    var cues = null;
    var cuesState = 'idle';
    function clockToSec(raw) {
      var head = String(raw || '').trim().split(/\s+/)[0].split(':');
      if (head.length < 2) return 0;
      var sec = parseFloat(head[head.length - 1]) || 0;
      var min = parseFloat(head[head.length - 2]) || 0;
      var hr = head.length > 2 ? (parseFloat(head[head.length - 3]) || 0) : 0;
      return hr * 3600 + min * 60 + sec;
    }
    function parseVtt(text) {
      var out = [];
      var blocks = String(text || '').replace(/\r/g, '').split(/\n{2,}/);
      for (var i = 0; i < blocks.length; i++) {
        var lines = blocks[i].split('\n');
        var at = -1;
        for (var j = 0; j < lines.length; j++) { if (lines[j].indexOf('-->') >= 0) { at = j; break; } }
        if (at < 0) continue;
        var pair = lines[at].split('-->');
        var from = clockToSec(pair[0]);
        var to = clockToSec(pair[1]);
        var body = lines.slice(at + 1).join(' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        if (!body || !(to > from)) continue;
        out.push({ s: from, e: to, t: body });
      }
      return out;
    }
    function cueList() {
      if (cues && cues.length) return cues;
      var track = video.textTracks && video.textTracks[0];
      var out = [];
      if (track && track.cues && track.cues.length) {
        for (var i = 0; i < track.cues.length; i++) {
          var cue = track.cues[i];
          var body = String(cue.text || '').replace(/\s+/g, ' ').trim();
          if (body) out.push({ s: cue.startTime, e: cue.endTime, t: body });
        }
      }
      return out;
    }
    function loadCues() {
      if (cuesState !== 'idle') return;
      var track = video.querySelector('track[src]');
      var src = track ? track.getAttribute('src') : '';
      if (!src) { cuesState = 'none'; return; }
      cuesState = 'loading';
      fetch(src, { credentials: 'same-origin' }).then(function (res) {
        if (!res.ok) throw new Error('http ' + res.status);
        return res.text();
      }).then(function (text) {
        cues = parseVtt(text);
        cuesState = cues.length ? 'ok' : 'none';
        if (cues.length) buildChapters();
        if (mode === 'txt') renderTxt();
      }).catch(function () {
        cuesState = 'err';
        if (mode === 'txt') renderTxt();
      });
    }
    function normAr(text) {
      var src = String(text || '').toLowerCase();
      var out = '';
      for (var i = 0; i < src.length; i++) {
        var code = src.charCodeAt(i);
        if (code >= 0x064B && code <= 0x0652) continue;
        if (code === 0x0640) continue;
        if (code >= 0x06D6 && code <= 0x06ED) continue;
        if (code === 0x0623 || code === 0x0625 || code === 0x0622) code = 0x0627;
        else if (code === 0x0649 || code === 0x0626) code = 0x064A;
        else if (code === 0x0629) code = 0x0647;
        else if (code === 0x0624) code = 0x0648;
        if (code >= 0x0600 && code <= 0x06FF) { out += String.fromCharCode(code); continue; }
        if ((code >= 0x30 && code <= 0x39) || (code >= 0x61 && code <= 0x7A)) { out += String.fromCharCode(code); continue; }
        out += ' ';
      }
      return out.replace(/  +/g, ' ').trim();
    }
    function renderTxt() {
      if (mode !== 'txt') return;
      var list = cueList();
      if (!list.length) {
        chapTxt.innerHTML = '<p class="mp-chap-msg">' + (cuesState === 'loading' ? 'بجهّز نص الشرح…' : 'نص الشرح مش متاح للفصل ده.') + '</p>';
        return;
      }
      var html = '';
      for (var i = 0; i < list.length; i++) {
        html += '<button class="mp-line" type="button" data-li="' + i + '"><span class="mp-line-t">' + fmt(list[i].s) + '</span><span class="mp-line-x">' + escHtml(list[i].t) + '</span></button>';
      }
      chapTxt.innerHTML = html;
      applySearch();
      lastLine = -1;
      markLine();
    }
    function applySearch() {
      var list = cueList();
      var query = normAr(searchInput.value || '');
      var lines = chapTxt.querySelectorAll('.mp-line');
      var hits = 0;
      var first = -1;
      for (var i = 0; i < lines.length; i++) {
        var hit = !query || normAr(list[i] ? list[i].t : '').indexOf(query) >= 0;
        lines[i].classList.toggle('is-dim', !!query && !hit);
        lines[i].classList.toggle('is-hit', !!query && hit);
        if (query && hit) { hits += 1; if (first < 0) first = i; }
      }
      searchCount.textContent = query ? (hits ? hits + ' نتيجة' : 'مفيش  نتيجة') : '';
      searchRow.classList.toggle('has-q', !!query);
      return { hits: hits, first: first };
    }
    function jumpLine(index, play) {
      var list = cueList();
      if (!list[index]) return;
      video.currentTime = Math.max(0, list[index].s + 0.05);
      paint();
      if (play) video.play().catch(function () {});
      lastLine = -1;
      markLine();
    }
    function markLine() {
      if (mode !== "txt") return;
      var list = cueList();
      if (!list.length) return;
      var at = video.currentTime || 0;
      var idx = 0;
      for (var i = 0; i < list.length; i++) { if (at >= list[i].s - 0.05) idx = i; else break; }
      if (idx === lastLine) return;
      lastLine = idx;
      var lines = chapTxt.querySelectorAll(".mp-line");
      for (var j = 0; j < lines.length; j++) lines[j].classList.toggle("is-on", j === idx);
      var current = lines[idx];
      if (current && !video.paused) { try { current.scrollIntoView({ block: "nearest" }); } catch (error) { } }
    }
    function setMode(next) {
      mode = next;
      for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle("is-on", tabs[i].getAttribute("data-tab") === next);
      chapIdx.hidden = next !== "idx";
      chapTxt.hidden = next !== "txt";
      searchRow.hidden = next !== "txt";
      chapBody.scrollTop = 0;
      if (next === "txt") { loadCues(); renderTxt(); }
    }
    function bindTab(tab) {
      tab.addEventListener("click", function () { setMode(tab.getAttribute("data-tab")); wake(); });
    }
    for (var ti = 0; ti < tabs.length; ti++) bindTab(tabs[ti]);
    chapTxt.addEventListener("click", function (e) {
      var line = e.target.closest ? e.target.closest(".mp-line") : null;
      if (!line) return;
      jumpLine(parseInt(line.getAttribute("data-li"), 10), true);
      wake();
    });
    searchInput.addEventListener("input", function () { applySearch(); });
    searchInput.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      e.preventDefault();
      var found = applySearch();
      if (found.first >= 0) jumpLine(found.first, true);
    });

    var cueTries = 0;
    (function waitCues() {
      if (buildChapters() || cueTries++ > 40) return;
      setTimeout(waitCues, 250);
    })();

    function paint() {
      markLine();
      var d = video.duration || 0, c = video.currentTime || 0;
      var pct = d ? (c / d) * 100 : 0;
      seek.style.setProperty('--mp-track', trackBg(video, pct, segs));
      if (segs.length) {
        var idx = 0;
        for (var i = 0; i < segs.length; i++) { if (c >= segs[i].s - 0.2) idx = i; }
        if (idx !== lastSeg) {
          lastSeg = idx;
          var items = chapIdx.children;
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

    /* ---- ترتيب زي يوتيوب: الوقت جنب الأزرار، والترتيب زي يوتيوب ---- */
    var rowMain = mp.querySelector('.mp-row:not(.mp-row-seek)');
    var rowSeek = mp.querySelector('.mp-row-seek');
    var curEl = mp.querySelector('.mp-cur');
    var durEl = mp.querySelector('.mp-dur');
    if (rowMain && curEl && durEl) {
      var tgroup = document.createElement('div');
      tgroup.className = 'mp-tgroup';
      var sep = document.createElement('span');
      sep.className = 'mp-time mp-sep';
      sep.textContent = '/';
      tgroup.appendChild(curEl);
      tgroup.appendChild(sep);
      tgroup.appendChild(durEl);
      var volEl = rowMain.querySelector('.mp-vol');
      if (volEl && volEl.nextSibling) rowMain.insertBefore(tgroup, volEl.nextSibling);
      else rowMain.appendChild(tgroup);
      if (rowSeek) rowSeek.style.gap = '0';
      var order = ['.mp-toggle', '.mp-mute', '.mp-vol', '.mp-tgroup', '.mp-cc', '.mp-speed', '.mp-quality', '.mp-chapters', '.mp-notes', '.mp-gap', '.mp-full'];
      var anchorEl = null;
      for (var oi = 0; oi < order.length; oi++) {
        var el = rowMain.querySelector(order[oi]);
        if (!el) continue;
        if (anchorEl) rowMain.insertBefore(el, anchorEl.nextSibling);
        else rowMain.insertBefore(el, rowMain.firstChild);
        anchorEl = el;
      }
    }

    /* ---- يوتيوب: دبل تاتش ±10 ث، دوسة مطولة ×2، الضغطة العادية مالهاش لازمة ---- */
    var ripL = document.createElement('div');
    ripL.className = 'mp-rip l';
    ripL.innerHTML = '<span>«10</span>';
    var ripR = document.createElement('div');
    ripR.className = 'mp-rip r';
    ripR.innerHTML = '<span>10»</span>';
    mp.appendChild(ripL);
    mp.appendChild(ripR);

    function ripple(side) {
      var el = side === 'l' ? ripL : ripR;
      el.classList.remove('show');
      void el.offsetWidth;
      el.classList.add('show');
    }

    function inChrome(t) {
      return !!(t && t.closest && t.closest('.mp-bar, .mp-chap, .mp-menu, .mp-big'));
    }

    function sideOf(x) {
      var r = mp.getBoundingClientRect();
      var third = r.width / 3;
      if (x < r.left + third) return 'l';
      if (x > r.right - third) return 'r';
      return 'm';
    }

    function jump(side) {
      if (side === 'l') { seekBy(-10); ripple('l'); toast('l', '-10 ث'); }
      else if (side === 'r') { seekBy(10); ripple('r'); toast('r', '+10 ث'); }
      else { toggle(); }
      wake();
    }

    var touchAt = 0;
    var lastTap = 0;
    var lastX = 0;
    mp.addEventListener('touchstart', function () { touchAt = Date.now(); }, { passive: true });
    mp.addEventListener('touchend', function (e) {
      if (inChrome(e.target)) return;
      if (holding) { lastTap = 0; return; }
      var held = mp.classList.contains('is-holding') || (Date.now() - touchAt) > 420;
      if (held) { lastTap = 0; return; }
      var x = e.changedTouches[0].clientX;
      var now = Date.now();
      if (now - lastTap < 340 && Math.abs(x - lastX) < 90) {
        jump(sideOf(x));
        lastTap = 0;
        return;
      }
      lastTap = now;
      lastX = x;
    }, { passive: true });

    function onSurface(t) {
      return t === video || (t && t.classList && t.classList.contains('mp-cues'));
    }
    /* نمنع كود الصفحة من تشغيل/إيقاف الفيديو بالضغط على الشاشة (زي يوتيوب) */
    document.addEventListener('click', function (e) {
      if (!mp.contains(e.target)) return;
      if (!onSurface(e.target)) return;
      e.stopPropagation();
      e.stopImmediatePropagation();
      if (Date.now() - touchAt < 800) return;
      if (mp.classList.contains('is-idle')) wake();
      else mp.classList.add('is-idle');
    }, true);

    /* الدوسة المطولة على جنب: ×2 طول ما هي مضغوطة */
    var holdTimer = 0, holdRate = 1, holding = false;
    function holdStart(e) {
      if (!onSurface(e.target)) return;
      e.stopPropagation();
      holdRate = video.playbackRate || 1;
      clearTimeout(holdTimer);
      holdTimer = setTimeout(function () {
        holding = true;
        video.playbackRate = 2;
        mp.classList.add('is-holding');
      }, 380);
    }
    function holdEnd(e) {
      if (!onSurface(e.target) && !holding) return;
      e.stopPropagation();
      clearTimeout(holdTimer);
      if (!holding) return;
      holding = false;
      video.playbackRate = holdRate;
      mp.classList.remove('is-holding');
    }
    mp.addEventListener('pointerdown', holdStart, true);
    mp.addEventListener('pointerup', holdEnd, true);
    mp.addEventListener('pointercancel', holdEnd, true);
    mp.addEventListener('dblclick', function (e) {
      if (inChrome(e.target)) return;
      if (Date.now() - touchAt < 900) return;
      jump(sideOf(e.clientX));
    });

    /* ---- ملاحظات الفصل: قسم مستقل تحت المشغل، شكل شات ---- */
    function keyNow() { return video.getAttribute('data-key') || mp.getAttribute('data-key') || ''; }
    function notesBridge() { return (typeof window !== 'undefined' && window.MUSE_NOTES) ? window.MUSE_NOTES : null; }
    function isSigned() {
      var b = notesBridge();
      if (!b) return false;
      try { return typeof b.signedIn === 'function' ? !!b.signedIn() : !!b.signedIn; } catch (e) { return false; }
    }
    function readNotes() {
      var bridge = notesBridge();
      if (bridge && bridge.allBooks) { try { var b = bridge.allBooks(); return (b && typeof b === 'object') ? b : {}; } catch (e) { } }
      try {
        var raw = localStorage.getItem('ls-notes');
        var obj = raw ? JSON.parse(raw) : {};
        return obj && typeof obj === 'object' ? obj : {};
      } catch (e) { return {}; }
    }
    function notesFor(k) {
      var book = (readNotes() || {})[k] || {};
      var out = [];
      for (var id in book) {
        if (!Object.prototype.hasOwnProperty.call(book, id)) continue;
        var e = book[id];
        var text = typeof e === 'string' ? e : ((e && e.text) || '');
        text = String(text).replace(/\s+$/, '');
        if (!text) continue;
        var isObj = !!e && typeof e === 'object';
        out.push({ id: id, text: text, t: (isObj && typeof e.t === 'number') ? e.t : null, at: (isObj && typeof e.at === 'number') ? e.at : 0 });
      }
      out.sort(function (a, b) { return a.at - b.at; });
      return out;
    }
    function saveNote(k, id, text, t) {
      var clean = String(text || '').replace(/\s+$/, '');
      var bridge = notesBridge();
      if (bridge && bridge.save) { try { bridge.save(k, id, clean, t); return; } catch (e) { } }
      var all = readNotes();
      if (!all[k]) all[k] = {};
      if (clean) all[k][id] = { text: clean, t: t, at: Date.now() };
      else delete all[k][id];
      if (!Object.keys(all[k]).length) delete all[k];
      try { localStorage.setItem('ls-notes', JSON.stringify(all)); } catch (e) {}
    }
    function whenText(at) {
      if (!at) return '';
      var d = new Date(Number(at)), now = new Date();
      if (isNaN(d.getTime())) return '';
      var hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
      if (d.toDateString() === now.toDateString()) return hm;
      var y = new Date(now.getTime() - 86400000);
      if (d.toDateString() === y.toDateString()) return 'امبارح ' + hm;
      return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + ' ' + hm;
    }

    function closePanel() { chapPanel.classList.remove('show'); }

    var ICON_PEN = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L20 8l-4-4L4 16v4z"/><path d="M14 6l4 4"/></svg>';
    var ICON_SEND = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12l16-7-6 16-3-6-7-3z"/></svg>';

    var notesSec = document.createElement('section');
    notesSec.className = 'mp-notes-sec';
    notesSec.innerHTML = '<div class="mp-notes-head"><span class="mpn-ic">' + ICON_PEN + '</span>'
      + '<h3>ملاحظاتي على الفصل</h3><span class="mpn-count"></span></div>'
      + '<div class="mpn-card"><div class="mpn-list"></div>'
      + '<div class="mpn-empty">لسه مفيش ملاحظات هنا. اكتب أول واحدة تحت.</div>'
      + '<form class="mpn-form"><textarea class="mpn-input" rows="1" placeholder="اكتب ملاحظة على اللحظة اللي واقف عندها…"></textarea>'
      + '<button class="mpn-send" type="submit" aria-label="إرسال الملاحظة" title="إرسال">' + ICON_SEND + '</button></form>'
      + '<div class="mpn-status"><span class="dot"></span><span class="mpn-msg"></span></div></div>';
    if (mp.parentNode) mp.parentNode.insertBefore(notesSec, mp.nextSibling);
    var mpnList = notesSec.querySelector('.mpn-list');
    var mpnEmpty = notesSec.querySelector('.mpn-empty');
    var mpnForm = notesSec.querySelector('.mpn-form');
    var mpnInput = notesSec.querySelector('.mpn-input');
    var mpnCount = notesSec.querySelector('.mpn-count');
    var mpnStatus = notesSec.querySelector('.mpn-status');
    var mpnMsg = notesSec.querySelector('.mpn-msg');

    function flashNote(msg) {
      mpnMsg.textContent = msg || (isSigned() ? 'اتحفظت في حسابك' : 'اتحفظت على الجهاز');
      mpnStatus.classList.add('show');
      clearTimeout(flashNote._t);
      flashNote._t = setTimeout(function () { mpnStatus.classList.remove('show'); }, 2400);
    }
    function seekTo(sec) {
      if (sec == null || !isFinite(sec)) return;
      try { video.currentTime = sec; } catch (e) {}
      try { var p = video.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
      try { mp.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { try { mp.scrollIntoView(); } catch (e2) {} }
      wake();
    }
    function renderNotes() {
      var list = notesFor(chKey);
      mpnCount.textContent = list.length ? String(list.length) : '';
      mpnEmpty.style.display = list.length ? 'none' : '';
      mpnList.innerHTML = '';
      for (var i = 0; i < list.length; i++) {
        (function (n) {
          var el = document.createElement('div');
          el.className = 'mpn-item';
          var p = document.createElement('p');
          p.textContent = n.text;
          var meta = document.createElement('div');
          meta.className = 'mpn-meta';
          if (n.t != null) {
            var chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'mpn-chip';
            chip.textContent = '▶ ' + fmt(n.t);
            chip.addEventListener('click', function () { seekTo(n.t); });
            meta.appendChild(chip);
          }
          var when = document.createElement('span');
          when.textContent = whenText(n.at);
          meta.appendChild(when);
          var del = document.createElement('button');
          del.type = 'button';
          del.className = 'mpn-del';
          del.setAttribute('aria-label', 'امسح الملاحظة');
          del.textContent = '×';
          del.addEventListener('click', function () {
            saveNote(chKey, n.id, '', n.t);
            renderNotes();
            flashNote('اتمسحت');
          });
          el.appendChild(del);
          el.appendChild(p);
          el.appendChild(meta);
          mpnList.appendChild(el);
        })(list[i]);
      }
      if (list.length) mpnList.scrollTop = mpnList.scrollHeight;
      updateNoteBtn();
    }
    function autosize() {
      mpnInput.style.height = 'auto';
      var h = Math.min(120, Math.max(44, mpnInput.scrollHeight));
      mpnInput.style.height = h + 'px';
    }
    function sendNote() {
      var text = mpnInput.value.replace(/\s+$/, '');
      if (!text) return;
      var t = isFinite(video.currentTime) ? Math.round(video.currentTime) : null;
      var id = 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      saveNote(chKey, id, text, t);
      mpnInput.value = '';
      autosize();
      renderNotes();
      flashNote();
      wake();
    }
    mpnInput.addEventListener('input', autosize);
    mpnInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendNote(); }
    });
    mpnForm.addEventListener('submit', function (e) { e.preventDefault(); sendNote(); });

    var noteBtn = document.createElement('button');
    noteBtn.type = 'button';
    noteBtn.className = 'mp-btn mp-notes';
    noteBtn.setAttribute('aria-label', 'ملاحظاتي على الفصل');
    noteBtn.setAttribute('title', 'ملاحظاتي على الفصل');
    noteBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h11l5 5v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M15 4v5h5"/><path d="M8 13h8M8 17h5"/></svg>';
    if (chapBtn && chapBtn.parentNode) chapBtn.parentNode.insertBefore(noteBtn, chapBtn.nextSibling);
    else if (rowMain) rowMain.appendChild(noteBtn);
    function updateNoteBtn() {
      var has = notesFor(chKey).length > 0;
      noteBtn.classList.toggle('has-note', has);
      var d = noteBtn.querySelector('.mp-note-bdot');
      if (has && !d) { d = document.createElement('span'); d.className = 'mp-note-bdot'; noteBtn.appendChild(d); }
      else if (!has && d) d.remove();
    }
    function refreshNoteMarks() {
      var list = notesFor(keyNow());
      var items = chapIdx.children;
      for (var i = 0; i < items.length; i++) {
        var seg = segs[i];
        var has = false;
        if (seg) {
          var end = (i + 1 < segs.length) ? segs[i + 1].s : Infinity;
          for (var q = 0; q < list.length; q++) {
            if (list[q].t != null && list[q].t >= seg.s && list[q].t < end) { has = true; break; }
          }
        }
        items[i].classList.toggle('has-note', has);
        var dot = items[i].querySelector('.mp-chap-dot');
        if (has && !dot) { dot = document.createElement('span'); dot.className = 'mp-chap-dot'; items[i].appendChild(dot); }
        else if (!has && dot) dot.remove();
      }
      if (chKey === keyNow()) renderNotes(); else updateNoteBtn();
    }
    if (!window.__museNoteSink) {
      window.__museNoteSink = [];
      document.addEventListener('muse:notes', function () {
        var sinks = window.__museNoteSink || [];
        for (var i = 0; i < sinks.length; i++) { try { sinks[i](); } catch (e) { } }
      });
    }
    window.__museNoteSink = [refreshNoteMarks];

    noteBtn.addEventListener('click', function () {
      try { notesSec.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { try { notesSec.scrollIntoView(); } catch (e2) {} }
      setTimeout(function () { try { mpnInput.focus({ preventScroll: true }); } catch (e) {} }, 260);
      wake();
    });

    renderNotes();
    updateNoteBtn();

    updateNoteBtn();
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
