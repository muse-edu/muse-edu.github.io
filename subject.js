/* Muse — صفحة المادة: نسبة تقدم كل فصل + «آخر نقطة» + إجمالي المادة + «كمّل».
   ملف منفصل عن index.html (قرب من حد الحجم). بيقرا نفس تقدم player.v10.js. */
(function () {
  'use strict';
  /* «اختبرني» بيتحمّل من هنا عشان index.html قرب من حد الحجم */
  if (/^\/chapter\//.test(location.pathname) && !document.querySelector('script[src="/quiz.js"]')) {
    var qz = document.createElement('script');
    qz.src = '/quiz.js';
    qz.defer = true;
    (document.head || document.documentElement).appendChild(qz);
  }
  function readMap(k) {
    try { var v = JSON.parse(localStorage.getItem(k) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
  }
  function pos() {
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
  function arD(n) {
    var d = '٠١٢٣٤٥٦٧٨٩';
    return String(n).split('').map(function (c) { return /[0-9]/.test(c) ? d[+c] : c; }).join('');
  }
  function fmt(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + ('0' + s).slice(-2);
  }
  function slug() {
    var p = location.pathname.replace(/\/index\.html$/, '/').split('/').filter(Boolean);
    return p[0] === 'subject' && p[1] ? p[1] : '';
  }
  function chaptersOf(sl) {
    if (typeof subjects === 'undefined' || !subjects) return [];
    for (var i = 0; i < subjects.length; i++) {
      if (subjects[i].slug !== sl) continue;
      var chs = subjects[i].chapters || [], out = [];
      for (var j = 0; j < chs.length; j++) out.push({ key: sl + '/' + chs[j].slug, title: chs[j].title || ('فصل ' + (j + 1)) });
      return out;
    }
    return [];
  }

  var CSS = '.spr{display:block;margin-top:7px}'
    + '.spr-b{height:5px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}'
    + '.spr-b i{display:block;height:100%;background:linear-gradient(90deg,#c8a45c,#e6c98d)}'
    + '.spr-t{font-size:10.5px;color:#8d8073;margin-top:4px;display:flex;gap:8px;align-items:center}'
    + '.spr-t b{color:#c8a45c;font-weight:600}'
    + '.sps{margin:0 0 18px;border:1px solid rgba(200,164,92,.22);border-radius:16px;background:linear-gradient(180deg,rgba(200,164,92,.09),rgba(255,255,255,.015));padding:14px 15px;direction:rtl}'
    + '.sps-h{display:flex;align-items:center;justify-content:space-between;gap:10px}'
    + '.sps-t{font-size:14px;font-weight:700;color:#f0e4d0}'
    + '.sps-s{font-size:11.5px;color:#9c8f80;margin-top:3px}'
    + '.sps-go{border:0;background:rgba(200,164,92,.18);color:#f0dfbd;border-radius:11px;padding:9px 14px;font:inherit;font-size:12.5px;cursor:pointer;white-space:nowrap}'
    + '.sps-bar{height:7px;border-radius:99px;background:rgba(255,255,255,.07);overflow:hidden;margin:11px 0 0}'
    + '.sps-bar i{display:block;height:100%;background:linear-gradient(90deg,#c8a45c,#e6c98d)}';

  function injectCSS() {
    if (document.getElementById('spr-css')) return;
    var s = document.createElement('style');
    s.id = 'spr-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  function done(r, dur) {
    if (!r) return false;
    if (typeof r.pct === 'number') return r.pct >= 88;
    return dur ? r.p >= dur - 25 : r.p >= 420;
  }

  function decorate() {
    var sl = slug();
    if (!sl) return;
    var list = chaptersOf(sl);
    if (!list.length) return;
    injectCSS();
    var P = pos(), D = readMap('ls-dur');
    var links = [].slice.call(document.querySelectorAll('a[href*="/chapter/' + sl + '/"]'));
    var seen = {};
    links.forEach(function (a, idx) {
      var m = /\/chapter\/([^\/]+)\/([^\/?#]+)/.exec(a.getAttribute('href') || '');
      if (!m) return;
      var key = m[1] + '/' + m[2];
      if (seen[key]) return;
      seen[key] = 1;
      if (a.querySelector('.spr')) return;
      var im = a.querySelector('img');
      if (im && idx > 1 && !im.getAttribute('loading')) { im.setAttribute('loading', 'lazy'); im.decoding = 'async'; }
      var r = P[key] || null, d = Number(D[key]) || 0;
      var pct = r ? (typeof r.pct === 'number' ? r.pct : (d ? Math.min(100, Math.round((r.p / d) * 100)) : 0)) : 0;
      var box = document.createElement('span');
      box.className = 'spr';
      var bar = document.createElement('span');
      bar.className = 'spr-b';
      bar.innerHTML = '<i style="width:' + pct + '%"></i>';
      var tx = document.createElement('span');
      tx.className = 'spr-t';
      tx.innerHTML = r ? (done(r, d) ? '<b>خلصت</b>' : '<b>' + arD(pct) + '%</b> · آخر نقطة ' + arD(fmt(r.p))) : '<span>لسه ما بدأتش</span>';
      box.appendChild(bar);
      box.appendChild(tx);
      a.appendChild(box);
    });

    /* ملخص المادة فوق */
    if (document.querySelector('.sps')) return;
    var doneN = 0, lastKey = '', lastT = 0;
    list.forEach(function (c) {
      var r = P[c.key];
      if (done(r, Number(D[c.key]) || 0)) doneN++;
      if (r && r.t > lastT) { lastT = r.t; lastKey = c.key; }
    });
    var pctAll = Math.round((doneN / list.length) * 100);
    var host = links.length ? links[0].parentNode : null;
    var top = host;
    while (top && top.parentNode && top.parentNode.children.length < 2) top = top.parentNode;
    var card = document.createElement('div');
    card.className = 'sps';
    var lastTitle = '';
    list.forEach(function (c) { if (c.key === lastKey) lastTitle = c.title; });
    var lastSec = lastKey && P[lastKey] ? P[lastKey].p : 0;
    card.innerHTML = '<div class="sps-h"><div><div class="sps-t">' + arD(pctAll) + '% من المادة خلص</div>'
      + '<div class="sps-s">' + arD(doneN) + ' من ' + arD(list.length) + ' فصل' + (lastTitle ? ' · آخر نقطة: ' + lastTitle + ' ' + arD(fmt(lastSec)) : '') + '</div></div>'
      + (lastKey ? '<button class="sps-go" type="button">كمّل</button>' : '') + '</div>'
      + '<div class="sps-bar"><i style="width:' + pctAll + '%"></i></div>';
    var go = card.querySelector('.sps-go');
    if (go && lastKey) go.addEventListener('click', function () {
      location.href = '/chapter/' + lastKey + '/' + (lastSec ? '?t=' + Math.max(0, Math.round(lastSec) - 3) : '');
    });
    if (top && top.parentNode) top.parentNode.insertBefore(card, top);
  }

  var t = 0;
  function queue() { if (t) return; t = setTimeout(function () { t = 0; decorate(); }, 150); }
  try { new MutationObserver(queue).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  window.addEventListener('popstate', queue);
  if (document.readyState !== 'loading') queue(); else document.addEventListener('DOMContentLoaded', queue);
  setInterval(decorate, 1500);
})();
