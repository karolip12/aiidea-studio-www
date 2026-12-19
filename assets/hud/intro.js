/* Intro strony: elementy wyłaniają się po kolei z głębi czerni,
   na końcu składa się logo z orbitą. Niżej: sekcje wyłaniają się przy przewijaniu.
   Używa Web Animations API na właściwościach translate/scale/rotate/filter/opacity,
   więc nie koliduje z istniejącymi animacjami CSS (spin, floaty, glow). */
(function () {
  var html = document.documentElement;
  if (!html.classList.contains('ix') || !Element.prototype.animate) { html.classList.remove('ix-wait'); return; }

  var EASE = 'cubic-bezier(.16,1,.3,1)';
  var BACK = 'cubic-bezier(.34,1.56,.64,1)';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };

  function baseFilter(el) {
    var f = getComputedStyle(el).filter;
    return f && f !== 'none' ? f + ' ' : '';
  }
  // Wyłonienie z głębi: małe, rozmyte, ciemne -> pełne
  function deep(el, delay, opt) {
    if (!el) return null;
    opt = opt || {};
    var bf = baseFilter(el), op = +getComputedStyle(el).opacity || 1;
    return el.animate([
      { opacity: 0, scale: String(opt.scale || 0.84), translate: '0 ' + (opt.y == null ? 28 : opt.y) + 'px', filter: bf + 'blur(' + (opt.blur || 14) + 'px) brightness(.25)' },
      { opacity: op, scale: '1', translate: '0 0', filter: (bf + 'blur(0px) brightness(1)') }
    ], { duration: opt.dur || 1100, delay: delay, easing: opt.ease || EASE, fill: 'backwards' });
  }

  // HUD: z głębi czerni prosto w ekran – malutki i czarny punkt, który nadlatuje, rozbłyska i osiada
  function abyss(el, delay) {
    if (!el) return null;
    // tylko opacity + scale (liczone przez kartę graficzną) – bez blur/brightness, żeby przewijanie było płynne
    var op = +getComputedStyle(el).opacity || 1;
    return el.animate([
      { opacity: 0, scale: '.3' },
      { opacity: op, scale: '1.03', offset: 0.75 },
      { opacity: op, scale: '1' }
    ], { duration: 1100, delay: delay, easing: 'cubic-bezier(.2,.75,.3,1)', fill: 'backwards' });
  }
  /* ---------- 1. Intro sekcji startowej ---------- */
  var top = $('#top');
  if (top) {
    var t = 120;
    $$('header nav > div > *').forEach(function (el, i) { deep(el, 60 + i * 60, { y: -10, scale: 0.9, dur: 800 }); });
    var left = top.children[1];
    if (left) [].slice.call(left.children).forEach(function (el) { deep(el, t, {}); t += 190; });

    var orbit = $('.orbit-wrap');
    var backdrop = top.querySelector(':scope > svg');
    if (backdrop) deep(backdrop, t, { scale: 0.6, y: 0, blur: 20, dur: 1600 });
    function playLogo(o) {
      var kids = [].slice.call(orbit.children);
      var ringsDash = kids[0], ringSolid = kids[1], ringSpark1 = kids[2], ringSpark2 = kids[3], center = kids[4];
      // orbity rozkręcają się z głębi
      [ringsDash, ringSolid, ringSpark1, ringSpark2].forEach(function (el, i) {
        if (!el) return;
        el.animate([
          { opacity: 0, scale: '.45', rotate: (i % 2 ? '90deg' : '-120deg'), filter: 'blur(10px)' },
          { opacity: 1, scale: '1', rotate: '0deg', filter: 'blur(0px)' }
        ], { duration: 1500, delay: o + i * 140, easing: EASE, fill: 'backwards' });
      });
      var disc = $('.lg-disc', orbit);
      var lt = o + 420;
      deep(disc, lt, { scale: 0.3, y: 0, blur: 18, dur: 1100 });
      // pierścień logo rysuje się dookoła
      var sweep = $('.lg-sweep', orbit);
      if (sweep) sweep.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1000, delay: lt + 350, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
      // litera A rysuje się kreską, I rośnie od dołu
      var la = $('.lg-a', orbit), li = $('.lg-i', orbit);
      if (la) la.animate([{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 650, delay: lt + 1000, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'backwards' });
      if (li) li.animate([{ scale: '1 0', opacity: 0 }, { scale: '1 1.12', opacity: 1, offset: 0.7 }, { scale: '1 1', opacity: 1 }], { duration: 520, delay: lt + 1450, easing: EASE, fill: 'backwards' });
      // iskra błyska + fala światła
      var sp = $('.lg-spark', orbit);
      var flash = lt + 1850;
      if (sp) sp.animate([
        { opacity: 0, scale: '0', rotate: '-180deg' },
        { opacity: 1, scale: '1.9', rotate: '20deg', offset: 0.55 },
        { opacity: 1, scale: '1', rotate: '0deg' }
      ], { duration: 800, delay: flash, easing: EASE, fill: 'backwards' });
      if (center) {
        var wave = document.createElement('span');
        wave.className = 'lg-wave';
        center.appendChild(wave);
        wave.animate([{ opacity: 0.95, scale: '.55' }, { opacity: 0, scale: '2.1' }], { duration: 1300, delay: flash + 200, easing: 'cubic-bezier(.2,.7,.2,1)' });
        if (disc) disc.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(2.2)', offset: 0.25 }, { filter: 'brightness(1)' }], { duration: 900, delay: flash + 150, easing: 'ease-out' });
      }
      // etykiety usług wylatują ze środka logo na swoje miejsca
      var chips = $$('.chip', orbit);
      var ob = orbit.getBoundingClientRect(), cx = ob.left + ob.width / 2, cy = ob.top + ob.height / 2;
      chips.forEach(function (ch, i) {
        var r = ch.getBoundingClientRect();
        var dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
        ch.animate([
          { opacity: 0, translate: dx + 'px ' + dy + 'px', scale: '.2', filter: 'blur(6px)' },
          { opacity: 1, offset: 0.35 },
          { opacity: 1, translate: '0 0', scale: '1', filter: 'blur(0px)' }
        ], { duration: 1000, delay: flash + 350 + i * 110, easing: BACK, fill: 'backwards' });
      });
      return flash + 350 + chips.length * 110 + 500;
    }
    var fabAt = t + 300;
    if (orbit) {
      // na telefonie logo jest pod tekstem: animacja startuje, gdy logo wjedzie na ekran
      if (!html.classList.contains('hud-waking') && orbit.getBoundingClientRect().top > window.innerHeight * 0.8) {
        orbit.style.opacity = '0';
        var waitLogo = function () {
          if (orbit.getBoundingClientRect().top > window.innerHeight * 0.8) return;
          removeEventListener('scroll', waitLogo);
          orbit.style.opacity = '';
          playLogo(0);
        };
        addEventListener('scroll', waitLogo, { passive: true });
      } else fabAt = Math.max(t + 300, playLogo(0));
    }
    // na koniec pojawia się przycisk Evy
    var fab = $('.eva-fab');
    if (fab) fab.animate([{ opacity: 0, scale: '0', rotate: '-90deg' }, { opacity: 1, scale: '1', rotate: '0deg' }],
      { duration: 700, delay: fabAt, easing: BACK, fill: 'backwards' });
  }
  html.classList.remove('ix-wait');

  /* ---------- 2. Reszta strony: wyłanianie się przy przewijaniu ---------- */
  if (!('IntersectionObserver' in window)) return;
  function visible(el) { return el.getClientRects().length > 0; }
  function units(sec) {
    var out = [];
    [].forEach.call(sec.children, function (ch) {
      if (/^(STYLE|SCRIPT|INPUT)$/.test(ch.tagName) || !visible(ch)) return;
      var cs = getComputedStyle(ch);
      var kids = [].filter.call(ch.children, visible);
      if ((cs.display === 'grid' || cs.display === 'flex') && kids.length >= 3 && ch.offsetHeight > 200) out.push.apply(out, kids);
      else out.push(ch);
    });
    return out;
  }
  var all = [];
  $$('section').forEach(function (sec) { if (sec.id !== 'top') all.push.apply(all, units(sec)); });
  var foot = $('.site-foot');
  if (foot) $$('.sf-grid > *, .sf-bot', foot).forEach(function (el) { all.push(el); });
  $$('#app > div[aria-hidden="true"]:not(.cglow), .rv-main > div[aria-hidden="true"]').forEach(function (el) { all.push(el); });

  all.forEach(function (el) { el.style.opacity = "0"; });

  // Sprawdzanie przy przewijaniu (działa też tam, gdzie IntersectionObserver bywa wstrzymany)
  var pending = all.slice(), last = 0, timer = 0;
  function check() {
    last = Date.now(); timer = 0;
    var vh = window.innerHeight, batch = [];
    pending = pending.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.92) { if (r.bottom > 0) batch.push(el); else el.style.opacity = ""; return false; }
      return true;
    });
    batch.sort(function (a, b) {
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return (ra.top - rb.top) || (ra.left - rb.left);
    });
    batch.forEach(function (el, i) {
      el.style.opacity = "";
      abyss(el, Math.min(i * 80, 480));
    });
    if (!pending.length) { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); }
  }
  function onScroll() {
    var wait = 80 - (Date.now() - last);
    if (wait <= 0) check(); else if (!timer) timer = setTimeout(check, wait);
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  addEventListener("load", check);
  // ukryte panele (np. zakładki usług) pokazują się od razu po przełączeniu
  document.addEventListener("change", function () { setTimeout(check, 0); });
  check();
})();
