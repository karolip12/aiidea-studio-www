// Delikatne dźwięki interfejsu (Web Audio API, bez plików audio).
// Przeglądarki odblokowują dźwięk dopiero po pierwszym kliknięciu na stronie,
// więc dźwięki najechania zaczynają grać od pierwszej interakcji.
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  var SELECTOR = 'button, a.btn, a.card, label.tab, nav a, .hide-sm';
  var STORE_KEY = 'aiidea-sound';
  var ctx = null, master = null;
  var muted = localStorage.getItem(STORE_KEY) === 'off';
  var lastHover = 0;

  function ensureCtx() {
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      // Lekki filtr dolnoprzepustowy = miękkie, nieostre brzmienie
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 3200;
      master.connect(lp).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // Pojedynczy ton z szybkim atakiem i wygaszaniem
  function tone(freq, start, dur, vol, type, endFreq) {
    var t = ctx.currentTime + start;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playHover() {
    if (muted || !ctx || ctx.state !== 'running') return;
    var now = performance.now();
    if (now - lastHover < 70) return; // bez "trzeszczenia" przy szybkim przesuwaniu
    lastHover = now;
    tone(1320, 0, 0.07, 0.035, 'sine', 1480);
  }

  function playClick() {
    if (muted) return;
    ensureCtx();
    // Miękkie, dwutonowe "plum" w górę
    tone(660, 0, 0.12, 0.07, 'triangle', 620);
    tone(990, 0.045, 0.16, 0.05, 'sine', 940);
  }

  // Najechanie: raz przy wejściu kursora na element
  var canHover = window.matchMedia('(hover: hover)').matches;
  if (canHover) {
    document.addEventListener('mouseover', function (e) {
      var el = e.target.closest(SELECTOR);
      if (!el) return;
      if (e.relatedTarget && el.contains(e.relatedTarget)) return;
      playHover();
    });
  }

  // Kliknięcie
  document.addEventListener('click', function (e) {
    if (e.target.closest(SELECTOR)) playClick();
    else ensureCtx(); // pierwsze kliknięcie gdziekolwiek odblokowuje dźwięk
  }, true);

  // Przycisk wyciszania
  var btn = document.getElementById('sound-btn');
  function renderBtn() {
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(!muted));
    btn.setAttribute('aria-label', muted ? 'Włącz dźwięki' : 'Wycisz dźwięki');
    btn.classList.toggle('muted', muted);
  }
  if (btn) {
    btn.addEventListener('click', function () {
      muted = !muted;
      localStorage.setItem(STORE_KEY, muted ? 'off' : 'on');
      renderBtn();
      if (!muted) playClick();
    });
  }
  renderBtn();
})();
