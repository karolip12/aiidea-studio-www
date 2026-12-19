/* Raport i Kalkulator mają własne podstrony (raport.html, kalkulator.html) – linki w menu „Jak pracujemy”.
   Stare odnośniki do sekcji (#kalkulator, #raport) i akcje Evy przekierowują na te podstrony. */
(function () {
  var doc = document;
  var PAGE = { '#kalkulator': 'kalkulator.html', '#raport': 'raport.html' };
  function go(hash) {
    var here = doc.querySelector(hash);
    if (here) { here.scrollIntoView({ behavior: 'smooth', block: 'start' }); return true; }
    location.href = PAGE[hash];
    return true;
  }
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (PAGE[href]) { e.preventDefault(); go(href); }
  });
  window.aiDock = { open: function (hash) { return PAGE[hash] ? go(hash) : false; }, close: function () {} };
})();
