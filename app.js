/* White Programming — app.js
   Lingua IT/EN, menu mobile, animazioni allo scroll, tilt delle card e
   collegamento con la scena 3D (scena.js caricata in modo dinamico). */

const radice = document.documentElement;
const corpo = document.body;

const canvas = document.getElementById('scena3d');
const loader = document.getElementById('loader');
const titoloHero = document.querySelector('.titolo-hero');
const menu = document.querySelector('.menu');
const hamburger = document.querySelector('.hamburger');
const pulsanteLingua = document.querySelector('.lingua');
const passi = document.querySelector('.passi');
const sezioneMetodo = document.getElementById('metodo');
const lineaMetodo = document.querySelector('.linea');

const mediaRiduciMovimento = typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : { matches: false };
const mediaTocco = typeof window.matchMedia === 'function'
  ? window.matchMedia('(hover: none), (pointer: coarse)')
  : { matches: false };

let moduloScena = null;
let linguaCorrente = 'it';
let avanzamentoPagina = 0;
let frameScroll = 0;
let loaderChiuso = false;
let indiceEvidenziato = -1;

/* ------------------------------- scena ------------------------------- */

function chiamaScena(nome, ...argomenti) {
  if (!moduloScena || typeof moduloScena[nome] !== 'function') return;
  try {
    moduloScena[nome](...argomenti);
  } catch (errore) {
    /* la scena non deve mai bloccare la pagina */
  }
}

/* ------------------------------- loader ------------------------------- */

function nascondiLoader() {
  if (loaderChiuso || !loader) return;
  loaderChiuso = true;
  loader.classList.add('nascosto');
}

/* ------------------------------- lingua ------------------------------- */

function linguaSalvata() {
  try {
    const valore = window.localStorage.getItem('wp-lingua');
    if (valore === 'it' || valore === 'en') return valore;
  } catch (errore) {
    /* localStorage non disponibile */
  }
  return 'it';
}

function testoPerLingua(elemento) {
  const attributo = linguaCorrente === 'en' ? 'data-en' : 'data-it';
  const alternativa = linguaCorrente === 'en' ? 'data-it' : 'data-en';
  const testo = elemento.getAttribute(attributo);
  if (testo !== null && testo !== '') return testo;
  return elemento.getAttribute(alternativa);
}

function spezzaTitolo(elemento) {
  const testo = (elemento.textContent || '').replace(/\s+/g, ' ').trim();
  elemento.textContent = '';

  const frammento = document.createDocumentFragment();
  const parole = testo ? testo.split(' ') : [];
  let indice = 0;

  parole.forEach((parola, posizione) => {
    if (posizione > 0) frammento.appendChild(document.createTextNode(' '));

    const gruppo = document.createElement('span');
    gruppo.className = 'parola';
    gruppo.setAttribute('aria-hidden', 'true');

    for (const carattere of parola) {
      const lettera = document.createElement('span');
      lettera.className = 'lettera';
      lettera.style.setProperty('--i', String(indice));
      lettera.setAttribute('aria-hidden', 'true');
      lettera.textContent = carattere;
      gruppo.appendChild(lettera);
      indice += 1;
    }

    frammento.appendChild(gruppo);
  });

  elemento.appendChild(frammento);
  elemento.setAttribute('aria-label', testo);
}

function applicaLingua(lingua) {
  linguaCorrente = lingua === 'en' ? 'en' : 'it';
  radice.lang = linguaCorrente;

  try {
    window.localStorage.setItem('wp-lingua', linguaCorrente);
  } catch (errore) {
    /* niente da fare */
  }

  document.querySelectorAll('[data-it][data-en]').forEach((elemento) => {
    const testo = testoPerLingua(elemento);
    if (testo === null) return;

    const tag = elemento.tagName;

    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      elemento.setAttribute('placeholder', testo);
    } else if (tag === 'IMG') {
      elemento.setAttribute('alt', testo);
    } else if (tag === 'META') {
      elemento.setAttribute('content', testo);
    } else if (elemento.hasAttribute('data-html')) {
      elemento.innerHTML = testo;
    } else {
      elemento.textContent = testo;
    }
  });

  if (titoloHero) spezzaTitolo(titoloHero);

  document.querySelectorAll('.lingua [data-l]').forEach((sigla) => {
    const attiva = sigla.getAttribute('data-l') === linguaCorrente;
    sigla.classList.toggle('attivo', attiva);
    if (attiva) sigla.setAttribute('aria-current', 'true');
    else sigla.removeAttribute('aria-current');
  });

  if (pulsanteLingua) {
    pulsanteLingua.setAttribute(
      'aria-label',
      linguaCorrente === 'en' ? 'Switch language (IT / EN)' : 'Cambia lingua (IT / EN)'
    );
  }
}

if (pulsanteLingua) {
  pulsanteLingua.addEventListener('click', () => {
    applicaLingua(linguaCorrente === 'it' ? 'en' : 'it');
  });
}

/* -------------------------------- menu -------------------------------- */

function impostaMenu(apri) {
  if (!menu || !hamburger) return;
  menu.classList.toggle('aperto', !!apri);
  hamburger.setAttribute('aria-expanded', apri ? 'true' : 'false');
}

if (menu && hamburger) {
  hamburger.addEventListener('click', (evento) => {
    evento.stopPropagation();
    impostaMenu(!menu.classList.contains('aperto'));
  });

  menu.addEventListener('click', (evento) => {
    const bersaglio = evento.target instanceof Element ? evento.target : null;
    if (bersaglio && bersaglio.closest('a')) impostaMenu(false);
  });

  document.addEventListener('click', (evento) => {
    if (!menu.classList.contains('aperto')) return;
    if (menu.contains(evento.target) || hamburger.contains(evento.target)) return;
    impostaMenu(false);
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') impostaMenu(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) impostaMenu(false);
  });
}

/* ----------------------------- card servizi ----------------------------- */

const schedeServizio = document.querySelectorAll('.card.servizio');

schedeServizio.forEach((scheda) => {
  const valoreIndice = Number.parseInt(scheda.getAttribute('data-indice') || '0', 10);
  const indice = Number.isFinite(valoreIndice) ? valoreIndice : 0;

  const accendi = () => {
    indiceEvidenziato = indice;
    chiamaScena('evidenzia', indice);
  };

  const spegni = () => {
    indiceEvidenziato = -1;
    chiamaScena('evidenzia', -1);
    scheda.style.removeProperty('--rx');
    scheda.style.removeProperty('--ry');
  };

  scheda.addEventListener('mouseenter', accendi);
  scheda.addEventListener('mouseleave', spegni);
  scheda.addEventListener('focusin', accendi);
  scheda.addEventListener('focusout', spegni);

  scheda.addEventListener('mousemove', (evento) => {
    if (mediaRiduciMovimento.matches || mediaTocco.matches) return;

    const riquadro = scheda.getBoundingClientRect();
    if (!riquadro.width || !riquadro.height) return;

    const x = (evento.clientX - riquadro.left) / riquadro.width;
    const y = (evento.clientY - riquadro.top) / riquadro.height;

    const rx = (0.5 - y) * 14;
    const ry = (x - 0.5) * 14;

    scheda.style.setProperty('--rx', rx.toFixed(2) + 'deg');
    scheda.style.setProperty('--ry', ry.toFixed(2) + 'deg');
  });
});

/* ------------------------------- scroll ------------------------------- */

function aggiornaMetodo() {
  if (!passi) return;

  const riquadro = passi.getBoundingClientRect();
  const altezzaVista = window.innerHeight || 1;
  const inizio = altezzaVista * 0.82;
  const fine = altezzaVista * 0.32;
  const percorso = riquadro.height + (inizio - fine);

  let avanzamento = percorso > 0 ? (inizio - riquadro.top) / percorso : 0;
  if (!Number.isFinite(avanzamento)) avanzamento = 0;
  avanzamento = Math.min(1, Math.max(0, avanzamento));

  const valore = avanzamento.toFixed(3);
  passi.style.setProperty('--avanzamento', valore);
  if (sezioneMetodo) sezioneMetodo.style.setProperty('--avanzamento', valore);
  if (lineaMetodo) lineaMetodo.style.setProperty('--avanzamento', valore);
}

function calcolaScroll() {
  frameScroll = 0;
  const altezzaUtile = Math.max(1, radice.scrollHeight - window.innerHeight);
  const scorso = window.scrollY || radice.scrollTop || 0;
  avanzamentoPagina = Math.min(1, Math.max(0, scorso / altezzaUtile));

  chiamaScena('impostaScroll', avanzamentoPagina);
  aggiornaMetodo();
}

function richiestaScroll() {
  if (frameScroll) return;
  frameScroll = window.requestAnimationFrame(calcolaScroll);
}

window.addEventListener('scroll', richiestaScroll, { passive: true });
window.addEventListener('resize', richiestaScroll, { passive: true });

/* ------------------------------ comparsa ------------------------------ */

const elementiAppare = document.querySelectorAll('.appare');

if (elementiAppare.length) {
  if ('IntersectionObserver' in window) {
    const osservatore = new IntersectionObserver((voci) => {
      voci.forEach((voce) => {
        if (!voce.isIntersecting) return;
        voce.target.classList.add('visibile');
        osservatore.unobserve(voce.target);
      });
    }, { threshold: 0.02, rootMargin: '0px 0px -8% 0px' });

    elementiAppare.forEach((elemento) => osservatore.observe(elemento));
  } else {
    elementiAppare.forEach((elemento) => elemento.classList.add('visibile'));
  }
}

/* ----------------------------- avvio scena ----------------------------- */

async function avviaScena3D() {
  if (!canvas) {
    corpo.classList.add('no-webgl');
    nascondiLoader();
    return;
  }

  try {
    moduloScena = await import('./scena.js');
  } catch (errore) {
    moduloScena = null;
  }

  if (!moduloScena || typeof moduloScena.avviaScena !== 'function') {
    corpo.classList.add('no-webgl');
    moduloScena = null;
    nascondiLoader();
    return;
  }

  let pronta = false;
  try {
    pronta = await moduloScena.avviaScena(canvas);
  } catch (errore) {
    pronta = false;
  }

  if (pronta === false) {
    corpo.classList.add('no-webgl');
    moduloScena = null;
  } else {
    chiamaScena('impostaScroll', avanzamentoPagina);
    if (indiceEvidenziato >= 0) chiamaScena('evidenzia', indiceEvidenziato);
  }

  nascondiLoader();
}

/* -------------------------------- avvio -------------------------------- */

applicaLingua(linguaSalvata());
aggiornaMetodo();
calcolaScroll();
setTimeout(nascondiLoader, 2500);
avviaScena3D();
