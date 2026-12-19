// Kalkulator oszczędności + okienko z opiniami Google (po lewej stronie podczas przewijania).
(function () {
  var app = document.getElementById('app');
  function lang() {
    var m = app && /lang-(pl|sv|en)/.exec(app.className);
    return m ? m[1] : 'pl';
  }
  var LOC = { pl: 'pl-PL', sv: 'sv-SE', en: 'en-IE' };
  var onLang = [];
  if (app && window.MutationObserver) {
    new MutationObserver(function () { onLang.forEach(function (f) { f(); }); })
      .observe(app, { attributes: true, attributeFilter: ['class'] });
  }

  // ---------- Kalkulator oszczędności ----------
  var calc = document.getElementById('kalkulator');
  if (calc) {
    var CUR = { pl: { c: 'PLN', d: 60, u: 'zł / h' }, sv: { c: 'SEK', d: 300, u: 'kr / h' }, en: { c: 'EUR', d: 35, u: '€ / h' } };
    var WEEKS = 4.33;
    var rate = document.getElementById('calc-rate');
    var curEl = calc.querySelector('.calc-cur');
    var ranges = calc.querySelectorAll('input[type=range]');
    var rateTouched = false;
    var num = function (n, d) { return n.toLocaleString(LOC[lang()], { maximumFractionDigits: d || 0 }); };
    var money = function (n) {
      return n.toLocaleString(LOC[lang()], { style: 'currency', currency: CUR[lang()].c, maximumFractionDigits: 0 });
    };
    function setRateDefault() {
      if (!rateTouched) rate.value = CUR[lang()].d;
      curEl.textContent = CUR[lang()].u;
    }
    function fill(r) {
      var p = (r.value - r.min) / (r.max - r.min) * 100;
      r.style.setProperty('--p', p + '%');
    }
    function update() {
      var week = 0;
      ranges.forEach(function (r) {
        week += (+r.value) * (+r.getAttribute('data-share'));
        calc.querySelector('[data-o="' + r.getAttribute('data-k') + '"]').textContent = r.value + ' h';
        fill(r);
      });
      week = Math.round(week * 2) / 2;
      var month = week * WEEKS, h = Math.max(0, +rate.value || 0);
      calc.querySelector('[data-r=week]').textContent = num(week, 1);
      calc.querySelector('[data-r=month]').textContent = num(Math.round(month)) + ' h';
      calc.querySelector('[data-r=mval]').textContent = money(Math.round(month * h));
      calc.querySelector('[data-r=yval]').textContent = money(Math.round(month * h * 12));
    }
    ranges.forEach(function (r) { r.addEventListener('input', update); });
    rate.addEventListener('input', function () { rateTouched = true; update(); });
    onLang.push(function () { setRateDefault(); update(); });
    setRateDefault();
    update();
  }

  // ---------- Opinie Google ----------
  var data = window.AIIDEA_REVIEWS || {};
  var items = (data.items || []).filter(function (r) { return r && r.text; });
  if (!items.length) return;

  var TXT = {
    pl: { ex: 'PRZYKŁADOWE OPINIE · podgląd wyglądu', title: 'Opinie w Google', see: 'Zobacz w Google', min: 'Zwiń opinie', max: 'Pokaż opinie', n: function (c) { return c === 1 ? 'opinia' : (c % 10 >= 2 && c % 10 <= 4 && (c % 100 < 10 || c % 100 >= 20)) ? 'opinie' : 'opinii'; } },
    sv: { ex: 'EXEMPEL PÅ OMDÖMEN · förhandsvisning', title: 'Omdömen på Google', see: 'Visa på Google', min: 'Minimera omdömen', max: 'Visa omdömen', n: function (c) { return c === 1 ? 'omdöme' : 'omdömen'; } },
    en: { ex: 'SAMPLE REVIEWS · layout preview', title: 'Google reviews', see: 'View on Google', min: 'Minimise reviews', max: 'Show reviews', n: function (c) { return c === 1 ? 'review' : 'reviews'; } }
  };
  var G = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2.1-1.9 3.3-4.8 3.3-8.1z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z"/></svg>';
  var avg = items.reduce(function (a, r) { return a + (+r.rating || 5); }, 0) / items.length;
  function stars(v) {
    var out = '';
    for (var i = 1; i <= 5; i++) out += '<i class="' + (v >= i - 0.25 ? 'on' : '') + '">★</i>';
    return '<span class="rv-stars" aria-hidden="true">' + out + '</span>';
  }

  var KEY = 'aiidea-rv-min';
  var root = document.createElement('div');
  root.className = 'rv';
  // Miejsce w układzie strony (od sekcji „Za sterami”): okienko przykleja się w lewej kolumnie i niczego nie zasłania
  var slot = document.getElementById('rv-slot');
  var zone = document.getElementById('rv-zone');
  // opinie pokazujemy tylko tam, gdzie strona ma na nie miejsce (podstrona Portfolio) – bez pływającego okienka
  if (!slot) return;
  root.innerHTML =
    '<button type="button" class="rv-pill">' + G + stars(avg) + '<b class="rv-avg-n"></b></button>' +
    '<div class="rv-card">' +
      '<div class="rv-head">' + G + '<div class="rv-ht"><b class="rv-title"></b><span>' + stars(avg) + ' <b class="rv-avg-n"></b> · <span class="rv-count"></span></span></div>' +
      '<button type="button" class="rv-min">–</button></div>' +
      '<p class="rv-ex" hidden></p>' +
      '<div class="rv-body"><div class="rv-slide"></div></div>' +
      '<div class="rv-foot"><span class="rv-dots"></span><a class="rv-link" target="_blank" rel="noopener"></a></div>' +
    '</div>';
  if (slot) {
    slot.appendChild(root);
    root.classList.add('rv-in-slot');
    if (zone) zone.classList.add('has-rv');
  } else document.body.appendChild(root);

  var slide = root.querySelector('.rv-slide'), dots = root.querySelector('.rv-dots'), link = root.querySelector('.rv-link');
  var idx = 0, timer = null, paused = false;
  var minimized = false;
  try { minimized = sessionStorage.getItem(KEY) === '1' || (sessionStorage.getItem(KEY) === null && window.matchMedia('(max-width: 820px)').matches); } catch (e) {}

  function show(i) {
    idx = (i + items.length) % items.length;
    var r = items[idx];
    slide.classList.remove('in');
    slide.innerHTML = stars(+r.rating || 5) + '<p class="rv-text"></p><p class="rv-meta"></p>';
    slide.querySelector('.rv-text').textContent = '„' + r.text + '”';
    slide.querySelector('.rv-meta').textContent = [r.name, r.date].filter(Boolean).join(' · ');
    void slide.offsetWidth;
    slide.classList.add('in');
    [].forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === idx); });
  }
  items.forEach(function (_, k) {
    var d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', String(k + 1));
    d.addEventListener('click', function () { show(k); restart(); });
    dots.appendChild(d);
  });
  if (items.length < 2) dots.style.display = 'none';
  function restart() {
    clearInterval(timer);
    if (items.length > 1) timer = setInterval(function () { if (!paused) show(idx + 1); }, 7000);
  }
  root.addEventListener('mouseenter', function () { paused = true; });
  root.addEventListener('mouseleave', function () { paused = false; });

  function labels() {
    var t = TXT[lang()], avgTxt = avg.toLocaleString(LOC[lang()], { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    root.setAttribute('aria-label', t.title);
    root.querySelector('.rv-title').textContent = t.title;
    root.querySelectorAll('.rv-avg-n').forEach(function (n) { n.textContent = avgTxt; });
    root.querySelector('.rv-count').textContent = items.length + ' ' + t.n(items.length);
    root.querySelector('.rv-min').setAttribute('aria-label', t.min);
    root.querySelector('.rv-pill').setAttribute('aria-label', t.max + ' (' + avgTxt + ')');
    if (data.googleUrl) { link.href = data.googleUrl; link.textContent = t.see + ' →'; } else link.style.display = 'none';
    var ex = root.querySelector('.rv-ex');
    ex.hidden = !data.example;
    ex.textContent = t.ex;
    root.classList.toggle('rv-light', !slot && /\blight\b/.test(app ? app.className : ''));
  }
  function setMin(on) {
    if (slot) on = false;
    minimized = on;
    root.classList.toggle('rv-mini', on);
    try { sessionStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
  }
  root.querySelector('.rv-min').addEventListener('click', function () { setMin(true); });
  root.querySelector('.rv-pill').addEventListener('click', function () { setMin(false); });

  // Pokazuj okienko dopiero po przewinięciu poza pierwszy ekran
  function onScroll() {
    if (slot) {
      // Wyłania się, gdy użytkownik dojedzie do sekcji „Za sterami”, i chowa po powrocie wyżej
      var r = zone.getBoundingClientRect();
      root.classList.toggle('rv-show', r.top < window.innerHeight * 0.55 && r.bottom > 120);
      return;
    }
    root.classList.toggle('rv-on', window.scrollY > Math.min(600, window.innerHeight * 0.6)); }
  window.addEventListener('scroll', onScroll, { passive: true });

  onLang.push(labels);
  labels();
  setMin(minimized);
  show(0);
  restart();
  onScroll();
})();

/* Linki do zwiniętych paneli (np. #faq) najpierw je rozwijają */
(function () {
  function openFold(hash) {
    var el = hash && /^#[\w-]+$/.test(hash) && document.getElementById(hash.slice(1));
    if (el && el.tagName === 'DETAILS') el.open = true;
  }
  window.aiideaOpenFold = openFold;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) openFold(a.getAttribute('href'));
  }, true);
  window.addEventListener('hashchange', function () { openFold(location.hash); });
})();
