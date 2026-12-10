/* Muse — اختيار صوت فهيم (راجل / ست).
   الاختيار بيتحفظ في localStorage، ولو المستخدم مسجل الدخول بيتبعت لحسابه،
   وبيتمرر كـ voice في نداء الـ TTS. */
(function () {
  var KEY = 'muse-voice';
  var DEFAULT = 'female';
  var TTS = 'https://muse-assistant.muse-edu.workers.dev/tts';

  function get() {
    try {
      var v = localStorage.getItem(KEY);
      return v === 'male' || v === 'female' ? v : DEFAULT;
    } catch (e) { return DEFAULT; }
  }

  function set(v) {
    v = v === 'male' ? 'male' : 'female';
    try { localStorage.setItem(KEY, v); } catch (e) {}
    try { if (typeof window.MUSE_SAVE_VOICE === 'function') window.MUSE_SAVE_VOICE(v); } catch (e) {}
    sync();
    return v;
  }

  function sync() {
    var v = get();
    var b = document.getElementById('mvBtn');
    if (b) b.setAttribute('aria-label', 'الصوت: ' + (v === 'male' ? 'راجل' : 'ست'));
    var opts = document.querySelectorAll('.mv-opt');
    for (var i = 0; i < opts.length; i++) {
      opts[i].classList.toggle('is-on', opts[i].getAttribute('data-v') === v);
    }
  }

  /* voice في كل نداء TTS */
  var nativeFetch = window.fetch;
  if (nativeFetch && !nativeFetch.__mvPatched) {
    var patched = function (input, init) {
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        if (url.indexOf(TTS) === 0 && init && init.body && typeof init.body === 'string') {
          var body = JSON.parse(init.body);
          body.voice = get();
          try { var did = (typeof window.getDid === 'function') ? window.getDid() : ''; if (did) body.did = did; } catch (e) {}
          init = Object.assign({}, init, { body: JSON.stringify(body) });
        }
      } catch (e) {}
      return nativeFetch.apply(this, arguments.length > 1 ? [input, init] : [input]);
    };
    patched.__mvPatched = true;
    window.fetch = patched;
  }

  var CSS = ''
    + '.mv-wrap{position:relative;display:inline-flex;margin-inline-end:6px}'
    + '.mv-btn{background:none;border:1px solid #3a3029;border-radius:999px;color:#a2937f;font:inherit;font-size:10.5px;padding:3px 9px;cursor:pointer;line-height:1.4}'
    + 'html[data-aistyle] .mv-btn{font-size:11px;color:#cfc3dd;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);padding:5px 10px}'
    + '.mv-menu{position:absolute;inset-inline-end:0;top:calc(100% + 6px);background:#201a16;border:1px solid #3a3029;border-radius:12px;box-shadow:0 16px 40px rgba(0,0,0,.55);padding:5px;z-index:90;min-width:132px}'
    + '.mv-menu[hidden]{display:none}'
    + '.mv-opt{display:flex;align-items:center;gap:7px;width:100%;background:none;border:0;border-radius:8px;color:#e8dcc8;font:inherit;font-size:12px;padding:7px 9px;cursor:pointer;text-align:start}'
    + '.mv-opt:hover{background:rgba(200,164,92,.14)}'
    + '.mv-opt.is-on{color:#e3c489}'
    + '.mv-dot{width:7px;height:7px;border-radius:50%;background:#4a3f35;flex:0 0 auto}'
    + '.mv-opt.is-on .mv-dot{background:#c8a45c}';

  function injectCSS() {
    if (document.getElementById('mvCSS')) return;
    var st = document.createElement('style');
    st.id = 'mvCSS';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function build() {
    var head = document.querySelector('.ai-head');
    if (!head) return false;
    if (head.querySelector('.mv-wrap')) { sync(); return true; }
    var wrap = document.createElement('span');
    wrap.className = 'mv-wrap';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'mv-btn';
    btn.id = 'mvBtn';
    btn.textContent = 'الصوت';
    var menu = document.createElement('div');
    menu.className = 'mv-menu';
    menu.hidden = true;
    [['female', 'صوت ست'], ['male', 'صوت راجل']].forEach(function (p) {
      var o = document.createElement('button');
      o.type = 'button';
      o.className = 'mv-opt';
      o.setAttribute('data-v', p[0]);
      o.innerHTML = '<span class="mv-dot"></span>' + p[1];
      o.addEventListener('click', function () {
        set(p[0]);
        menu.hidden = true;
      });
      menu.appendChild(o);
    });
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.hidden = !menu.hidden;
      sync();
    });
    document.addEventListener('click', function () { menu.hidden = true; });
    wrap.appendChild(btn);
    wrap.appendChild(menu);
    var clear = head.querySelector('#aiClear');
    if (clear && clear.parentNode === head) head.insertBefore(wrap, clear);
    else head.appendChild(wrap);
    sync();
    return true;
  }

  function start() {
    injectCSS();
    try { build(); } catch (e) {}
    try {
      var mo = new MutationObserver(function () { if (!document.querySelector('.mv-wrap')) { try { build(); } catch (e) {} } });
      mo.observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    var n = 0;
    var iv = setInterval(function () {
      n++;
      if (document.querySelector('.mv-wrap')) { clearInterval(iv); return; }
      try { build(); } catch (e) {}
      if (n > 300) clearInterval(iv);
    }, 250);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
