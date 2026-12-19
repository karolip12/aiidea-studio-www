// Generuje stronę główną w stylu holograficznego HUD-a (index.html + assets/hud/*).
// Źródłem jest wersja klasyczna: klasyczna.html (druga wersja strony, edytuj treść TUTAJ), assets/css/style.css, assets/js/*.js.
// Uruchom po każdej zmianie treści:  node tools/build-hud.mjs
// Pliki pisane ręcznie (nie są nadpisywane): assets/hud/hud-theme.css, assets/hud/hud-fx.js
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rd = (p) => readFileSync(join(root, p), 'utf8');
const wr = (p, s) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), s, 'utf8'); };

// Ciepła paleta (pomarańcz + grafit) -> zimna paleta HUD (cyjan + granat)
const HEX = {
  '#ff6a00': '#22d3ff', '#ff8a33': '#6ee7ff', '#ffb27a': '#b5f2ff', '#ffb066': '#a5eeff',
  '#c94f00': '#0891b2', '#8f3800': '#0e5a74', '#5a2a00': '#083344', '#5a2d08': '#0a3a4f',
  '#2a1606': '#062030', '#1d1208': '#04161f', '#3a2a1c': '#0c2d3d', '#2a2400': '#06222c',
  '#fff1e6': '#e6fbff', '#ffe6d3': '#d0f6ff',
  '#0b0b0b': '#01070d', '#111': '#030d16', '#121212': '#041320', '#141414': '#051421',
  '#161616': '#061a29', '#1a1a1a': '#071d2c', '#1c1c1c': '#081f2e', '#1d1d1d': '#081f2e',
  '#1e1e1e': '#08202f', '#1f1f1f': '#08202f', '#202020': '#0a2536', '#222': '#0a2536',
  '#232323': '#0a2536', '#242424': '#0b2739', '#262626': '#0e3247', '#2a2a2a': '#10394f',
  '#2e2e2e': '#124058', '#333': '#154a63', '#3a3a3a': '#19526e', '#4a4a4a': '#22617f',
  '#4a443c': '#22617f',
  '#f5f1ea': '#e8f8ff', '#e6e0d6': '#cfeefc', '#ece5da': '#d6f1fc', '#cfc8bd': '#a3c9db',
  '#a8a196': '#7fa9bd', '#8d877d': '#63899d', '#8a847a': '#63899d', '#77716a': '#4f7487',
  '#6b655c': '#4f7487',
  '#f6f2ec': '#eef8fc', '#e6dccd': '#d5e8f0', '#f3ede3': '#e8f3f8',
};

// Paleta: 'orange' = kolory marki ze zwykłej strony (bez zmian), 'cyan' = zimny błękit HUD
const PALETTE = 'orange';
function recolor(s) {
  if (PALETTE === 'orange') return s;
  return s
    .replace(/#[0-9a-fA-F]{3,8}\b/g, (m) => HEX[m.toLowerCase()] || m)
    .replace(/255\s*,\s*106\s*,\s*0\b/g, '34,211,255')
    .replace(/(rgba?\(\s*)11\s*,\s*11\s*,\s*11\b/g, '$11,7,13')
    .replace(/(rgba?\(\s*)18\s*,\s*18\s*,\s*18\b/g, '$13,16,26')
    .replace(/(rgba?\(\s*)60\s*,\s*40\s*,\s*10\b/g, '$10,40,60');
}

// CSS i kursory
wr('assets/hud/style.css', recolor(rd('assets/css/style.css')).replace(/\.\.\/img\/(cursor(?:-hand)?\.svg)/g, '$1'));
for (const c of ['cursor.svg', 'cursor-hand.svg']) wr('assets/hud/' + c, recolor(rd('assets/img/' + c)));

// Skrypty
const JS = ['widgets.js', 'main.js', 'sounds.js', 'eva.js', 'dock.js', 'extras.js', 'intro.js'];
for (const f of JS) {
  let s = recolor(rd('assets/js/' + f));
  if (f === 'intro.js') {
    // podczas budzenia strony z głębi (#app ma transform) pomiar położenia logo jest mylący
    const from = "if (orbit.getBoundingClientRect().top > window.innerHeight * 0.8) {";
    if (!s.includes(from)) throw new Error('intro.js: nie znaleziono testu położenia logo');
    s = s.replace(from, "if (!html.classList.contains('hud-waking') && orbit.getBoundingClientRect().top > window.innerHeight * 0.8) {");
    // przy przewijaniu każdy element wylatuje z głębi czerni prosto w ekran
    const anchor = '  /* ---------- 1. Intro sekcji startowej ---------- */';
    const reveal = "deep(el, Math.min(i * 90, 650), el.classList.contains('ben-frame') ? { scale: 0.7, y: 80, blur: 24, dur: 1500 } : { dur: 1000 });";
    if (!s.includes(anchor) || !s.includes(reveal)) throw new Error('intro.js: nie znaleziono miejsca na efekt z głębi');
    s = s.replace(anchor, `  // HUD: z głębi czerni prosto w ekran – malutki i czarny punkt, który nadlatuje, rozbłyska i osiada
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
` + anchor);
    s = s.replace(reveal, 'abyss(el, Math.min(i * 80, 480));');
    // logo z orbitą jest w HUD przeniesione z sekcji startowej do przypiętego tła (#hud-hero-bg)
    const orbitSel = "var orbit = $('.orbit-wrap', top);";
    if (!s.includes(orbitSel)) throw new Error('intro.js: nie znaleziono wyboru .orbit-wrap');
    s = s.replace(orbitSel, "var orbit = $('.orbit-wrap');");
    // strona wylatuje ze środka logo w tle, więc logo składa się od razu (a nie po tekstach)
    const play = 'else fabAt = playLogo(t + 150);';
    if (!s.includes(play)) throw new Error('intro.js: nie znaleziono startu logo');
    s = s.replace(play, 'else fabAt = Math.max(t + 300, playLogo(0));');
  }
  wr('assets/hud/' + f, s);
}
wr('assets/hud/opinie.js', rd('assets/data/opinie.js'));

// HTML
let html = recolor(rd('klasyczna.html'));
html = html
  .replace('<link rel="stylesheet" href="assets/css/style.css">',
    '<link rel="stylesheet" href="assets/hud/style.css">\n<link rel="stylesheet" href="assets/hud/hud-theme.css">')
    .replace('<meta name="theme-color" content="#01070d">', '<meta name="theme-color" content="#01070d">')
  .replace('<script src="assets/data/opinie.js"></script>', '<script src="assets/hud/opinie.js"></script>')
  // intro.js startuje dopiero po sekwencji rozruchu HUD (ładuje go hud-fx.js)
  .replace('<script src="assets/js/intro.js"></script>', '<script src="assets/hud/hud-fx.js" data-intro="assets/hud/intro.js"></script>')
  .replace(/<script src="assets\/js\/([\w-]+\.js)"><\/script>/g, '<script src="assets/hud/$1"></script>')
  .replace('<body>', '<body class="hud">')
  // czarny ekran startowy od pierwszej klatki (?boot=0 pomija; zabezpieczenie: odkryj po 9 s)
  .replace('</head>', '<script>(function(){var d=document.documentElement;if(/[?&]boot=0\\b/.test(location.search)||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))return;d.classList.add("hud-boot");setTimeout(function(){d.classList.remove("hud-boot")},9000)})();</script>\n</head>');

// Teksty, które w wersji HUD są inne niż na zwykłej stronie
const TEXTS = []; // treść jest wspólna z wersją klasyczną (klasyczna.html)
// przełącznik wersji w stopce: z HUD do wersji klasycznej
TEXTS.push(['<a href="./" class="sf-ver"><span class="L pl">Wersja HUD</span><span class="L sv">HUD-version</span><span class="L en">HUD version</span></a>',
  '<a href="klasyczna.html" class="sf-ver"><span class="L pl">Wersja klasyczna</span><span class="L sv">Klassisk version</span><span class="L en">Classic version</span></a>']);
for (const [from, to] of TEXTS) {
  if (!html.includes(from)) throw new Error('Nie znaleziono tekstu do podmiany: ' + from.slice(0, 40));
  html = html.replace(from, to);
}

for (const must of ['assets/hud/hud-theme.css', 'assets/hud/hud-fx.js', 'class="hud"', 'assets/hud/main.js']) {
  if (!html.includes(must)) throw new Error('Nie udało się podmienić: ' + must);
}
wr('index.html', html);
// stary adres hud.html przekierowuje na stronę główną (linki, które już poszły w świat, dalej działają)
wr('hud.html', '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>AIidea Studio</title><meta name="robots" content="noindex"><link rel="canonical" href="https://aiideastudio.com/"><meta http-equiv="refresh" content="0; url=./"><script>location.replace("./" + location.search + location.hash)</script></head><body><a href="./">AIidea Studio</a></body></html>\n');
console.log('OK: index.html (HUD) + hud.html (przekierowanie) + assets/hud/ wygenerowane');
