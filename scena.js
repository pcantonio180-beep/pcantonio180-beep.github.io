/* =========================================================================
   White Programming — scena.js (v3, 22/12/2026)
   Scena 3D con three.js r170 (ES module).

   API usata da app.js:
     avviaScena(canvas)   → true / false
     impostaScroll(p)     → avanzamento della pagina 0..1 (solo atmosfera)
     impostaSezioni(s)    → posizione continua tra le sezioni
                            (0 hero · 1 servizi · 2 progetti · 3 metodo · 4 chi · 5 contatti)
     impostaLayout(l)     → spazi liberi misurati nel DOM, dove inquadrare i soggetti
     mostraServizio(i)    → oggetto del servizio attivo (-1 = nessuno)
     evidenzia(i)         → alias di mostraServizio (compatibilità)

   Regole delle animazioni:
     - camera e puntatore seguono molle smorzate: niente scatti e niente tremolii
     - ogni oggetto entra montandosi pezzo per pezzo ed esce in ordine inverso
     - ogni oggetto ha una sola animazione "firma" con anticipo, azione e assestamento
     - i soggetti stanno nello spazio libero accanto al testo, mai sotto le card
   ========================================================================= */

let THREE = null;
let EffectComposer = null;
let RenderPass = null;
let UnrealBloomPass = null;
let OutputPass = null;
let RoomEnvironment = null;
let RoundedBoxGeometry = null;

/* --------------------------------- stato --------------------------------- */

let canvas = null;
let renderer = null;
let scena = null;
let camera = null;
let composer = null;
let bloom = null;
let orologio = null;
let envRT = null;

let pronto = false;
let attiva = false;
let raf = 0;
let tempo = 0;

let telefono = false;
let ridotto = false;
let movimento = 1;
let SCALA_TEX = 2;

let avanzamento = 0;
let posSezioni = 0;
let servizioRichiesto = -1;
let layout = { hero: null, servizi: null, barra: 0.085 };
let linguaVista = 'it';

const puntatore = { x: 0, y: 0 };
const aggiornatori = [];
const alCambioLingua = [];
const oggetti = [];

let geoCubo = null;
let dummy = null;
let logo = null;
let pedana = null;
let campo = null;
const bokeh = [];

let luceCielo = null;
let luceKey = null;
let luceRim = null;
let luceFill = null;

const M = {};
const cam = {};
let vTmp = null;
let vTmp2 = null;
let vLook = null;

const CIANO = 0x3ee6ff;
const VIOLA = 0x8b5cf6;
const SFONDO = 0x05070d;
const FONT = 'Inter, "Segoe UI", system-ui, -apple-system, sans-serif';
const FONT_T = '"Space Grotesk", "Segoe UI", system-ui, sans-serif';
const FONT_M = '"JetBrains Mono", Consolas, "SFMono-Regular", monospace';

const PALCO = { x: 0, y: -18, z: 0 };
const FOV = 42;

/* Inquadrature, una per sezione. Il soggetto viene messo nello spazio libero
   misurato da app.js (impostaLayout); la distanza si calcola per farlo stare. */
const INQ = [
  { tipo: 'logo', look: [0, 0, 0], dir: [0.1, 0.07, 1] },
  { tipo: 'servizi', look: [PALCO.x, PALCO.y + 0.1, PALCO.z], dir: [0, 0.17, 1] },
  { tipo: 'atmosfera', look: [-3, -31, -16], dir: [0.3, 0.12, 1], dist: 10 },
  { tipo: 'atmosfera', look: [3, -42, -14], dir: [-0.3, 0.05, 1], dist: 10 },
  { tipo: 'lontano', look: [0, 0, 0], dir: [-0.14, 0.1, 1], dist: 15 },
  { tipo: 'lontano', look: [0, 0.2, 0], dir: [0, 0.14, 1], dist: 20 }
];
const CHIAVI_CAM = ['lx', 'ly', 'lz', 'dx', 'dy', 'dz', 'd', 'fx', 'fy', 'tenue'];

/* ------------------------------- movimento ------------------------------- */

function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v;
}
function c01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
function mix(a, b, t) {
  return a + (b - a) * t;
}
/* avanzamento di t dentro l'intervallo [a, b], già limitato a 0..1 */
function seg(t, a, b) {
  return c01((t - a) / (b - a));
}
/* gobba 0 → 1 → 0 che dura "durata" secondi a partire da a */
function bump(t, a, durata) {
  const x = (t - a) / durata;
  return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x);
}
const E = {
  inQuad: (t) => t * t,
  outQuad: (t) => 1 - (1 - t) * (1 - t),
  inCubic: (t) => t * t * t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  outBack: (t, s) => {
    const k = s === undefined ? 1.70158 : s;
    const u = t - 1;
    return 1 + (k + 1) * u * u * u + k * u * u;
  }
};
function oscillaSmorzata(x, freq, smorz) {
  return x < 0 ? 0 : Math.exp(-x * smorz) * Math.cos(x * freq);
}
function rumore(t, seme) {
  return Math.sin(t * 0.53 + seme * 1.7) * 0.6 + Math.sin(t * 0.31 + seme * 3.1) * 0.4;
}
function hash(x, y, s) {
  const n = Math.sin(x * 127.1 + y * 311.7 + (s || 0) * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

/* molla smorzata (k = rigidità, z = 1 smorzamento critico) */
function molla(v, k, z) {
  const kk = k || 30;
  return { x: v, v: 0, o: v, k: kk, c: 2 * Math.sqrt(kk) * (z === undefined ? 1 : z) };
}
function passoMolla(m, dt) {
  let r = dt;
  while (r > 1e-6) {
    const h = r > 1 / 120 ? 1 / 120 : r;
    const a = -m.k * (m.x - m.o) - m.c * m.v;
    m.v += a * h;
    m.x += m.v * h;
    r -= h;
  }
  return m.x;
}
function fissaMolla(m) {
  m.x = m.o;
  m.v = 0;
}

function T(it, en) {
  return linguaVista === 'en' ? en : it;
}

/* ------------------------------ API pubblica ----------------------------- */

export async function avviaScena(canvasEl) {
  if (pronto) return true;
  canvas = canvasEl;
  if (!canvas || typeof window === 'undefined') return false;

  telefono =
    window.innerWidth < 768 ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  ridotto = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  movimento = ridotto ? 0 : 1;
  SCALA_TEX = telefono ? 1.25 : 2;
  linguaVista = document.documentElement.lang === 'en' ? 'en' : 'it';

  try {
    const moduli = await Promise.all([
      import('three'),
      import('three/addons/postprocessing/EffectComposer.js'),
      import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'),
      import('three/addons/postprocessing/OutputPass.js'),
      import('three/addons/environments/RoomEnvironment.js'),
      import('three/addons/geometries/RoundedBoxGeometry.js')
    ]);
    THREE = moduli[0];
    EffectComposer = moduli[1].EffectComposer;
    RenderPass = moduli[2].RenderPass;
    UnrealBloomPass = moduli[3].UnrealBloomPass;
    OutputPass = moduli[4].OutputPass;
    RoomEnvironment = moduli[5].RoomEnvironment;
    RoundedBoxGeometry = moduli[6].RoundedBoxGeometry;
  } catch (errore) {
    return false;
  }

  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: !telefono,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false
    });
  } catch (errore) {
    renderer = null;
    return false;
  }
  if (!renderer || !renderer.getContext()) return false;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, telefono ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = false;

  geoCubo = new THREE.BoxGeometry(1, 1, 1);
  dummy = new THREE.Object3D();
  vTmp = new THREE.Vector3();
  vTmp2 = new THREE.Vector3();
  vLook = new THREE.Vector3();

  scena = new THREE.Scene();
  scena.background = new THREE.Color(SFONDO);
  scena.fog = new THREE.FogExp2(SFONDO, 0.012);

  camera = new THREE.PerspectiveCamera(
    FOV,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.1,
    180
  );

  /* ambiente per i riflessi di vetro, plastica e metallo */
  creaAmbiente();

  creaMateriali();
  costruisciLuci();
  costruisciAtmosfera();
  costruisciLogo();
  costruisciPedana();

  costruisciSito();
  costruisciApp();
  costruisciMinecraft();
  costruisciRoblox();
  costruisciBot();
  costruisciVideo();

  if (!telefono) {
    try {
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(window.innerWidth, window.innerHeight);
      composer.addPass(new RenderPass(scena, camera));
      /* soglia alta: brillano solo le luci vere, i testi sugli schermi restano nitidi */
      bloom = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.5,
        0.55,
        0.86
      );
      composer.addPass(bloom);
      composer.addPass(new OutputPass());
    } catch (errore) {
      composer = null;
      bloom = null;
    }
  }

  inizializzaCamera();
  orologio = new THREE.Clock();

  window.addEventListener('resize', ridimensiona, { passive: true });
  window.addEventListener('orientationchange', ridimensiona, { passive: true });
  window.addEventListener('mousemove', suMouse, { passive: true });
  if ('DeviceOrientationEvent' in window) {
    window.addEventListener('deviceorientation', suOrientamento, { passive: true });
  }
  document.addEventListener('visibilitychange', suVisibilita);
  canvas.addEventListener('webglcontextlost', suContestoPerso, false);
  canvas.addEventListener('webglcontextrestored', suContestoRipristinato, false);

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cambia = (e) => {
      ridotto = !!e.matches;
      movimento = ridotto ? 0 : 1;
    };
    if (mq.addEventListener) mq.addEventListener('change', cambia);
    else if (mq.addListener) mq.addListener(cambia);
  }

  /* i testi delle texture vanno ridisegnati quando arrivano i font veri */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      for (const f of alCambioLingua) f();
    });
  }

  pronto = true;
  ridimensiona();
  applicaCamera(0);
  avvia();
  renderizza();
  return true;
}

export function impostaScroll(p) {
  const v = Number(p);
  if (Number.isFinite(v)) avanzamento = c01(v);
}

export function impostaSezioni(s) {
  const v = Number(s);
  if (Number.isFinite(v)) posSezioni = clamp(v, 0, INQ.length - 1);
}

export function impostaLayout(l) {
  if (!l || typeof l !== 'object') return;
  layout = {
    hero: Array.isArray(l.hero) ? l.hero : null,
    servizi: Array.isArray(l.servizi) ? l.servizi : null,
    barra: Number.isFinite(l.barra) ? l.barra : 0.085,
    cima: Number.isFinite(l.cima) ? l.cima : 0
  };
}

export function mostraServizio(indice) {
  const i = Number(indice);
  servizioRichiesto = Number.isFinite(i) ? i : -1;
}

export function evidenzia(indice) {
  mostraServizio(indice);
}

/* ------------------------------- materiali ------------------------------- */

function fisico(colore, rugosita, metallo, extra) {
  if (telefono) {
    return new THREE.MeshStandardMaterial(
      Object.assign({ color: colore, roughness: rugosita, metalness: metallo }, extra || {})
    );
  }
  return new THREE.MeshPhysicalMaterial(
    Object.assign(
      {
        color: colore,
        roughness: rugosita,
        metalness: metallo,
        clearcoat: 0.6,
        clearcoatRoughness: 0.28
      },
      extra || {}
    )
  );
}
function opaco(colore, rugosita, extra) {
  return new THREE.MeshStandardMaterial(
    Object.assign({ color: colore, roughness: rugosita === undefined ? 0.6 : rugosita, metalness: 0.05 }, extra || {})
  );
}
function luminoso(colore, intensita, base) {
  return new THREE.MeshStandardMaterial({
    color: base === undefined ? 0x05080e : base,
    emissive: colore,
    emissiveIntensity: intensita === undefined ? 1 : intensita,
    roughness: 0.4,
    metalness: 0
  });
}
function matSchermo(tex) {
  /* niente tone mapping: i colori dell'interfaccia restano quelli disegnati */
  const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  m.color.setRGB(0.7, 0.7, 0.7);
  return m;
}
function matVetro(colore) {
  if (telefono) {
    return new THREE.MeshPhysicalMaterial({
      color: colore,
      roughness: 0.08,
      metalness: 0,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      iridescence: 1,
      iridescenceIOR: 1.3,
      envMapIntensity: 2.2,
      side: THREE.DoubleSide
    });
  }
  return new THREE.MeshPhysicalMaterial({
    color: colore,
    roughness: 0.05,
    metalness: 0,
    transmission: 1,
    thickness: 0.55,
    ior: 1.4,
    iridescence: 1,
    iridescenceIOR: 1.35,
    iridescenceThicknessRange: [120, 760],
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.5
  });
}

function creaMateriali() {
  M.scocca = fisico(0x151c2e, 0.42, 0.25);
  M.alluminio = new THREE.MeshStandardMaterial({ color: 0x8a95ab, roughness: 0.34, metalness: 0.85 });
  M.grafite = new THREE.MeshStandardMaterial({ color: 0x2b303b, roughness: 0.42, metalness: 0.55 });
  M.nero = opaco(0x0a0e17, 0.45);
  M.neroLucido = fisico(0x05070c, 0.18, 0.4);
  M.bianco = fisico(0xe9edf5, 0.35, 0.05);
  M.metallo = new THREE.MeshStandardMaterial({ color: 0xc4ccd9, roughness: 0.22, metalness: 1 });
}

/* ------------------------------ geometrie -------------------------------- */

const cacheGeo = new Map();
function geoScatola(w, h, d, r) {
  const rr = Math.min(r, Math.min(w, h, d) * 0.49);
  const chiave = w + '|' + h + '|' + d + '|' + rr.toFixed(4);
  let g = cacheGeo.get(chiave);
  if (!g) {
    g = new RoundedBoxGeometry(w, h, d, telefono ? 2 : 4, rr);
    cacheGeo.set(chiave, g);
  }
  return g;
}
function scatola(w, h, d, r, mat, x, y, z) {
  const m = new THREE.Mesh(geoScatola(w, h, d, r), mat);
  m.position.set(x || 0, y || 0, z || 0);
  return m;
}
/* rettangolo arrotondato piatto con UV 0..1 (per gli schermi) */
function geoSchermo(w, h, r) {
  const x = -w / 2;
  const y = -h / 2;
  const q = Math.min(r, w / 2, h / 2);
  const s = new THREE.Shape();
  s.moveTo(x + q, y);
  s.lineTo(x + w - q, y);
  s.quadraticCurveTo(x + w, y, x + w, y + q);
  s.lineTo(x + w, y + h - q);
  s.quadraticCurveTo(x + w, y + h, x + w - q, y + h);
  s.lineTo(x + q, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - q);
  s.lineTo(x, y + q);
  s.quadraticCurveTo(x, y, x + q, y);
  const g = new THREE.ShapeGeometry(s, 8);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  uv.needsUpdate = true;
  return g;
}
function schermo(w, h, r, mat, x, y, z) {
  const m = new THREE.Mesh(geoSchermo(w, h, r), mat);
  m.position.set(x || 0, y || 0, z || 0);
  return m;
}

/* ---------------------------- texture su canvas -------------------------- */

function nuovaTela(larg, alt, scala) {
  const cv = document.createElement('canvas');
  cv.width = Math.round(larg * scala);
  cv.height = Math.round(alt * scala);
  const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return { cv, c, tex, larg, alt, scala };
}

/* schermo animato: ridisegnato al massimo ~40 volte al secondo, solo se visibile */
function nuovoSchermo(larg, alt, disegna, ritardo) {
  const s = nuovaTela(larg, alt, SCALA_TEX);
  s.ritardo = ritardo || 0;
  s.acc = 0;
  s.primo = true;
  s.fermo = false;
  s.ridisegna = (t) => {
    s.c.setTransform(s.scala, 0, 0, s.scala, 0, 0);
    s.c.clearRect(0, 0, larg, alt);
    disegna(s.c, t, larg, alt);
    s.tex.needsUpdate = true;
  };
  s.ridisegna(0);
  alCambioLingua.push(() => {
    s.primo = true;
    s.fermo = false;
  });
  return s;
}
function aggiornaSchermo(s, t, dt) {
  const tt = Math.max(0, t - s.ritardo);
  if (ridotto) {
    if (!s.fermo) {
      s.ridisegna(tt);
      s.fermo = true;
    }
    return;
  }
  s.acc += dt;
  if (s.primo || s.acc >= (telefono ? 1 / 24 : 1 / 40)) {
    s.acc = 0;
    s.primo = false;
    s.ridisegna(tt);
  }
}
/* texture fissa (ridisegnata solo se cambia la lingua) */
function nuovaTexture(larg, alt, disegna, scala) {
  const s = nuovaTela(larg, alt, scala || SCALA_TEX);
  s.ridisegna = () => {
    s.c.setTransform(s.scala, 0, 0, s.scala, 0, 0);
    s.c.clearRect(0, 0, larg, alt);
    disegna(s.c, larg, alt);
    s.tex.needsUpdate = true;
  };
  s.ridisegna();
  alCambioLingua.push(s.ridisegna);
  return s;
}
/* texture pixel 16×16 (stile voxel, nessun filtro) */
function texturePixel(disegna, n) {
  const lato = n || 16;
  const cv = document.createElement('canvas');
  cv.width = lato;
  cv.height = lato;
  const c = cv.getContext('2d');
  disegna(c, lato);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  return tex;
}

/* disegno 2D */
function rr(c, x, y, w, h, r) {
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath();
  c.moveTo(x + q, y);
  c.arcTo(x + w, y, x + w, y + h, q);
  c.arcTo(x + w, y + h, x, y + h, q);
  c.arcTo(x, y + h, x, y, q);
  c.arcTo(x, y, x + w, y, q);
  c.closePath();
}
function riempi(c, x, y, w, h, r, colore) {
  rr(c, x, y, w, h, r);
  c.fillStyle = colore;
  c.fill();
}
function bordo(c, x, y, w, h, r, colore, spessore) {
  rr(c, x, y, w, h, r);
  c.strokeStyle = colore;
  c.lineWidth = spessore || 1;
  c.stroke();
}
function scrivi(c, testo, x, y, dim, colore, peso, allinea, font) {
  c.font = (peso || 500) + ' ' + dim + 'px ' + (font || FONT);
  c.fillStyle = colore;
  c.textAlign = allinea || 'left';
  c.textBaseline = 'middle';
  c.fillText(testo, x, y);
}
function cerchio(c, x, y, r, colore) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = colore;
  c.fill();
}
function aCapo(c, testo, maxW) {
  const parole = testo.split(' ');
  const righe = [];
  let riga = '';
  for (const p of parole) {
    const prova = riga ? riga + ' ' + p : p;
    if (c.measureText(prova).width > maxW && riga) {
      righe.push(riga);
      riga = p;
    } else riga = prova;
  }
  if (riga) righe.push(riga);
  return righe;
}

/* icone (tracciati Material Icons, licenza Apache 2.0) su griglia 24×24 */
const ICONE = {};
function icona(c, nome, x, y, dim, colore) {
  if (!ICONE[nome]) {
    const d = {
      tel: 'M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z',
      chat: 'M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z',
      pin: 'M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5c-1.4 0-2.5-1.1-2.5-2.5S10.6 6.5 12 6.5s2.5 1.1 2.5 2.5-1.1 2.5-2.5 2.5z',
      stella: 'M12 17.3l6.2 3.7-1.6-7 5.4-4.7-7.2-.6L12 2 9.2 8.7 2 9.3l5.4 4.7-1.6 7z',
      ok: 'M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
      orologio: 'M12 2a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z',
      lista: 'M3 6h18v2H3zm0 5h18v2H3zm0 5h12v2H3z',
      lucchetto: 'M18 8h-1V6c0-2.8-2.2-5-5-5S7 3.2 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM9 6c0-1.7 1.3-3 3-3s3 1.3 3 3v2H9V6z'
    }[nome];
    ICONE[nome] = new Path2D(d);
  }
  c.save();
  c.translate(x, y);
  c.scale(dim / 24, dim / 24);
  c.fillStyle = colore;
  c.fill(ICONE[nome]);
  c.restore();
}

/* --------------------------------- luci ---------------------------------- */
/* emisfero di riempimento + key bianca, controluce viola e riempimento ciano,
   tutte posizionate ogni frame rispetto a ciò che la camera guarda. */

function costruisciLuci() {
  luceCielo = new THREE.HemisphereLight(0xc8d8ff, 0x160c2a, 0.55);
  luceKey = new THREE.DirectionalLight(0xffffff, 2.1);
  luceRim = new THREE.DirectionalLight(0xa58bff, 2.4);
  luceFill = new THREE.DirectionalLight(0x52e8ff, 0.75);
  scena.add(luceCielo, luceKey, luceRim, luceFill, luceKey.target, luceRim.target, luceFill.target);
}

function aggiornaLuci() {
  const dx = camera.position.x - vLook.x;
  const dz = camera.position.z - vLook.z;
  const l = Math.max(1e-4, Math.hypot(dx, dz));
  const ax = dx / l;
  const az = dz / l;
  /* destra della camera sul piano orizzontale */
  const rx = az;
  const rz = -ax;
  luceKey.position.set(vLook.x + rx * 4 + ax * 5, vLook.y + 5.5, vLook.z + rz * 4 + az * 5);
  luceRim.position.set(vLook.x - rx * 4 - ax * 6, vLook.y + 3.5, vLook.z - rz * 4 - az * 6);
  luceFill.position.set(vLook.x + rx * 5 + ax * 2, vLook.y - 2, vLook.z + rz * 5 + az * 2);
  luceKey.target.position.copy(vLook);
  luceRim.target.position.copy(vLook);
  luceFill.target.position.copy(vLook);
  luceKey.target.updateMatrixWorld();
  luceRim.target.updateMatrixWorld();
  luceFill.target.updateMatrixWorld();
}

/* ------------------------------- atmosfera ------------------------------- */

function texturePunto() {
  const n = 64;
  const cv = document.createElement('canvas');
  cv.width = n;
  cv.height = n;
  const c = cv.getContext('2d');
  const g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, n, n);
  const tex = new THREE.CanvasTexture(cv);
  return tex;
}

function costruisciAtmosfera() {
  const numero = telefono ? 1100 : 2600;
  const pos = new Float32Array(numero * 3);
  const col = new Float32Array(numero * 3);
  const c = new THREE.Color();
  for (let i = 0; i < numero; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 68;
    pos[i * 3 + 1] = 16 - Math.random() * 74;
    pos[i * 3 + 2] = 5 - Math.random() * 53;
    const r = Math.random();
    if (r < 0.14) c.setHex(CIANO);
    else if (r < 0.24) c.setHex(VIOLA);
    else c.setRGB(0.66, 0.74, 0.92);
    const k = 0.3 + Math.random() * 0.7;
    col[i * 3] = c.r * k;
    col[i * 3 + 1] = c.g * k;
    col[i * 3 + 2] = c.b * k;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const tex = texturePunto();
  const mat = new THREE.PointsMaterial({
    size: telefono ? 0.11 : 0.085,
    sizeAttenuation: true,
    map: tex,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  campo = new THREE.Points(geo, mat);
  campo.frustumCulled = false;
  scena.add(campo);

  /* bokeh: grandi dischi sfocati lontani, danno profondità alle sezioni senza oggetti */
  const quanti = telefono ? 12 : 22;
  for (let i = 0; i < quanti; i++) {
    const m = new THREE.SpriteMaterial({
      map: tex,
      color: i % 3 === 0 ? VIOLA : CIANO,
      transparent: true,
      opacity: 0.05 + Math.random() * 0.07,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const s = new THREE.Sprite(m);
    const scala = 3 + Math.random() * 6;
    s.scale.set(scala, scala, 1);
    s.position.set((Math.random() - 0.5) * 54, 10 - Math.random() * 66, -28 - Math.random() * 22);
    scena.add(s);
    bokeh.push({ s, y: s.position.y, fase: Math.random() * 6.28 });
  }

  aggiornatori.push((t) => {
    campo.rotation.y = avanzamento * 0.32 + t * 0.008 * movimento;
    campo.position.y = Math.sin(t * 0.07) * 0.3 * movimento;
    for (const b of bokeh) b.s.position.y = b.y + Math.sin(t * 0.12 + b.fase) * 0.8 * movimento;
  });
}

/* -------------------------------- il logo -------------------------------- */
/* Icosaedro di vetro con due nuclei e due anelli di voxel ordinati.
   All'avvio i voxel arrivano da lontano e si mettono in fila; poi un'onda di luce
   gira lungo gli anelli. */

function creaAnello(n, raggio, colore, incl, vel, seme) {
  const mat = new THREE.MeshStandardMaterial({
    color: colore,
    emissive: colore,
    emissiveIntensity: 0.85,
    roughness: 0.35,
    metalness: 0.2
  });
  const im = new THREE.InstancedMesh(geoCubo, mat, n);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.frustumCulled = false;
  const gruppo = new THREE.Group();
  gruppo.rotation.set(incl[0], incl[1], incl[2]);
  gruppo.add(im);
  const partenze = [];
  const ritardi = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const u = hash(i, 1, seme) * 2 - 1;
    const th = hash(i, 2, seme) * Math.PI * 2;
    const rr2 = Math.sqrt(1 - u * u);
    const d = 7 + hash(i, 3, seme) * 5;
    partenze.push(new THREE.Vector3(Math.cos(th) * rr2 * d, u * d, Math.sin(th) * rr2 * d));
    ritardi[i] = 0.25 + (i / n) * 0.8 + hash(i, 4, seme) * 0.25;
  }
  return { gruppo, im, mat, n, raggio, vel, partenze, ritardi, seme, colore };
}

function aggiornaAnello(a, t, intro) {
  for (let i = 0; i < a.n; i++) {
    const ang = (i / a.n) * Math.PI * 2 + t * a.vel * movimento;
    const x = Math.cos(ang) * a.raggio;
    const z = Math.sin(ang) * a.raggio;
    const y = Math.sin(ang * 3 + a.seme) * 0.04;
    const onda = Math.pow(Math.max(0, Math.cos(ang - t * 1.25 * (movimento || 0.0001) - a.seme)), 16);
    let s = 0.082 * (1 + 0.5 * onda * (movimento ? 1 : 0));
    const e = E.outExpo(seg(intro, a.ritardi[i], a.ritardi[i] + 1.5));
    if (e < 1) {
      const p = a.partenze[i];
      dummy.position.set(mix(p.x, x, e), mix(p.y, y, e), mix(p.z, z, e));
      dummy.rotation.set((1 - e) * 5, -ang + (1 - e) * 4, 0);
      s *= 0.25 + 0.75 * e;
    } else {
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, -ang, 0);
    }
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    a.im.setMatrixAt(i, dummy.matrix);
  }
  a.im.instanceMatrix.needsUpdate = true;
}

function costruisciLogo() {
  const g = new THREE.Group();
  scena.add(g);
  const interno = new THREE.Group();
  g.add(interno);

  const vetro = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45, 0), matVetro(0xd2f1ff));
  interno.add(vetro);
  const spigoli = new THREE.LineSegments(
    new THREE.EdgesGeometry(vetro.geometry),
    new THREE.LineBasicMaterial({ color: CIANO, transparent: true, opacity: 0.5 })
  );
  vetro.add(spigoli);

  const nucleo = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.55, 1),
    new THREE.MeshStandardMaterial({
      color: 0x06141c,
      emissive: CIANO,
      emissiveIntensity: 1.5,
      roughness: 0.3,
      metalness: 0,
      flatShading: true
    })
  );
  const nucleo2 = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.33, 0),
    new THREE.MeshStandardMaterial({
      color: 0x14082a,
      emissive: VIOLA,
      emissiveIntensity: 1.8,
      roughness: 0.3,
      metalness: 0,
      flatShading: true
    })
  );
  interno.add(nucleo, nucleo2);

  const anelli = [
    creaAnello(telefono ? 40 : 60, 2.2, CIANO, [1.0, 0, 0.18], 0.2, 1),
    creaAnello(telefono ? 44 : 68, 2.72, VIOLA, [-1.08, 0, -0.32], -0.14, 2)
  ];
  for (const a of anelli) g.add(a.gruppo);

  logo = {
    g,
    interno,
    vetro,
    spigoli,
    nucleo,
    nucleo2,
    anelli,
    giro: 0,
    tenue: 1,
    rx: molla(0, 12, 1),
    ry: molla(0, 12, 1)
  };

  aggiornatori.push((t, dt) => {
    /* il logo è inquadrato in hero, chi e contatti: altrove non si aggiorna */
    /* con tenue quasi zero il logo si rimpicciolisce fino a sparire */
    const ritiro = Math.min(1, logo.tenue / 0.15);
    const visibile = (posSezioni < 1.35 || posSezioni > 3.4) && ritiro > 0.01;
    g.visible = visibile;
    if (!visibile) return;
    g.scale.setScalar(ritiro);
    const intro = ridotto ? 99 : t;
    const tenue = logo.tenue;

    logo.rx.o = -puntatore.y * 0.16 * movimento;
    logo.ry.o = puntatore.x * 0.28 * movimento;
    passoMolla(logo.rx, dt);
    passoMolla(logo.ry, dt);
    logo.giro += dt * 0.11 * movimento;
    g.rotation.set(logo.rx.x, logo.giro + logo.ry.x, 0);
    g.position.y = Math.sin(t * 0.5) * 0.12 * movimento;

    const sv = ridotto ? 1 : E.outBack(seg(intro, 0.1, 1.2), 1.5);
    vetro.scale.setScalar(Math.max(0.001, sv));
    vetro.rotation.x = Math.sin(t * 0.25) * 0.25 * movimento;
    vetro.rotation.z += dt * 0.05 * movimento;
    nucleo.rotation.y -= dt * 0.5 * movimento;
    nucleo.rotation.x += dt * 0.22 * movimento;
    nucleo2.rotation.y += dt * 0.8 * movimento;
    nucleo2.rotation.z -= dt * 0.55 * movimento;
    const accensione = ridotto ? 1 : E.outCubic(seg(intro, 0.4, 1.6));
    const p = 1 + Math.sin(t * 1.5) * 0.15 * movimento;
    nucleo.material.emissiveIntensity = 0.95 * p * tenue * accensione;
    nucleo2.material.emissiveIntensity = 1.25 * (2 - p) * tenue * accensione;
    spigoli.material.opacity = 0.5 * tenue;
    for (const a of anelli) {
      a.mat.emissiveIntensity = 0.55 * tenue;
      aggiornaAnello(a, t, intro);
    }
  });
}

/* ------------------------------- la pedana ------------------------------- */

function costruisciPedana() {
  const n = 512;
  const cv = document.createElement('canvas');
  cv.width = n;
  cv.height = n;
  const c = cv.getContext('2d');
  const m = n / 2;
  const g = c.createRadialGradient(m, m, 0, m, m, m);
  g.addColorStop(0, 'rgba(62,230,255,0.22)');
  g.addColorStop(0.45, 'rgba(62,230,255,0.07)');
  g.addColorStop(0.75, 'rgba(139,92,246,0.03)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, n, n);
  c.strokeStyle = 'rgba(62,230,255,0.55)';
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(m, m, m * 0.6, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = 'rgba(139,92,246,0.4)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(m, m, m * 0.78, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = 'rgba(160,200,255,0.25)';
  c.lineWidth = 2;
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const r1 = m * (i % 8 === 0 ? 0.82 : 0.84);
    const r2 = m * 0.88;
    c.beginPath();
    c.moveTo(m + Math.cos(a) * r1, m + Math.sin(a) * r1);
    c.lineTo(m + Math.cos(a) * r2, m + Math.sin(a) * r2);
    c.stroke();
  }
  const texDisco = new THREE.CanvasTexture(cv);
  texDisco.colorSpace = THREE.SRGBColorSpace;

  const cv2 = document.createElement('canvas');
  cv2.width = 128;
  cv2.height = 128;
  const c2 = cv2.getContext('2d');
  const g2 = c2.createRadialGradient(64, 64, 0, 64, 64, 64);
  g2.addColorStop(0, 'rgba(0,0,0,0.75)');
  g2.addColorStop(0.55, 'rgba(0,0,0,0.3)');
  g2.addColorStop(1, 'rgba(0,0,0,0)');
  c2.fillStyle = g2;
  c2.fillRect(0, 0, 128, 128);
  const texOmbra = new THREE.CanvasTexture(cv2);

  const gruppo = new THREE.Group();
  gruppo.position.set(PALCO.x, PALCO.y - 1.45, PALCO.z);
  const disco = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 5.2),
    new THREE.MeshBasicMaterial({
      map: texDisco,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0
    })
  );
  disco.rotation.x = -Math.PI / 2;
  const ombra = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.4),
    new THREE.MeshBasicMaterial({ map: texOmbra, transparent: true, depthWrite: false, opacity: 0 })
  );
  ombra.rotation.x = -Math.PI / 2;
  ombra.position.y = 0.01;
  gruppo.add(disco, ombra);
  scena.add(gruppo);
  pedana = { gruppo, disco, ombra, v: molla(0, 18, 1) };
}

/* ----------------------- struttura degli oggetti ------------------------- */

function nuovoOggetto(rotBase) {
  const radice = new THREE.Group();
  radice.position.set(PALCO.x, PALCO.y, PALCO.z);
  radice.visible = false;
  const corpo = new THREE.Group();
  radice.add(corpo);
  scena.add(radice);
  const o = {
    indice: oggetti.length,
    radice,
    corpo,
    parti: [],
    schermi: [],
    p: 0,
    t: 0,
    rotBase: rotBase || 0,
    aggiorna: null
  };
  oggetti.push(o);
  return o;
}

/* un pezzo che si monta: parte da "da" (spostamento), scala 0 e un mezzo giro,
   e arriva alla posizione di riposo con un leggero rimbalzo */
function parte(o, opz) {
  const g = new THREE.Group();
  const pos = opz.pos || [0, 0, 0];
  g.position.set(pos[0], pos[1], pos[2]);
  if (opz.rot) g.rotation.set(opz.rot[0], opz.rot[1], opz.rot[2]);
  (opz.padre || o.corpo).add(g);
  o.parti.push({
    g,
    pos: g.position.clone(),
    rot: g.rotation.clone(),
    scala: opz.scala || 1,
    da: opz.da || [0, -0.5, 0],
    giro: opz.giro || 0,
    ritardo: opz.ritardo || 0,
    durata: opz.durata || 0.5
  });
  return g;
}

function montaggio(o) {
  for (const q of o.parti) {
    const e = seg(o.p, q.ritardo, Math.min(1, q.ritardo + q.durata));
    if (e <= 0) {
      q.g.visible = false;
      continue;
    }
    q.g.visible = true;
    const ep = E.outBack(e, 1.1);
    const es = E.outBack(e, 1.6);
    const er = E.outCubic(e);
    q.g.position.set(
      q.pos.x + q.da[0] * (1 - ep),
      q.pos.y + q.da[1] * (1 - ep),
      q.pos.z + q.da[2] * (1 - ep)
    );
    q.g.scale.setScalar(Math.max(0.0001, es * q.scala));
    q.g.rotation.set(q.rot.x, q.rot.y + q.giro * (1 - er), q.rot.z);
  }
}

/* sistema di particelle a cubetti (schegge, scintille) */
function sistemaParticelle(n, padre, materiale) {
  const mat = materiale || new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0 });
  const im = new THREE.InstancedMesh(geoCubo, mat, n);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.frustumCulled = false;
  const bianco = new THREE.Color(1, 1, 1);
  const P = [];
  dummy.position.set(0, 0, 0);
  dummy.rotation.set(0, 0, 0);
  dummy.scale.setScalar(0);
  dummy.updateMatrix();
  for (let i = 0; i < n; i++) {
    im.setColorAt(i, bianco);
    im.setMatrixAt(i, dummy.matrix);
    P.push({
      vivo: false,
      p: new THREE.Vector3(),
      v: new THREE.Vector3(),
      r: new THREE.Vector3(),
      w: new THREE.Vector3(),
      vita: 0,
      max: 1,
      s: 0.1
    });
  }
  padre.add(im);
  const colore = new THREE.Color();
  const sp = {
    im,
    P,
    prossimo: 0,
    attive: 0,
    emetti(pos, colori, quanti, opz) {
      if (ridotto) return;
      const o = opz || {};
      for (let k = 0; k < quanti; k++) {
        const q = P[sp.prossimo];
        sp.prossimo = (sp.prossimo + 1) % n;
        q.vivo = true;
        q.vita = 0;
        q.max = (o.vita || 0.8) * (0.75 + Math.random() * 0.5);
        q.s = (o.dim || 0.09) * (0.7 + Math.random() * 0.6);
        q.p.set(
          pos.x + (Math.random() - 0.5) * (o.sparsa || 0.1),
          pos.y + (Math.random() - 0.5) * (o.sparsa || 0.1),
          pos.z + (Math.random() - 0.5) * (o.sparsa || 0.1)
        );
        const sv = o.vel || 1.4;
        q.v.set(
          (Math.random() - 0.5) * 2 * sv + (o.spinta ? o.spinta[0] : 0),
          (o.su || 2.2) * (0.6 + Math.random() * 0.6),
          (Math.random() - 0.5) * 2 * sv + (o.spinta ? o.spinta[2] : 0)
        );
        q.r.set(Math.random() * 6, Math.random() * 6, 0);
        q.w.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, 0);
        colore.set(colori[Math.floor(Math.random() * colori.length)]);
        im.setColorAt(sp.prossimo === 0 ? n - 1 : sp.prossimo - 1, colore);
      }
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      sp.attive = 1;
    },
    aggiorna(dt, pavimento, gravita) {
      if (!sp.attive) return;
      let vive = 0;
      const g = gravita === undefined ? 9 : gravita;
      for (let i = 0; i < n; i++) {
        const q = P[i];
        if (!q.vivo) continue;
        q.vita += dt;
        if (q.vita >= q.max) {
          q.vivo = false;
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          im.setMatrixAt(i, dummy.matrix);
          continue;
        }
        vive++;
        q.v.y -= g * dt;
        q.p.addScaledVector(q.v, dt);
        if (pavimento !== undefined && q.p.y < pavimento) {
          q.p.y = pavimento;
          q.v.y *= -0.3;
          q.v.x *= 0.55;
          q.v.z *= 0.55;
          q.w.multiplyScalar(0.5);
        }
        q.r.addScaledVector(q.w, dt);
        const fine = 1 - E.inQuad(seg(q.vita / q.max, 0.55, 1));
        dummy.position.copy(q.p);
        dummy.rotation.set(q.r.x, q.r.y, q.r.z);
        dummy.scale.setScalar(Math.max(0.0001, q.s * fine));
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
      if (!vive) sp.attive = 0;
    }
  };
  return sp;
}

/* anello che si allarga e svanisce (click, impatti) */
function creaOnda(padre, colore) {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(0.15, 0.185, 48),
    new THREE.MeshBasicMaterial({
      color: colore === undefined ? 0xffffff : colore,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    })
  );
  m.visible = false;
  padre.add(m);
  return {
    m,
    t0: -99,
    avvia(t) {
      this.t0 = t;
    },
    aggiorna(t, durata, crescita) {
      const k = (t - this.t0) / (durata || 0.5);
      if (k < 0 || k > 1) {
        m.visible = false;
        return;
      }
      m.visible = true;
      m.scale.setScalar(1 + (crescita || 2.2) * E.outCubic(k));
      m.material.opacity = 0.85 * (1 - k);
    }
  };
}

/* ====================== 0 · SITI WEB: browser esploso ===================== */

function disegnaPizza(c, x, y, r, rot) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  const g = c.createRadialGradient(0, 0, r * 0.7, 0, 0, r);
  g.addColorStop(0, '#f0c27a');
  g.addColorStop(1, '#b7742f');
  cerchio(c, 0, 0, r, '#e9b46a');
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  cerchio(c, 0, 0, r * 0.83, '#c9392a');
  const gs = c.createRadialGradient(-r * 0.2, -r * 0.2, 0, 0, 0, r * 0.83);
  gs.addColorStop(0, 'rgba(255,120,90,0.35)');
  gs.addColorStop(1, 'rgba(120,20,10,0.25)');
  c.fillStyle = gs;
  c.beginPath();
  c.arc(0, 0, r * 0.83, 0, Math.PI * 2);
  c.fill();
  const moz = [
    [-0.32, -0.3, 0.2], [0.28, -0.38, 0.17], [0.05, 0.02, 0.2], [-0.4, 0.22, 0.16],
    [0.36, 0.2, 0.19], [-0.05, 0.45, 0.15], [0.02, -0.58, 0.13]
  ];
  for (const m of moz) {
    c.fillStyle = '#fff4de';
    c.beginPath();
    c.ellipse(m[0] * r, m[1] * r, m[2] * r, m[2] * r * 0.78, m[0] * 3, 0, Math.PI * 2);
    c.fill();
  }
  const foglie = [[-0.12, -0.18, 0.6], [0.42, -0.06, -0.4], [-0.3, 0.46, 1.2], [0.15, 0.36, 2.1]];
  for (const f of foglie) {
    c.fillStyle = '#2f9e4f';
    c.beginPath();
    c.ellipse(f[0] * r, f[1] * r, r * 0.11, r * 0.06, f[2], 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

function disegnaSito(c, t, W, H) {
  const L = 8;
  const u = t % L;
  const fade = 1 - seg(u, 7.55, 7.95);
  const sc = 168 * (E.inOutCubic(seg(u, 4.7, 5.7)) - E.inOutCubic(seg(u, 6.55, 7.35)));

  const gb = c.createLinearGradient(0, 0, 0, H);
  gb.addColorStop(0, '#111b34');
  gb.addColorStop(1, '#0a1124');
  c.fillStyle = gb;
  c.fillRect(0, 0, W, H);

  c.save();
  c.beginPath();
  c.rect(0, 36, W, H - 36);
  c.clip();

  /* scheletro di caricamento, con riflesso che scorre */
  const sk = (1 - seg(u, 0.75, 1.15)) * fade;
  if (sk > 0.01) {
    c.globalAlpha = sk * 0.6;
    const pezzi = [[34, 54, 120, 16], [34, 104, 250, 26], [34, 140, 210, 26], [34, 186, 230, 10], [34, 236, 120, 36], [330, 88, 276, 196]];
    for (const p of pezzi) riempi(c, p[0], p[1], p[2], p[3], 8, '#1b2742');
    const x = ((u * 520) % 900) - 200;
    const gg = c.createLinearGradient(x, 0, x + 160, 0);
    gg.addColorStop(0, 'rgba(255,255,255,0)');
    gg.addColorStop(0.5, 'rgba(255,255,255,0.06)');
    gg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gg;
    c.fillRect(0, 36, W, H);
    c.globalAlpha = 1;
  }

  c.translate(0, -sc);
  const blocco = (k, fn) => {
    const v = E.outCubic(seg(u, 0.75 + k * 0.09, 1.3 + k * 0.09)) * fade;
    if (v <= 0.001) return;
    c.save();
    c.globalAlpha = v;
    c.translate(0, (1 - v) * 12);
    fn();
    c.restore();
  };

  blocco(0, () => {
    cerchio(c, 42, 62, 10, '#ff7a3d');
    cerchio(c, 42, 62, 4, '#fff1dc');
    scrivi(c, 'Da Mario', 60, 62, 17, '#f4f6fb', 700, 'left', FONT_T);
    const voci = [T('Menù', 'Menu'), T('Orari', 'Hours'), T('Contatti', 'Contact')];
    let x = 604;
    for (let i = voci.length - 1; i >= 0; i--) {
      c.font = '500 13px ' + FONT;
      const w = c.measureText(voci[i]).width;
      scrivi(c, voci[i], x, 62, 13, '#9aa4b8', 500, 'right');
      x -= w + 22;
    }
  });
  blocco(1, () => {
    scrivi(c, T('La pizza come', 'Pizza the way'), 34, 118, 31, '#ffffff', 700, 'left', FONT_T);
    scrivi(c, T('si fa a Napoli', 'Naples makes it'), 34, 154, 31, '#3ee6ff', 700, 'left', FONT_T);
  });
  blocco(2, () => {
    scrivi(c, T('Forno a legna, impasto a 48 ore.', 'Wood-fired oven, 48-hour dough.'), 34, 192, 13.5, '#a9b3c7', 450);
    scrivi(c, T('Ordina online o prenota un tavolo.', 'Order online or book a table.'), 34, 211, 13.5, '#a9b3c7', 450);
  });
  blocco(3, () => {
    riempi(c, 34, 236, 124, 38, 19, '#3ee6ff');
    scrivi(c, T('Prenota', 'Book now'), 96, 255.5, 14.5, '#04121a', 700, 'center');
    bordo(c, 168, 236, 104, 38, 19, 'rgba(255,255,255,0.35)', 1.5);
    scrivi(c, T('Menù', 'Menu'), 220, 255.5, 14.5, '#e8ecf5', 600, 'center');
  });
  blocco(2, () => {
    c.save();
    rr(c, 330, 88, 276, 196, 16);
    c.clip();
    const gi = c.createLinearGradient(330, 88, 606, 284);
    gi.addColorStop(0, '#3a1c14');
    gi.addColorStop(1, '#7a2e18');
    c.fillStyle = gi;
    c.fillRect(330, 88, 276, 196);
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.beginPath();
    c.ellipse(470, 196, 96, 86, 0, 0, Math.PI * 2);
    c.fill();
    disegnaPizza(c, 468, 186, 76, t * 0.12);
    c.restore();
  });

  blocco(4, () => {
    scrivi(c, T('Orari, menù e mappa', 'Hours, menu and map'), 34, 322, 17, '#ffffff', 700, 'left', FONT_T);
    const card = [
      ['orologio', T('Orari', 'Hours'), T('Tutti i giorni 12–24', 'Every day 12–24')],
      ['lista', T('Menù', 'Menu'), T('42 pizze e fritti', '42 pizzas and fries')],
      ['pin', T('Dove siamo', 'Find us'), 'Via Toledo, Napoli']
    ];
    for (let i = 0; i < 3; i++) {
      const x = 34 + i * 194;
      riempi(c, x, 344, 180, 84, 12, '#16213a');
      cerchio(c, x + 26, 370, 14, i === 1 ? '#8b5cf6' : '#3ee6ff');
      icona(c, card[i][0], x + 17, 361, 18, '#06101a');
      scrivi(c, card[i][1], x + 48, 370, 14, '#ffffff', 700);
      scrivi(c, card[i][2], x + 16, 405, 12, '#9aa4b8', 450);
    }
  });
  blocco(5, () => {
    c.save();
    rr(c, 34, 444, 572, 118, 14);
    c.clip();
    c.fillStyle = '#10223a';
    c.fillRect(34, 444, 572, 118);
    c.strokeStyle = 'rgba(160,190,230,0.22)';
    c.lineWidth = 6;
    const strade = [[34, 480, 606, 470], [34, 530, 606, 548], [180, 444, 230, 562], [420, 444, 380, 562], [520, 444, 600, 562]];
    for (const s of strade) {
      c.beginPath();
      c.moveTo(s[0], s[1]);
      c.lineTo(s[2], s[3]);
      c.stroke();
    }
    c.fillStyle = 'rgba(62,230,255,0.12)';
    c.beginPath();
    c.ellipse(120, 560, 120, 26, 0, 0, Math.PI * 2);
    c.fill();
    const caduta = E.outBack(seg(u, 5.35, 5.8), 2.2);
    const py = 508 - 46 * (1 - caduta);
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.beginPath();
    c.ellipse(312, 512, 10 * caduta + 2, 4 * caduta + 1, 0, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha *= c01(caduta * 3);
    icona(c, 'pin', 294, py - 34, 36, '#ff5a4a');
    c.restore();
  });
  c.restore();

  /* barra del browser, sempre sopra */
  c.fillStyle = '#0a0f1d';
  c.fillRect(0, 0, W, 36);
  c.fillStyle = 'rgba(255,255,255,0.06)';
  c.fillRect(0, 35, W, 1);
  cerchio(c, 18, 18, 5.5, '#ff5f57');
  cerchio(c, 35, 18, 5.5, '#febc2e');
  cerchio(c, 52, 18, 5.5, '#28c840');
  riempi(c, 120, 8, 400, 20, 10, '#172036');
  icona(c, 'lucchetto', 132, 11.5, 13, '#6ee7a8');
  const url = 'damario.it';
  const quanti = Math.floor(seg(u, 0.1, 0.75) * url.length + 0.0001);
  const scritto = url.slice(0, quanti);
  scrivi(c, scritto, 152, 18.5, 12.5, '#dfe5f0', 500);
  if (u < 1.3 && Math.floor(u * 3) % 2 === 0) {
    c.font = '500 12.5px ' + FONT;
    const w = c.measureText(scritto).width;
    c.fillStyle = '#3ee6ff';
    c.fillRect(153 + w, 11, 1.5, 15);
  }
}

function disegnaChip(c, W, H, d) {
  riempi(c, 0, 0, W, H, H / 2, '#111a2e');
  bordo(c, 1, 1, W - 2, H - 2, H / 2 - 1, 'rgba(255,255,255,0.14)', 2);
  cerchio(c, 36, H / 2, 23, d.col);
  icona(c, d.ic, 24, H / 2 - 12, 24, '#06101a');
  scrivi(c, T(d.it, d.en), 72, H / 2 + 1, 25, '#f2f5fb', 600);
}

function disegnaRecensioni(c, W, H) {
  riempi(c, 0, 0, W, H, 22, '#111a2e');
  bordo(c, 1, 1, W - 2, H - 2, 21, 'rgba(255,255,255,0.14)', 2);
  for (let i = 0; i < 5; i++) icona(c, 'stella', 20 + i * 28, 18, 26, '#fbbf24');
  scrivi(c, '4,9', W - 22, 32, 30, '#ffffff', 700, 'right', FONT_T);
  scrivi(c, T('128 recensioni Google', '128 Google reviews'), 22, 72, 17, '#9aa4b8', 500);
}

function costruisciSito() {
  const o = nuovoOggetto(-0.2);

  const fin = parte(o, { pos: [-0.45, 0.2, -0.15], da: [0, -0.7, -0.3], giro: -0.5, ritardo: 0, durata: 0.55 });
  fin.add(scatola(3.2, 2.06, 0.1, 0.085, M.scocca));
  const sch = nuovoSchermo(640, 412, disegnaSito);
  o.schermi.push(sch);
  fin.add(schermo(3.1, 1.996, 0.06, matSchermo(sch.tex), 0, 0, 0.052));

  const dati = [
    { it: 'Chiama', en: 'Call', ic: 'tel', col: '#3ee6ff', pos: [1.64, 0.84, 0.6] },
    { it: 'WhatsApp', en: 'WhatsApp', ic: 'chat', col: '#25d366', pos: [1.9, 0.22, 0.88] },
    { it: 'Indicazioni', en: 'Directions', ic: 'pin', col: '#a78bfa', pos: [1.62, -0.4, 0.66] }
  ];
  const chip = [];
  dati.forEach((d, k) => {
    const g = parte(o, { pos: d.pos, da: [0.55, 0, -0.5], ritardo: 0.22 + k * 0.08, durata: 0.5 });
    const interno = new THREE.Group();
    g.add(interno);
    interno.add(scatola(1.14, 0.37, 0.07, 0.18, M.scocca));
    const tx = nuovaTexture(224, 72, (c, W, H) => disegnaChip(c, W, H, d));
    interno.add(schermo(1.11, 0.357, 0.17, matSchermo(tx.tex), 0, 0, 0.037));
    const onda = creaOnda(interno, d.col === '#25d366' ? 0x25d366 : CIANO);
    onda.m.position.set(-0.37, 0, 0.05);
    chip.push({ g, interno, onda, fase: k * 1.9 });
  });

  const rec = parte(o, { pos: [-1.62, -0.95, 0.55], da: [-0.4, -0.2, -0.4], ritardo: 0.46, durata: 0.5 });
  const recI = new THREE.Group();
  rec.add(recI);
  recI.add(scatola(1.36, 0.51, 0.07, 0.11, M.scocca));
  const txr = nuovaTexture(268, 100, disegnaRecensioni);
  recI.add(schermo(1.32, 0.4925, 0.1, matSchermo(txr.tex), 0, 0, 0.037));

  /* cursore: freccia con contorno scuro, punta nell'origine */
  const forma = new THREE.Shape();
  forma.moveTo(0, 0);
  forma.lineTo(0, -0.42);
  forma.lineTo(0.1, -0.33);
  forma.lineTo(0.17, -0.48);
  forma.lineTo(0.23, -0.45);
  forma.lineTo(0.16, -0.31);
  forma.lineTo(0.29, -0.31);
  forma.closePath();
  const geoDentro = new THREE.ExtrudeGeometry(forma, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 });
  const geoFuori = new THREE.ExtrudeGeometry(forma, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.028, bevelSegments: 2 });
  const gc = parte(o, { pos: [0, 0, 0], da: [0, 0, 0.6], ritardo: 0.5, durata: 0.45 });
  const cursore = new THREE.Group();
  gc.add(cursore);
  const dentro = new THREE.Mesh(geoDentro, fisico(0xffffff, 0.3, 0));
  dentro.position.z = 0.02;
  const fuori = new THREE.Mesh(geoFuori, M.nero);
  cursore.add(fuori, dentro);
  cursore.scale.setScalar(0.85);

  const riposo = [0.55, -1.12, 1.25];
  const c0 = [dati[0].pos[0] - 0.36, dati[0].pos[1] - 0.04, dati[0].pos[2] + 0.12];
  const c1 = [dati[1].pos[0] - 0.36, dati[1].pos[1] - 0.04, dati[1].pos[2] + 0.12];
  const sulloSchermo = [0.6, -0.3, 0.45];
  const percorso = [
    [0.0, riposo], [1.5, riposo], [2.2, c0], [2.75, c0], [3.45, c1], [4.0, c1],
    [4.65, sulloSchermo], [6.6, sulloSchermo], [7.4, riposo], [8.0, riposo]
  ];
  const click = [[2.33, 0], [3.58, 1]];
  let ultimoClick = -1;

  o.aggiorna = (t) => {
    const u = t % 8;
    let a = percorso[0];
    let b = percorso[0];
    for (let i = 0; i < percorso.length - 1; i++) {
      if (u >= percorso[i][0] && u <= percorso[i + 1][0]) {
        a = percorso[i];
        b = percorso[i + 1];
        break;
      }
    }
    const k = E.inOutCubic(seg(u, a[0], b[0]));
    const arco = Math.sin(Math.PI * k) * 0.12;
    cursore.position.set(mix(a[1][0], b[1][0], k), mix(a[1][1], b[1][1], k) + arco, mix(a[1][2], b[1][2], k));
    let premuto = 0;
    for (let i = 0; i < click.length; i++) {
      const pr = bump(u, click[i][0] - 0.05, 0.22);
      premuto = Math.max(premuto, pr);
      const ch = chip[click[i][1]];
      ch.interno.position.z = -0.06 * pr;
      ch.interno.scale.setScalar(1 - 0.05 * pr);
      const id = Math.floor(t / 8) * 10 + i;
      if (u >= click[i][0] && u < click[i][0] + 0.3 && ultimoClick !== id) {
        ultimoClick = id;
        ch.onda.avvia(t);
      }
    }
    cursore.scale.setScalar(0.85 * (1 - 0.14 * premuto));
    for (const ch of chip) {
      ch.g.children[0].position.y = Math.sin(t * 1.1 + ch.fase) * 0.035 * movimento;
      ch.onda.aggiorna(t, 0.55, 2.4);
    }
    recI.position.y = Math.sin(t * 0.9 + 2) * 0.03 * movimento;
  };
}

/* =================== 1 · APP E SOFTWARE: portatile + telefono ============= */

function disegnaTastiera(c, W, H) {
  riempi(c, 18, 14, W - 36, 196, 12, '#1a2030');
  const colonne = 14;
  const lw = (W - 52) / colonne;
  for (let r = 0; r < 5; r++) {
    for (let k = 0; k < colonne; k++) {
      let w = lw - 4;
      let x = 26 + k * lw;
      if (r === 4) {
        if (k < 4 || k > 9) {
          /* tasti normali */
        } else if (k === 4) {
          w = lw * 6 - 4;
        } else continue;
      }
      riempi(c, x, 22 + r * 37.5, w, 33, 5, '#0d121d');
      c.fillStyle = 'rgba(255,255,255,0.05)';
      c.fillRect(x + 3, 23 + r * 37.5, w - 6, 1);
    }
  }
  riempi(c, W / 2 - 86, 226, 172, 104, 12, 'rgba(255,255,255,0.045)');
  bordo(c, W / 2 - 86, 226, 172, 104, 12, 'rgba(255,255,255,0.1)', 1.5);
}

function disegnaDashboard(c, t, W, H) {
  const L = 6.5;
  const u = t % L;
  const vis = seg(u, 0, 0.3) * (1 - seg(u, 6.1, 6.45));
  c.fillStyle = '#0b1120';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#080d19';
  c.fillRect(0, 0, 58, H);
  const gl = c.createLinearGradient(15, 16, 43, 44);
  gl.addColorStop(0, '#3ee6ff');
  gl.addColorStop(1, '#8b5cf6');
  riempi(c, 15, 16, 28, 28, 8, gl);
  for (let i = 0; i < 5; i++) riempi(c, 19, 72 + i * 44, 20, 20, 6, i === 0 ? '#3ee6ff' : '#243050');
  riempi(c, 0, 70, 3, 24, 2, '#3ee6ff');

  scrivi(c, T('Panoramica', 'Overview'), 78, 33, 20, '#ffffff', 700, 'left', FONT_T);
  riempi(c, 480, 20, 70, 26, 13, 'rgba(52,211,153,0.14)');
  cerchio(c, 496, 33, 4 + Math.sin(t * 4) * 0.8, '#34d399');
  scrivi(c, 'Live', 508, 33.5, 12.5, '#34d399', 600);
  cerchio(c, 588, 33, 14, '#26324f');
  scrivi(c, 'A', 588, 33.5, 13, '#e8ecf5', 700, 'center');

  c.save();
  c.globalAlpha = vis;
  const conta = E.outExpo(seg(u, 0.3, 1.7));
  const kpi = [
    [T('Ordini', 'Orders'), String(Math.round(128 * conta)), '+12%'],
    [T('Incasso', 'Revenue'), T(Math.round(3420 * conta).toLocaleString('it-IT') + ' €', '€' + Math.round(3420 * conta).toLocaleString('en-US')), '+8%'],
    [T('Clienti', 'Customers'), String(Math.round(86 * conta)), '+5%']
  ];
  for (let i = 0; i < 3; i++) {
    const x = 78 + i * 182;
    const e = E.outCubic(seg(u, 0.15 + i * 0.1, 0.7 + i * 0.1));
    c.save();
    c.globalAlpha = vis * e;
    c.translate(0, (1 - e) * 10);
    riempi(c, x, 58, 170, 70, 12, '#121b31');
    scrivi(c, kpi[i][0], x + 14, 78, 12, '#8a95ab', 500);
    scrivi(c, kpi[i][1], x + 14, 106, 23, '#ffffff', 700, 'left', FONT_T);
    riempi(c, x + 116, 96, 42, 20, 10, 'rgba(52,211,153,0.15)');
    scrivi(c, kpi[i][2], x + 137, 106.5, 11, '#34d399', 600, 'center');
    c.restore();
  }

  /* grafico che si disegna da solo */
  riempi(c, 78, 140, 340, 176, 12, '#121b31');
  scrivi(c, T('Vendite della settimana', 'Sales this week'), 92, 160, 13, '#c9d1e0', 600);
  c.strokeStyle = 'rgba(255,255,255,0.05)';
  c.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.moveTo(92, 186 + i * 34);
    c.lineTo(404, 186 + i * 34);
    c.stroke();
  }
  const dati = [0.28, 0.4, 0.34, 0.52, 0.47, 0.6, 0.55, 0.72, 0.68, 0.86];
  const px = (i) => 92 + (i / (dati.length - 1)) * 312;
  const py = (v) => 300 - v * 112;
  const pr = E.inOutCubic(seg(u, 0.6, 2.3)) * (dati.length - 1);
  const ultimo = Math.floor(pr);
  const fr = pr - ultimo;
  const punti = [];
  for (let i = 0; i <= ultimo && i < dati.length; i++) punti.push([px(i), py(dati[i])]);
  if (ultimo < dati.length - 1) punti.push([mix(px(ultimo), px(ultimo + 1), fr), mix(py(dati[ultimo]), py(dati[ultimo + 1]), fr)]);
  if (punti.length > 1) {
    const ga = c.createLinearGradient(0, 180, 0, 300);
    ga.addColorStop(0, 'rgba(62,230,255,0.28)');
    ga.addColorStop(1, 'rgba(62,230,255,0)');
    c.beginPath();
    c.moveTo(punti[0][0], 300);
    for (const p of punti) c.lineTo(p[0], p[1]);
    c.lineTo(punti[punti.length - 1][0], 300);
    c.closePath();
    c.fillStyle = ga;
    c.fill();
    c.beginPath();
    c.moveTo(punti[0][0], punti[0][1]);
    for (const p of punti) c.lineTo(p[0], p[1]);
    c.strokeStyle = '#3ee6ff';
    c.lineWidth = 2.5;
    c.lineJoin = 'round';
    c.stroke();
    const testa = punti[punti.length - 1];
    cerchio(c, testa[0], testa[1], 9, 'rgba(62,230,255,0.2)');
    cerchio(c, testa[0], testa[1], 4.5, '#ffffff');
  }

  /* tabella del foglio Google: una riga si aggiorna da sola */
  riempi(c, 430, 140, 196, 246, 12, '#121b31');
  scrivi(c, T('Foglio Google', 'Google Sheet'), 444, 160, 13, '#c9d1e0', 600);
  const righe = [
    ['Margherita', '42'], ['Diavola', '31'], ['Marinara', '18'], ['Capricciosa', '27'], ['Bufala', '22'], ['Fritti', '35']
  ];
  const lampo = bump(u, 3.0, 1.1);
  for (let i = 0; i < righe.length; i++) {
    const y = 184 + i * 32;
    if (i === 1 && lampo > 0) riempi(c, 438, y - 13, 180, 26, 6, 'rgba(62,230,255,' + (0.22 * lampo).toFixed(3) + ')');
    scrivi(c, righe[i][0], 446, y, 12, '#9aa4b8', 500);
    let v = righe[i][1];
    if (i === 1 && u > 3.25) v = '32';
    scrivi(c, v, 610, y, 12.5, i === 1 && lampo > 0 ? '#3ee6ff' : '#e8ecf5', 600, 'right');
    if (i < righe.length - 1) {
      c.fillStyle = 'rgba(255,255,255,0.05)';
      c.fillRect(444, y + 16, 168, 1);
    }
  }

  /* avviso che entra e poi esce */
  const ent = E.outBack(seg(u, 3.0, 3.45), 1.3) * (1 - E.inOutCubic(seg(u, 5.1, 5.5)));
  if (ent > 0.001) {
    c.save();
    c.globalAlpha = vis * c01(ent);
    c.translate((1 - ent) * -40, 0);
    riempi(c, 78, 328, 340, 46, 12, '#18233d');
    bordo(c, 78, 328, 340, 46, 12, 'rgba(52,211,153,0.35)', 1.5);
    cerchio(c, 102, 351, 12, '#34d399');
    icona(c, 'ok', 94, 343, 16, '#06101a');
    scrivi(c, T('Foglio aggiornato da solo', 'Sheet updated automatically'), 124, 351, 13, '#ffffff', 600);
    scrivi(c, '09:41', 404, 351, 11.5, '#7d89a6', 500, 'right');
    c.restore();
  }
  c.restore();
}

function disegnaAppTelefono(c, t, W, H) {
  const L = 6.5;
  const u = t % L;
  c.fillStyle = '#0b1120';
  c.fillRect(0, 0, W, H);
  scrivi(c, '9:41', 22, 16, 11, '#e8ecf5', 600);
  riempi(c, 166, 11, 20, 10, 3, '#e8ecf5');
  scrivi(c, T('Ordini', 'Orders'), 16, 52, 21, '#ffffff', 700, 'left', FONT_T);
  scrivi(c, T('Oggi · 24 nuovi', 'Today · 24 new'), 16, 74, 11.5, '#8a95ab', 500);
  const persone = [
    ['Marco', T('2 margherite', '2 margheritas'), '14,00', '#3ee6ff'],
    ['Giulia', T('1 diavola', '1 diavola'), '8,50', '#8b5cf6'],
    ['Sara', T('3 fritti', '3 fried'), '9,00', '#f59e0b'],
    ['Luca', T('1 bufala', '1 bufala'), '11,00', '#34d399'],
    ['Anna', T('2 marinare', '2 marinaras'), '12,00', '#f472b6']
  ];
  const nuovo = E.outCubic(seg(u, 2.9, 3.4)) * (1 - seg(u, 6.0, 6.4));
  for (let i = 0; i < persone.length; i++) {
    const y = 92 + i * 56;
    riempi(c, 10, y, 184, 48, 12, i === 0 && nuovo > 0 ? 'rgba(62,230,255,' + (0.1 + 0.12 * nuovo).toFixed(3) + ')' : '#121b31');
    cerchio(c, 32, y + 24, 13, persone[i][3]);
    scrivi(c, persone[i][0][0], 32, y + 24.5, 12, '#06101a', 700, 'center');
    scrivi(c, persone[i][0], 52, y + 17, 12, '#ffffff', 600);
    scrivi(c, persone[i][1], 52, y + 33, 10.5, '#8a95ab', 500);
    scrivi(c, T(persone[i][2] + ' €', '€' + persone[i][2].replace(',', '.')), 184, y + 24.5, 11.5, '#e8ecf5', 600, 'right');
  }
  c.fillStyle = '#080d19';
  c.fillRect(0, H - 40, W, 40);
  for (let i = 0; i < 4; i++) riempi(c, 26 + i * 44, H - 28, 18, 16, 5, i === 0 ? '#3ee6ff' : '#2a3654');

  /* notifica che scende dall'alto */
  const n = E.outBack(seg(u, 2.4, 2.85), 1.2) * (1 - E.inOutCubic(seg(u, 4.6, 5.0)));
  if (n > 0.001) {
    const y = -62 + 70 * n;
    c.save();
    c.globalAlpha = c01(n * 1.5);
    riempi(c, 8, y, 188, 56, 14, 'rgba(28,38,62,0.97)');
    bordo(c, 8, y, 188, 56, 14, 'rgba(255,255,255,0.12)', 1);
    const gi = c.createLinearGradient(18, y + 14, 44, y + 40);
    gi.addColorStop(0, '#3ee6ff');
    gi.addColorStop(1, '#8b5cf6');
    riempi(c, 18, y + 14, 26, 26, 7, gi);
    scrivi(c, T('Nuovo ordine #2041', 'New order #2041'), 52, y + 21, 11, '#ffffff', 700);
    scrivi(c, T('2 margherite · 14,00 €', '2 margheritas · €14.00'), 52, y + 37, 10, '#b3bdd0', 500);
    c.restore();
  }
}

function costruisciApp() {
  const o = nuovoOggetto(0.3);

  const base = parte(o, { pos: [-0.38, -1.0, 0.1], da: [0, -0.4, 0], giro: 0.45, ritardo: 0, durata: 0.5 });
  base.add(scatola(2.7, 0.085, 1.8, 0.038, M.grafite));
  const txk = nuovaTexture(540, 350, disegnaTastiera, telefono ? 1 : 1.5);
  const tastiera = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 1.62),
    new THREE.MeshStandardMaterial({ map: txk.tex, transparent: true, roughness: 0.6, metalness: 0.2 })
  );
  tastiera.rotation.x = -Math.PI / 2;
  tastiera.position.set(0, 0.044, 0.03);
  base.add(tastiera);

  const cerniera = new THREE.Group();
  cerniera.position.set(0, 0.043, -0.88);
  base.add(cerniera);
  const coperchio = scatola(2.7, 1.74, 0.05, 0.038, M.grafite, 0, 0.87, -0.025);
  cerniera.add(coperchio);
  const nero = schermo(2.62, 1.66, 0.04, M.neroLucido, 0, 0.87, 0.001);
  cerniera.add(nero);
  const sch = nuovoSchermo(640, 400, disegnaDashboard, 1.2);
  o.schermi.push(sch);
  const matLap = matSchermo(sch.tex);
  cerniera.add(schermo(2.5, 1.5625, 0.025, matLap, 0, 0.9, 0.004));

  const tel = parte(o, { pos: [1.55, -0.3, 0.62], rot: [0, -0.42, 0], da: [0.7, 0, 0], giro: -0.7, ritardo: 0.32, durata: 0.5 });
  const telI = new THREE.Group();
  tel.add(telI);
  telI.add(scatola(0.74, 1.5, 0.075, 0.12, M.scocca));
  const scht = nuovoSchermo(204, 432, disegnaAppTelefono, 0.6);
  o.schermi.push(scht);
  telI.add(schermo(0.68, 1.44, 0.1, matSchermo(scht.tex), 0, 0, 0.039));

  o.aggiorna = (t) => {
    const a = seg(t, 0.35, 1.35);
    cerniera.rotation.x = mix(Math.PI / 2 * 0.985, -0.3, E.outBack(a, 1.25));
    const acceso = E.outCubic(seg(t, 1.05, 1.6));
    matLap.color.setRGB(0.7 * acceso, 0.7 * acceso, 0.7 * acceso);
    const u = (t - 0.6) % 6.5;
    const x = u - 2.4;
    telI.rotation.z = x > 0 && x < 0.5 ? Math.sin(x * 70) * 0.035 * Math.exp(-x * 7) : 0;
    telI.position.y = Math.sin(t * 1.1) * 0.04 * movimento;
  };
}

/* ===================== 2 · MINECRAFT: blocco + piccone ==================== */

const ERBA = ['#5b9b37', '#66a83f', '#73b548', '#4f8c30', '#5fa13b', '#6daf45'];
const TERRA = ['#8b5a37', '#7b4e2f', '#966443', '#6e4529', '#9e6c47', '#835536'];

function pixelCasuale(palette, x, y, s) {
  return palette[Math.floor(hash(x, y, s) * palette.length) % palette.length];
}

function texErbaCima() {
  return texturePixel((c, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        c.fillStyle = hash(x, y, 5) > 0.92 ? '#467d29' : pixelCasuale(ERBA, x, y, 1);
        c.fillRect(x, y, 1, 1);
      }
    }
  });
}
function texErbaLato() {
  return texturePixel((c, n) => {
    for (let x = 0; x < n; x++) {
      const prof = 3 + (hash(x, 0, 7) > 0.55 ? 1 : 0) + (hash(x, 0, 9) > 0.85 ? 1 : 0);
      for (let y = 0; y < n; y++) {
        let col;
        if (y < prof) col = pixelCasuale(ERBA, x, y, 2);
        else if (hash(x, y, 6) > 0.93) col = '#5f3b23';
        else col = pixelCasuale(TERRA, x, y, 3);
        c.fillStyle = col;
        c.fillRect(x, y, 1, 1);
      }
    }
  });
}
function texTerra() {
  return texturePixel((c, n) => {
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        c.fillStyle = hash(x, y, 8) > 0.93 ? '#5f3b23' : pixelCasuale(TERRA, x, y, 4);
        c.fillRect(x, y, 1, 1);
      }
    }
  });
}
/* crepe che crescono dal centro: 4 stadi */
function textureCrepe() {
  const pts = [];
  const visti = new Set();
  const rami = [[8, 8, 1, 0], [8, 8, -1, 1], [8, 8, 0, -1], [7, 9, -1, 0], [9, 7, 1, 1], [8, 8, 1, -1], [8, 9, 0, 1]];
  for (let r = 0; r < rami.length; r++) {
    let x = rami[r][0];
    let y = rami[r][1];
    const dx = rami[r][2];
    const dy = rami[r][3];
    for (let s = 0; s < 10; s++) {
      if (x >= 0 && y >= 0 && x < 16 && y < 16) {
        const k = x + ',' + y;
        if (!visti.has(k)) {
          visti.add(k);
          pts.push([x, y, s]);
        }
      }
      x += dx;
      y += dy;
      const h = hash(r, s, 11);
      if (h < 0.3) {
        if (dx !== 0) y += h < 0.15 ? 1 : -1;
        else x += h < 0.15 ? 1 : -1;
      }
    }
  }
  const stadi = [];
  for (let k = 0; k < 4; k++) {
    const limite = (k + 1) * 2.4;
    stadi.push(
      texturePixel((c) => {
        for (const p of pts) {
          if (p[2] > limite) continue;
          c.fillStyle = p[2] < limite - 1.2 ? 'rgba(10,6,4,0.72)' : 'rgba(10,6,4,0.45)';
          c.fillRect(p[0], p[1], 1, 1);
        }
      })
    );
  }
  return stadi;
}

/* Piccone di diamante in stile Minecraft, 16×16 come un oggetto dell'inventario:
   manico in diagonale a due toni e testa ad arco sottile che lo incrocia poco
   prima della punta del manico. Nella scena è specchiato: impugnatura in basso a destra. */
const PICCONE = [
  '................',
  '................',
  '.....oooooo.....',
  '....oLDDMMDoWh..',
  '.....oooooDDHk..',
  '..........WDDo..',
  '.........WHkDDo.',
  '........Whk.oMo.',
  '.......WHk..oMo.',
  '......Whk...oDo.',
  '.....WHk....oDo.',
  '....Whk.....oLo.',
  '...WHk.......o..',
  '..Whk...........',
  '..kk............',
  '................'
];
const COLORI_PICCONE = {
  o: '#0d3d37',
  L: '#8ef9ea',
  D: '#33d6c2',
  M: '#24ab9b',
  h: '#9a7038',
  H: '#7d5a2c',
  W: '#4d3517',
  k: '#20160a'
};

function costruisciPiccone() {
  const lato = 0.1;
  const celle = [];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const ch = PICCONE[y][15 - x];
      if (ch !== '.') celle.push([x, y, ch]);
    }
  }
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0 });
  const im = new THREE.InstancedMesh(geoCubo, mat, celle.length);
  const col = new THREE.Color();
  /* impugnatura (perno della rotazione) in fondo al manico, dopo lo specchio */
  const px = 12.5;
  const py = 13.5;
  for (let i = 0; i < celle.length; i++) {
    const c = celle[i];
    dummy.position.set((c[0] - px) * lato, (py - c[1]) * lato, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(lato * 1.001, lato * 1.001, lato);
    dummy.updateMatrix();
    im.setMatrixAt(i, dummy.matrix);
    col.set(COLORI_PICCONE[c[2]]);
    im.setColorAt(i, col);
  }
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  /* punta che colpisce: fondo del pixel (13,11) dello sprite → (2,11) specchiato */
  const punta = new THREE.Vector3((2 - px) * lato, (py - 11.5) * lato, 0);
  return { im, punta };
}

function costruisciMinecraft() {
  const o = nuovoOggetto(0.05);
  const LATO = 1.3;

  const bG = parte(o, { pos: [-0.5, -0.55, 0], da: [0, 1.1, 0], ritardo: 0, durata: 0.55 });
  const bInt = new THREE.Group();
  bInt.rotation.y = 0.62;
  bG.add(bInt);
  const lato = new THREE.MeshStandardMaterial({ map: texErbaLato(), roughness: 0.92, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0 });
  const cima = new THREE.MeshStandardMaterial({ map: texErbaCima(), roughness: 0.92, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0 });
  const fondo = new THREE.MeshStandardMaterial({ map: texTerra(), roughness: 0.92, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0 });
  const mats = [lato, lato, cima, fondo, lato, lato];
  const geoB = new THREE.BoxGeometry(LATO, LATO, LATO);
  const blocco = new THREE.Mesh(geoB, mats);
  bInt.add(blocco);
  const crepe = textureCrepe();
  const matCrepa = new THREE.MeshBasicMaterial({ map: crepe[0], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  const crepa = new THREE.Mesh(new THREE.BoxGeometry(LATO * 1.004, LATO * 1.004, LATO * 1.004), matCrepa);
  crepa.visible = false;
  blocco.add(crepa);

  const pG = parte(o, { pos: [1.04, -0.33, -0.01], da: [0.7, 0.5, 0], ritardo: 0.28, durata: 0.5 });
  const perno = new THREE.Group();
  perno.rotation.y = -0.28;
  pG.add(perno);
  const pic = costruisciPiccone();
  const braccio = new THREE.Group();
  braccio.add(pic.im);
  perno.add(braccio);

  const schegge = sistemaParticelle(48, o.corpo);
  const coloriSchegge = ERBA.concat(TERRA).concat(TERRA);
  const vPunta = new THREE.Vector3();

  /* angoli del colpo (radianti, intorno all'impugnatura) */
  const A_RIPOSO = -0.5;
  const A_CARICA = -1.3;
  const A_COLPO = -0.2;
  const PERIODO = 1.3;
  let ultimoEvento = -1;
  let tImpatto = -99;
  let tRottura = -99;

  o.aggiorna = (t, dt) => {
    const tt = t - 1.0;
    let ang = A_RIPOSO;
    let colpi = 0;
    let fase = 'riposo';
    let u = 0;
    let ciclo = 0;
    if (tt > 0) {
      const C = PERIODO * 4 + 1.5;
      ciclo = Math.floor(tt / C);
      u = tt - ciclo * C;
      if (u < PERIODO * 4) {
        const k = Math.floor(u / PERIODO);
        const v = u - k * PERIODO;
        colpi = k;
        if (v < 0.5) ang = mix(A_RIPOSO, A_CARICA, E.inOutSine(seg(v, 0, 0.5)));
        else if (v < 0.62) ang = mix(A_CARICA, A_COLPO, E.inQuad(seg(v, 0.5, 0.62)));
        else if (v < 0.68) ang = A_COLPO;
        else ang = mix(A_COLPO, A_RIPOSO, E.outBack(seg(v, 0.68, 1.2), 1.3));
        if (v >= 0.62) colpi = k + 1;
        const id = ciclo * 10 + k;
        if (v >= 0.62 && v < 0.9 && ultimoEvento !== id) {
          ultimoEvento = id;
          tImpatto = t;
          o.radice.updateMatrixWorld(true);
          vPunta.copy(pic.punta);
          pic.im.localToWorld(vPunta);
          o.corpo.worldToLocal(vPunta);
          schegge.emetti(vPunta, coloriSchegge, k === 3 ? 6 : 9, { vel: 1.3, su: 2.4, dim: 0.085, vita: 0.85, spinta: [-0.6, 0, 0.3] });
        }
        fase = 'colpi';
      } else {
        fase = 'rottura';
        colpi = 4;
        const id = ciclo * 10 + 9;
        if (ultimoEvento !== id) {
          ultimoEvento = id;
          tRottura = t;
          vTmp.set(-0.5, -0.4, 0);
          schegge.emetti(vTmp, coloriSchegge, 22, { vel: 1.8, su: 2.8, dim: 0.16, vita: 1.0, sparsa: 0.9 });
        }
      }
    }
    braccio.rotation.z = ang;

    /* il blocco: schiacciato a ogni colpo, sparisce alla rottura e ricade nuovo */
    const xi = t - tImpatto;
    const f = oscillaSmorzata(xi, 30, 11);
    let sb = 1;
    let yb = 0;
    if (fase === 'rottura') {
      const r = u - PERIODO * 4;
      if (r < 0.14) sb = 1 - E.inQuad(seg(r, 0, 0.14));
      else if (r < 0.6) sb = 0;
      else {
        const e = seg(r, 0.6, 1.15);
        sb = E.outBack(e, 2);
        yb = (1 - E.outCubic(e)) * 0.8;
      }
    }
    bInt.scale.set(sb * (1 + 0.035 * f), sb * (1 - 0.07 * f), sb * (1 + 0.035 * f));
    bInt.position.y = yb - (1 - sb) * 0.3;
    bInt.visible = sb > 0.001;
    const lampo = xi >= 0 ? 0.1 * Math.exp(-xi * 16) : 0;
    lato.emissiveIntensity = lampo;
    cima.emissiveIntensity = lampo;
    fondo.emissiveIntensity = lampo;
    const stadio = fase === 'rottura' ? 4 : colpi;
    crepa.visible = stadio > 0 && stadio <= 4 && sb > 0.6;
    if (crepa.visible) matCrepa.map = crepe[Math.min(3, stadio - 1)];
    pG.children[0].position.y = Math.sin(t * 0.9) * 0.02 * movimento;
    schegge.aggiorna(dt, -1.2);
  };
}

/* ============== 3 · ROBLOX: personaggio a blocchi su piattaforma =========== */

function texBorchie() {
  const n = 64;
  const cv = document.createElement('canvas');
  cv.width = n;
  cv.height = n;
  const c = cv.getContext('2d');
  c.fillStyle = '#26324f';
  c.fillRect(0, 0, n, n);
  const g = c.createRadialGradient(28, 28, 2, 32, 32, 20);
  g.addColorStop(0, '#46598a');
  g.addColorStop(1, '#2e3c60');
  c.fillStyle = 'rgba(0,0,0,0.35)';
  c.beginPath();
  c.arc(34, 35, 18, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = g;
  c.beginPath();
  c.arc(32, 32, 17, 0, Math.PI * 2);
  c.fill();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 6);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}
function texViso(chiusi) {
  const n = 128;
  const cv = document.createElement('canvas');
  cv.width = n;
  cv.height = n;
  const c = cv.getContext('2d');
  c.fillStyle = '#141824';
  c.strokeStyle = '#141824';
  c.lineCap = 'round';
  if (chiusi) {
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(36, 54);
    c.lineTo(52, 54);
    c.moveTo(76, 54);
    c.lineTo(92, 54);
    c.stroke();
  } else {
    c.beginPath();
    c.ellipse(44, 52, 7, 12, 0, 0, Math.PI * 2);
    c.ellipse(84, 52, 7, 12, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(46, 47, 2.6, 0, Math.PI * 2);
    c.arc(86, 47, 2.6, 0, Math.PI * 2);
    c.fill();
  }
  c.lineWidth = 6;
  c.beginPath();
  c.arc(64, 70, 20, 0.2 * Math.PI, 0.8 * Math.PI);
  c.stroke();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function costruisciRoblox() {
  const o = nuovoOggetto(-0.35);
  const pelle = fisico(0xe6bd45, 0.55, 0.02);
  const maglia = fisico(0x22b8d6, 0.45, 0.05);
  const pantaloni = fisico(0x5b3fd0, 0.5, 0.05);
  const scarpe = opaco(0x161b28, 0.5);

  const piat = parte(o, { pos: [0, -1.26, 0], da: [0, -0.35, 0], ritardo: 0, durata: 0.45 });
  piat.add(scatola(2.7, 0.16, 2.1, 0.05, M.scocca));
  const borchie = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.0),
    new THREE.MeshStandardMaterial({ map: texBorchie(), roughness: 0.55, metalness: 0.1 })
  );
  borchie.rotation.x = -Math.PI / 2;
  borchie.position.y = 0.081;
  piat.add(borchie);

  const pers = parte(o, { pos: [0, -1.18, 0], da: [0, 1.4, 0], ritardo: 0.18, durata: 0.55, scala: 0.85 });
  const salto = new THREE.Group();
  pers.add(salto);
  const bacino = new THREE.Group();
  bacino.position.y = 0.92;
  salto.add(bacino);
  bacino.add(scatola(0.88, 0.88, 0.44, 0.07, maglia, 0, 0.44, 0));
  const txEmblema = nuovaTexture(128, 128, (c) => {
    riempi(c, 16, 16, 96, 96, 24, 'rgba(5,7,13,0.55)');
    scrivi(c, '</>', 64, 66, 40, '#e8fbff', 700, 'center', FONT_T);
  }, 2);
  const emblema = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.42),
    new THREE.MeshStandardMaterial({ map: txEmblema.tex, transparent: true, roughness: 0.5 })
  );
  emblema.position.set(0, 0.5, 0.222);
  bacino.add(emblema);

  const collo = new THREE.Group();
  collo.position.y = 0.88;
  bacino.add(collo);
  const testa = new THREE.Group();
  collo.add(testa);
  /* testa classica: cilindro con bordi arrotondati (profilo ruotato) */
  const RT = 0.345;
  const HT = 0.6;
  const KT = 0.1;
  const profilo = [new THREE.Vector2(0, -HT / 2)];
  for (let i = 0; i <= 6; i++) {
    const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2);
    profilo.push(new THREE.Vector2(RT - KT + Math.cos(a) * KT, -HT / 2 + KT + Math.sin(a) * KT));
  }
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * (Math.PI / 2);
    profilo.push(new THREE.Vector2(RT - KT + Math.cos(a) * KT, HT / 2 - KT + Math.sin(a) * KT));
  }
  profilo.push(new THREE.Vector2(0, HT / 2));
  const capo = new THREE.Mesh(new THREE.LatheGeometry(profilo, telefono ? 24 : 40), pelle);
  capo.position.y = 0.33;
  testa.add(capo);
  const texAperti = texViso(false);
  const texChiusi = texViso(true);
  const matViso = new THREE.MeshBasicMaterial({ map: texAperti, transparent: true, depthWrite: false });
  /* il viso segue la curva della testa */
  const viso = new THREE.Mesh(new THREE.CylinderGeometry(RT + 0.003, RT + 0.003, 0.46, 16, 1, true, -0.66, 1.32), matViso);
  viso.position.y = 0.33;
  testa.add(viso);

  const spalle = [];
  for (const s of [-1, 1]) {
    const spalla = new THREE.Group();
    spalla.position.set(s * 0.66, 0.8, 0);
    spalla.add(scatola(0.42, 0.88, 0.42, 0.07, pelle, 0, -0.36, 0));
    bacino.add(spalla);
    spalle.push(spalla);
  }
  const anche = [];
  for (const s of [-1, 1]) {
    const anca = new THREE.Group();
    anca.position.set(s * 0.22, 0, 0);
    anca.add(scatola(0.43, 0.84, 0.44, 0.06, pantaloni, 0, -0.42, 0));
    anca.add(scatola(0.45, 0.12, 0.47, 0.05, scarpe, 0, -0.86, 0.01));
    bacino.add(anca);
    anche.push(anca);
  }

  /* moneta da raccogliere al culmine del salto */
  const mon = parte(o, { pos: [0, 1.28, 0.05], da: [0, 0.4, 0], ritardo: 0.45, durata: 0.5 });
  const moneta = new THREE.Group();
  mon.add(moneta);
  const oro = new THREE.MeshStandardMaterial({ color: 0xffc83d, roughness: 0.28, metalness: 1, emissive: 0x6a3a00, emissiveIntensity: 0.5 });
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 40), oro);
  disco.rotation.x = Math.PI / 2;
  moneta.add(disco);
  const bordino = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 40), oro);
  bordino.position.z = 0.032;
  moneta.add(bordino);

  const txPiu = nuovaTexture(128, 64, (c) => {
    c.font = '800 46px ' + FONT_T;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 8;
    c.strokeStyle = 'rgba(20,12,0,0.85)';
    c.strokeText('+1', 64, 34);
    c.fillStyle = '#ffd34d';
    c.fillText('+1', 64, 34);
  }, 2);
  const piu = new THREE.Sprite(new THREE.SpriteMaterial({ map: txPiu.tex, transparent: true, depthWrite: false }));
  piu.scale.set(0.6, 0.3, 1);
  piu.visible = false;
  o.corpo.add(piu);

  const scintille = sistemaParticelle(24, o.corpo, new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.8, emissive: 0x7a4a00, emissiveIntensity: 0.6 }));
  let ultimoCiclo = -1;

  o.aggiorna = (t, dt) => {
    const tt = Math.max(0, t - 0.95);
    const L = 5.8;
    const ciclo = Math.floor(tt / L);
    const u = tt - ciclo * L;
    const resp = Math.sin(t * 2.2) * 0.012 * movimento;
    let y = 0;
    let sx = 1;
    let sy = 1;
    let braccia = 0;
    let gambe = 0;
    let saluto = 0;
    let testaY = 0;
    let testaZ = 0;
    if (tt > 0) {
      if (u >= 1.2 && u < 1.42) {
        const k = E.inOutSine(seg(u, 1.2, 1.42));
        y = -0.1 * k;
        sy = 1 - 0.1 * k;
        sx = 1 + 0.06 * k;
        braccia = 0.55 * k;
        gambe = 0.3 * k;
      } else if (u >= 1.42 && u < 1.95) {
        const k = seg(u, 1.42, 1.95);
        y = mix(-0.1, 1.0, E.outQuad(k));
        const st = Math.sin(Math.PI * c01(k * 1.4));
        sy = 1 + 0.09 * st;
        sx = 1 - 0.05 * st;
        braccia = mix(0.55, -2.75, E.outCubic(seg(u, 1.42, 1.72)));
        gambe = mix(0.3, -0.25, k);
      } else if (u >= 1.95 && u < 2.42) {
        const k = seg(u, 1.95, 2.42);
        y = mix(1.0, 0, E.inQuad(k));
        braccia = mix(-2.75, -1.1, E.inOutSine(k));
        gambe = mix(-0.25, 0.12, k);
      } else if (u >= 2.42 && u < 3.0) {
        const x = u - 2.42;
        const f = oscillaSmorzata(x, 22, 9);
        sy = 1 - 0.12 * f;
        sx = 1 + 0.07 * f;
        y = -0.06 * Math.max(0, f);
        braccia = mix(-1.1, 0, E.outCubic(seg(u, 2.42, 2.95)));
      }
      if (u >= 3.3 && u < 5.05) {
        const su = E.outBack(seg(u, 3.3, 3.68), 1.4);
        const giu = E.inOutCubic(seg(u, 4.62, 5.05));
        const alza = su * (1 - giu);
        saluto = 2.55 * alza + (u > 3.62 ? Math.sin((u - 3.62) * 13) * 0.3 * alza : 0);
        testaZ = -0.12 * alza;
        testaY = 0.18 * alza;
      }
    }
    salto.position.y = y;
    salto.scale.set(sx, sy + resp, sx);
    spalle[0].rotation.x = braccia + Math.sin(t * 1.8) * 0.04 * movimento;
    spalle[1].rotation.x = saluto > 0.01 ? braccia * 0.3 : braccia - Math.sin(t * 1.8) * 0.04 * movimento;
    spalle[1].rotation.z = saluto;
    anche[0].rotation.x = gambe;
    anche[1].rotation.x = -gambe * 0.6;
    testa.rotation.y = testaY + Math.sin(t * 0.7) * 0.12 * movimento;
    testa.rotation.z = testaZ;
    const b = t % 3.3;
    matViso.map = b > 3.08 && b < 3.2 ? texChiusi : texAperti;

    /* moneta: gira, scoppia quando la testa la tocca, poi ricompare */
    let sc = 1;
    if (tt > 0) {
      if (u >= 1.95 && u < 2.05) sc = 1 + 0.5 * E.outQuad(seg(u, 1.95, 2.05));
      else if (u >= 2.05 && u < 2.2) sc = 1.5 * (1 - E.inQuad(seg(u, 2.05, 2.2)));
      else if (u >= 2.2 && u < 3.9) sc = 0;
      else if (u >= 3.9 && u < 4.35) sc = E.outBack(seg(u, 3.9, 4.35), 2.2);
      if (u >= 1.95 && ultimoCiclo !== ciclo) {
        ultimoCiclo = ciclo;
        vTmp.set(0, 1.28, 0.05);
        scintille.emetti(vTmp, ['#ffd34d', '#ffe9a6', '#ffb020'], 14, { vel: 1.6, su: 1.6, dim: 0.06, vita: 0.7 });
      }
    }
    moneta.scale.setScalar(Math.max(0.0001, sc));
    moneta.visible = sc > 0.001;
    moneta.rotation.y += dt * 3.2;
    moneta.position.y = Math.sin(t * 2) * 0.05 * movimento;
    const pv = tt > 0 && u >= 1.95 && u < 2.95;
    piu.visible = pv;
    if (pv) {
      const k = seg(u, 1.95, 2.95);
      piu.position.set(0, 1.45 + 0.55 * E.outCubic(k), 0.1);
      piu.material.opacity = 1 - seg(u, 2.45, 2.95);
    }
    scintille.aggiorna(dt, -1.1, 4);
  };
}

/* ================= 4 · BOT E AUTOMAZIONI: chat + testa del bot ============= */

function disegnaChat(c, t, W, H) {
  const L = 9.2;
  const u = t % L;
  const fine = 1 - seg(u, 8.7, 9.15);
  c.fillStyle = '#0d1322';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#080c17';
  c.fillRect(0, 0, 56, H);
  const gw = c.createLinearGradient(9, 12, 47, 50);
  gw.addColorStop(0, '#3ee6ff');
  gw.addColorStop(1, '#8b5cf6');
  riempi(c, 9, 12, 38, 38, 13, gw);
  scrivi(c, 'W', 28, 32, 18, '#06101a', 800, 'center', FONT_T);
  const server = ['#1e2a45', '#2a2246', '#1e2a45', '#232f4c'];
  for (let i = 0; i < 4; i++) cerchio(c, 28, 78 + i * 48, 18, server[i]);

  c.fillStyle = '#0f1628';
  c.fillRect(56, 0, W - 56, 42);
  c.fillStyle = 'rgba(255,255,255,0.06)';
  c.fillRect(56, 42, W - 56, 1);
  scrivi(c, '#', 72, 21, 20, '#7d89a6', 600);
  scrivi(c, T('supporto', 'support'), 88, 21, 15, '#e8ecf5', 700);
  cerchio(c, W - 70, 21, 4, '#34d399');
  scrivi(c, '3 online', W - 60, 21.5, 12, '#8a95ab', 500);

  const msg = [
    { t0: 0.35, bot: false, nome: 'Luca', testo: T('Ciao! Vorrei aprire un ticket per il server.', 'Hi! I would like to open a ticket for the server.') },
    { t0: 2.7, bot: true, nome: 'WhiteBot', testo: T('Fatto! Il tuo ticket è aperto.', 'Done! Your ticket is open.'), embed: true, reazione: 4.1 },
    { t0: 5.2, bot: false, nome: 'Luca', testo: T('Grazie, velocissimo!', 'Thanks, super fast!') },
    { t0: 6.6, bot: true, nome: 'WhiteBot', testo: T('Di niente! Ti ho dato il ruolo Cliente.', 'You are welcome! I gave you the Customer role.'), ruolo: true }
  ];
  const scrivendo = (u > 1.25 && u < 2.7) || (u > 5.75 && u < 6.6);

  c.font = '450 13.5px ' + FONT;
  const maxW = W - 106 - 18;
  const blocchi = [];
  let totale = 0;
  for (const m of msg) {
    if (u < m.t0) continue;
    const righe = aCapo(c, m.testo, maxW);
    let h = 26 + righe.length * 19;
    if (m.embed) h += 84;
    if (m.ruolo) h += 32;
    if (m.reazione && u >= m.reazione) h += 30 * E.outCubic(seg(u, m.reazione, m.reazione + 0.3));
    h += 12;
    const e = E.outCubic(seg(u, m.t0, m.t0 + 0.35));
    blocchi.push({ m, righe, h, e });
    totale += h * e;
  }
  if (scrivendo) totale += 34;
  const area = H - 42 - 52;
  const scorri = Math.max(0, totale - area);

  c.save();
  c.beginPath();
  c.rect(56, 43, W - 56, area + 8);
  c.clip();
  c.globalAlpha = fine;
  let y = 54 - scorri;
  for (const b of blocchi) {
    const m = b.m;
    c.save();
    c.globalAlpha = fine * b.e;
    c.translate(0, (1 - b.e) * 10);
    if (m.bot) {
      const ga = c.createLinearGradient(67, y, 97, y + 30);
      ga.addColorStop(0, '#3ee6ff');
      ga.addColorStop(1, '#8b5cf6');
      c.fillStyle = ga;
      c.beginPath();
      c.arc(82, y + 15, 15, 0, Math.PI * 2);
      c.fill();
      cerchio(c, 77, y + 14, 2.6, '#06101a');
      cerchio(c, 87, y + 14, 2.6, '#06101a');
    } else {
      cerchio(c, 82, y + 15, 15, '#f59e0b');
      scrivi(c, 'L', 82, y + 15.5, 13, '#1a1203', 700, 'center');
    }
    scrivi(c, m.nome, 106, y + 8, 13.5, m.bot ? '#7cecff' : '#ffffff', 700);
    c.font = '700 13.5px ' + FONT;
    let xn = 106 + c.measureText(m.nome).width + 8;
    if (m.bot) {
      riempi(c, xn, y + 1, 30, 15, 4, '#5865f2');
      scrivi(c, 'BOT', xn + 15, y + 8.5, 9, '#ffffff', 700, 'center');
      xn += 38;
    }
    scrivi(c, T('oggi', 'today') + ' 09:4' + (m.t0 > 5 ? '2' : '1'), xn, y + 8.5, 10.5, '#5e6a87', 500);
    let yy = y + 29;
    for (const r of b.righe) {
      scrivi(c, r, 106, yy, 13.5, '#d5dbe8', 450);
      yy += 19;
    }
    if (m.embed) {
      riempi(c, 106, yy - 4, 300, 74, 8, '#141d33');
      riempi(c, 106, yy - 4, 4, 74, 2, '#3ee6ff');
      scrivi(c, T('Ticket #128 · Supporto', 'Ticket #128 · Support'), 120, yy + 12, 13, '#ffffff', 700);
      scrivi(c, T('STATO', 'STATUS'), 120, yy + 34, 9.5, '#7d89a6', 700);
      scrivi(c, T('Aperto', 'Open'), 120, yy + 51, 12.5, '#34d399', 600);
      scrivi(c, T('ASSEGNATO A', 'ASSIGNED TO'), 250, yy + 34, 9.5, '#7d89a6', 700);
      scrivi(c, 'Antonio', 250, yy + 51, 12.5, '#e8ecf5', 600);
      yy += 84;
    }
    if (m.ruolo) {
      riempi(c, 106, yy - 6, 118, 24, 12, 'rgba(139,92,246,0.18)');
      cerchio(c, 120, yy + 6, 5, '#a78bfa');
      scrivi(c, T('Cliente', 'Customer'), 132, yy + 6.5, 12, '#d9ccff', 600);
      yy += 32;
    }
    if (m.reazione && u >= m.reazione) {
      const e = E.outBack(seg(u, m.reazione, m.reazione + 0.35), 2);
      c.save();
      c.translate(128, yy + 6);
      c.scale(e, e);
      riempi(c, -22, -12, 44, 24, 12, 'rgba(62,230,255,0.15)');
      bordo(c, -22, -12, 44, 24, 12, 'rgba(62,230,255,0.6)', 1.2);
      icona(c, 'ok', -15, -7, 14, '#7cecff');
      scrivi(c, '1', 8, 0.5, 12, '#e8fbff', 700, 'center');
      c.restore();
    }
    c.restore();
    y += b.h * b.e;
  }
  if (scrivendo) {
    const ga = c.createLinearGradient(67, y, 97, y + 30);
    ga.addColorStop(0, '#3ee6ff');
    ga.addColorStop(1, '#8b5cf6');
    c.fillStyle = ga;
    c.beginPath();
    c.arc(82, y + 15, 13, 0, Math.PI * 2);
    c.fill();
    for (let i = 0; i < 3; i++) {
      const s = Math.max(0, Math.sin(t * 9 - i * 0.9));
      cerchio(c, 112 + i * 11, y + 15 - s * 3, 3.6, 'rgba(232,236,245,' + (0.45 + s * 0.55).toFixed(3) + ')');
    }
    scrivi(c, T('WhiteBot sta scrivendo…', 'WhiteBot is typing…'), 150, y + 15.5, 11.5, '#7d89a6', 500);
  }
  c.restore();

  riempi(c, 68, H - 42, W - 84, 30, 10, '#151d33');
  scrivi(c, T('Scrivi in #supporto', 'Message #support'), 84, H - 26.5, 12.5, '#5e6a87', 500);
}

function costruisciBot() {
  const o = nuovoOggetto(0.24);

  const pann = parte(o, { pos: [0.45, 0.2, -0.25], da: [0, -0.6, -0.3], giro: 0.45, ritardo: 0, durata: 0.55 });
  pann.add(scatola(2.7, 2.16, 0.08, 0.1, M.scocca));
  const sch = nuovoSchermo(520, 412, disegnaChat);
  o.schermi.push(sch);
  pann.add(schermo(2.6, 2.06, 0.08, matSchermo(sch.tex), 0, 0, 0.042));

  const tG = parte(o, { pos: [-1.8, 0.72, 0.85], da: [-0.6, 0.3, 0], giro: -0.8, ritardo: 0.3, durata: 0.55 });
  const testa = new THREE.Group();
  tG.add(testa);
  testa.add(scatola(0.88, 0.72, 0.68, 0.22, M.bianco));
  testa.add(scatola(0.7, 0.4, 0.1, 0.17, M.neroLucido, 0, 0.01, 0.31));
  const matOcchi = luminoso(CIANO, 1.6);
  const occhi = [];
  for (const s of [-1, 1]) {
    const oc = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.1, 4, 12), matOcchi);
    oc.position.set(s * 0.14, 0.01, 0.37);
    testa.add(oc);
    occhi.push(oc);
  }
  for (const s of [-1, 1]) {
    const orecchio = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 24), M.grafite);
    orecchio.rotation.z = Math.PI / 2;
    orecchio.position.set(s * 0.46, 0, 0);
    testa.add(orecchio);
    const anello = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 24), luminoso(VIOLA, 1.2));
    anello.rotation.y = Math.PI / 2;
    anello.position.set(s * 0.5, 0, 0);
    testa.add(anello);
  }
  const asta = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 10), M.grafite);
  asta.position.set(0, 0.46, 0);
  testa.add(asta);
  const matLuce = luminoso(VIOLA, 1.2);
  const pallina = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 20), matLuce);
  pallina.position.set(0, 0.6, 0);
  testa.add(pallina);

  const annuisci = molla(0, 60, 0.7);
  o.aggiorna = (t, dt) => {
    const u = t % 9.2;
    const scrive = (u > 1.25 && u < 2.7) || (u > 5.75 && u < 6.6);
    annuisci.o = scrive ? Math.sin(t * 9) * 0.07 : 0;
    passoMolla(annuisci, dt || 0.016);
    const salto = bump(u, 2.7, 0.35) + bump(u, 6.6, 0.35);
    testa.rotation.set(annuisci.x - salto * 0.1, 0.38 + Math.sin(t * 0.6) * 0.08 * movimento, Math.sin(t * 0.8) * 0.03 * movimento);
    testa.position.y = Math.sin(t * 1.6) * 0.06 * movimento + salto * 0.08;
    const b = t % 3.4;
    const chiuso = b > 3.2 && b < 3.32;
    for (const oc of occhi) oc.scale.y = chiuso ? 0.15 : 1;
    matOcchi.emissiveIntensity = scrive ? 2.2 : 1.6;
    matLuce.emissiveIntensity = scrive ? 1.2 + Math.abs(Math.sin(t * 10)) * 1.2 : 1.1 + Math.sin(t * 2) * 0.25;
  };
}

/* ================== 5 · MONTAGGIO VIDEO: ciak + timeline =================== */

function disegnaLavagna(c, W, H) {
  c.fillStyle = '#1a202e';
  c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(233,237,245,0.35)';
  c.lineWidth = 2;
  const righe = [70, 132, 190];
  for (const y of righe) {
    c.beginPath();
    c.moveTo(14, y);
    c.lineTo(W - 14, y);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(W / 3, 70);
  c.lineTo(W / 3, 190);
  c.moveTo((W / 3) * 2, 70);
  c.lineTo((W / 3) * 2, 132);
  c.stroke();
  scrivi(c, T('PRODUZIONE', 'PRODUCTION'), 18, 22, 11, '#9aa4b8', 700);
  scrivi(c, 'WHITE PROGRAMMING', 18, 48, 24, '#eef1f6', 700, 'left', FONT_T);
  const campi = [[T('SCENA', 'SCENE'), '12'], [T('CIAK', 'TAKE'), '3'], ['ROLL', 'A07']];
  for (let i = 0; i < 3; i++) {
    const x = 18 + (i * W) / 3;
    scrivi(c, campi[i][0], x, 86, 10.5, '#9aa4b8', 700);
    scrivi(c, campi[i][1], x, 112, 24, '#eef1f6', 700, 'left', FONT_T);
  }
  scrivi(c, T('REGIA', 'DIRECTOR'), 18, 148, 10.5, '#9aa4b8', 700);
  scrivi(c, 'Antonio', 18, 172, 18, '#eef1f6', 600, 'left', FONT_T);
  scrivi(c, T('DATA', 'DATE'), W / 3 + 18, 148, 10.5, '#9aa4b8', 700);
  scrivi(c, '22.12.26', W / 3 + 18, 172, 18, '#eef1f6', 600, 'left', FONT_T);
  scrivi(c, 'REEL 9:16 · 60 FPS', 18, 208, 11, '#7cecff', 700);
}

function disegnaStrisce(c, W, H, verso) {
  c.fillStyle = '#10141d';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#d3d8e0';
  const passo = 44;
  for (let x = -H; x < W + H; x += passo) {
    c.beginPath();
    if (verso > 0) {
      c.moveTo(x, H);
      c.lineTo(x + passo / 2, H);
      c.lineTo(x + passo / 2 + H, 0);
      c.lineTo(x + H, 0);
    } else {
      c.moveTo(x, 0);
      c.lineTo(x + passo / 2, 0);
      c.lineTo(x + passo / 2 + H, H);
      c.lineTo(x + H, H);
    }
    c.closePath();
    c.fill();
  }
}

const statoVideo = { ciak: -99, xCiak: 0 };

function disegnaTimeline(c, t, W, H) {
  const L = 6;
  const u = t % L;
  c.fillStyle = '#0b111f';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#0f1628';
  c.fillRect(0, 0, W, 28);
  const sec = (u / L) * 12;
  const ss = Math.floor(sec);
  const ff = Math.floor((sec - ss) * 60);
  scrivi(c, '00:00:' + String(ss).padStart(2, '0') + ':' + String(ff).padStart(2, '0'), 12, 14.5, 12, '#7cecff', 600, 'left', FONT_M);
  scrivi(c, T('Montaggio · Reel 9:16', 'Edit · Reel 9:16'), W - 12, 14.5, 11.5, '#8a95ab', 500, 'right');

  const x0 = 44;
  const x1 = W - 8;
  c.fillStyle = 'rgba(255,255,255,0.03)';
  c.fillRect(0, 28, W, 18);
  c.fillStyle = 'rgba(255,255,255,0.22)';
  for (let x = x0, i = 0; x <= x1; x += 18, i++) c.fillRect(x, i % 5 === 0 ? 33 : 39, 1, i % 5 === 0 ? 13 : 7);

  scrivi(c, 'V2', 12, 70, 11, '#7d89a6', 700);
  scrivi(c, 'V1', 12, 122, 11, '#7d89a6', 700);
  scrivi(c, 'A1', 12, 194, 11, '#7d89a6', 700);
  const testina = x0 + (x1 - x0) * (u / L);

  riempi(c, 150, 56, 150, 28, 6, 'rgba(139,92,246,0.55)');
  bordo(c, 150, 56, 150, 28, 6, 'rgba(196,181,253,0.8)', 1.2);
  scrivi(c, T('Titolo', 'Title'), 160, 70.5, 11.5, '#f3efff', 600);

  const clip = [[x0, 222, '#1d7a96'], [226, 404, '#22617f'], [408, x1, '#1d7a96']];
  for (let i = 0; i < clip.length; i++) {
    const k = clip[i];
    const sotto = testina >= k[0] && testina <= k[1];
    riempi(c, k[0] + 1, 94, k[1] - k[0] - 2, 56, 6, k[2]);
    c.save();
    rr(c, k[0] + 1, 94, k[1] - k[0] - 2, 56, 6);
    c.clip();
    for (let x = k[0] + 4; x < k[1] - 4; x += 46) {
      const g = c.createLinearGradient(x, 108, x + 42, 146);
      g.addColorStop(0, i === 1 ? '#3a2a63' : '#173a52');
      g.addColorStop(1, i === 1 ? '#6b3fa0' : '#2c7fa3');
      c.fillStyle = g;
      c.fillRect(x, 108, 42, 38);
    }
    c.restore();
    bordo(c, k[0] + 1, 94, k[1] - k[0] - 2, 56, 6, sotto ? 'rgba(124,236,255,0.95)' : 'rgba(124,236,255,0.3)', sotto ? 2 : 1);
    scrivi(c, 'clip_0' + (i + 1) + '.mp4', k[0] + 8, 101, 9.5, '#e8fbff', 600);
  }

  for (let x = x0; x < x1; x += 3) {
    const a = 0.22 + 0.78 * Math.abs(Math.sin(x * 0.051) * Math.sin(x * 0.013 + 1.3)) * (0.6 + 0.4 * hash(x, 2, 3));
    const h = a * 30;
    c.fillStyle = x < testina ? 'rgba(167,139,250,0.95)' : 'rgba(139,92,246,0.45)';
    c.fillRect(x, 194 - h / 2, 2, h);
  }

  const dt = t - statoVideo.ciak;
  if (dt >= 0 && dt < 1.6) {
    const a = 1 - seg(dt, 1.0, 1.6);
    c.save();
    c.globalAlpha = a;
    c.strokeStyle = '#c4b5fd';
    c.setLineDash([4, 4]);
    c.beginPath();
    c.moveTo(statoVideo.xCiak, 46);
    c.lineTo(statoVideo.xCiak, H - 8);
    c.stroke();
    c.setLineDash([]);
    c.translate(statoVideo.xCiak, 37);
    c.rotate(Math.PI / 4);
    c.fillStyle = '#a78bfa';
    c.fillRect(-5, -5, 10, 10);
    c.restore();
    c.save();
    c.globalAlpha = a;
    riempi(c, statoVideo.xCiak + 8, 50, 40, 16, 4, '#a78bfa');
    scrivi(c, 'SYNC', statoVideo.xCiak + 28, 58.5, 9.5, '#1a1033', 800, 'center');
    c.restore();
  }

  c.fillStyle = '#3ee6ff';
  c.fillRect(testina - 1, 30, 2, H - 36);
  c.beginPath();
  c.moveTo(testina - 7, 28);
  c.lineTo(testina + 7, 28);
  c.lineTo(testina, 38);
  c.closePath();
  c.fill();
}

function costruisciVideo() {
  const o = nuovoOggetto(-0.25);

  const tl = parte(o, { pos: [0.85, 0.7, -0.55], da: [0, 0.5, -0.3], giro: -0.4, ritardo: 0, durata: 0.5 });
  tl.add(scatola(2.9, 1.25, 0.07, 0.08, M.scocca));
  const sch = nuovoSchermo(600, 249, disegnaTimeline);
  o.schermi.push(sch);
  tl.add(schermo(2.82, 1.17, 0.06, matSchermo(sch.tex), 0, 0, 0.037));

  const cG = parte(o, { pos: [-0.85, -0.6, 0.6], rot: [0, 0.2, -0.04], da: [0, -0.7, 0.3], giro: 0.55, ritardo: 0.25, durata: 0.55 });
  const ciak = new THREE.Group();
  cG.add(ciak);
  const matLavagna = fisico(0x1a1f2b, 0.55, 0.1);
  ciak.add(scatola(1.9, 1.2, 0.09, 0.05, matLavagna));
  const txL = nuovaTexture(364, 224, disegnaLavagna);
  const lav = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 1.12), new THREE.MeshStandardMaterial({ map: txL.tex, roughness: 0.85 }));
  lav.position.z = 0.046;
  ciak.add(lav);

  const txS1 = nuovaTexture(380, 44, (c, W, H) => disegnaStrisce(c, W, H, 1));
  const txS2 = nuovaTexture(380, 44, (c, W, H) => disegnaStrisce(c, W, H, -1));
  const fissa = new THREE.Group();
  fissa.position.y = 0.72;
  ciak.add(fissa);
  fissa.add(scatola(1.9, 0.22, 0.09, 0.03, M.nero));
  const f1 = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.2), new THREE.MeshStandardMaterial({ map: txS1.tex, roughness: 0.6 }));
  f1.position.z = 0.046;
  fissa.add(f1);

  const cerniera = new THREE.Group();
  cerniera.position.set(-0.95, 0.83, 0);
  ciak.add(cerniera);
  const braccio = new THREE.Group();
  cerniera.add(braccio);
  braccio.add(scatola(1.9, 0.22, 0.09, 0.03, M.nero, 0.95, 0.11, 0));
  const f2 = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.2), new THREE.MeshStandardMaterial({ map: txS2.tex, roughness: 0.6 }));
  f2.position.set(0.95, 0.11, 0.046);
  braccio.add(f2);
  const perno = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.13, 20), M.metallo);
  perno.rotation.x = Math.PI / 2;
  perno.position.set(0.06, 0.0, 0);
  cerniera.add(perno);

  const onda = creaOnda(ciak, 0xffffff);
  onda.m.position.set(0.88, 0.84, 0.08);
  let ultimo = -1;

  o.aggiorna = (t) => {
    const tt = Math.max(0, t - 0.95);
    const L = 3.4;
    const ciclo = Math.floor(tt / L);
    const u = tt - ciclo * L;
    let ang = 0;
    if (tt > 0) {
      if (u < 0.65) ang = 0.6 * E.outCubic(seg(u, 0.05, 0.65));
      else if (u < 1.7) ang = 0.6 + Math.sin((u - 0.65) * 3) * 0.015;
      else if (u < 1.78) ang = mix(0.6 + Math.sin(1.05 * 3) * 0.015, 0, E.inQuad(seg(u, 1.7, 1.78)));
      else {
        const x = u - 1.78;
        ang = 0.065 * Math.abs(Math.sin(x * 20)) * Math.exp(-x * 9);
      }
      if (u >= 1.78 && ultimo !== ciclo) {
        ultimo = ciclo;
        statoVideo.ciak = t;
        statoVideo.xCiak = 44 + (600 - 8 - 44) * ((t % 6) / 6);
        onda.avvia(t);
      }
    }
    cerniera.rotation.z = ang;
    const x = tt > 0 ? u - 1.78 : -1;
    ciak.rotation.z = x >= 0 ? -0.045 * oscillaSmorzata(x, 30, 8) : 0;
    ciak.position.y = x >= 0 ? -0.035 * Math.exp(-x * 12) : 0;
    onda.aggiorna(t, 0.45, 3);
  };
}

/* ------------------------------- la camera ------------------------------- */

function inizializzaCamera() {
  for (const k of CHIAVI_CAM) cam[k] = molla(0, 22, 1);
  cam.px = molla(0, 9, 1);
  cam.py = molla(0, 9, 1);
  obiettivoCamera();
  for (const k of CHIAVI_CAM) fissaMolla(cam[k]);
}

const pa = {};
const pb = {};

function parametri(i, out) {
  const s = INQ[i];
  out.lx = s.look[0];
  out.ly = s.look[1];
  out.lz = s.look[2];
  const l = Math.hypot(s.dir[0], s.dir[1], s.dir[2]);
  out.dx = s.dir[0] / l;
  out.dy = s.dir[1] / l;
  out.dz = s.dir[2] / l;
  const a = camera.aspect;
  const tanH = Math.tan((FOV * Math.PI) / 360);
  const fitW = (r, f) => r / (2 * f * tanH * a);
  const fitH = (r, f) => r / (2 * f * tanH);
  out.fx = 0.5;
  out.fy = 0.5;
  out.tenue = 1;
  out.d = s.dist || 10;
  if (s.tipo === 'logo') {
    const L = layout.hero;
    if (L && L[1] - L[0] >= 0.3) {
      const w = L[1] - L[0];
      out.fx = (L[0] + L[1]) / 2;
      out.fy = 0.53;
      out.d = clamp(Math.max(fitW(3.0, w * 0.46), fitH(3.0, 0.4)), 7, 18);
    } else {
      const banda = (layout.cima || 0) - layout.barra;
      if (banda >= 0.1) {
        /* stemma nello spazio libero tra la barra e il testo */
        out.fx = 0.5;
        out.fy = layout.barra + banda * 0.5;
        out.d = clamp(Math.max(fitH(2.8, banda * 0.43), fitW(2.8, 0.3)), 9, 80);
        out.tenue = 0.85;
      } else {
        /* telefono basso: nessuno spazio libero, il logo si ritira per non coprire il titolo */
        out.fx = 0.85;
        out.fy = 0.16;
        out.d = clamp(fitW(3.0, 0.3), 9, 40);
        out.tenue = 0;
      }
    }
  } else if (s.tipo === 'servizi') {
    const L = layout.servizi;
    if (L && L[1] - L[0] >= 0.25) {
      const w = L[1] - L[0];
      out.fx = (L[0] + L[1]) / 2;
      out.fy = 0.47;
      out.d = clamp(Math.max(fitW(2.15, w * 0.45), fitH(1.8, 0.37)), 6, 16);
    } else {
      out.fy = (layout.barra + 0.5) / 2;
      out.d = clamp(Math.max(fitW(2.15, 0.41), fitH(1.8, 0.2)), 7, 24);
    }
  } else if (s.tipo === 'lontano') {
    const stretto = a < 0.9;
    out.d = s.dist * (stretto ? 1.4 : 1);
    out.tenue = stretto ? 0.22 : 0.3;
    out.fy = 0.48;
  }
}

function obiettivoCamera() {
  const n = INQ.length;
  const s = clamp(posSezioni, 0, n - 1);
  const i0 = Math.floor(s);
  const i1 = Math.min(n - 1, i0 + 1);
  const f = E.inOutSine(s - i0);
  parametri(i0, pa);
  parametri(i1, pb);
  for (const k of CHIAVI_CAM) cam[k].o = mix(pa[k], pb[k], f);
}

function applicaCamera(dt) {
  obiettivoCamera();
  cam.px.o = puntatore.x * movimento;
  cam.py.o = puntatore.y * movimento;
  if (dt > 0 && !ridotto) {
    for (const k of CHIAVI_CAM) passoMolla(cam[k], dt);
    passoMolla(cam.px, dt);
    passoMolla(cam.py, dt);
  } else {
    for (const k of CHIAVI_CAM) fissaMolla(cam[k]);
    fissaMolla(cam.px);
    fissaMolla(cam.py);
  }

  vLook.set(cam.lx.x, cam.ly.x, cam.lz.x);
  vTmp.set(cam.dx.x, cam.dy.x, cam.dz.x).normalize();
  const d = cam.d.x;
  const destraX = vTmp.z;
  const destraZ = -vTmp.x;
  const k = movimento;
  camera.position.set(
    vLook.x + vTmp.x * d + destraX * cam.px.x * 0.45 * k + Math.sin(tempo * 0.21) * 0.05 * k,
    vLook.y + vTmp.y * d + cam.py.x * 0.28 * k + Math.sin(tempo * 0.33) * 0.05 * k,
    vLook.z + vTmp.z * d + destraZ * cam.px.x * 0.45 * k
  );
  camera.lookAt(vLook);
  const W = Math.max(1, window.innerWidth);
  const H = Math.max(1, window.innerHeight);
  camera.setViewOffset(W, H, (0.5 - cam.fx.x) * W, (0.5 - cam.fy.x) * H, W, H);
  camera.updateMatrixWorld();
  if (logo) logo.tenue = cam.tenue.x;
}

/* ------------------------------ servizi ---------------------------------- */

function aggiornaOggetti(dt) {
  const inServizi = Math.abs(posSezioni - 1) < 0.62;
  const voluto = inServizi ? servizioRichiesto : -1;
  let altroVisibile = false;
  for (let i = 0; i < oggetti.length; i++) {
    if (i !== voluto && oggetti[i].p > 0.25) altroVisibile = true;
  }
  let massimo = 0;
  for (let i = 0; i < oggetti.length; i++) {
    const o = oggetti[i];
    const obiettivo = i === voluto && !altroVisibile ? 1 : 0;
    const prima = o.p;
    if (ridotto) o.p = obiettivo;
    else if (obiettivo > o.p) o.p = Math.min(1, o.p + dt / 1.25);
    else if (obiettivo < o.p) o.p = Math.max(0, o.p - dt / 0.42);
    if (o.p <= 0) {
      o.radice.visible = false;
      o.t = 0;
      continue;
    }
    if (prima <= 0) for (const s of o.schermi) s.primo = true;
    o.radice.visible = true;
    massimo = Math.max(massimo, o.p);
    montaggio(o);
    o.radice.position.y = PALCO.y + rumore(tempo, i) * 0.07 * movimento;
    o.radice.rotation.y = o.rotBase + cam.px.x * 0.22 + Math.sin(tempo * 0.25 + i) * 0.05 * movimento;
    o.radice.rotation.x = -cam.py.x * 0.08;
    if (!ridotto) o.t += dt;
    const tt = ridotto ? 2.2 : o.t;
    if (o.aggiorna) o.aggiorna(tt, ridotto ? 0 : dt, o);
    for (const s of o.schermi) aggiornaSchermo(s, tt, dt);
  }
  pedana.v.o = massimo > 0 ? 1 : 0;
  if (ridotto) fissaMolla(pedana.v);
  else passoMolla(pedana.v, dt);
  const pv = c01(pedana.v.x);
  pedana.gruppo.visible = pv > 0.002;
  pedana.disco.material.opacity = pv;
  pedana.ombra.material.opacity = pv * 0.9;
  pedana.disco.rotation.z += dt * 0.04 * movimento;
  pedana.gruppo.scale.setScalar(0.85 + 0.15 * E.outCubic(pv));
}

/* --------------------------------- ciclo --------------------------------- */

function renderizza() {
  if (!renderer) return;
  if (composer) composer.render();
  else renderer.render(scena, camera);
}

function passo() {
  raf = requestAnimationFrame(passo);
  if (!attiva || !renderer) return;

  const dt = Math.min(orologio.getDelta(), 0.05);
  tempo += dt;

  const lingua = document.documentElement.lang === 'en' ? 'en' : 'it';
  if (lingua !== linguaVista) {
    linguaVista = lingua;
    for (const f of alCambioLingua) f();
  }

  applicaCamera(dt);
  for (let i = 0; i < aggiornatori.length; i++) aggiornatori[i](tempo, dt);
  aggiornaOggetti(dt);
  aggiornaLuci();
  renderizza();
}

function avvia() {
  if (attiva) return;
  attiva = true;
  if (orologio) orologio.getDelta();
  if (!raf) raf = requestAnimationFrame(passo);
}

function ferma() {
  attiva = false;
  if (raf) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}

/* -------------------------------- eventi --------------------------------- */

function ridimensiona() {
  if (!renderer || !camera) return;
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  const ratio = Math.min(window.devicePixelRatio || 1, telefono ? 1.5 : 2);
  renderer.setPixelRatio(ratio);
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (composer) {
    composer.setPixelRatio(ratio);
    composer.setSize(w, h);
  }
  if (bloom && bloom.setSize) bloom.setSize(w, h);
  if (attiva) {
    /* niente scatto: su telefono la barra dell'indirizzo cambia l'altezza mentre si scorre */
    applicaCamera(1e-4);
    renderizza();
  }
}

function suMouse(e) {
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  puntatore.x = (e.clientX / w) * 2 - 1;
  puntatore.y = -((e.clientY / h) * 2 - 1);
}

function suOrientamento(e) {
  if (e.gamma === null || e.beta === null) return;
  const g = Math.max(-35, Math.min(35, e.gamma)) / 35;
  const b = Math.max(-35, Math.min(35, e.beta - 45)) / 35;
  puntatore.x = g * 0.6;
  puntatore.y = -b * 0.6;
}

function suVisibilita() {
  if (document.hidden) ferma();
  else if (pronto) avvia();
}

function suContestoPerso(e) {
  e.preventDefault();
  ferma();
}

function creaAmbiente() {
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    if (envRT) envRT.dispose();
    envRT = pmrem.fromScene(room, 0.04);
    scena.environment = envRT.texture;
    scena.environmentIntensity = 0.5;
    if (typeof room.dispose === 'function') room.dispose();
    pmrem.dispose();
  } catch (errore) {
    /* senza environment il sito resta utilizzabile */
  }
}

/* contesto WebGL tornato (reset della GPU, memoria): la mappa d'ambiente va rifatta */
function suContestoRipristinato() {
  creaAmbiente();
  if (!document.hidden) avvia();
}
