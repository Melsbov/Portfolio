const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

// Active nav link (pages can override with <body data-nav="projecten.html">)
const here = document.body.dataset.nav || location.pathname.split('/').pop() || 'index.html';
$$('.nav a').forEach(a => a.getAttribute('href') === here && a.setAttribute('aria-current', 'page'));

// Page transition. The label shows the name of the page you arrive on / go to.
const wipe = $('.wipe');
if (wipe && !rm) {
  const label = wipe.firstElementChild;
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    wipe.className = 'wipe'; wipe.style.animation = 'none'; wipe.offsetWidth; wipe.style.animation = '';
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || a.target || a.hasAttribute('download') || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (!/^(https?|file):$/.test(a.protocol) || a.pathname === location.pathname) return;
    e.preventDefault();
    label.textContent = a.dataset.title || a.textContent.trim();
    wipe.classList.add('cover');
    setTimeout(() => (location.href = a.href), 430);
  });
}

// Scroll reveal for images (once)
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  $$('.rv').forEach(el => io.observe(el));
} else $$('.rv').forEach(el => el.classList.add('in'));

// Hero: layers drift at different depths with the cursor (data-d = strength in px).
// Idle or on touch: slow drift on its own. Pauses when the hero is off screen.
const hero = $('.hero');
if (hero && !rm) {
  const items = $$('[data-d]');
  let mx = 0, my = 0, tx = 0, ty = 0, last = -9999, on = true, run = false;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; last = performance.now();
  });
  const frame = t => {
    if (t - last > 2500) { tx = .6 * Math.sin(t / 2300); ty = .4 * Math.cos(t / 2900); }
    mx += (tx - mx) * .06; my += (ty - my) * .06;
    const k = Math.min(1, innerWidth / 900);
    items.forEach(el => { const d = +el.dataset.d * k; el.style.translate = `${mx * d}px ${my * d}px`; });
    if (on) requestAnimationFrame(frame); else run = false;
  };
  new IntersectionObserver(([e]) => {
    on = e.isIntersecting;
    if (on && !run) { run = true; requestAnimationFrame(frame); }
  }).observe(hero);
}

// Zoek alle elementen op de pagina met de class 'jaren-teller'
const tellers = document.querySelectorAll(".jaren-teller");
const vandaag = new Date();

tellers.forEach((teller) => {
  // Haal de datum uit het data-startdatum attribuut (bijv. "2014-11-12")
  const datumTekst = teller.getAttribute("data-startdatum");
  if (!datumTekst) return;

  // Splits de tekst in jaar, maand en dag
  const [jaar, maand, dag] = datumTekst.split("-").map(Number);
  const startDatum = new Date(jaar, maand - 1, dag);

  // Bereken het verschil in jaren
  let jaren = vandaag.getFullYear() - startDatum.getFullYear();
  const maandVerschil = vandaag.getMonth() - startDatum.getMonth();

  if (maandVerschil < 0 || (maandVerschil === 0 && vandaag.getDate() < startDatum.getDate())) {
    jaren--;
  }

  // Zet het resultaat in de HTML
  teller.textContent = jaren;
});

