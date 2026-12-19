(function () {
  // Zawsze startuj od samej góry strony (z widocznym menu)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  // Wyjątek: link z naszej własnej podstrony (np. poradnika) do konkretnej sekcji.
  var jumpTo = null;
  if (location.hash) {
    var sameSite = false;
    try { sameSite = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
    if (sameSite && /^#[\w-]+$/.test(location.hash)) jumpTo = location.hash;
    history.replaceState(null, '', location.pathname + location.search);
  }
  function toTop() {
    var html = document.documentElement;
    var prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    html.style.scrollBehavior = prev;
  }
  toTop();
  window.addEventListener('load', function () {
    toTop();
    // kalkulator i raport są w oknach otwieranych przyciskami nad czatem
    if (jumpTo && window.aiDock && window.aiDock.open(jumpTo)) return;
    var t = jumpTo && document.querySelector(jumpTo);
    if (t && t.tagName === 'DETAILS') t.open = true;
    if (t) t.scrollIntoView({ block: 'start' });
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) toTop(); });

  var app = document.getElementById('app');
  var glow = document.getElementById('glow');
  var about = document.getElementById('about');
  var state = { lang: 'pl', light: false, about: false, ben: 1 };
  var LANG_KEY = 'aiidea-lang';
  var timer = null;

  function renderRoot() {
    app.className = 'lang-' + state.lang + (state.light ? ' light' : '');
    document.documentElement.lang = state.lang;
  }

  // Język
  document.querySelectorAll('[data-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setLang(btn.getAttribute('data-lang'));
      try { localStorage.setItem(LANG_KEY, state.lang); } catch (e) {}
    });
  });
  function setLang(l) {
    state.lang = l;
    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-lang') === l);
    });
    renderRoot();
  }
  // Zapamiętany język (np. po przejściu na podstronę poradnika)
  try {
    var saved = localStorage.getItem(LANG_KEY);
    if (saved && saved !== state.lang && /^(pl|sv|en)$/.test(saved)) setLang(saved);
  } catch (e) {}

  // Tryb jasny / ciemny
  document.querySelectorAll('[data-act="theme"]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.light = !state.light;
      btn.setAttribute('aria-label', state.light ? 'Tryb ciemny' : 'Tryb jasny');
      renderRoot();
    });
  });

  // Sekcja "Za sterami"
  document.querySelectorAll('[data-act="about"]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.about = !state.about;
      about.hidden = !state.about;
      document.querySelectorAll('.ctl[data-act="about"]').forEach(function (b) {
        if (!b.closest('#about')) b.classList.toggle('on', state.about);
      });
      if (state.about) window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Karuzela korzyści (Czas / Pieniądze / Przyszłość), zmiana co 8 s
  function showBen(n) {
    state.ben = n;
    document.querySelectorAll('[data-ben]').forEach(function (t) {
      var on = +t.getAttribute('data-ben') === n;
      t.classList.remove('on');
      if (on) { void t.offsetWidth; t.classList.add('on'); } // restart paska postępu
    });
    // nowa zakładka wjeżdża i nakłada się na poprzednią, która cofa się w głąb
    if (benPin) return; // w trybie kart panele ustawia benScroll() według przewinięcia
    var prev = document.querySelector('[data-panel].on');
    var next = document.querySelector('[data-panel="' + n + '"]');
    if (!next || prev === next) return;
    if (prev) {
      prev.classList.remove('on', 'bp-in');
      prev.classList.add('bp-out');
      clearTimeout(prev._bpT);
      prev._bpT = setTimeout(function () { prev.classList.remove('bp-out'); }, 900);
    }
    clearTimeout(next._bpT);
    next.classList.remove('bp-out', 'bp-in');
    void next.offsetWidth;
    next.classList.add('on', 'bp-in');
    next._bpT = setTimeout(function () { next.classList.remove('bp-in'); }, 1000);
  }
  function startTimer() {
    clearInterval(timer);
    timer = setInterval(function () { showBen(state.ben % 3 + 1); }, 15000);
  }
  // Tryb przewijania: ramka korzyści zostaje przypięta na ekranie, a przewijanie w dół
  // nie przesuwa strony, tylko wyciąga z głębi kolejne karty (Czas -> Pieniądze -> Przyszłość).
  var benSec = document.querySelector('.ben-sec'), benFrame = benSec && benSec.querySelector('.ben-frame');
  var benPin = false, benTick = 0, benHead = benSec && benSec.querySelector('.ben-head');
  // wysokość nagłówka modułu nad ramką (razem z odstępem)
  function benHeadH() { return benHead ? benHead.offsetHeight + (parseFloat(getComputedStyle(benHead).marginBottom) || 0) : 0; }
  var benPanels = benSec ? [].slice.call(benSec.querySelectorAll('[data-panel]')) : [];
  // płynność: przyciemnienie karty to osobna warstwa (karta graficzna zmienia tylko jej przezroczystość),
  // a wymiary liczymy raz w benLayout(), nie w każdej klatce przewijania
  var benDims = benPanels.map(function (p) { var d = document.createElement('i'); d.className = 'bp-dim'; d.setAttribute('aria-hidden', 'true'); p.appendChild(d); return d; });
  var benG = null, benLast = [];
  // animacje sterowane przewijaniem (CSS animation-timeline): karty przesuwa karta graficzna, idealnie razem z przewijaniem;
  // w przeglądarkach bez tej funkcji karty ustawia benScroll() jak dotąd
  // wyłączone: zakres liczony w % wysokości strony rozjeżdżał się po zmianie jej długości (karty stały, zakładka nie pasowała do karty)
  var BEN_SDA = false;
  function benSdaVars() {
    if (!BEN_SDA || !benG) return;
    // zakres w % długości przewijania strony (piksele byłyby przeskalowane przez zoom ramki)
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return;
    benSec.style.setProperty('--ben-r0', (benG.start / max * 100).toFixed(4) + '%');
    benSec.style.setProperty('--ben-r1', ((benG.start + 2 * benG.step) / max * 100).toFixed(4) + '%');
    benSec.style.setProperty('--ben-off', Math.round(benG.H + 80) + 'px');
  }
  // postęp przejścia między kartą j a j+1 (z krótkim „postojem” na początku i końcu kroku)
  function benSeg(t, j) { var p = Math.max(0, Math.min(1, (t - j - 0.15) / 0.7)); return p * p * (3 - 2 * p); }
  var BEN_STEP = 0.75; // ile wysokości ekranu przewinięcia przypada na jedną kartę
  function benLayout() {
    if (!benSec) return;
    var vh = window.innerHeight, hdr = document.querySelector('header');
    var hh = hdr ? hdr.offsetHeight : 0;
    var ok = window.innerWidth > 820 && vh >= 560 &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    benPin = ok;
    benSec.classList.toggle('ben-pin', ok);
    benFrame.style.zoom = '';
    benLast = []; benG = null;
    benSec.classList.toggle('ben-sda', ok && BEN_SDA);
    if (!ok) { benSec.style.height = ''; benPanels.forEach(function (p, i) { p.style.transform = ''; p.style.zIndex = ''; benDims[i].style.opacity = ''; p.style.pointerEvents = ''; p.classList.remove('bp-idle'); }); startTimer(); return; }
    // ramka musi się zmieścić na ekranie – w razie potrzeby lekko ją pomniejszamy
    var fh = benFrame.offsetHeight, avail = vh - hh - 40;
    if (fh > avail) { benFrame.style.zoom = (avail / fh).toFixed(3); fh = benFrame.getBoundingClientRect().height; }
    clearInterval(timer);
    benSec.style.setProperty('--ben-top', Math.max(hh + 8, Math.round(hh + (vh - hh - fh) / 2)) + 'px');
    var cs = getComputedStyle(benSec);
    benSec.style.height = Math.round(fh + benHeadH() + 2 * BEN_STEP * vh + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)) + 'px';
    // stałe geometrii: pozycja sekcji w dokumencie, wysokość stosu kart
    var top = parseFloat(benSec.style.getPropertyValue('--ben-top')) || 0;
    benG = { start: benSec.getBoundingClientRect().top + window.scrollY + parseFloat(cs.paddingTop) + benHeadH() - top, step: BEN_STEP * vh, H: benPanels.length ? benPanels[0].parentNode.offsetHeight : 0 };
    benSdaVars();
    benScroll();
  }
  function benGeom() {
    var cs = getComputedStyle(benSec), top = parseFloat(benSec.style.getPropertyValue('--ben-top')) || 0;
    var r = benSec.getBoundingClientRect();
    return { scrolled: top - (r.top + parseFloat(cs.paddingTop) + benHeadH()), step: BEN_STEP * window.innerHeight, top: top, pad: parseFloat(cs.paddingTop) };
  }
  function benScroll() {
    benTick = 0;
    if (!benPin) return;
    var g = benG || benGeom();
    var sc0 = benG ? window.scrollY - benG.start : g.scrolled;
    var t = Math.max(0, Math.min(benPanels.length - 1, sc0 / g.step));
    var H = benG ? benG.H : benPanels[0].parentNode.offsetHeight, n = 1;
    // karta wjeżdża od dołu na poprzednią, a poprzednia cofa się w głąb i ciemnieje
    benPanels.forEach(function (p, i) {
      var pin = i === 0 ? 1 : benSeg(t, i - 1), pout = i === benPanels.length - 1 ? 0 : benSeg(t, i);
      if (i > 0 && pin > 0.5) n = i + 1;
      var y = (1 - pin) * (H + 80) - pout * 22, sc = 1 - pout * 0.07;
      // zapisujemy tylko to, co się zmieniło (mniej pracy dla przeglądarki)
      var tr = 'translate3d(0,' + y.toFixed(1) + 'px,0) scale(' + sc.toFixed(4) + ')', dm = (pout * 0.65).toFixed(3);
      var pe = pin > 0.5 && pout < 0.5 ? '' : 'none', idle = pin <= 0 || pout >= 1;
      var L = benLast[i] || (benLast[i] = {});
      if (!BEN_SDA) {
        if (L.tr !== tr) { p.style.transform = tr; L.tr = tr; }
        if (L.dm !== dm) { benDims[i].style.opacity = dm; L.dm = dm; }
      }
      if (L.pe !== pe) { p.style.pointerEvents = pe; L.pe = pe; }
      if (L.z !== i + 1) { p.style.zIndex = i + 1; L.z = i + 1; }
      // karta całkiem schowana (jeszcze niewysunięta albo w pełni przykryta) – jej animacje stoją
      if (L.idle !== idle) { p.classList.toggle('bp-idle', idle); L.idle = idle; }
    });
    if (n !== state.ben) showBen(n);
  }
  if (benSec) {
    window.addEventListener('scroll', function () { if (benPin && !benTick) benTick = requestAnimationFrame(benScroll); }, { passive: true });
    window.addEventListener('resize', benLayout);
    window.addEventListener('load', benLayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(benLayout);
    // gdy coś nad sekcją zmieni wysokość (np. doładowany obrazek), odświeżamy zapamiętaną pozycję
    if ('ResizeObserver' in window) new ResizeObserver(function () {
      if (!benG) return;
      var cs = getComputedStyle(benSec), top = parseFloat(benSec.style.getPropertyValue('--ben-top')) || 0;
      benG.start = benSec.getBoundingClientRect().top + window.scrollY + parseFloat(cs.paddingTop) + benHeadH() - top;
      benSdaVars();
      benScroll();
    }).observe(document.body);
  }

  document.querySelectorAll('[data-ben]').forEach(function (t) {
    t.addEventListener('click', function () {
      var n = +t.getAttribute('data-ben');
      if (benPin) {
        // w trybie przewijania kliknięcie zakładki przewija do miejsca, w którym ta karta jest na wierzchu
        var g = benGeom();
        window.scrollTo({ top: window.scrollY + ((n - 1) * g.step + 2) - g.scrolled, behavior: 'smooth' });
        return;
      }
      showBen(n);
      startTimer();
    });
  });
  startTimer();
  benLayout();

  // Usługi: zakładki jedna pod drugą; pasek zakładek przyklejony pod menu przełącza się sam
  // podczas przewijania, a suwak pokazuje postęp. Na końcu wjeżdża blok „Dlaczego warto wdrożyć AI teraz?”.
  (function () {
    var svc = document.getElementById('uslugi');
    if (!svc) return;
    var bar = svc.querySelector('.tabs'), fill = svc.querySelector('.svc-prog i');
    var panels = [].slice.call(svc.querySelectorAll('.panels > .panel'));
    if (!bar || !panels.length) return;
    svc.classList.add('svc-scroll');
    var hdr = document.querySelector('header'), tick = 0;
    function num(p) { var m = p.className.match(/\bp(\d)\b/); return m ? m[1] : '1'; }
    function hh() { return hdr ? hdr.offsetHeight : 0; }
    function update() {
      tick = 0;
      var top = hh(); svc.style.setProperty('--svc-top', top + 'px');
      var line = top + bar.offsetHeight + window.innerHeight * 0.2, act = panels[0];
      panels.forEach(function (p) { if (p.getBoundingClientRect().top <= line) act = p; });
      var r = document.getElementById('t' + num(act)); if (r && !r.checked) r.checked = true;
      var y = window.scrollY, a = panels[0].getBoundingClientRect().top + y - top - bar.offsetHeight - 40;
      var b = panels[panels.length - 1].getBoundingClientRect().bottom + y - window.innerHeight;
      var pr = Math.max(0, Math.min(1, (y - a) / Math.max(1, b - a)));
      if (fill) fill.style.transform = 'scaleX(' + pr.toFixed(4) + ')';
      var br = bar.getBoundingClientRect(), last = panels[panels.length - 1].getBoundingClientRect();
      bar.classList.toggle('stuck', br.top <= top + 1 && last.bottom > top + bar.offsetHeight + 40);
      bar.classList.toggle('past', last.bottom <= top + bar.offsetHeight + 40); // po ostatniej usłudze pasek znika
    }
    window.addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('scrollend', update); // pewne odświeżenie po zatrzymaniu przewijania
    // kliknięcie zakładki przewija do jej opisu
    [].forEach.call(bar.querySelectorAll('label[for]'), function (lab) {
      lab.addEventListener('click', function (e) {
        var n = lab.getAttribute('for').slice(1), p = svc.querySelector('.panels > .panel.p' + n);
        if (!p) return;
        e.preventDefault();
        window.scrollTo({ top: p.getBoundingClientRect().top + window.scrollY - hh() - bar.offsetHeight - 24, behavior: 'smooth' });
      });
    });
    // blok „Dlaczego warto…” pokazuje się animacją po przejściu wszystkich zakładek
    var why = svc.querySelector('.svc-why');
    if (why && 'IntersectionObserver' in window) {
      // każda część (nagłówek, rząd kart) wjeżdża osobno, gdy do niej dojedziesz
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { threshold: 0.2 });
      [].forEach.call(why.children, function (el) {
        [].forEach.call(el.querySelectorAll('.svc-c'), function (c, i) { c.style.setProperty('--i', i); });
        io.observe(el);
      });
    } else if (why) [].forEach.call(why.children, function (el) { el.classList.add('in'); });
    update();
  })();

  // Opis w „Za sterami”: tekst płynnie przewija się w chmurce w pętli, a suwak z prawej
  // (albo kółko myszy) pozwala cofnąć się do wcześniejszego fragmentu. Po chwili ruch wraca sam.
  (function () {
    var roll = document.querySelector('.zs-roll'), tr = roll && roll.querySelector('.zs-track');
    if (!tr || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    [].slice.call(tr.children).forEach(function (p) { var c = p.cloneNode(true); c.setAttribute('aria-hidden', 'true'); tr.appendChild(c); });
    var bar = document.createElement('div'), knob = document.createElement('i');
    bar.className = 'zs-bar'; bar.tabIndex = 0;
    bar.setAttribute('role', 'slider'); bar.setAttribute('aria-orientation', 'vertical');
    bar.setAttribute('aria-label', 'Przewiń opis'); bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100');
    bar.appendChild(knob); roll.appendChild(bar);
    var SPEED = 15, pos = 0, last = 0, hold = 0, hover = false, drag = false, seen = true, raf = 0;
    function half() { return tr.offsetHeight / 2 || 1; }
    function wrap(p) { var h = half(); return ((p % h) + h) % h; }
    function draw() {
      var h = half(), r = pos / h;
      tr.style.transform = 'translate3d(0,' + (-pos).toFixed(1) + 'px,0)';
      knob.style.top = (r * (bar.clientHeight - knob.offsetHeight)).toFixed(1) + 'px';
      bar.setAttribute('aria-valuenow', Math.round(r * 100));
    }
    function nudge(p) { pos = wrap(p); hold = performance.now() + 2500; draw(); }
    function tick(now) {
      raf = 0;
      var dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
      if (!hover && !drag && now > hold) { pos = wrap(pos + SPEED * dt); draw(); }
      if (seen) raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } }
    roll.addEventListener('mouseenter', function () { hover = true; });
    roll.addEventListener('mouseleave', function () { hover = false; });
    roll.addEventListener('wheel', function (e) { e.preventDefault(); nudge(pos + e.deltaY * 0.6); }, { passive: false });
    function fromY(y) { var r = bar.getBoundingClientRect(); nudge(Math.max(0, Math.min(0.999, (y - r.top) / r.height)) * half()); }
    bar.addEventListener('pointerdown', function (e) { drag = true; bar.setPointerCapture(e.pointerId); bar.classList.add('on'); fromY(e.clientY); e.preventDefault(); });
    bar.addEventListener('pointermove', function (e) { if (drag) fromY(e.clientY); });
    function up() { drag = false; bar.classList.remove('on'); hold = performance.now() + 2500; }
    bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
    bar.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowUp' || k === 'PageUp') { nudge(pos - (k === 'PageUp' ? 120 : 30)); e.preventDefault(); }
      else if (k === 'ArrowDown' || k === 'PageDown') { nudge(pos + (k === 'PageDown' ? 120 : 30)); e.preventDefault(); }
    });
    // dotyk: przeciąganie palcem po chmurce przewija tekst
    var ty = null;
    roll.addEventListener('touchstart', function (e) { ty = e.touches[0].clientY; }, { passive: true });
    roll.addEventListener('touchmove', function (e) { if (ty === null) return; var y = e.touches[0].clientY; nudge(pos + (ty - y)); ty = y; }, { passive: true });
    roll.addEventListener('touchend', function () { ty = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) start(); }).observe(roll);
    window.addEventListener('resize', function () { pos = wrap(pos); draw(); });
    draw(); start();
  })();

  // Wydajność: animacje w sekcjach poza ekranem są wstrzymane (przeglądarka nie liczy ich w tle)
  if ('IntersectionObserver' in window) {
    var offIo2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('is-off', !e.isIntersecting); });
    }, { rootMargin: '200px 0px' });
    document.querySelectorAll('#app > section, #app section, #app > div[aria-hidden]').forEach(function (s) { offIo2.observe(s); });
  }

  // Pomarańczowa poświata za kursorem
  // Podąża za kursorem w każdej klatce: dogania go w ok. 3-4 klatki (bez opóźnienia z CSS transition).
  var raf = 0, tx = 0, ty = 0, gx = 0, gy = 0, started = false;
  var FOLLOW = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.55;
  function glowStep() {
    gx += (tx - gx) * FOLLOW; gy += (ty - gy) * FOLLOW;
    if (Math.abs(tx - gx) < 0.3 && Math.abs(ty - gy) < 0.3) { gx = tx; gy = ty; raf = 0; }
    else raf = requestAnimationFrame(glowStep);
    glow.style.transform = 'translate3d(' + gx + 'px, ' + gy + 'px, 0)';
  }
  if (glow) app.addEventListener('mousemove', function (ev) {
    tx = ev.clientX; ty = ev.clientY;
    if (!started) { started = true; gx = tx; gy = ty; glow.style.opacity = 1; }
    if (!raf) raf = requestAnimationFrame(glowStep);
  });
})();
