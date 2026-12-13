(function () {
  // Zawsze startuj od samej góry strony (z widocznym menu)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  function toTop() {
    var html = document.documentElement;
    var prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    html.style.scrollBehavior = prev;
  }
  toTop();
  window.addEventListener('load', toTop);
  window.addEventListener('pageshow', function (e) { if (e.persisted) toTop(); });

  var app = document.getElementById('app');
  var glow = document.getElementById('glow');
  var about = document.getElementById('about');
  var state = { lang: 'pl', light: false, about: false, ben: 1 };
  var timer = null;

  function renderRoot() {
    app.className = 'lang-' + state.lang + (state.light ? ' light' : '');
    document.documentElement.lang = state.lang;
  }

  // Język
  document.querySelectorAll('[data-lang]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.lang = btn.getAttribute('data-lang');
      document.querySelectorAll('[data-lang]').forEach(function (b) {
        b.classList.toggle('on', b === btn);
      });
      renderRoot();
    });
  });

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
    document.querySelectorAll('[data-panel]').forEach(function (p) {
      p.classList.toggle('on', +p.getAttribute('data-panel') === n);
    });
  }
  function startTimer() {
    clearInterval(timer);
    timer = setInterval(function () { showBen(state.ben % 3 + 1); }, 15000);
  }
  document.querySelectorAll('[data-ben]').forEach(function (t) {
    t.addEventListener('click', function () {
      showBen(+t.getAttribute('data-ben'));
      startTimer();
    });
  });
  startTimer();

  // Pomarańczowa poświata za kursorem
  var raf = 0, mx = -600, my = -600;
  app.addEventListener('mousemove', function (ev) {
    mx = ev.clientX; my = ev.clientY;
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      glow.style.transform = 'translate(' + mx + 'px, ' + my + 'px)';
      glow.style.opacity = 1;
    });
  });
})();
