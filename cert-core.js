/* Muse certificate engine: shared by /certificate/ and /duel/ */
/* ---------- خطوط الشهادة ---------- */
var FONTS = [
  ['ArefRuqaa', '/fonts/cert/ArefRuqaa-Bold.ttf', { weight: '700' }],
  ['Playfair', '/fonts/cert/PlayfairDisplay-SemiBold.ttf', { weight: '600' }],
  ['Amiri', '/fonts/cert/Amiri-Regular.ttf', { weight: '400' }],
  ['Amiri', '/fonts/cert/Amiri-Bold.ttf', { weight: '700' }]
];
function loadFonts() {
  return Promise.all(FONTS.map(function (f) {
    try {
      var face = new FontFace(f[0], 'url("' + f[1] + '")', f[2]);
      return face.load().then(function () { document.fonts.add(face); }).catch(function () {});
    } catch (e) { return Promise.resolve(); }
  }));
}

/* ---------- باليتات ---------- */
var PALETTES = {
  girls: {
    paperCenter: [254, 250, 243], paperEdge: [243, 228, 212], glow: [255, 246, 232],
    goldHi: [242, 218, 166], goldMid: [201, 162, 74], goldLo: [146, 108, 36],
    titleHi: [146, 44, 70], titleLo: [100, 24, 44],
    body: [72, 57, 47], bodySoft: [126, 103, 86],
    medalOuter: [160, 44, 72], medalInner: [104, 22, 44],
    dash: [252, 243, 228], flower: [196, 128, 141], flowerCenter: [178, 132, 54],
    petalLine: [150, 84, 100], code: [132, 108, 86], logo: [240, 214, 158], rule: [150, 120, 90]
  },
  boys: {
    paperCenter: [46, 35, 23], paperEdge: [11, 9, 6], glow: [96, 74, 40],
    goldHi: [252, 230, 178], goldMid: [214, 174, 98], goldLo: [140, 100, 36],
    titleHi: [255, 238, 196], titleLo: [204, 158, 82],
    body: [236, 224, 205], bodySoft: [186, 166, 138],
    medalOuter: [104, 74, 40], medalInner: [40, 28, 17],
    dash: [250, 231, 188], flower: [126, 96, 48], flowerCenter: [248, 230, 186],
    petalLine: [240, 208, 146], code: [172, 148, 116], logo: [244, 216, 160], rule: [170, 140, 98]
  }
};
var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
var BASE = { CW: 2216, CH: 2896 };
function rgb(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a === undefined ? 1 : a) + ')'; }

var noiseTile = null;
function getNoise() {
  if (noiseTile) return noiseTile;
  var s = 180, c = document.createElement('canvas');
  c.width = c.height = s;
  var g = c.getContext('2d'), img = g.createImageData(s, s);
  for (var i = 0; i < s * s; i++) {
    var v = 128 + (Math.random() - 0.5) * 255;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  noiseTile = c;
  return c;
}
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function goldGrad(ctx, x, y, w, h, pal) {
  var a = 35 * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a);
  var cx = x + w / 2, cy = y + h / 2;
  var half = (Math.abs(w * dx) + Math.abs(h * dy)) / 2;
  var g = ctx.createLinearGradient(cx - dx * half, cy - dy * half, cx + dx * half, cy + dy * half);
  g.addColorStop(0, rgb(pal.goldHi));
  g.addColorStop(0.42, rgb(pal.goldMid));
  g.addColorStop(1, rgb(pal.goldLo));
  return g;
}
function setRTL(ctx) { ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; }
function fitSize(ctx, text, font, maxW, start, min) {
  var size = start;
  min = min || 40;
  do {
    ctx.font = ((font.weight || '') + ' ' + size + 'px ' + font.family).trim();
    if (ctx.measureText(text).width <= maxW) return size;
    size -= 2;
  } while (size > min);
  return min;
}
function drawText(ctx, text, x, y, size, family, weight, fill) {
  ctx.font = weight + ' ' + size + 'px ' + family;
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}
function drawGradText(ctx, text, x, y, size, family, weight, pal) {
  ctx.font = weight + ' ' + size + 'px ' + family;
  var m = ctx.measureText(text);
  var top = y - (m.actualBoundingBoxAscent || size * 0.75);
  var bot = y + (m.actualBoundingBoxDescent || size * 0.25);
  var g = ctx.createLinearGradient(0, top, 0, bot);
  g.addColorStop(0, rgb(pal.titleHi));
  g.addColorStop(1, rgb(pal.titleLo));
  ctx.fillStyle = g;
  ctx.fillText(text, x, y);
}
function hairline(ctx, x0, x1, y, pal, alpha) {
  ctx.save();
  ctx.strokeStyle = rgb(pal.rule, alpha);
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  ctx.restore();
}
function rosette(ctx, cx, cy, s, pal) {
  ctx.save();
  ctx.translate(cx, cy);
  var R = s * 0.30, i;
  for (i = 0; i < 5; i++) {
    var ang = -Math.PI / 2 + i * 2 * Math.PI / 5;
    ctx.save();
    ctx.rotate(ang);
    var g = ctx.createRadialGradient(0, -R * 0.9, R * 0.1, 0, -R * 0.9, R * 1.15);
    g.addColorStop(0, rgb(pal.flower, 1));
    g.addColorStop(1, rgb(pal.petalLine, 0.85));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.92, R * 0.62, R * 1.02, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  var gc = ctx.createRadialGradient(-s * 0.03, -s * 0.05, s * 0.01, 0, 0, s * 0.19);
  gc.addColorStop(0, rgb(pal.flowerCenter, 1));
  gc.addColorStop(1, rgb(pal.goldLo, 1));
  ctx.fillStyle = gc;
  ctx.beginPath(); ctx.arc(0, 0, s * 0.17, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function divider(ctx, cx, y, w, pal) {
  var half = w / 2;
  var g = ctx.createLinearGradient(cx - half, 0, cx + half, 0);
  g.addColorStop(0, rgb(pal.goldMid, 0));
  g.addColorStop(0.5, rgb(pal.goldMid, 0.95));
  g.addColorStop(1, rgb(pal.goldMid, 0));
  ctx.save();
  ctx.strokeStyle = g; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - half, y); ctx.lineTo(cx + half, y); ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(cx, y);
  ctx.fillStyle = rgb(pal.goldHi);
  ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(11, 0); ctx.lineTo(0, 11); ctx.lineTo(-11, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgb(pal.goldLo, 0.9); ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = rgb(pal.goldMid, 0.9);
  for (var k = 0; k < 2; k++) { ctx.beginPath(); ctx.arc(k ? 26 : -26, 0, 3.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function medal(ctx, cx, cy, dia, pal) {
  var R = dia / 2;
  ctx.save();
  var sh = ctx.createRadialGradient(cx, cy + dia * 0.06, R * 0.6, cx, cy + dia * 0.06, R * 1.15);
  sh.addColorStop(0, 'rgba(0,0,0,0.30)');
  sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh;
  ctx.beginPath(); ctx.arc(cx, cy + dia * 0.06, R * 1.15, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  var ring = ctx.createLinearGradient(cx - R, cy - R, cx + R * 0.8, cy + R);
  ring.addColorStop(0, rgb(pal.goldHi));
  ring.addColorStop(0.35, rgb(pal.goldMid));
  ring.addColorStop(0.6, rgb(pal.goldHi));
  ring.addColorStop(1, rgb(pal.goldLo));
  ctx.fillStyle = ring;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

  var rr = R * 0.932;
  var disc = ctx.createRadialGradient(cx - rr * 0.25, cy - rr * 0.3, rr * 0.1, cx, cy, rr);
  disc.addColorStop(0, rgb(pal.medalOuter));
  disc.addColorStop(1, rgb(pal.medalInner));
  ctx.fillStyle = disc;
  ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.clip();
  var sheen = ctx.createRadialGradient(cx - rr * 0.35, cy - rr * 0.45, rr * 0.05, cx - rr * 0.35, cy - rr * 0.45, rr * 0.95);
  sheen.addColorStop(0, 'rgba(255,255,255,0.20)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = rgb(pal.dash, 0.95);
  ctx.lineWidth = Math.max(2, dia * 0.012);
  ctx.setLineDash([dia * 0.036, dia * 0.028]);
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.78, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  ctx.save();
  setRTL(ctx);
  var fs = Math.round(dia * 0.235);
  ctx.font = '600 ' + fs + 'px Playfair';
  ctx.textAlign = 'left';
  var tw = ctx.measureText('Muse').width;
  var dot = fs * 0.30, gap = fs * 0.18, total = dot + gap + tw;
  var x0 = cx - total / 2;
  var gdot = ctx.createRadialGradient(x0 + dot * 0.38, cy - dot * 0.3, dot * 0.05, x0 + dot / 2, cy, dot * 0.6);
  gdot.addColorStop(0, '#fff6dc');
  gdot.addColorStop(1, '#a87828');
  ctx.fillStyle = gdot;
  ctx.beginPath(); ctx.arc(x0 + dot / 2, cy, dot / 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = rgb(pal.logo);
  ctx.textBaseline = 'middle';
  ctx.fillText('Muse', x0 + dot + gap, cy + fs * 0.02);
  ctx.restore();
}

/* ---------- كود التحقق ---------- */
function vcode(name, rank, subject, dateISO) {
  var raw = name.trim() + '|' + rank + '|' + subject.trim() + '|' + dateISO;
  if (!(window.crypto && crypto.subtle && crypto.subtle.digest)) return Promise.resolve('MS-000000');
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw)).then(function (buf) {
    var hex = '';
    var arr = new Uint8Array(buf);
    for (var i = 0; i < arr.length; i++) hex += arr[i].toString(16).padStart(2, '0');
    return 'MS-' + hex.toUpperCase().slice(0, 6);
  });
}
function arDate(iso) {
  if (!iso) return '';
  var p = iso.split('-');
  var s = parseInt(p[2], 10) + ' ' + AR_MONTHS[parseInt(p[1], 10) - 1] + ' ' + p[0];
  return s.replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
}

/* ---------- الرسم ---------- */
var W = 2480, H = 3508;
function render(o) {
  var pal = PALETTES[o.variant], dark = o.variant === 'boys';
  var mb = Math.round(W * 172 / 2560);
  var CW = W - 2 * mb, CH = H - 2 * mb;
  var sx = CW / BASE.CW, sy = CH / BASE.CH;
  function X(v) { return v * sx; }
  function Y(v) { return v * sy; }

  var cv = document.getElementById('cv');
  cv.width = W; cv.height = H;
  var ctx = cv.getContext('2d');
  setRTL(ctx);

  var bd = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.1, W / 2, H / 2, Math.max(W, H) * 0.62);
  if (dark) { bd.addColorStop(0, 'rgb(32,24,16)'); bd.addColorStop(1, 'rgb(7,6,4)'); }
  else { bd.addColorStop(0, 'rgb(253,242,241)'); bd.addColorStop(1, 'rgb(234,212,214)'); }
  ctx.fillStyle = bd;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.shadowColor = dark ? 'rgba(0,0,0,0.66)' : 'rgba(60,30,20,0.35)';
  ctx.shadowBlur = 44; ctx.shadowOffsetY = 24;
  ctx.fillStyle = dark ? '#1a130c' : '#fdf7ee';
  roundRect(ctx, mb, mb, CW, CH, 44);
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRect(ctx, mb, mb, CW, CH, 44);
  ctx.clip();
  var pp = ctx.createRadialGradient(mb + CW / 2, mb + CH / 2, Math.min(CW, CH) * 0.08, mb + CW / 2, mb + CH / 2, Math.max(CW, CH) * 0.62);
  pp.addColorStop(0, rgb(pal.paperCenter));
  pp.addColorStop(0.62, rgb(pal.paperCenter));
  pp.addColorStop(1, rgb(pal.paperEdge));
  ctx.fillStyle = pp;
  ctx.fillRect(mb, mb, CW, CH);
  var gl = ctx.createRadialGradient(mb + CW / 2, mb + CH * 0.46, 0, mb + CW / 2, mb + CH * 0.46, CW * 0.7);
  gl.addColorStop(0, rgb(pal.glow, dark ? 0.16 : 0.30));
  gl.addColorStop(1, rgb(pal.glow, 0));
  ctx.fillStyle = gl;
  ctx.fillRect(mb, mb, CW, CH);
  ctx.globalAlpha = dark ? 0.055 : 0.045;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(getNoise(), 'repeat');
  ctx.fillRect(mb, mb, CW, CH);
  ctx.restore();

  ctx.save();
  ctx.translate(mb, mb);

  var i1 = 44, i2 = 66;
  ctx.strokeStyle = goldGrad(ctx, i1, i1, CW - 2 * i1, CH - 2 * i1, pal);
  ctx.lineWidth = 5;
  roundRect(ctx, i1, i1, CW - 2 * i1, CH - 2 * i1, 38);
  ctx.stroke();
  ctx.strokeStyle = rgb(pal.goldMid, 0.75);
  ctx.lineWidth = 2;
  roundRect(ctx, i1 + 5, i1 + 5, CW - 2 * (i1 + 5), CH - 2 * (i1 + 5), 34);
  ctx.stroke();
  ctx.strokeStyle = goldGrad(ctx, i2, i2, CW - 2 * i2, CH - 2 * i2, pal);
  ctx.lineWidth = 2;
  roundRect(ctx, i2, i2, CW - 2 * i2, CH - 2 * i2, 30);
  ctx.stroke();

  var off = i2 + 82;
  [[off, off], [CW - off, off], [off, CH - off], [CW - off, CH - off]].forEach(function (p) { rosette(ctx, p[0], p[1], 78, pal); });

  var cx = CW / 2;
  setRTL(ctx);
  ctx.textAlign = 'center';

  var tSize = fitSize(ctx, 'شهادة تقدير', { family: 'ArefRuqaa', weight: '700' }, CW - 560, 272);
  drawGradText(ctx, 'شهادة تقدير', cx, Y(428), tSize, 'ArefRuqaa', '700', pal);
  divider(ctx, cx, Y(574), X(720), pal);

  drawText(ctx, 'تُقدَّم بكل فخر إلى', cx, Y(664), 70, 'Amiri', '400', rgb(pal.bodySoft));

  var nSize = fitSize(ctx, o.name, { family: 'Amiri', weight: '700' }, CW - 640, 205);
  drawGradText(ctx, o.name, cx, Y(968), nSize, 'Amiri', '700', pal);
  hairline(ctx, cx - X(340) / 2, cx + X(340) / 2, Y(1042), pal, 0.67);

  var pron = o.variant === 'girls' ? 'لحصولها' : 'لحصوله';
  var line1 = o.line || (pron + ' على المركز ' + o.rank + ' في تحدي الأسبوع على منصة Muse');
  var l1Size = fitSize(ctx, line1, { family: 'Amiri', weight: '400' }, CW - 520, 66);
  drawText(ctx, line1, cx, Y(1152), l1Size, 'Amiri', '400', rgb(pal.body));
  if (o.subject) {
    var sub = 'مادة: ' + o.subject;
    var sSize = fitSize(ctx, sub, { family: 'Amiri', weight: '700' }, CW - 620, 92);
    drawGradText(ctx, sub, cx, Y(1256), sSize, 'Amiri', '700', pal);
  }
  drawText(ctx, 'بتقدير امتياز، مع التمنيات بدوام التوفيق', cx, Y(1360), 62, 'Amiri', '400', rgb(pal.bodySoft));

  medal(ctx, cx, Y(1780), 430, pal);

  var lineY = Y(2400), blockW = X(480);
  var rightCx = cx + X(470), leftCx = cx - X(470);
  hairline(ctx, rightCx - blockW / 2, rightCx + blockW / 2, lineY, pal, 0.95);
  hairline(ctx, leftCx - blockW / 2, leftCx + blockW / 2, lineY, pal, 0.95);
  drawText(ctx, 'التوقيع', rightCx, lineY + 62, 40, 'Amiri', '400', rgb(pal.bodySoft));
  drawText(ctx, 'التاريخ: ' + arDate(o.dateISO), leftCx, lineY - 46, 44, 'Amiri', '400', rgb(pal.bodySoft));
  drawText(ctx, 'كود التحقق: ' + o.code, leftCx, lineY + 72, 38, 'Amiri', '400', rgb(pal.code));

  ctx.save();
  ctx.direction = 'ltr';
  ctx.font = '400 34px Playfair';
  ctx.fillStyle = rgb(pal.bodySoft, 0.84);
  ctx.textAlign = 'center';
  ctx.fillText('MUSE-EDU.GITHUB.IO', cx, CH - 140);
  ctx.restore();

  ctx.restore();
  return cv;
}

/* ---------- PDF (A4) من غير أي مكتبة ---------- */
function canvasPdf(cv) {
  var dataUrl = cv.toDataURL('image/jpeg', 0.94);
  var b64 = dataUrl.split(',')[1];
  var bin = atob(b64);
  var img = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) img[i] = bin.charCodeAt(i);

  var pw = 595.28, ph = 841.89;
  var chunks = [], len = 0, offsets = [];
  function push(u8) { chunks.push(u8); len += u8.length; }
  function pushStr(s) { var e = new TextEncoder().encode(s); push(e); }
  function obj(n, body, stream) {
    offsets[n] = len;
    pushStr(n + ' 0 obj\n' + body + '\n');
    if (stream) { pushStr('stream\n'); push(stream); pushStr('\nendstream\n'); }
    pushStr('endobj\n');
  }

  pushStr('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  obj(4, '<< /Type /XObject /Subtype /Image /Width ' + cv.width + ' /Height ' + cv.height +
         ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + img.length + ' >>', img);
  var content = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im0 Do Q';
  obj(5, '<< /Length ' + content.length + ' >>', new TextEncoder().encode(content));

  var xref = len;
  var out = 'xref\n0 6\n0000000000 65535 f \n';
  for (var k = 1; k <= 5; k++) out += String(offsets[k]).padStart(10, '0') + ' 00000 n \n';
  out += 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF';
  pushStr(out);

  var all = new Uint8Array(len);
  var pos = 0;
  chunks.forEach(function (c) { all.set(c, pos); pos += c.length; });
  return new Blob([all], { type: 'application/pdf' });
}
