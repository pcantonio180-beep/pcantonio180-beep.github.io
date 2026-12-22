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
  if (typeof aggiornaEtichettaPalco === 'function' && schedeServizio) aggiornaEtichettaPalco();
  if (moduloScena) misuraLayout();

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
/* L'oggetto 3D mostrato dipende dalla card al centro dello schermo (vedi
   aggiornaServizi). Un clic o il tasto Tab portano la card al centro. */

const schedeServizio = Array.from(document.querySelectorAll('.card.servizio'));
const vetrina = document.querySelector('.vetrina');
const palcoNumero = document.querySelector('.palco-numero');
const palcoNome = document.querySelector('.palco-nome');
const palcoTacche = Array.from(document.querySelectorAll('.palco-tacche i'));
let servizioAttivo = -2;

function indiceScheda(scheda) {
  const valore = Number.parseInt(scheda.getAttribute('data-indice') || '0', 10);
  return Number.isFinite(valore) ? valore : 0;
}

schedeServizio.forEach((scheda) => {
  const alCentro = () => {
    const riquadro = scheda.getBoundingClientRect();
    const linea = window.innerHeight * (vetrinaStretta() ? 0.68 : 0.5);
    const delta = riquadro.top + riquadro.height / 2 - linea;
    if (Math.abs(delta) < 40) return;
    window.scrollBy({ top: delta, behavior: mediaRiduciMovimento.matches ? 'auto' : 'smooth' });
  };
  scheda.addEventListener('click', alCentro);
  scheda.addEventListener('focus', alCentro);

  scheda.addEventListener('mouseleave', () => {
    scheda.style.removeProperty('--rx');
    scheda.style.removeProperty('--ry');
  });

  scheda.addEventListener('mousemove', (evento) => {
    if (mediaRiduciMovimento.matches || mediaTocco.matches) return;
    const riquadro = scheda.getBoundingClientRect();
    if (!riquadro.width || !riquadro.height) return;
    const x = (evento.clientX - riquadro.left) / riquadro.width;
    const y = (evento.clientY - riquadro.top) / riquadro.height;
    scheda.style.setProperty('--rx', ((0.5 - y) * 5).toFixed(2) + 'deg');
    scheda.style.setProperty('--ry', ((x - 0.5) * 5).toFixed(2) + 'deg');
  });
});

function vetrinaStretta() {
  return window.innerWidth < 900;
}

function aggiornaServizi(posizione) {
  let scelto = -1;
  if (posizione > 0.45 && posizione < 1.6 && schedeServizio.length) {
    const linea = window.innerHeight * (vetrinaStretta() ? 0.68 : 0.5);
    let distanzaMinima = Infinity;
    for (const scheda of schedeServizio) {
      const riquadro = scheda.getBoundingClientRect();
      const distanza = Math.abs(riquadro.top + riquadro.height / 2 - linea);
      if (distanza < distanzaMinima) {
        distanzaMinima = distanza;
        scelto = indiceScheda(scheda);
      }
    }
  }
  if (scelto === servizioAttivo) return;
  servizioAttivo = scelto;
  chiamaScena('mostraServizio', scelto);
  schedeServizio.forEach((scheda) => scheda.classList.toggle('attiva', indiceScheda(scheda) === scelto));
  if (vetrina) vetrina.classList.toggle('in-vista', scelto >= 0);
  palcoTacche.forEach((tacca, i) => tacca.classList.toggle('attiva', i === scelto));
  aggiornaEtichettaPalco();
}

function aggiornaEtichettaPalco() {
  if (servizioAttivo < 0) return;
  const scheda = schedeServizio.find((s) => indiceScheda(s) === servizioAttivo);
  const titolo = scheda ? scheda.querySelector('h3') : null;
  if (palcoNumero) palcoNumero.textContent = String(servizioAttivo + 1).padStart(2, '0');
  if (palcoNome && titolo) palcoNome.textContent = titolo.textContent;
}

/* ------------------------------ sezioni ------------------------------ */
/* Posizione continua tra le sezioni: intero = dentro la sezione, la parte
   decimale cresce solo vicino al confine, così la camera cambia inquadratura
   mentre il confine attraversa il centro dello schermo. */

const elementiSezioni = ['hero', 'servizi', 'progetti', 'metodo', 'chi', 'contatti']
  .map((id) => document.getElementById(id));

function posizioneSezioni() {
  if (elementiSezioni.some((el) => !el)) return 0;
  const vista = window.innerHeight || 1;
  const centro = (window.scrollY || radice.scrollTop || 0) + vista * 0.5;
  const n = elementiSezioni.length;
  for (let k = 0; k < n; k++) {
    const riquadro = elementiSezioni[k].getBoundingClientRect();
    const alto = riquadro.top + (window.scrollY || 0);
    const altezza = Math.max(1, riquadro.height);
    if (centro < alto + altezza || k === n - 1) {
      const u = Math.min(1, Math.max(0, (centro - alto) / altezza));
      const b = Math.min(0.5, (vista * 0.45) / altezza);
      let s = k;
      if (u < b) s = k - 0.5 + 0.5 * (u / b);
      else if (u > 1 - b) s = k + 0.5 * ((u - (1 - b)) / b);
      return Math.min(n - 1, Math.max(0, s));
    }
  }
  return 0;
}

/* ------------------------------ layout ------------------------------ */
/* Dice alla scena dove c'è spazio libero: a destra del testo dell'hero e il
   palco della vetrina (frazioni della larghezza dello schermo). */

function misuraLayout() {
  const larghezza = Math.max(1, window.innerWidth);
  const altezza = Math.max(1, window.innerHeight);
  let destra = 0;
  document
    .querySelectorAll('#hero .occhiello, #hero .titolo-hero, #hero .sottotitolo, #hero .azioni > *, #hero .badge-lista > *')
    .forEach((el) => {
      // I titoli sono blocchi larghi quanto la colonna: misuro le righe di testo vere.
      const intervallo = document.createRange();
      intervallo.selectNodeContents(el);
      const righe = Array.from(intervallo.getClientRects());
      const rettangoli = righe.length ? righe : [el.getBoundingClientRect()];
      rettangoli.forEach((r) => {
        if (r.width > 0) destra = Math.max(destra, r.right);
      });
    });
  /* spazio libero sopra al testo dell'hero (telefoni e tablet in verticale) */
  const primo = document.querySelector('#hero .occhiello') || document.querySelector('#hero .titolo-hero');
  /* offsetTop ignora le trasformazioni delle comparse (.appare scende di qualche px) */
  let cimaPx = 0;
  for (let el = primo; el; el = el.offsetParent) cimaPx += el.offsetTop;
  const cima = primo ? cimaPx / altezza : 0;
  const x0 = (destra + 32) / larghezza;
  const x1 = 1 - 24 / larghezza;
  const hero = x1 - x0 >= 0.3 ? [x0, x1] : null;

  let servizi = null;
  const palco = document.querySelector('.palco');
  if (palco && palco.offsetWidth > 0) {
    const r = palco.getBoundingClientRect();
    servizi = [r.left / larghezza, r.right / larghezza];
  }
  const barra = document.querySelector('.barra');
  const altezzaBarra = barra ? barra.getBoundingClientRect().height : 64;
  chiamaScena('impostaLayout', { hero, servizi, barra: altezzaBarra / altezza, cima });
}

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
  const posizione = posizioneSezioni();
  chiamaScena('impostaSezioni', posizione);
  aggiornaServizi(posizione);
  aggiornaMetodo();
}

function richiestaScroll() {
  if (frameScroll) return;
  frameScroll = window.requestAnimationFrame(calcolaScroll);
}

window.addEventListener('scroll', richiestaScroll, { passive: true });
window.addEventListener('resize', () => {
  richiestaScroll();
  misuraLayout();
}, { passive: true });

/* ------------------------------ comparsa ------------------------------ */

const elementiAppare = document.querySelectorAll('.appare');

/* card sulla stessa riga: piccolo ritardo a cascata, tolto a comparsa finita
   (altrimenti rallenterebbe anche l'effetto al passaggio del mouse) */
document.querySelectorAll('.griglia-progetti, .badge-lista, .passi, .azioni').forEach((gruppo) => {
  Array.from(gruppo.children)
    .filter((figlio) => figlio.classList.contains('appare'))
    .forEach((figlio, i) => figlio.style.setProperty('--ritardo', (i * 0.09).toFixed(2) + 's'));
});

if (elementiAppare.length) {
  if ('IntersectionObserver' in window) {
    const osservatore = new IntersectionObserver((voci) => {
      voci.forEach((voce) => {
        if (!voce.isIntersecting) return;
        voce.target.classList.add('visibile');
        osservatore.unobserve(voce.target);
        if (voce.target.style.getPropertyValue('--ritardo')) {
          setTimeout(() => voce.target.style.removeProperty('--ritardo'), 1400);
        }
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
    moduloScena = await import('./scena.js?v=20261222b');
  } catch (errore) {
    moduloScena = null;
  }

  if (!moduloScena || typeof moduloScena.avviaScena !== 'function') {
    corpo.classList.add('no-webgl');
    moduloScena = null;
    nascondiLoader();
    return;
  }

  /* la scena parte già con la sezione e gli spazi giusti: niente volo iniziale */
  misuraLayout();
  chiamaScena('impostaSezioni', posizioneSezioni());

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
    if (vetrina) vetrina.classList.add('pilotata');
    misuraLayout();
    servizioAttivo = -2;
    calcolaScroll();
    /* i font veri cambiano la larghezza del titolo: rimisuro quando arrivano */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (moduloScena) misuraLayout();
      });
    }
  }

  nascondiLoader();
}

/* -------------------------------- avvio -------------------------------- */

applicaLingua(linguaSalvata());
aggiornaMetodo();
calcolaScroll();
setTimeout(nascondiLoader, 2500);
avviaScena3D();
