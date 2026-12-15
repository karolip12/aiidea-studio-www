/* Przyciski nad czatem (Kalkulator, Raport) i okna z modułami przeniesionymi ze strony głównej */
(function () {
  var doc = document, dock = doc.getElementById('dock');
  if (!dock) return;
  var app = doc.getElementById('app');
  // przyciski żyją poza #app (w HUD #app ma własną warstwę pod efektami), więc język kopiujemy z #app
  doc.body.appendChild(dock);
  function syncLang() { dock.className = 'dock lang-' + lang(); }
  syncLang();
  if (app && window.MutationObserver) new MutationObserver(syncLang).observe(app, { attributes: true, attributeFilter: ['class'] });
  var CLOSE = { pl: 'Zamknij', sv: 'Stäng', en: 'Close' };
  // stare odnośniki do sekcji (#kalkulator, #raport) otwierają teraz okna
  var BY_HASH = { '#kalkulator': 'dm-kalk', '#raport': 'dm-raport' };
  var open = null, opener = null;

  function lang() { var m = /lang-(pl|sv|en)/.exec(app ? app.className : ''); return m ? m[1] : 'pl'; }

  function show(id, from) {
    var m = doc.getElementById(id);
    if (!m) return;
    if (open && open !== m) hide(true);
    opener = from || doc.activeElement;
    m.hidden = false;
    m.scrollTop = 0;
    open = m;
    var x = m.querySelector('.dm-x');
    x.setAttribute('aria-label', CLOSE[lang()]);
    [].forEach.call(dock.querySelectorAll('.dock-b'), function (b) { b.classList.toggle('on', b.getAttribute('data-dm') === id); });
    doc.documentElement.classList.add('dm-on');
    x.focus({ preventScroll: true });
  }

  function hide(silent) {
    if (!open) return;
    open.hidden = true;
    open = null;
    [].forEach.call(dock.querySelectorAll('.dock-b'), function (b) { b.classList.remove('on'); });
    doc.documentElement.classList.remove('dm-on');
    if (!silent && opener && opener.focus) opener.focus({ preventScroll: true });
    opener = null;
  }

  dock.addEventListener('click', function (e) {
    var b = e.target.closest('.dock-b');
    if (!b) return;
    var id = b.getAttribute('data-dm');
    if (open && open.id === id) hide(); else show(id, b);
  });

  doc.addEventListener('click', function (e) {
    var t = e.target;
    var a = t.closest && t.closest('a[href]');
    if (a) {
      var href = a.getAttribute('href');
      if (BY_HASH[href]) { e.preventDefault(); show(BY_HASH[href], a); return; }
    }
    if (!open) return;
    // klik w tło albo w ×, a także przejście do czatu (np. „Omówmy Twój wynik”) zamyka okno
    if (t === open || (t.closest && t.closest('[data-dm-close]'))) { hide(); return; }
    if (t.closest && t.closest('[data-eva]') && open.contains(t)) hide(true);
  });

  doc.addEventListener('keydown', function (e) {
    if (!open) return;
    if (e.key === 'Escape') { hide(); return; }
    if (e.key !== 'Tab') return;
    // fokus zostaje w otwartym oknie
    var f = [].filter.call(open.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])'), function (n) { return n.offsetParent !== null && !n.disabled; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  window.aiDock = { open: function (hash) { if (BY_HASH[hash]) { show(BY_HASH[hash]); return true; } return false; }, close: hide };
})();
