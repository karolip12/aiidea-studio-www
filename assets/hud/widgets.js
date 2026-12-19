/* Elementy wspólne dla wersji klasycznej i HUD (te same treści w obu wersjach):
   - etykiety sekcji „MOD.xx // sekcja // online”,
   - korzyści (Czas / Pieniądze / Przyszłość): cyfrowy zegar, licznik oszczędności i wykres wydatków na AI,
   - kalkulator jako dwa okna terminala (pasek okna, polecenie). */
(function () {
  'use strict';
  var doc = document;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  (function () {
    function ticks(cx, cy, r1, r2, n, every) {
      var s = '';
      for (var i = 0; i < n; i++) {
        var a = i / n * Math.PI * 2, big = i % every === 0, rr = big ? r1 - 5 : r1;
        s += '<line x1="' + (cx + Math.sin(a) * rr).toFixed(1) + '" y1="' + (cy - Math.cos(a) * rr).toFixed(1) +
          '" x2="' + (cx + Math.sin(a) * r2).toFixed(1) + '" y2="' + (cy - Math.cos(a) * r2).toFixed(1) +
          '" stroke="' + (big ? '#ff8a33' : 'rgba(255,138,51,.35)') + '" stroke-width="' + (big ? 2 : 1) + '"/>';
      }
      return s;
    }
    // wspólna obudowa: pierścienie obracające się w przeciwne strony
    function shell(extra) {
      return '<circle cx="120" cy="120" r="114" fill="none" stroke="rgba(255,106,0,.18)" stroke-width="1"/>' +
        '<g class="hw-rot"><circle cx="120" cy="120" r="108" fill="none" stroke="rgba(255,138,51,.55)" stroke-width="2" stroke-dasharray="40 14 6 14"/></g>' +
        '<g class="hw-rot-r"><circle cx="120" cy="120" r="66" fill="none" stroke="rgba(255,106,0,.35)" stroke-width="1" stroke-dasharray="3 6"/></g>' +
        '<circle cx="120" cy="120" r="62" fill="rgba(255,106,0,.05)"/>' + (extra || '');
    }
    var C88 = 2 * Math.PI * 88, C80 = 2 * Math.PI * 80;
    var W = {
      1: '<svg class="hw" viewBox="0 0 240 256" role="img" aria-label="Zegar cyfrowy">' + shell(ticks(120, 120, 100, 94, 60, 5)) +
        '<circle cx="120" cy="120" r="88" fill="none" stroke="rgba(255,106,0,.12)" stroke-width="4"/>' +
        '<circle class="hw-sec hw-glow" cx="120" cy="120" r="88" fill="none" stroke="#ff6a00" stroke-width="4" stroke-linecap="round" transform="rotate(-90 120 120)" stroke-dasharray="' + C88.toFixed(1) + '" stroke-dashoffset="' + C88.toFixed(1) + '"/>' +
        '<text x="120" y="92" text-anchor="middle" class="hw-lbl">SYS.TIME</text>' +
        '<text x="120" y="130" text-anchor="middle" class="hw-big hw-glow-t"><tspan class="hw-h">00</tspan><tspan class="hw-blink">:</tspan><tspan class="hw-m">00</tspan></text>' +
        '<text x="120" y="150" text-anchor="middle" class="hw-sm"><tspan class="hw-s">00</tspan> SEC</text>' +
        '<text x="120" y="252" text-anchor="middle" class="hw-lbl hw-hot">+13 H / WEEK</text></svg>',
      2: '<svg class="hw" viewBox="0 0 240 256" role="img" aria-label="Licznik oszczędności">' + shell(ticks(120, 120, 100, 95, 48, 4)) +
        '<circle cx="120" cy="120" r="80" fill="none" stroke="rgba(255,106,0,.12)" stroke-width="6" stroke-dasharray="' + (C80 * .75).toFixed(1) + ' ' + C80.toFixed(1) + '" transform="rotate(135 120 120)"/>' +
        '<circle class="hw-gauge hw-glow" cx="120" cy="120" r="80" fill="none" stroke="#ff6a00" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 ' + C80.toFixed(1) + '" transform="rotate(135 120 120)"/>' +
        '<g class="hw-coin"><circle cx="120" cy="100" r="24" fill="rgba(255,106,0,.18)" stroke="#ff8a33" stroke-width="2"/><circle cx="120" cy="100" r="18" fill="none" stroke="rgba(255,138,51,.5)" stroke-dasharray="2 3"/>' +
        '<text x="120" y="108" text-anchor="middle" class="hw-coin-t">$</text></g>' +
        '<g class="hw-up"><circle cx="86" cy="150" r="2"/><circle cx="156" cy="146" r="2.5"/><circle cx="102" cy="160" r="1.5"/><circle cx="140" cy="158" r="2"/></g>' +
        '<text x="120" y="152" text-anchor="middle" class="hw-mid hw-glow-t"><tspan class="hw-cnt">$0</tspan></text>' +
        '<text x="120" y="168" text-anchor="middle" class="hw-sm">SAVED / MONTH</text>' +
        '<text x="120" y="252" text-anchor="middle" class="hw-lbl hw-hot">CUT COSTS · AUTOMATE</text></svg>',
      3: (function () {
        var base = 190, max = 1300, H = 90, bars = [[2027, 500, '500', 'B+'], [2028, 632, '632', 'B'], [2029, 1300, '1.3', 'T']], s = '', pts = [];
        bars.forEach(function (b, i) {
          var x = 52 + i * 56, h = Math.round(b[1] / max * H), y = base - h;
          s += '<rect class="hw-bar" style="animation-delay:' + (i * .25) + 's" x="' + x + '" y="' + y + '" width="32" height="' + h + '" fill="url(#hwG)" stroke="#ff8a33" stroke-width="1"/>' +
            '<text class="hw-val hw-num hw-glow-t" style="animation-delay:' + (i * .25 + .6) + 's" x="' + (x + 16) + '" y="' + (y - 8) + '" text-anchor="middle"><tspan class="hw-cur">$</tspan>' + b[2] + '<tspan class="hw-cur">' + b[3] + '</tspan></text>' +
            '<text class="hw-sm" x="' + (x + 16) + '" y="' + (base + 16) + '" text-anchor="middle">' + b[0] + '</text>';
          pts.push((x + 16) + ',' + (y - 34));
        });
        var grid = '';
        for (var g = 0; g < 5; g++) grid += '<line x1="34" x2="214" y1="' + (base - g * 28) + '" y2="' + (base - g * 28) + '" stroke="rgba(255,106,0,' + (g ? .12 : .6) + ')" stroke-width="1"' + (g ? ' stroke-dasharray="2 4"' : '') + '/>';
        var P = pts.map(function (p) { return p.split(',').map(Number); }), last = P[P.length - 1], prev = P[P.length - 2];
        var ang = Math.atan2(last[1] - prev[1], last[0] - prev[0]) * 180 / Math.PI;
        // wzrost rok do roku – małe „odczyty” nad odcinkami linii
        function chip(x, y, t, d) { return '<g class="hw-val" style="animation-delay:' + d + 's"><rect x="' + (x - 17) + '" y="' + (y - 7) + '" width="34" height="12" fill="rgba(10,10,10,.85)" stroke="rgba(255,138,51,.7)" stroke-width=".8"/><text x="' + x + '" y="' + (y + 2) + '" text-anchor="middle" class="hw-pct">' + t + '</text></g>'; }
        var chips = chip((P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2 - 12, '▲ 26%', 1.3) + chip(136, 70, '▲ 106%', 1.5);
        return '<svg class="hw" viewBox="0 0 240 240" role="img" aria-label="Prognoza IDC: światowe wydatki na AI ponad 500 mld USD w 2027, 632 mld w 2028, 1,3 bln w 2029">' +
          '<defs><linearGradient id="hwG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a33" stop-opacity=".9"/><stop offset="1" stop-color="#ff6a00" stop-opacity=".15"/></linearGradient></defs>' +
          '<path d="M14 34V14h20M206 14h20v20M226 206v20h-20M34 226H14v-20" fill="none" stroke="#ff8a33" stroke-width="2"/>' +
          '<rect x="14" y="14" width="212" height="212" fill="rgba(255,106,0,.03)" stroke="rgba(255,106,0,.15)"/>' +
          '<text x="34" y="40" class="hw-lbl">AI.SPEND // USD BN</text><text x="214" y="40" text-anchor="end" class="hw-lbl hw-blink">● LIVE</text>' +
          grid + s +
          '<polyline class="hw-line hw-glow" points="' + pts.join(' ') + '" fill="none" stroke="#f5f1ea" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          chips +
          '<g class="hw-val" style="animation-delay:.9s"><text x="34" y="72" class="hw-tot hw-glow-t">+160%</text><text x="35" y="84" class="hw-sm" style="font-size:7px">2027 → 2029</text></g>' +
          // animowana strzałka na końcu linii trendu
          '<g class="hw-val" style="animation-delay:1.6s" transform="translate(' + last[0] + ' ' + last[1] + ') rotate(' + ang.toFixed(1) + ')"><g class="hw-arrow hw-glow">' +
          '<path d="M-14 -5 L-8 0 L-14 5" class="hw-chev" fill="none" stroke="#ff8a33" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M10 0 L-4 -7 L-1 0 L-4 7 Z" fill="#ff6a00" stroke="#f5f1ea" stroke-width="1.2" stroke-linejoin="round"/></g></g>' +
          '<rect class="hw-scan" x="34" y="56" width="2" height="134" fill="rgba(255,138,51,.6)"/>' +
          '<text x="120" y="226" text-anchor="middle" class="hw-lbl">SOURCE: IDC</text></svg>';
      })()
    };
    var made = [];
    [1, 2, 3].forEach(function (n) {
      var old = doc.querySelector('[data-panel="' + n + '"] .two > div:first-child svg');
      if (!old) return;
      var cap = old.parentNode.querySelector('p, figcaption');
      if (n === 3 && cap) cap.style.display = 'none'; // podpis źródła jest teraz w samym wykresie
      var box = doc.createElement('div'); box.innerHTML = W[n];
      var svg = box.firstChild; old.parentNode.replaceChild(svg, old); made.push(svg);
    });
    if (!made.length) return;
    function visible(svg) { var r = svg.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && !doc.hidden; }
    // zegar: aktualny czas
    var clock = made.filter(function (s) { return s.querySelector('.hw-sec'); })[0];
    var clockOn = true;
    if (clock && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { clockOn = es[0].isIntersecting; if (clockOn) tickClock(); }).observe(clock);
    function tickClock() {
      if (!clock || !clockOn || doc.hidden) return;
      var d = new Date(), sec = d.getSeconds();
      clock.querySelector('.hw-h').textContent = ('0' + d.getHours()).slice(-2);
      clock.querySelector('.hw-m').textContent = ('0' + d.getMinutes()).slice(-2);
      clock.querySelector('.hw-s').textContent = ('0' + sec).slice(-2);
      clock.querySelector('.hw-sec').setAttribute('stroke-dashoffset', (C88 * (1 - (sec || 60) / 60)).toFixed(1));
    }
    // licznik oszczędności: odlicza do ~5000 $, chwilę stoi, zaczyna od nowa
    var money = made.filter(function (s) { return s.querySelector('.hw-cnt'); })[0], t0 = 0;
    var moneyOn = false, moneyRaf = 0;
    function tickMoney(ts) {
      moneyRaf = 0;
      if (!money || !moneyOn || doc.hidden) { t0 = 0; return; }
      moneyRaf = requestAnimationFrame(tickMoney);
      if (!t0) t0 = ts;
      var p = ((ts - t0) % 6000) / 2200; p = p > 1 ? 1 : 1 - Math.pow(1 - p, 3);
      var v = Math.round(5000 * p / 10) * 10;
      money.querySelector('.hw-cnt').textContent = '$' + v.toLocaleString('en-US');
      money.querySelector('.hw-gauge').setAttribute('stroke-dasharray', (C80 * .75 * p).toFixed(1) + ' ' + C80.toFixed(1));
    }
    tickClock(); setInterval(tickClock, 1000);
    if (REDUCED) { if (money) { money.querySelector('.hw-cnt').textContent = '$5,000'; money.querySelector('.hw-gauge').setAttribute('stroke-dasharray', (C80 * .75).toFixed(1) + ' ' + C80.toFixed(1)); } }
    else if (money && 'IntersectionObserver' in window) new IntersectionObserver(function (es) {
      moneyOn = es[0].isIntersecting; if (moneyOn && !moneyRaf) moneyRaf = requestAnimationFrame(tickMoney);
    }).observe(money);
    else { moneyOn = true; requestAnimationFrame(tickMoney); }
  })();

  // etykiety sekcji „MOD.xx // sekcja // online”
  var secs = [].slice.call(doc.querySelectorAll('#app section'));
  function el(tag, cls) { var e = doc.createElement(tag); if (cls) e.className = cls; return e; }
  secs.forEach(function (sec, i) {
    var mod = sec.querySelector('[data-mod]'), h2 = mod || sec.querySelector('h2');
    if (h2 && sec.id !== 'top') {
      var tag = el('div', 'hud-tag'); tag.setAttribute('aria-hidden', 'true');
      tag.innerHTML = 'MOD.' + String(i + 1).padStart(2, '0') + ' <i>//</i> ' + (sec.id || 'sys').replace(/-/g, '_') + ' <i>// online</i>';
      // nad krótkim nadtytułem (np. „WIEDZA”), jeśli stoi tuż przed h2
      var pre = h2.previousElementSibling, at = mod ? mod.firstElementChild : (pre && pre.textContent.trim().length < 60 && !pre.querySelector('h1,h2,img')) ? pre : h2;
      at.parentNode.insertBefore(tag, at);
    }
  });
})();

// Kalkulator oszczędności jako dwa okna terminala (wejście i wynik)
(function () {
  var calc = document.getElementById('kalkulator');
  if (!calc) return;
  var cin = calc.querySelector('.calc-in'), cout = calc.querySelector('.calc-out');
  if (!cin || !cout) return;
  function bar(box, title, st) {
    var b = document.createElement('div');
    b.className = 'tw-bar'; b.setAttribute('aria-hidden', 'true');
    b.innerHTML = '<i></i><i></i><i></i><span>' + title + '</span><em>' + st + '</em>';
    box.insertBefore(b, box.firstChild);
  }
  bar(cin, '~/aiidea/savings.cfg', 'INPUT');
  bar(cout, '~/aiidea/estimate.sh', '<b>●</b> LIVE');
  var k = cout.querySelector('.calc-k');
  if (k) {
    var cmd = document.createElement('p');
    cmd.className = 'tw-cmd'; cmd.setAttribute('aria-hidden', 'true');
    cmd.innerHTML = '<b>~$</b> ./estimate --weekly';
    k.parentNode.insertBefore(cmd, k);
  }
  // krótki „odświeżony odczyt” wyniku przy każdej zmianie suwaka
  calc.addEventListener('input', function () {
    cout.classList.remove('tw-upd'); void cout.offsetWidth; cout.classList.add('tw-upd');
  });
})();

/* „Jak pracujemy”: karty przesuwają się z prawej do lewej i płynnie się zmieniają */
(function () {
  var pc = document.getElementById('pc');
  if (!pc) return;
  var slots = [].slice.call(pc.querySelectorAll('.pc-slot')), tabs = [].slice.call(pc.querySelectorAll('.pc-tab'));
  var N = slots.length, cur = 0, T = 5000, timer = 0, visible = false, hold = false;
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  pc.style.setProperty('--pc-t', T / 1000 + 's');
  var POS = ['is-cur', 'is-next', 'is-prev', 'is-out-r'];
  function render(dir) {
    slots.forEach(function (s, i) {
      var rel = (i - cur + N) % N; // 0 = bieżąca, 1 = następna (czeka po prawej), N-1 = poprzednia (po lewej)
      var want = rel === 0 ? 'is-cur' : rel === 1 ? 'is-next' : rel === N - 1 ? 'is-prev' : (dir < 0 ? '' : 'is-out-r');
      var was = POS.filter(function (c) { return s.classList.contains(c); })[0] || '';
      // karta, która ma wrócić z drugiej strony, przeskakuje tam bez animacji (niewidoczna)
      if ((want === 'is-next' && was !== 'is-cur' && was !== '' ) || (want === 'is-prev' && was !== 'is-cur' && was !== 'is-out-r')) {
        s.classList.add('no-tr'); POS.forEach(function (c) { s.classList.remove(c); });
        if (want === 'is-prev') s.classList.add('is-out-r');
        void s.offsetWidth; s.classList.remove('no-tr');
      }
      POS.forEach(function (c) { s.classList.toggle(c, c === want); });
      s.setAttribute('aria-hidden', rel === 0 ? 'false' : 'true');
      [].forEach.call(s.querySelectorAll('a,button'), function (b) { b.tabIndex = rel === 0 ? 0 : -1; });
    });
    tabs.forEach(function (t, i) { t.classList.toggle('on', i === cur); t.setAttribute('aria-pressed', String(i === cur)); });
    restart();
  }
  function go(i, dir) { cur = (i + N) % N; render(dir); }
  function restart() {
    clearTimeout(timer);
    // pasek postępu na aktywnej zakładce zaczyna od nowa
    pc.classList.remove('pc-play'); void pc.offsetWidth;
    if (REDUCED || !visible) return;
    pc.classList.add('pc-play');
    if (!hold) timer = setTimeout(function () { go(cur + 1, 1); }, T);
  }
  function setHold(v) { hold = v; pc.classList.toggle('pc-hold', v); if (v) clearTimeout(timer); else restart(); }
  pc.addEventListener('click', function (e) {
    var a = e.target.closest('[data-pc]');
    if (a) return go(cur + +a.getAttribute('data-pc'), +a.getAttribute('data-pc'));
    var t = e.target.closest('.pc-tab');
    if (t) { var i = tabs.indexOf(t); return go(i, i < cur ? -1 : 1); }
    var s = e.target.closest('.pc-slot');
    if (s && !s.classList.contains('is-cur')) go(slots.indexOf(s), s.classList.contains('is-prev') ? -1 : 1);
  });
  pc.addEventListener('mouseenter', function () { setHold(true); });
  pc.addEventListener('mouseleave', function () { setHold(false); });
  pc.addEventListener('focusin', function () { setHold(true); });
  pc.addEventListener('focusout', function (e) { if (!pc.contains(e.relatedTarget)) setHold(false); });
  // przesunięcie palcem
  var sx = null, sy = 0;
  pc.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  pc.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); // w lewo = następna karta (wjeżdża z prawej)
  }, { passive: true });
  // autoodtwarzanie tylko, gdy karuzela jest na ekranie
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; restart(); }, { threshold: .3 }).observe(pc);
  else visible = true;
  document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else restart(); });
  render(1);
})();

/* Rozwijane szklane panele z nawigacji: „Jak pracujemy” i „Zasady współpracy” */
(function () {
  var trigs = [].slice.call(document.querySelectorAll('[data-dd]'));
  if (!trigs.length) return;
  var cur = null; // { trig, dd }
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function place(o) {
    var r = o.trig.getBoundingClientRect(), w = o.dd.offsetWidth, vw = document.documentElement.clientWidth;
    var left = Math.max(12, Math.min(vw - w - 12, r.left + r.width / 2 - w / 2));
    o.dd.style.left = left + 'px';
    o.dd.style.top = (r.bottom + 12) + 'px';
    o.dd.style.setProperty('--ax', (r.left + r.width / 2 - left) + 'px');
  }
  function close() {
    if (!cur) return;
    var o = cur; cur = null;
    o.trig.setAttribute('aria-expanded', 'false');
    o.dd.classList.remove('is-open');
    setTimeout(function () { if (!cur || cur.dd !== o.dd) o.dd.hidden = true; }, 300);
  }
  function openDd(o) {
    close(); cur = o;
    o.trig.setAttribute('aria-expanded', 'true');
    o.dd.hidden = false; place(o);
    requestAnimationFrame(function () { o.dd.classList.add('is-open'); });
  }
  function scrollTo(t) {
    var hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 78;
    window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset - hh - 24, behavior: REDUCED ? 'auto' : 'smooth' });
  }
  trigs.forEach(function (trig) {
    var dd = document.getElementById(trig.getAttribute('data-dd'));
    if (!dd) return;
    var o = { trig: trig, dd: dd };
    trig.addEventListener('click', function (e) {
      e.preventDefault();
      if (cur && cur.dd === dd) return close();
      openDd(o);
      if (e.detail === 0) { var f = dd.querySelector('a'); if (f) f.focus(); }
    });
    dd.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      var t = document.querySelector(a.getAttribute('href'));
      close();
      if (!t) return;
      scrollTo(t);
      var tab = a.getAttribute('data-pc-tab');
      if (tab !== null) { var tb = document.querySelectorAll('#pc .pc-tab')[+tab]; if (tb) tb.click(); }
      if (t.classList.contains('principle')) {
        setTimeout(function () { t.classList.remove('zs-flash'); void t.offsetWidth; t.classList.add('zs-flash'); }, REDUCED ? 0 : 600);
      }
      if (history.replaceState) history.replaceState(null, '', a.getAttribute('href'));
    });
  });
  document.addEventListener('click', function (e) {
    if (cur && !cur.dd.contains(e.target) && !cur.trig.contains(e.target)) close();
  });
  document.addEventListener('keydown', function (e) {
    if (cur && e.key === 'Escape') { var t = cur.trig; close(); t.focus(); }
  });
  window.addEventListener('resize', function () { if (cur) place(cur); });
  window.addEventListener('scroll', function () { if (cur) place(cur); }, { passive: true });
})();

/* Menu mobilne (≤820px): przycisk „Menu” w nagłówku otwiera panel z linkami;
   przełączniki języka/dźwięku/motywu przenosimy do panelu, żeby nagłówek był niski.
   Przy okazji zapisujemy prawdziwą wysokość nagłówka w --hdr-h (używa jej przewijanie do sekcji). */
(function () {
  var hdr = document.getElementById('site-hdr');
  var links = hdr && hdr.querySelector('.nav-links');
  if (!links) return;
  var root = document.documentElement;
  function setH() { root.style.setProperty('--hdr-h', hdr.offsetHeight + 'px'); }
  setH();
  if ('ResizeObserver' in window) new ResizeObserver(setH).observe(hdr); else addEventListener('resize', setH);

  var home = document.body.getAttribute('data-home') || '';
  function L(pl, sv, en) { return '<span class="L pl">' + pl + '</span><span class="L sv">' + sv + '</span><span class="L en">' + en + '</span>'; }
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'mnav-btn'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'mnav');
  btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path class="mb-1" d="M4 7h16"/><path class="mb-2" d="M4 12h16"/><path class="mb-3" d="M4 17h16"/></svg>' + L('Menu', 'Meny', 'Menu');
  var pf = links.querySelector('.nav-pf');
  links.insertBefore(btn, pf ? pf.nextSibling : links.firstChild);

  var panel = document.createElement('nav');
  panel.id = 'mnav'; panel.className = 'mnav'; panel.setAttribute('aria-label', 'Menu');
  var items = [];
  links.querySelectorAll('a.nav-b').forEach(function (a) { items.push([a.getAttribute('href'), a.innerHTML]); });
  items.push(['portfolio.html', L('Portfolio', 'Portfolio', 'Portfolio')]);
  items.push(['kalkulator.html', L('Kalkulator oszczędności', 'Besparingskalkylator', 'Savings calculator')]);
  items.push(['raport.html', L('Raport z audytu', 'Granskningsrapport', 'Audit report')]);
  items.push([home + '#kontakt', L('Kontakt', 'Kontakt', 'Contact')]);
  var here = location.pathname.split('/').pop() || 'index.html';
  panel.innerHTML = items.map(function (it) {
    var cur = it[0] === here ? ' aria-current="page"' : '';
    return '<a href="' + it[0] + '"' + cur + '>' + it[1] + '</a>';
  }).join('') + '<div class="mnav-ctl"></div>';
  // wewnątrz #app – tam są klasy języka i motywu
  (hdr.parentNode || document.body).appendChild(panel);
  var ctl = links.querySelector('.nav-ctl'), ctlSlot = panel.querySelector('.mnav-ctl');

  function setOpen(on) {
    panel.classList.toggle('open', on);
    btn.setAttribute('aria-expanded', String(on));
    root.classList.toggle('mnav-on', on);
  }
  btn.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!panel.classList.contains('open')); });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('click', function (e) { if (panel.classList.contains('open') && !panel.contains(e.target) && !hdr.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) { setOpen(false); btn.focus(); } });

  var mq = window.matchMedia('(max-width: 820px)');
  function place() {
    if (mq.matches) { if (ctl && ctl.parentNode !== ctlSlot) ctlSlot.appendChild(ctl); }
    else { if (ctl && ctl.parentNode !== links) links.appendChild(ctl); setOpen(false); }
    setH();
  }
  place();
  if (mq.addEventListener) mq.addEventListener('change', place); else mq.addListener(place);
})();
