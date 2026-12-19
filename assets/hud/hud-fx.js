/* Efekty HUD: rozruch systemu, tło z siatką i cząsteczkami, celownik z namierzaniem,
   skan sekcji z dekodowaniem nagłówków, odczyty w rogach, reaktor w sekcji startowej.
   Plik pisany ręcznie (generator tools/build-hud.mjs go nie nadpisuje). */
(function () {
  var doc = document, html = doc.documentElement, body = doc.body;
  // jasny motyw: klasa na <body> zamiast reguły :has() (ta kazała przeglądarce sprawdzać całą stronę przy każdej zmianie tekstu)
  (function () { var a = doc.getElementById('app'); if (!a || !window.MutationObserver) return; var f = function () { body.classList.toggle('hud-light', a.classList.contains('light')); }; f(); new MutationObserver(f).observe(a, { attributes: true, attributeFilter: ['class'] }); })();
  var me = doc.currentScript;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FINE = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, cls, parent) { var e = doc.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- Pierścienie SVG (reaktor / rozruch) ---------- */
  function ringsSVG(extra) {
    var s = '<svg viewBox="0 0 600 600" aria-hidden="true"><defs><radialGradient id="hgc' + extra + '"><stop offset="0" stop-color="#f5f1ea"/><stop offset=".35" stop-color="#ff6a00" stop-opacity=".8"/><stop offset="1" stop-color="#ff6a00" stop-opacity="0"/></radialGradient></defs>';
    s += '<g class="rr a4"><circle cx="300" cy="300" r="290" fill="none" stroke="#ff6a00" stroke-opacity=".25" stroke-width="1"/>';
    for (var i = 0; i < 120; i++) {
      var a = i * 3 * Math.PI / 180, l = i % 10 ? 8 : 18;
      s += '<line x1="' + (300 + 290 * Math.cos(a)).toFixed(1) + '" y1="' + (300 + 290 * Math.sin(a)).toFixed(1) + '" x2="' + (300 + (290 - l) * Math.cos(a)).toFixed(1) + '" y2="' + (300 + (290 - l) * Math.sin(a)).toFixed(1) + '" stroke="#ff6a00" stroke-opacity="' + (i % 10 ? .35 : .8) + '"/>';
    }
    s += '</g>';
    s += '<g class="rr a1"><circle cx="300" cy="300" r="250" fill="none" stroke="#ff6a00" stroke-width="6" stroke-opacity=".55" stroke-dasharray="120 40 20 40" /></g>';
    s += '<g class="rr a2"><circle cx="300" cy="300" r="215" fill="none" stroke="#ff8a33" stroke-width="2" stroke-opacity=".7" stroke-dasharray="4 10"/><path d="M300 85 A215 215 0 0 1 515 300" fill="none" stroke="#f5f1ea" stroke-width="3" stroke-opacity=".9"/></g>';
    s += '<g class="rr a3"><circle cx="300" cy="300" r="175" fill="none" stroke="#ff6a00" stroke-width="14" stroke-opacity=".18" stroke-dasharray="60 22"/><circle cx="300" cy="300" r="160" fill="none" stroke="#ff6a00" stroke-width="1" stroke-opacity=".6"/></g>';
    s += '<g class="rr a2"><polygon points="300,190 395,245 395,355 300,410 205,355 205,245" fill="none" stroke="#ff6a00" stroke-opacity=".45" stroke-width="1.5"/></g>';
    s += '<circle class="core" cx="300" cy="300" r="120" fill="url(#hgc' + extra + ')" opacity=".55"/>';
    s += '</svg>';
    return s;
  }

  /* ---------- Tło: siatka perspektywiczna + cząsteczki + strumienie danych ---------- */
  var cv = el('canvas'); cv.id = 'hud-bg'; body.insertBefore(cv, body.firstChild);
  var ctx = cv.getContext('2d'), W = 0, H = 0, DPR = 1; // tło nie potrzebuje ostrości Retina – mniej pikseli do rysowania
  var parts = [], streams = [];
  function size() {
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var n = Math.round(W * H / 52000);
    parts = []; for (var i = 0; i < n; i++) parts.push({ x: rnd(0, W), y: rnd(0, H), v: rnd(.2, .9), r: rnd(.6, 1.8), a: rnd(.2, .8) });
    streams = []; for (var j = 0; j < Math.round(W / 280); j++) streams.push({ x: rnd(0, W), y: rnd(-H, 0), v: rnd(3, 8), len: rnd(60, 200) });
  }
  size();
  // na telefonie pasek adresu zmienia wysokość okna przy przewijaniu – wtedy nie losujemy tła od nowa
  addEventListener('resize', function () { if (innerWidth !== W || Math.abs(innerHeight - H) > 160) size(); });
  var scrollY0 = 0, mouseX = .5, mouseY = .5, lastScroll = 0;
  addEventListener('scroll', function () { scrollY0 = scrollY; lastScroll = performance.now(); }, { passive: true });
  function drawBg(t) {
    ctx.clearRect(0, 0, W, H);
    // podłoga z siatką (horyzont w 62% wysokości), przesuwa się z czasem i przewijaniem
    var hz = H * .62, off = ((t / 40) + scrollY0 * .4) % 40;
    ctx.lineWidth = 1;
    for (var i = 0; i < 18; i++) {
      var p = (i * 40 + off) / 720, y = hz + (H - hz) * p * p;
      ctx.strokeStyle = 'rgba(255,106,0,' + (0.03 + p * .12).toFixed(3) + ')';
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    var vx = W * (.5 + (mouseX - .5) * .15);
    for (var k = -16; k <= 16; k++) {
      ctx.strokeStyle = 'rgba(255,106,0,.07)';
      ctx.beginPath(); ctx.moveTo(vx + k * 18, hz); ctx.lineTo(vx + k * W * .14, H); ctx.stroke();
    }
    var g = ctx.createLinearGradient(0, hz - 40, 0, hz + 30);
    g.addColorStop(0, 'rgba(11,11,11,0)'); g.addColorStop(.6, 'rgba(255,106,0,.06)'); g.addColorStop(1, 'rgba(11,11,11,0)');
    ctx.fillStyle = g; ctx.fillRect(0, hz - 40, W, 70);
    // cząsteczki
    for (var a = 0; a < parts.length; a++) {
      var q = parts[a]; q.y -= q.v; if (q.y < -4) { q.y = H + 4; q.x = rnd(0, W); }
      ctx.fillStyle = 'rgba(255,138,51,' + (q.a * (.6 + .4 * Math.sin(t / 600 + a))).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283); ctx.fill();
    }
    // spadające strumienie danych
    for (var b = 0; b < streams.length; b++) {
      var s = streams[b]; s.y += s.v; if (s.y - s.len > H) { s.y = rnd(-300, 0); s.x = rnd(0, W); }
      // smugi tylko delikatnie w tle (nie konkurują z treścią)
      ctx.strokeStyle = 'rgba(255,106,0,.1)'; ctx.beginPath(); ctx.moveTo(s.x, s.y - s.len); ctx.lineTo(s.x, s.y); ctx.stroke();
    }
  }
  // ok. 30 klatek/s; w trakcie przewijania tło stoi, żeby przeglądarka miała moc na samą stronę
  var lastDraw = 0;
  if (REDUCED) drawBg(0);
  else (function loop(t) {
    if (!doc.hidden && t - lastDraw > 32 && t - lastScroll > 180) { lastDraw = t; drawBg(t); }
    requestAnimationFrame(loop);
  })(0);

  /* ---------- Chmurki: dymne smugi światła dryfujące po skosie (sam CSS, animowany tylko transform) ---------- */
  var clouds = el('div', 'hud-clouds'); clouds.setAttribute('aria-hidden', 'true');
  for (var ci = 1; ci <= 6; ci++) el('i', 'hc hc' + ci, clouds);
  for (var ri = 1; ri <= 3; ri++) el('b', 'hc-ray hr' + ri, clouds);
  body.insertBefore(clouds, cv.nextSibling);

  el('div', 'hud-scan', body).setAttribute('aria-hidden', 'true');
  el('div', 'hud-vig', body).setAttribute('aria-hidden', 'true');

  /* ---------- Reaktor za logo w sekcji startowej ---------- */
  var orbit = doc.querySelector('#top .orbit-wrap');
  if (orbit) { var re = el('div', 'hud-reactor'); re.setAttribute('aria-hidden', 'true'); re.innerHTML = ringsSVG('r'); orbit.appendChild(re); } // na końcu: intro.js liczy dzieci orbity od początku

  /* ---------- Nadtytuł w sekcji startowej jako polecenie wpisywane w terminalu ---------- */
  var eyebrow = doc.querySelector('#top p.rise');
  if (eyebrow) {
    var CMD = {
      pl: 'aiidea --autopilot',
      sv: 'aiidea --autopilot',
      en: 'aiidea --autopilot'
    };
    eyebrow.classList.add('hud-term');
    eyebrow.setAttribute('aria-label', eyebrow.textContent.trim());
    eyebrow.innerHTML = '<span class="ht-ps" aria-hidden="true">~$</span><span class="ht-cmd" aria-hidden="true"></span><span class="ht-caret" aria-hidden="true"></span>';
    var cmdEl = eyebrow.querySelector('.ht-cmd'), typeTimer = 0;
    var curLang = function () { var m = (doc.getElementById('app').className.match(/lang-(\w+)/) || [])[1]; return CMD[m] ? m : 'pl'; };
    var typeCmd = function () {
      clearTimeout(typeTimer);
      var txt = CMD[curLang()], i = 0;
      cmdEl.textContent = '';
      eyebrow.classList.add('typing');
      (function next() {
        cmdEl.textContent = txt.slice(0, ++i);
        if (i < txt.length) typeTimer = setTimeout(next, txt[i - 1] === ' ' ? 120 : 38 + Math.random() * 55);
        else eyebrow.classList.remove('typing');
      })();
    };
    if (REDUCED) cmdEl.textContent = CMD[curLang()];
    else {
      // pisanie rusza, gdy strona jest już widoczna (po starcie z czerni)
      var waitStart = function () {
        if (html.classList.contains('hud-boot')) return setTimeout(waitStart, 200);
        typeTimer = setTimeout(typeCmd, html.classList.contains('hud-waking') ? 700 : 600);
      };
      waitStart();
    }
    new MutationObserver(function () { if (cmdEl.textContent && cmdEl.textContent !== CMD[curLang()]) REDUCED ? (cmdEl.textContent = CMD[curLang()]) : typeCmd(); })
      .observe(doc.getElementById('app'), { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- Korzyści: zegar, licznik oszczędności i wykres rysuje wspólny assets/js/widgets.js ---------- */

  /* ---------- Logo z orbitą jako przypięte tło górnej części strony ---------- */
  // nie przesuwa się z przewijaniem; gaśnie, gdy zjeżdżamy w dół (widoczne tylko na górze strony)
  var heroBg = null;
  if (orbit) {
    heroBg = el('div'); heroBg.id = 'hud-hero-bg'; heroBg.setAttribute('aria-hidden', 'true');
    body.insertBefore(heroBg, doc.getElementById('app'));
    heroBg.appendChild(orbit);
    doc.getElementById('top').classList.add('hud-solo');
    // etykiety usług mają wersje PL/SV/EN – tło dostaje tę samą klasę języka co #app
    var appEl = doc.getElementById('app');
    var syncLang = function () { var m = appEl.className.match(/lang-\w+/); heroBg.className = (m ? m[0] : 'lang-pl') + (heroBg.classList.contains('hud-off') ? ' hud-off' : ''); };
    syncLang();
    new MutationObserver(syncLang).observe(appEl, { attributes: true, attributeFilter: ['class'] });
  }
  function heroBgFade() {
    if (!heroBg) return;
    var o = Math.max(0, 1 - scrollY / (innerHeight * 0.85)), os = o.toFixed(3);
    if (os === heroBg._o) return; heroBg._o = os;
    heroBg.style.opacity = os;
    heroBg.classList.toggle('hud-off', o === 0); // niewidoczne – animacje stoją
  }

  /* ---------- Etykiety sekcji + skan + dekodowanie nagłówków ---------- */
  var GLYPHS = '01<>/\\[]{}#*+=-_ABCDEFXYZ';
  function scramble(h) {
    if (h._sc) return; h._sc = 1;
    var walker = doc.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) nodes.push({ n: n, t: n.nodeValue });
    var start = performance.now(), DUR = 900;
    (function step(now) {
      var p = Math.min(1, (now - start) / DUR);
      nodes.forEach(function (o) {
        var keep = Math.floor(o.t.length * p), out = o.t.slice(0, keep);
        for (var i = keep; i < o.t.length; i++) out += o.t[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        o.n.nodeValue = out;
      });
      if (p < 1) requestAnimationFrame(step); else nodes.forEach(function (o) { o.n.nodeValue = o.t; });
    })(start);
  }
  var secs = [].slice.call(doc.querySelectorAll('#app section'));
  // etykiety „MOD.xx // sekcja // online” dodaje wspólny assets/js/widgets.js
  if ('IntersectionObserver' in window && !REDUCED) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var sec = e.target;
        if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
        var sw = el('div', 'hud-sweep', sec);
        sw.style.setProperty('--hgt', Math.min(sec.offsetHeight, 900) + 'px');
        setTimeout(function () { sw.remove(); }, 1400);
      });
    }, { threshold: .18 });
    secs.forEach(function (s) { if (s.id !== 'top') io.observe(s); });
  }

  /* ---------- Animacje w sekcjach poza ekranem stoją (mniej pracy przy przewijaniu) ---------- */
  if ('IntersectionObserver' in window) {
    var offIo = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { e.target.classList.toggle('hud-off', !e.isIntersecting); });
    }, { rootMargin: '150px 0px' });
    secs.forEach(function (s) { offIo.observe(s); });
  }

  /* ---------- Karty: przechył 3D i światło za kursorem ---------- */
  if (FINE && !REDUCED) doc.addEventListener('mousemove', function (e) {
    var c = e.target.closest && e.target.closest('.card');
    if (!c) return;
    var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    c.style.setProperty('--mx', (px * 100) + '%'); c.style.setProperty('--my', (py * 100) + '%');
    c.style.setProperty('--ry', ((px - .5) * 10).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - py) * 8).toFixed(2) + 'deg');
  });

  /* ---------- Pozycja kursora (odczyt w rogu, perspektywa siatki) + fala przy kliknięciu ---------- */
  // bez celownika i bez ramki „TARGET LOCK” – zostaje zwykły kursor strony
  var tx = -100, ty = -100;
  if (FINE) doc.addEventListener('mousemove', function (e) {
    tx = e.clientX; ty = e.clientY;
    mouseX = tx / W; mouseY = ty / H;
  }, { passive: true });
  if (!REDUCED) doc.addEventListener('pointerdown', function (e) {
    var s = el('div', 'hud-shock', body); s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
    setTimeout(function () { s.remove(); }, 750);
  });

  /* ---------- Odczyty w rogach + wskaźnik przewinięcia ---------- */
  var tl = el('div', 'hud-corner hud-c-tl', body);
  tl.setAttribute('aria-hidden', 'true');
  var gauge = el('div', 'hud-gauge', body), gi = el('i', '', gauge); gauge.setAttribute('aria-hidden', 'true');
  tl.innerHTML = '<div>AIIDEA OS <b>v4.2</b></div><div id="hud-xy">X 0000 · Y 0000</div><div id="hud-scroll">DEPTH 000%</div>';
  var xy = doc.getElementById('hud-xy'), scr = doc.getElementById('hud-scroll');
  function pad(n, l) { return String(Math.round(n)).padStart(l, '0'); }
  // odczyty przewijania: najwyżej raz na klatkę, pasek przez transform (bez przeliczania układu)
  gi.style.height = '100%'; gi.style.transformOrigin = 'top'; gi.style.willChange = 'transform';
  var scrollQueued = false, lastSec = '', lastDepth = '', lastGi = '';
  // położenia sekcji i wysokość strony liczymy raz (i po zmianie rozmiaru), a nie w każdej klatce przewijania
  var secPos = null, maxScroll = 0;
  function measure() {
    var y = scrollY;
    secPos = secs.map(function (s) { var r = s.getBoundingClientRect(); return { id: s.id, top: r.top + y, bottom: r.bottom + y }; });
    maxScroll = doc.documentElement.scrollHeight - innerHeight;
  }
  if (window.ResizeObserver) new ResizeObserver(function () { secPos = null; if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); } }).observe(body);
  addEventListener('resize', function () { secPos = null; });
  function onScroll() {
    scrollQueued = false;
    heroBgFade();
    if (!secPos) measure();
    var y = scrollY, p = maxScroll > 0 ? Math.min(1, y / maxScroll) : 0;
    var g = 'scaleY(' + p.toFixed(4) + ')'; if (g !== lastGi) { gi.style.transform = g; lastGi = g; }
    var dt = 'DEPTH ' + pad(p * 100, 3) + '%'; if (dt !== lastDepth) { scr.textContent = dt; lastDepth = dt; }
  }
  addEventListener('scroll', function () { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
  var lastXY = '';
  setInterval(function () { var v = 'X ' + pad(Math.max(tx, 0), 4) + ' · Y ' + pad(Math.max(ty, 0) + scrollY, 4); if (v !== lastXY) { xy.textContent = v; lastXY = v; } }, 90);


  /* ---------- Start: czarny ekran z małym logo, potem strona budzi się z głębi ---------- */
  function startIntro() {
    var src = me && me.getAttribute('data-intro');
    if (!src) return;
    var s = doc.createElement('script'); s.src = src; body.appendChild(s);
  }
  // klasę hud-boot ustawia skrypt w <head> (czerń od pierwszej klatki); bez niej – bez sekwencji
  if (!html.classList.contains('hud-boot') || REDUCED || !Element.prototype.animate) {
    html.classList.remove('hud-boot'); startIntro(); return;
  }
  var EASE = 'cubic-bezier(.16,1,.3,1)';
  var logo = doc.querySelector('header .blogo .bl-in');
  var boot = el('div'); boot.id = 'hud-boot'; boot.setAttribute('aria-hidden', 'true');
  boot.innerHTML = '<div class="bt-core"><span class="bt-logo blogo">' + (logo ? logo.outerHTML : 'AIidea Studio') + '</span><i class="bt-dot"></i><div class="bt-term"><b>~$</b> <span class="bt-tx"></span><u></u></div></div>';
  body.appendChild(boot);
  var core = boot.querySelector('.bt-core'), dot = boot.querySelector('.bt-dot');
  // jednolinijkowy terminal pod logo: wpisuje „loading”, potem kropki się ładują (. .. ...)
  (function () {
    var tx = boot.querySelector('.bt-tx'), word = 'loading', i = 0, dots = 0;
    function type() {
      if (!boot.isConnected) return;
      if (i < word.length) { tx.textContent = word.slice(0, ++i); return setTimeout(type, 45); }
      var iv = setInterval(function () {
        if (!boot.isConnected) return clearInterval(iv);
        dots = (dots + 1) % 4; tx.textContent = word + '...'.slice(0, dots);
      }, 220);
    }
    setTimeout(type, 150);
  })();


  // 1. logo wyłania się z ciemności i delikatnie pulsuje, obok mruga kropka
  core.animate([{ opacity: 0, filter: 'blur(6px)', transform: 'scale(.9)' }, { opacity: 1, filter: 'blur(0)', transform: 'scale(1)' }],
    { duration: 500, easing: EASE, fill: 'backwards' });

  var timers = [], woke = false;
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  // 2. logo i kropka gasną
  function fadeOut() {
    dot.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(2.4)', opacity: 1, offset: .35 }, { transform: 'scale(0)', opacity: 0 }],
      { duration: 350, easing: 'ease-in', fill: 'forwards' });
    core.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(4px)', transform: 'scale(.92)' }],
      { duration: 400, delay: 50, easing: 'ease-in', fill: 'forwards' });
  }
  // 3. linia zasilania i przebudzenie strony z głębi
  function wake() {
    if (woke) return; woke = true;
    timers.forEach(clearTimeout);
    removeEventListener('keydown', wake); boot.removeEventListener('click', wake);
    var app = doc.getElementById('app');
    var line = el('div', 'bt-power', boot);
    line.animate([{ transform: 'scaleX(0)', opacity: 1 }, { transform: 'scaleX(1)', opacity: 1, offset: .35 }, { transform: 'scaleX(1) scaleY(70)', opacity: 0 }],
      { duration: 650, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' });
    // duży rozbłysk: kula światła rozchodzi się z linii na cały ekran, z pierścieniem fali uderzeniowej
    var flare = el('div', 'bt-flare', boot), ring = el('div', 'bt-ring', boot);
    flare.animate([{ transform: 'scale(.05)', opacity: 0 }, { transform: 'scale(.6)', opacity: 1, offset: .22 }, { transform: 'scale(2.6)', opacity: 0 }],
      { duration: 850, delay: 180, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
    ring.animate([{ transform: 'scale(.05)', opacity: 0 }, { transform: 'scale(.3)', opacity: 1, offset: .15 }, { transform: 'scale(3.2)', opacity: 0 }],
      { duration: 750, delay: 200, easing: 'cubic-bezier(.1,.6,.3,1)', fill: 'both' });
    boot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, delay: 60, easing: 'ease-out', fill: 'forwards' })
      .onfinish = function () { boot.remove(); };
    html.classList.remove('hud-boot');
    html.classList.add('hud-waking');
    // logo w tle pojawia się pierwsze, a cała strona wylatuje z głębi z jego środka
    if (heroBg) heroBg.animate([
      { opacity: 0, transform: 'translate(-50%,-50%) scale(.55)', filter: 'brightness(2.4) blur(6px)' },
      { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', filter: 'brightness(1) blur(0)' }
    ], { duration: 700, delay: 0, easing: EASE, fill: 'backwards' });
    if (app) {
      var lr = heroBg ? heroBg.getBoundingClientRect() : { left: 0, top: 0, width: W, height: H };
      var ar = app.getBoundingClientRect();
      app.style.transformOrigin = (lr.left + lr.width / 2 - ar.left).toFixed(1) + 'px ' + (lr.top + lr.height / 2 - ar.top).toFixed(1) + 'px';
      app.animate([
        { opacity: 0, transform: 'scale(.04)', filter: 'brightness(2) blur(10px)' },
        { opacity: 1, offset: .3 },
        { opacity: 1, transform: 'scale(1)', filter: 'brightness(1) blur(0)' }
      ], { duration: 1100, delay: 200, easing: 'cubic-bezier(.35,.5,.15,1)', fill: 'backwards' })
        .onfinish = function () { app.style.transformOrigin = ''; };
    }
    // przyciski nad czatem (Raport, Kalkulator) wjeżdżają, gdy strona już się rozwinęła
    var dk = doc.getElementById('dock');
    if (dk) dk.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 1100, easing: EASE, fill: 'backwards' });
    cv.animate([{ opacity: 0 }, { opacity: .25, offset: .3 }, { opacity: .05, offset: .4 }, { opacity: .9 }], { duration: 900, delay: 150, fill: 'backwards' });
    setTimeout(startIntro, 150);
    setTimeout(function () { html.classList.remove('hud-waking'); }, 2000);
  }
  at(550, fadeOut);
  at(800, wake);
  boot.addEventListener('click', wake);
  addEventListener('keydown', wake);
})();
// Kalkulator: paski okien terminala dodaje wspólny assets/js/widgets.js

// Sekcja „Za sterami”: czyste zdjęcie w ramce
(function () {
  var sec = document.getElementById('za-sterami');
  if (!sec) return;
  var ph = sec.querySelector('.zs-photo'), txt = ph && ph.nextElementSibling;
  if (ph) ph.classList.add('zs-id');
})();
