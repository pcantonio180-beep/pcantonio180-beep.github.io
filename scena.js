/* =========================================================================
   White Programming — scena.js
   Scena 3D (three.js r170, ES module).
   Esporta: avviaScena(canvas), evidenzia(indice), impostaScroll(p).
   Non tocca il DOM se non il canvas ricevuto + eventi window/document.
   ========================================================================= */

let THREE = null;
let EffectComposer = null;
let RenderPass = null;
let UnrealBloomPass = null;
let OutputPass = null;
let RoomEnvironment = null;
let RoundedBoxGeometry = null;

/* ------------------------------ stato globale ---------------------------- */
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

let scrollObiettivo = 0;
let scrollAttuale = 0;

const puntatore = { x: 0, y: 0 };
const puntatoreAttuale = { x: 0, y: 0 };

let indiceEvidenziato = -1;

const servizi = [];
const aggiornatori = [];
const CHIAVI = [];
let curvaPos = null;
let curvaLook = null;

let geoCubo = null;
let geoSpigoliCubo = null;
let dummy = null;
let accento = null;
let campoPunti = null;
let luceCiano = null;
let luceViola = null;
let luceCielo = null;
let luceKey = null;
let luceRim = null;

let gruppoLogo = null;
let logoTenue = 1;
let dxCampionato = 0;

let camPos = null;
let camLook = null;
let camPosTarget = null;
let camLookTarget = null;
let tmpPos = null;
let tmpLook = null;

const cacheSmussati = new Map();

const CIANO = 0x3ee6ff;
const VIOLA = 0x8b5cf6;
const SFONDO = 0x05070d;
const RETRO = 0x1b2033;

/* Posizioni di riferimento dei 6 oggetti servizio (indice 0..5).
   La x effettiva viene ricalcolata in aggiornaPosizioniServizi():
   ±6.2 su schermi larghi (margini), ±2.6 e z-2 su schermi stretti. */
const POS_SERVIZI = [
  [-6.2, -1.6, -2.0],
  [6.2, -4.2, -3.2],
  [-6.2, -6.8, -4.4],
  [6.2, -9.4, -5.6],
  [-6.2, -12.0, -6.8],
  [6.2, -14.6, -8.0]
];

/* ------------------------------ API pubblica ----------------------------- */

export async function avviaScena(canvasEl) {
  if (pronto) return true;
  canvas = canvasEl;
  if (!canvas || typeof window === 'undefined') return false;

  telefono =
    window.innerWidth < 768 ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  ridotto = !!(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  movimento = ridotto ? 0.12 : 1;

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

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.8;
  renderer.shadowMap.enabled = false;

  geoCubo = new THREE.BoxGeometry(1, 1, 1);
  geoSpigoliCubo = new THREE.EdgesGeometry(geoCubo);
  dummy = new THREE.Object3D();
  accento = new THREE.Color(CIANO);
  camPos = new THREE.Vector3();
  camLook = new THREE.Vector3();
  camPosTarget = new THREE.Vector3();
  camLookTarget = new THREE.Vector3();
  tmpPos = new THREE.Vector3();
  tmpLook = new THREE.Vector3();

  scena = new THREE.Scene();
  scena.background = new THREE.Color(SFONDO);
  scena.fog = new THREE.FogExp2(SFONDO, 0.0135);

  camera = new THREE.PerspectiveCamera(
    telefono ? 60 : 50,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.1,
    160
  );

  /* ambiente per i riflessi del vetro */
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    envRT = pmrem.fromScene(room, 0.04);
    scena.environment = envRT.texture;
    scena.environmentIntensity = 0.55;
    if (typeof room.dispose === 'function') room.dispose();
    pmrem.dispose();
  } catch (errore) {
    /* senza environment il sito resta utilizzabile */
  }

  costruisciLuci();

  costruisciPercorso();
  costruisciParticelle();
  costruisciLogo();
  costruisciServizi();
  costruisciProgetti();
  costruisciMetodo();
  costruisciChi();

  /* post-processing: bloom tenue, solo desktop.
     Soglia alzata (0.45) per compensare la scena più illuminata:
     il bagliore non deve crescere, il testo resta leggibile. */
  if (!telefono) {
    try {
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(window.innerWidth, window.innerHeight);
      composer.addPass(new RenderPass(scena, camera));
      bloom = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.35,
        0.5,
        0.45
      );
      composer.addPass(bloom);
      composer.addPass(new OutputPass());
    } catch (errore) {
      composer = null;
      bloom = null;
    }
  }

  orologio = new THREE.Clock();

  scrollAttuale = scrollObiettivo;
  campionePercorso(scrollAttuale, camPos, camLook);
  applicaCamera(0);

  window.addEventListener('resize', ridimensiona, { passive: true });
  window.addEventListener('orientationchange', ridimensiona, { passive: true });
  window.addEventListener('mousemove', suMouse, { passive: true });
  if ('DeviceOrientationEvent' in window) {
    window.addEventListener('deviceorientation', suOrientamento, { passive: true });
  }
  document.addEventListener('visibilitychange', suVisibilita);
  canvas.addEventListener('webglcontextlost', suContestoPerso, false);

  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cambia = (e) => {
      ridotto = !!e.matches;
      movimento = ridotto ? 0.12 : 1;
    };
    if (mq.addEventListener) mq.addEventListener('change', cambia);
    else if (mq.addListener) mq.addListener(cambia);
  }

  if (indiceEvidenziato >= 0) applicaEvidenza(indiceEvidenziato);

  pronto = true;
  ridimensiona();
  avvia();
  /* un frame subito, così il loader sfuma su una scena già disegnata */
  renderizza();
  return true;
}

export function evidenzia(indice) {
  const i = Number(indice);
  indiceEvidenziato = Number.isFinite(i) ? i : -1;
  if (!pronto) return;
  applicaEvidenza(indiceEvidenziato);
}

export function impostaScroll(p) {
  const v = Number(p);
  if (!Number.isFinite(v)) return;
  scrollObiettivo = Math.min(1, Math.max(0, v));
}

/* --------------------------------- luci ---------------------------------- */
/* Hemisphere (riempimento) + key bianca che segue la camera + rim viola
   dietro il soggetto. Le due PointLight restano solo come accento.
   Nessuna ombra: prestazioni. */

function costruisciLuci() {
  luceCielo = new THREE.HemisphereLight(0xbfd4ff, 0x1a1030, 0.9);
  scena.add(luceCielo);

  luceKey = new THREE.DirectionalLight(0xffffff, 1.6);
  luceKey.castShadow = false;
  luceKey.position.set(3, 5, 6);
  scena.add(luceKey);
  scena.add(luceKey.target);

  luceRim = new THREE.DirectionalLight(0xa78bfa, 1.2);
  luceRim.castShadow = false;
  luceRim.position.set(-4, 6, -8);
  scena.add(luceRim);
  scena.add(luceRim.target);

  luceCiano = new THREE.PointLight(CIANO, 18, 42, 2);
  luceViola = new THREE.PointLight(VIOLA, 14, 42, 2);
  scena.add(luceCiano, luceViola);
}

/* ------------------------------- utilità --------------------------------- */

function mStd(colore, opzioni) {
  return new THREE.MeshStandardMaterial(
    Object.assign({ color: colore, roughness: 0.45, metalness: 0.15 }, opzioni || {})
  );
}

function mEmi(colore, intensita, base) {
  const i = intensita === undefined ? 0.8 : intensita;
  return new THREE.MeshStandardMaterial({
    color: base === undefined ? 0x0a1018 : base,
    emissive: colore,
    emissiveIntensity: Math.min(1.0, i),
    roughness: 0.35,
    metalness: 0.0
  });
}

/* retro/pannello scuro ma visibile: niente parti nere di taglio */
function mRetro() {
  return mStd(RETRO, { roughness: 0.5, metalness: 0.3 });
}

function mVetro(colore, spessore) {
  if (telefono) {
    return new THREE.MeshPhysicalMaterial({
      color: colore,
      metalness: 0.0,
      roughness: 0.08,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      iridescence: 1,
      iridescenceIOR: 1.3,
      envMapIntensity: 2.4,
      side: THREE.DoubleSide
    });
  }
  return new THREE.MeshPhysicalMaterial({
    color: colore,
    metalness: 0.0,
    roughness: 0.06,
    transmission: 1,
    thickness: spessore === undefined ? 1.2 : spessore,
    ior: 1.45,
    iridescence: 1,
    iridescenceIOR: 1.35,
    iridescenceThicknessRange: [120, 760],
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.6,
    side: THREE.FrontSide
  });
}

function cubo(w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(geoCubo, mat);
  m.scale.set(w, h, d);
  m.position.set(x || 0, y || 0, z || 0);
  return m;
}

function sfera(r, mat, x, y, z, seg) {
  const s = seg || 16;
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, s, s), mat);
  m.position.set(x || 0, y || 0, z || 0);
  return m;
}

function bordi(mesh, colore, opacita) {
  const geo = mesh.geometry === geoCubo ? geoSpigoliCubo : new THREE.EdgesGeometry(mesh.geometry);
  const l = new THREE.LineSegments(
    geo,
    new THREE.LineBasicMaterial({
      color: colore === undefined ? CIANO : colore,
      transparent: true,
      opacity: opacita === undefined ? 0.35 : opacita
    })
  );
  l.position.copy(mesh.position);
  l.rotation.copy(mesh.rotation);
  l.scale.copy(mesh.scale);
  return l;
}

/* geometria smussata condivisa (cache per non duplicare i buffer) */
function geoSmussata(w, h, d, r, seg) {
  const s = seg || 2;
  const rr = Math.min(r, Math.min(w, h, d) * 0.49);
  const chiave = w + '|' + h + '|' + d + '|' + rr.toFixed(4) + '|' + s;
  let g = cacheSmussati.get(chiave);
  if (!g) {
    g = new RoundedBoxGeometry(w, h, d, s, rr);
    cacheSmussati.set(chiave, g);
  }
  return g;
}

function smussato(w, h, d, r, mat, x, y, z, seg) {
  const m = new THREE.Mesh(geoSmussata(w, h, d, r, seg), mat);
  m.position.set(x || 0, y || 0, z || 0);
  return m;
}

/* pannello solido: spessore vero, retro visibile e bordo */
function pannello(w, h, d, r, x, y, z, coloreBordo) {
  const g = new THREE.Group();
  const corpo = smussato(w, h, Math.max(0.14, d), r, mRetro(), 0, 0, 0, 3);
  g.add(corpo);
  g.add(bordi(corpo, coloreBordo === undefined ? CIANO : coloreBordo, 0.3));
  g.position.set(x || 0, y || 0, z || 0);
  return g;
}

function casuale(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/* ------------------------- particelle di sfondo -------------------------- */

function texturePunto() {
  const n = 32;
  const dati = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = (x + 0.5) / n - 0.5;
      const dy = (y + 0.5) / n - 0.5;
      const d = Math.sqrt(dx * dx + dy * dy) * 2;
      const a = Math.max(0, 1 - d);
      const v = Math.pow(a, 1.8);
      const i = (y * n + x) * 4;
      dati[i] = 255;
      dati[i + 1] = 255;
      dati[i + 2] = 255;
      dati[i + 3] = Math.round(v * 255);
    }
  }
  const tex = new THREE.DataTexture(dati, n, n, THREE.RGBAFormat);
  tex.needsUpdate = true;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

function costruisciParticelle() {
  const numero = telefono ? 1200 : 3000;
  const posizioni = new Float32Array(numero * 3);
  const colori = new Float32Array(numero * 3);
  const c = new THREE.Color();
  for (let i = 0; i < numero; i++) {
    posizioni[i * 3] = (Math.random() - 0.5) * 74;
    posizioni[i * 3 + 1] = (Math.random() - 0.5) * 56;
    posizioni[i * 3 + 2] = (Math.random() - 0.5) * 74;
    const r = Math.random();
    if (r < 0.16) c.setHex(CIANO);
    else if (r < 0.28) c.setHex(VIOLA);
    else c.setRGB(0.62, 0.72, 0.9);
    const k = 0.35 + Math.random() * 0.65;
    colori[i * 3] = c.r * k;
    colori[i * 3 + 1] = c.g * k;
    colori[i * 3 + 2] = c.b * k;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(posizioni, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colori, 3));

  const mat = new THREE.PointsMaterial({
    size: telefono ? 0.11 : 0.09,
    sizeAttenuation: true,
    map: texturePunto(),
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  campoPunti = new THREE.Points(geo, mat);
  campoPunti.position.set(0, -14, -6);
  campoPunti.frustumCulled = false;
  scena.add(campoPunti);

  aggiornatori.push((t, dt) => {
    campoPunti.rotation.y += dt * 0.014 * movimento;
    campoPunti.rotation.x = Math.sin(t * 0.05) * 0.04 * movimento;
  });
}

/* ------------------------------ logo centrale ---------------------------- */

function anelloVoxel(numero, raggio, colore, inclX, inclZ, velocita) {
  const mat = new THREE.MeshStandardMaterial({
    color: colore,
    emissive: colore,
    emissiveIntensity: 0.85,
    roughness: 0.35,
    metalness: 0.25
  });
  const im = new THREE.InstancedMesh(geoCubo, mat, numero);
  im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.frustumCulled = false;
  im.rotation.set(inclX, 0, inclZ);

  const angoli = new Float32Array(numero);
  const raggi = new Float32Array(numero);
  const scale = new Float32Array(numero);
  const fasi = new Float32Array(numero);
  for (let i = 0; i < numero; i++) {
    angoli[i] = (i / numero) * Math.PI * 2 + Math.random() * 0.12;
    raggi[i] = raggio + (Math.random() - 0.5) * 0.28;
    scale[i] = 0.07 + Math.random() * 0.09;
    fasi[i] = Math.random() * Math.PI * 2;
  }

  aggiornatori.push((t) => {
    for (let i = 0; i < numero; i++) {
      const a = angoli[i] + t * velocita * movimento;
      const r = raggi[i];
      dummy.position.set(
        Math.cos(a) * r,
        Math.sin(a * 2 + fasi[i]) * 0.22 * movimento,
        Math.sin(a) * r
      );
      dummy.rotation.set(t * 0.7 * movimento + fasi[i], t * 0.5 * movimento + fasi[i], 0);
      dummy.scale.setScalar(scale[i]);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  });

  return im;
}

function costruisciLogo() {
  const g = new THREE.Group();
  g.position.set(0, 0, 0);

  const vetro = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 0), mVetro(0xcfefff, 1.4));
  g.add(vetro);
  const spigoli = new THREE.LineSegments(
    new THREE.EdgesGeometry(vetro.geometry),
    new THREE.LineBasicMaterial({ color: CIANO, transparent: true, opacity: 0.45 })
  );
  vetro.add(spigoli);

  /* nucleo più tenue: il testo HTML sopra deve restare leggibile */
  const nucleo = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.56, 1),
    new THREE.MeshStandardMaterial({
      color: 0x081a26,
      emissive: CIANO,
      emissiveIntensity: 1.45,
      roughness: 0.3,
      metalness: 0
    })
  );
  const nucleo2 = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.34, 0),
    new THREE.MeshStandardMaterial({
      color: 0x160a26,
      emissive: VIOLA,
      emissiveIntensity: 1.7,
      roughness: 0.3,
      metalness: 0
    })
  );
  g.add(nucleo, nucleo2);

  const nVoxel = telefono ? 26 : 54;
  /* inclinazioni non di taglio: gli anelli non diventano mai una riga */
  const anelloC = anelloVoxel(nVoxel, 2.25, CIANO, 0.95, 0.15, 0.28);
  const anelloV = anelloVoxel(nVoxel, 2.75, VIOLA, -1.05, -0.3, -0.2);
  g.add(anelloC, anelloV);

  scena.add(g);
  gruppoLogo = g;

  aggiornatori.push((t, dt) => {
    g.rotation.y += dt * 0.12 * movimento;
    g.position.y = Math.sin(t * 0.5) * 0.14 * movimento;
    vetro.rotation.x = Math.sin(t * 0.25) * 0.25 * movimento;
    vetro.rotation.z += dt * 0.05 * movimento;
    nucleo.rotation.y -= dt * 0.5 * movimento;
    nucleo.rotation.x += dt * 0.25 * movimento;
    nucleo2.rotation.y += dt * 0.9 * movimento;
    nucleo2.rotation.z -= dt * 0.6 * movimento;
    const p = 1 + Math.sin(t * 1.6) * 0.18 * movimento;
    nucleo.material.emissiveIntensity = 1.45 * p * logoTenue;
    nucleo2.material.emissiveIntensity = 1.7 * (2 - p) * logoTenue;
    anelloC.material.emissiveIntensity = 0.75 * logoTenue;
    anelloV.material.emissiveIntensity = 0.75 * logoTenue;
    nucleo.scale.setScalar(1 + Math.sin(t * 1.2) * 0.05 * movimento);
  });
}

/* --------------------------- oggetti dei servizi ------------------------- */

function objBrowser() {
  const g = new THREE.Group();

  /* corpo della finestra: spessore vero + retro visibile + bordo */
  const corpo = smussato(3.0, 1.95, 0.18, 0.07, mRetro(), 0, 0, 0, 3);
  g.add(corpo);
  g.add(bordi(corpo, CIANO, 0.32));

  /* facciata */
  g.add(smussato(2.88, 1.83, 0.14, 0.05, mStd(0x16203a, { roughness: 0.45, metalness: 0.25 }), 0, -0.06, 0.09, 3));
  /* barra superiore */
  g.add(smussato(2.9, 0.44, 0.16, 0.06, mStd(0x2a3a60, { roughness: 0.45, metalness: 0.35 }), 0, 0.73, 0.1, 3));

  /* puntini di navigazione */
  const colori = [VIOLA, CIANO, 0xe8ecf5];
  for (let i = 0; i < 3; i++) {
    g.add(sfera(0.07, mEmi(colori[i], 0.8), -1.2 + i * 0.24, 0.73, 0.2, 12));
  }
  /* barra URL */
  g.add(smussato(1.5, 0.22, 0.14, 0.09, mStd(0x38496f, { roughness: 0.45 }), 0.42, 0.73, 0.16, 3));
  g.add(cubo(0.72, 0.05, 0.12, mEmi(CIANO, 0.7), 0.22, 0.73, 0.2));

  /* contenuto: blocco immagine viola + righe di testo */
  g.add(smussato(1.1, 0.7, 0.14, 0.05, mStd(0x8b5cf6, { roughness: 0.45, metalness: 0.2, emissive: 0x4c2a9e, emissiveIntensity: 0.6 }), -0.78, 0.1, 0.16, 3));
  for (let i = 0; i < 4; i++) {
    g.add(smussato(1.08 - i * 0.18, 0.1, 0.12, 0.04, mEmi(0xdfe7f5, 0.6), 0.6, 0.38 - i * 0.21, 0.16, 2));
  }
  for (let i = 0; i < 2; i++) {
    g.add(smussato(2.45 - i * 0.6, 0.08, 0.12, 0.03, mEmi(0x9aa4b8, 0.6), -0.1, -0.46 - i * 0.2, 0.16, 2));
  }
  /* bottone call-to-action */
  g.add(smussato(0.72, 0.24, 0.14, 0.1, mEmi(CIANO, 0.9, 0x0a2a33), 0.95, -0.64, 0.17, 3));

  /* cubetti orbitanti */
  const satellite = new THREE.Group();
  const matSat = mEmi(VIOLA, 0.85);
  for (let i = 0; i < 3; i++) satellite.add(cubo(0.14, 0.14, 0.14, matSat));
  g.add(satellite);
  aggiornatori.push((t) => {
    for (let i = 0; i < satellite.children.length; i++) {
      const a = t * 0.6 * movimento + (i / 3) * Math.PI * 2;
      satellite.children[i].position.set(Math.cos(a) * 1.95, Math.sin(a * 1.3) * 0.95, Math.sin(a) * 0.75);
      satellite.children[i].rotation.set(a, a * 0.7, 0);
    }
  });
  return g;
}

function objApp() {
  const g = new THREE.Group();

  /* monitor */
  const monitor = new THREE.Group();
  const corpoMonitor = smussato(2.0, 1.3, 0.18, 0.06, mRetro(), 0, 0, 0, 3);
  monitor.add(corpoMonitor);
  monitor.add(bordi(corpoMonitor, CIANO, 0.3));
  /* schermo acceso, spessore reale */
  monitor.add(smussato(1.8, 1.1, 0.14, 0.04, mEmi(CIANO, 0.65, 0x0b2a38), 0, 0.02, 0.1, 3));
  for (let i = 0; i < 5; i++) {
    monitor.add(
      cubo(0.95 - (i % 3) * 0.26, 0.06, 0.12, mEmi(0xe8ecf5, 0.7), -0.3 + (i % 3) * 0.12, 0.36 - i * 0.17, 0.18)
    );
  }
  monitor.add(cubo(0.16, 0.4, 0.16, mStd(0x39476b, { metalness: 0.5, roughness: 0.45 }), 0, -0.85, 0));
  monitor.add(smussato(0.8, 0.1, 0.4, 0.04, mStd(0x39476b, { metalness: 0.5, roughness: 0.45 }), 0, -1.06, 0, 3));
  monitor.position.set(-0.55, 0.25, 0);
  monitor.rotation.y = 0.24;
  g.add(monitor);

  /* telefono con schermo acceso */
  const tel = new THREE.Group();
  const corpoTel = smussato(0.76, 1.52, 0.16, 0.1, mRetro(), 0, 0, 0, 3);
  tel.add(corpoTel);
  tel.add(bordi(corpoTel, VIOLA, 0.3));
  tel.add(smussato(0.62, 1.34, 0.14, 0.06, mEmi(VIOLA, 0.8, 0x1a1036), 0, 0, 0.08, 3));
  tel.add(cubo(0.2, 0.05, 0.12, mStd(0x0a0f18, { roughness: 0.45 }), 0, 0.6, 0.16));
  const icone = mEmi(CIANO, 0.9, 0x0a2a33);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      tel.add(smussato(0.17, 0.17, 0.12, 0.045, icone, -0.14 + c * 0.28, 0.28 - r * 0.3, 0.16, 2));
    }
  }
  tel.add(cubo(0.24, 0.04, 0.12, mEmi(CIANO, 0.85), 0, -0.58, 0.16));
  tel.position.set(1.05, -0.25, 0.55);
  tel.rotation.set(0.08, -0.35, 0.07);
  g.add(tel);

  aggiornatori.push((t) => {
    tel.position.y = -0.25 + Math.sin(t * 0.9) * 0.12 * movimento;
    tel.rotation.z = 0.07 + Math.sin(t * 0.6) * 0.08 * movimento;
    monitor.rotation.y = 0.24 + Math.sin(t * 0.35) * 0.1 * movimento;
  });
  return g;
}

function textureVoxel(tipo) {
  const n = 16;
  const cv = document.createElement('canvas');
  cv.width = n;
  cv.height = n;
  const ctx = cv.getContext('2d');
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const v = casuale(x + (tipo === 'top' ? 40 : 0), y) * 2 - 1;
      let r, gg, b;
      const erba = tipo === 'top' || (tipo === 'lato' && y < 3 + Math.floor(casuale(x, 7) * 2));
      if (erba) {
        r = 104 + v * 22;
        gg = 176 + v * 26;
        b = 82 + v * 18;
      } else {
        r = 146 + v * 24;
        gg = 106 + v * 20;
        b = 74 + v * 16;
      }
      ctx.fillStyle =
        'rgb(' +
        Math.max(0, Math.min(255, Math.round(r))) + ',' +
        Math.max(0, Math.min(255, Math.round(gg))) + ',' +
        Math.max(0, Math.min(255, Math.round(b))) + ')';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  return tex;
}

function objMinecraft() {
  const g = new THREE.Group();

  /* blocco d'erba con texture pixel generata su canvas */
  const lato = new THREE.MeshStandardMaterial({ map: textureVoxel('lato'), roughness: 0.85, metalness: 0.05 });
  const top = new THREE.MeshStandardMaterial({ map: textureVoxel('top'), roughness: 0.85, metalness: 0.05 });
  const sotto = new THREE.MeshStandardMaterial({ map: textureVoxel('terra'), roughness: 0.85, metalness: 0.05 });
  const blocco = new THREE.Mesh(geoCubo, [lato, lato, top, sotto, lato, lato]);
  blocco.scale.setScalar(1.2);
  blocco.position.set(-0.55, -0.05, 0);
  g.add(blocco);
  const spigoli = new THREE.LineSegments(
    geoSpigoliCubo,
    new THREE.LineBasicMaterial({ color: 0x141c2c, transparent: true, opacity: 0.5 })
  );
  spigoli.scale.copy(blocco.scale);
  spigoli.position.copy(blocco.position);
  g.add(spigoli);

  /* piccone di diamante in stile pixel */
  const piccone = new THREE.Group();
  const legno = mStd(0xa06a3c, { roughness: 0.75 });
  const diamante = mStd(0x5fe4ee, { roughness: 0.4, metalness: 0.35, emissive: 0x1b6f7a, emissiveIntensity: 0.6 });
  for (let i = 0; i < 5; i++) {
    piccone.add(cubo(0.16, 0.16, 0.16, legno, -0.34 + i * 0.12, -0.5 + i * 0.14, 0));
  }
  const testa = [
    [-0.4, 0.3], [-0.26, 0.44], [-0.1, 0.53], [0.07, 0.56], [0.24, 0.5], [0.38, 0.38], [0.47, 0.24]
  ];
  for (let i = 0; i < testa.length; i++) {
    piccone.add(cubo(0.18, 0.18, 0.18, diamante, testa[i][0], testa[i][1], 0));
  }
  piccone.position.set(0.85, 0.05, 0.35);
  piccone.rotation.z = -0.35;
  g.add(piccone);

  /* niente giro completo: solo oscillazione, il retro non compare di colpo */
  aggiornatori.push((t) => {
    blocco.rotation.y = Math.sin(t * 0.4) * 0.5 * movimento;
    spigoli.rotation.y = blocco.rotation.y;
    piccone.rotation.z = -0.35 + Math.sin(t * 1.1) * 0.22 * movimento;
    piccone.position.y = 0.05 + Math.sin(t * 0.8) * 0.1 * movimento;
  });
  return g;
}

function objRoblox() {
  const g = new THREE.Group();
  const pelle = mStd(0xffd77a, { roughness: 0.45, metalness: 0.05 });
  const maglia = mStd(0x3ee6ff, { roughness: 0.45, metalness: 0.1, emissive: 0x0d4a58, emissiveIntensity: 0.6 });
  const pantaloni = mStd(0x7c5cf0, { roughness: 0.45, metalness: 0.1, emissive: 0x2a1a66, emissiveIntensity: 0.6 });
  const nero = mStd(0x141c2c, { roughness: 0.45 });

  /* testa: cubo smussato, proporzioni pulite */
  const testa = smussato(0.62, 0.62, 0.62, 0.1, pelle, 0, 1.02, 0, 3);
  g.add(testa);
  const viso = new THREE.Group();
  viso.add(cubo(0.1, 0.13, 0.06, nero, -0.15, 0.05, 0.3));
  viso.add(cubo(0.1, 0.13, 0.06, nero, 0.15, 0.05, 0.3));
  viso.add(cubo(0.26, 0.05, 0.06, nero, 0, -0.15, 0.3));
  viso.add(cubo(0.05, 0.05, 0.06, nero, -0.15, -0.12, 0.3));
  viso.add(cubo(0.05, 0.05, 0.06, nero, 0.15, -0.12, 0.3));
  testa.add(viso);

  /* busto */
  const busto = smussato(0.72, 0.8, 0.42, 0.07, maglia, 0, 0.28, 0, 3);
  g.add(busto);
  g.add(cubo(0.3, 0.16, 0.06, mEmi(VIOLA, 0.7), 0, 0.4, 0.22));

  /* braccia separate */
  const braccioS = new THREE.Group();
  braccioS.add(smussato(0.24, 0.76, 0.26, 0.06, pelle, 0, -0.38, 0, 3));
  braccioS.position.set(-0.5, 0.64, 0);
  const braccioD = new THREE.Group();
  braccioD.add(smussato(0.24, 0.76, 0.26, 0.06, pelle, 0, -0.38, 0, 3));
  braccioD.position.set(0.5, 0.64, 0);
  g.add(braccioS, braccioD);

  /* gambe separate */
  const gambaS = new THREE.Group();
  gambaS.add(smussato(0.3, 0.78, 0.32, 0.06, pantaloni, 0, -0.39, 0, 3));
  gambaS.position.set(-0.18, -0.12, 0);
  const gambaD = new THREE.Group();
  gambaD.add(smussato(0.3, 0.78, 0.32, 0.06, pantaloni, 0, -0.39, 0, 3));
  gambaD.position.set(0.18, -0.12, 0);
  g.add(gambaS, gambaD);

  const contenitore = new THREE.Group();
  contenitore.add(g);
  g.position.y = -0.2;

  aggiornatori.push((t) => {
    const o = Math.sin(t * 1.4) * 0.35 * movimento;
    braccioS.rotation.x = o;
    braccioD.rotation.x = -o;
    gambaS.rotation.x = -o * 0.6;
    gambaD.rotation.x = o * 0.6;
    g.position.y = -0.2 + Math.abs(Math.sin(t * 1.4)) * 0.07 * movimento;
    testa.rotation.y = Math.sin(t * 0.6) * 0.25 * movimento;
  });
  return contenitore;
}

function ingranaggio(raggio, denti, colore) {
  const g = new THREE.Group();
  const mat = mStd(colore, { roughness: 0.4, metalness: 0.7, emissive: colore, emissiveIntensity: 0.3 });
  g.add(new THREE.Mesh(new THREE.TorusGeometry(raggio, 0.07, 8, 28), mat));
  for (let i = 0; i < denti; i++) {
    const a = (i / denti) * Math.PI * 2;
    const d = cubo(0.13, 0.13, 0.12, mat, Math.cos(a) * raggio, Math.sin(a) * raggio, 0);
    d.rotation.z = a;
    g.add(d);
  }
  for (let i = 0; i < 3; i++) {
    const r = cubo(raggio * 1.7, 0.07, 0.1, mat, 0, 0, 0);
    r.rotation.z = (i * Math.PI) / 3;
    g.add(r);
  }
  const mozzo = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 12), mat);
  mozzo.rotation.x = Math.PI / 2;
  g.add(mozzo);
  return g;
}

function objBot() {
  const g = new THREE.Group();
  const scocca = mStd(0x9d7bff, { roughness: 0.45, metalness: 0.35, emissive: 0x33206b, emissiveIntensity: 0.6 });
  const scuro = mStd(0x232f4d, { roughness: 0.45, metalness: 0.5 });

  /* corpo arrotondato */
  g.add(smussato(1.0, 0.85, 0.66, 0.12, scocca, 0, -0.25, 0, 3));
  g.add(smussato(0.52, 0.3, 0.14, 0.06, mEmi(CIANO, 0.75, 0x0a2a33), 0, -0.22, 0.32, 3));

  /* testa con visore e occhi luminosi */
  g.add(smussato(0.84, 0.62, 0.62, 0.12, scuro, 0, 0.48, 0, 3));
  g.add(smussato(0.62, 0.26, 0.14, 0.08, mStd(0x111a2e, { roughness: 0.3, metalness: 0.7 }), 0, 0.5, 0.28, 3));
  const occhi = mEmi(CIANO, 0.9, 0x0a2a33);
  g.add(sfera(0.085, occhi, -0.16, 0.5, 0.36, 14));
  g.add(sfera(0.085, occhi, 0.16, 0.5, 0.36, 14));
  g.add(cubo(0.26, 0.05, 0.12, mEmi(VIOLA, 0.7), 0, 0.28, 0.33));

  const antenna = new THREE.Group();
  antenna.add(cubo(0.06, 0.34, 0.06, scuro, 0, 0.17, 0));
  const punta = sfera(0.11, mEmi(VIOLA, 0.85, 0x1a1036), 0, 0.4, 0, 14);
  antenna.add(punta);
  antenna.position.set(0, 0.78, 0);
  g.add(antenna);

  g.add(smussato(0.22, 0.52, 0.22, 0.08, scocca, -0.63, -0.2, 0, 3));
  g.add(smussato(0.22, 0.52, 0.22, 0.08, scocca, 0.63, -0.2, 0, 3));

  const ing1 = ingranaggio(0.36, 10, CIANO);
  ing1.position.set(-1.15, 0.45, -0.2);
  const ing2 = ingranaggio(0.26, 8, VIOLA);
  ing2.position.set(1.15, -0.35, 0.15);
  g.add(ing1, ing2);

  aggiornatori.push((t, dt) => {
    ing1.rotation.z += dt * 0.9 * movimento;
    ing2.rotation.z -= dt * 1.25 * movimento;
    antenna.rotation.z = Math.sin(t * 1.6) * 0.18 * movimento;
    punta.material.emissiveIntensity = 0.82 + Math.sin(t * 3.2) * 0.14 * movimento;
    occhi.emissiveIntensity = 0.86 + Math.sin(t * 2.1) * 0.12 * movimento;
  });
  return g;
}

function objVideo() {
  const g = new THREE.Group();
  const bianco = mStd(0xf2f5fb, { roughness: 0.45, metalness: 0.1 });
  const neroScocca = mStd(0x141c2c, { roughness: 0.45, metalness: 0.3 });

  /* tavola del ciak: solida, spessore vero, retro visibile, bordo */
  const tavola = smussato(1.8, 1.05, 0.18, 0.05, mRetro(), 0, -0.22, 0, 3);
  g.add(tavola);
  g.add(bordi(tavola, CIANO, 0.3));
  g.add(smussato(1.68, 0.93, 0.14, 0.04, mStd(0x22304e, { roughness: 0.45, metalness: 0.25 }), 0, -0.22, 0.1, 3));
  for (let i = 0; i < 3; i++) {
    g.add(cubo(1.4, 0.06, 0.12, mEmi(0xdfe7f5, 0.6), -0.05, -0.06 - i * 0.24, 0.18));
  }
  g.add(cubo(0.5, 0.07, 0.12, mEmi(VIOLA, 0.8), 0.5, -0.06, 0.18));

  /* battente con strisce bianche e nere, tutto opaco */
  const battente = new THREE.Group();
  const asse = smussato(1.8, 0.28, 0.16, 0.04, neroScocca, 0.9, 0, 0, 3);
  battente.add(asse);
  battente.add(bordi(asse, VIOLA, 0.25));
  for (let i = 0; i < 6; i++) {
    const s = cubo(0.16, 0.28, 0.14, bianco, 0.2 + i * 0.29, 0, 0.06);
    s.rotation.z = 0.35;
    battente.add(s);
  }
  battente.position.set(-0.9, 0.36, 0.02);
  g.add(battente);

  /* triangolo play acceso */
  const play = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.36, 3),
    mEmi(CIANO, 0.9, 0x0a2a33)
  );
  play.rotation.z = -Math.PI / 2;
  play.rotation.y = Math.PI / 6;
  play.position.set(0.55, -0.45, 0.24);
  g.add(play);

  /* striscia di pellicola, solida */
  const pellicola = new THREE.Group();
  const base = cubo(2.5, 0.36, 0.16, mRetro(), 0, 0, 0);
  pellicola.add(base, bordi(base, VIOLA, 0.28));
  for (let i = 0; i < 11; i++) {
    const x = -1.15 + i * 0.23;
    pellicola.add(cubo(0.1, 0.07, 0.14, mEmi(0xe8ecf5, 0.65), x, 0.13, 0.05));
    pellicola.add(cubo(0.1, 0.07, 0.14, mEmi(0xe8ecf5, 0.65), x, -0.13, 0.05));
    if (i % 2 === 0) pellicola.add(cubo(0.16, 0.14, 0.14, mEmi(VIOLA, 0.75), x, 0, 0.05));
  }
  pellicola.position.set(0, -1.05, 0.25);
  pellicola.rotation.set(0.2, 0, -0.08);
  g.add(pellicola);

  aggiornatori.push((t) => {
    battente.rotation.z = 0.22 + Math.abs(Math.sin(t * 0.9)) * 0.4 * movimento;
    pellicola.position.y = -1.05 + Math.sin(t * 0.8) * 0.09 * movimento;
    pellicola.rotation.z = -0.08 + Math.sin(t * 0.5) * 0.07 * movimento;
    play.rotation.x = Math.sin(t * 1.2) * 0.2 * movimento;
  });
  return g;
}

function aggiungiServizio(indice, gruppo, opzioni) {
  const opts = opzioni || {};
  const p = POS_SERVIZI[indice];
  const base = new THREE.Vector3(p[0], p[1], p[2]);
  gruppo.position.copy(base);
  const scala = (opts.scala || 1) * 1.1;
  gruppo.scale.setScalar(scala);

  /* alone: sempre rivolto verso la camera, mai visto di taglio (niente riga) */
  const alone = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.02, 8, 72),
    new THREE.MeshBasicMaterial({
      color: CIANO,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  alone.position.z = -0.7;
  alone.visible = false;
  gruppo.add(alone);

  const visti = new Set();
  const materiali = [];
  gruppo.traverse((o) => {
    if (!o.isMesh) return;
    const lista = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of lista) {
      if (!m || !m.emissive || visti.has(m)) continue;
      visti.add(m);
      const acceso = m.emissive.getHex() !== 0x000000;
      materiali.push({
        m: m,
        colore: m.emissive.clone(),
        intensita: acceso ? Math.min(1.0, m.emissiveIntensity) : 0
      });
    }
  });

  scena.add(gruppo);
  servizi.push({
    gruppo: gruppo,
    base: base,
    scala: scala,
    alone: alone,
    materiali: materiali,
    spin: !!opts.spin,
    ampiezza: opts.ampiezza === undefined ? 0.45 : opts.ampiezza,
    fase: indice * 1.7,
    e: 0,
    alvo: 0,
    ePrecedente: -1
  });
}

/* oggetti ai lati dello schermo: il centro resta libero per le card */
function aggiornaPosizioniServizi() {
  const largo = camera ? camera.aspect >= 1.1 : true;
  for (let i = 0; i < servizi.length; i++) {
    const s = servizi[i];
    const p = POS_SERVIZI[i];
    const segno = p[0] < 0 ? -1 : 1;
    s.base.set(segno * (largo ? 6.2 : 2.6), p[1], p[2] + (largo ? 0 : -2));
    s.gruppo.position.copy(s.base);
  }
}

function costruisciServizi() {
  aggiungiServizio(0, objBrowser(), {});
  aggiungiServizio(1, objApp(), {});
  aggiungiServizio(2, objMinecraft(), { ampiezza: 0.6, scala: 1.05 });
  aggiungiServizio(3, objRoblox(), {});
  aggiungiServizio(4, objBot(), {});
  aggiungiServizio(5, objVideo(), {});
  aggiornaPosizioniServizi();
}

/* --------------------------- decorazioni di sezione ---------------------- */

function anelloDecor(numero, raggio, colore, inclX, inclZ, velocita, x, y, z) {
  const a = anelloVoxel(numero, raggio, colore, inclX, inclZ, velocita);
  a.material.emissiveIntensity = 0.4;
  a.position.set(x, y, z);
  scena.add(a);
  return a;
}

function costruisciProgetti() {
  const g = new THREE.Group();
  g.position.set(0, -19.5, -6);
  if (telefono) g.scale.setScalar(0.72);

  const pannelli = [];
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Group();
    const lastra = smussato(2.4, 1.5, 0.16, 0.06, mRetro(), 0, 0, 0, 3);
    p.add(lastra);
    p.add(bordi(lastra, i === 1 ? VIOLA : CIANO, 0.28));
    p.add(smussato(2.1, 0.9, 0.14, 0.03, mEmi(i === 1 ? VIOLA : CIANO, 0.6, 0x0d1a2c), 0, 0.16, 0.09, 3));
    p.add(cubo(1.4, 0.07, 0.12, mEmi(0xe8ecf5, 0.6), -0.3, -0.45, 0.16));
    p.add(cubo(0.8, 0.06, 0.12, mEmi(0x9aa4b8, 0.6), -0.6, -0.58, 0.16));
    p.position.set(-3.15 + i * 3.15, i === 1 ? 0.25 : -0.15, i === 1 ? 0.5 : 0);
    p.rotation.y = (1 - i) * 0.28;
    g.add(p);
    pannelli.push(p);
  }
  scena.add(g);

  /* anelli quasi frontali: la camera ci passa in mezzo, mai di taglio */
  anelloDecor(telefono ? 14 : 22, 3.4, CIANO, 1.22, 0.2, 0.2, 0, -19.6, 1.4);
  anelloDecor(telefono ? 14 : 22, 3.7, VIOLA, -1.28, 0.3, -0.16, 0, -21.8, 0.4);
  anelloDecor(telefono ? 12 : 20, 3.3, CIANO, 1.3, -0.28, 0.18, 0, -23.6, 1.6);

  aggiornatori.push((t) => {
    for (let i = 0; i < pannelli.length; i++) {
      pannelli[i].position.y = (i === 1 ? 0.25 : -0.15) + Math.sin(t * 0.6 + i * 1.3) * 0.16 * movimento;
      pannelli[i].rotation.z = Math.sin(t * 0.4 + i) * 0.04 * movimento;
    }
    g.rotation.y = Math.sin(t * 0.18) * 0.12 * movimento;
  });
}

function costruisciMetodo() {
  const g = new THREE.Group();
  g.position.set(0, -23.8, -6);

  const asta = cubo(0.06, 4.2, 0.06, mEmi(CIANO, 0.8), 0, 0, 0);
  g.add(asta);

  const nodi = [];
  for (let i = 0; i < 4; i++) {
    const y = 1.6 - i * 1.07;
    const colore = i % 2 === 0 ? CIANO : VIOLA;
    const n = sfera(0.17, mEmi(colore, 1.0), 0, y, 0, 18);
    g.add(n);
    const anello = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.018, 8, 40),
      new THREE.MeshBasicMaterial({ color: colore, transparent: true, opacity: 0.5, depthWrite: false })
    );
    anello.position.set(0, y, 0);
    g.add(anello);
    const voxel = cubo(0.15, 0.15, 0.15, mEmi(colore, 0.9), 0.7, y, 0);
    g.add(voxel);
    nodi.push({ n: n, anello: anello, voxel: voxel, y: y, i: i });
  }
  scena.add(g);

  anelloDecor(telefono ? 12 : 18, 2.9, VIOLA, 1.25, 0.2, 0.22, 0, -25.4, 0.6);

  aggiornatori.push((t) => {
    for (const k of nodi) {
      const onda = 1 + Math.sin(t * 1.8 - k.i * 0.9) * 0.7 * movimento;
      k.n.material.emissiveIntensity = 0.75 + onda * 0.3;
      k.n.scale.setScalar(1 + onda * 0.08);
      /* anello sempre frontale alla camera: non diventa mai una riga */
      k.anello.lookAt(camera.position);
      k.anello.rotateZ(t * (0.4 + k.i * 0.1) * movimento);
      k.anello.scale.setScalar(1 + Math.sin(t * 1.2 + k.i) * 0.1 * movimento);
      const a = t * 0.7 * movimento + k.i * 1.4;
      k.voxel.position.set(Math.cos(a) * 0.8, k.y + Math.sin(a * 2) * 0.1, Math.sin(a) * 0.8);
      k.voxel.rotation.set(a, a, 0);
    }
  });
}

function costruisciChi() {
  const g = new THREE.Group();
  g.position.set(0, -28, -6);

  const nodo = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.95, 0.27, telefono ? 90 : 150, telefono ? 12 : 18),
    mVetro(0xd8c9ff, 0.9)
  );
  g.add(nodo);
  const cuore = sfera(0.3, mEmi(VIOLA, 1.0), 0, 0, 0, 20);
  g.add(cuore);
  g.add(anelloVoxel(telefono ? 18 : 34, 1.9, CIANO, 1.15, 0.2, 0.3));
  scena.add(g);

  aggiornatori.push((t, dt) => {
    nodo.rotation.y += dt * 0.25 * movimento;
    nodo.rotation.x += dt * 0.12 * movimento;
    cuore.material.emissiveIntensity = 0.85 + Math.sin(t * 1.5) * 0.15 * movimento;
    g.position.y = -28 + Math.sin(t * 0.5) * 0.15 * movimento;
  });
}

/* --------------------------- percorso della camera ----------------------- */
/* Mappatura sezioni (p = avanzamento scroll reale 0..1):
   hero 0-0.09 · servizi 0.09-0.41 · progetti 0.41-0.77 ·
   metodo 0.77-0.93 · chi 0.93-0.99 · contatti 0.99-1.
   Nei servizi la camera scende dritta e lenta, guarda il centro colonna
   (x = 0) e gli oggetti restano nei margini laterali.
   dx = frazione di mezza larghezza per spostare il soggetto a destra
   (solo hero/contatti e solo su schermi larghi, aspect > 1.1). */

function costruisciPercorso() {
  const V = THREE.Vector3;
  CHIAVI.length = 0;

  /* hero: logo a destra su schermi larghi */
  CHIAVI.push({ p: 0.0, pos: new V(0, 0.5, 9.0), look: new V(0, 0.1, 0), dx: 0.26 });
  CHIAVI.push({ p: 0.09, pos: new V(0.4, -0.2, 7.8), look: new V(0, -0.6, -1.4), dx: 0.26 });

  /* servizi: discesa verticale, x quasi fisso (max 0.5), look sul centro */
  for (let i = 0; i < POS_SERVIZI.length; i++) {
    const o = POS_SERVIZI[i];
    CHIAVI.push({
      p: 0.1 + i * 0.052,
      pos: new V(Math.sin(i * 0.8) * 0.5, o[1] + 0.7, o[2] + 9.8),
      look: new V(0, o[1] - 0.15, o[2] - 0.4),
      dx: 0
    });
  }
  /* raccordo morbido servizi → progetti */
  CHIAVI.push({ p: 0.385, pos: new V(0.2, -16.6, 3.2), look: new V(0, -17.6, -6.4), dx: 0 });

  /* progetti: discesa tra particelle e anelli di voxel */
  CHIAVI.push({ p: 0.41, pos: new V(0, -18.2, 4.6), look: new V(0, -19.6, -6), dx: 0 });
  CHIAVI.push({ p: 0.5, pos: new V(2.4, -19.9, 2.4), look: new V(-0.4, -20.9, -7), dx: 0 });
  CHIAVI.push({ p: 0.59, pos: new V(-2.4, -21.3, 0.8), look: new V(0.4, -22.3, -7.5), dx: 0 });
  CHIAVI.push({ p: 0.68, pos: new V(2.0, -22.7, -0.4), look: new V(-0.4, -23.7, -8), dx: 0 });

  /* metodo */
  CHIAVI.push({ p: 0.77, pos: new V(0, -23.4, 3.4), look: new V(0, -23.8, -6), dx: 0 });
  CHIAVI.push({ p: 0.86, pos: new V(0.9, -24.3, 2.8), look: new V(0, -25.0, -6), dx: 0 });
  CHIAVI.push({ p: 0.93, pos: new V(0.5, -26.0, 3.4), look: new V(0, -28.0, -6), dx: 0 });

  /* chi/contatti: risalita e logo inquadrato da lontano */
  CHIAVI.push({ p: 0.955, pos: new V(1.8, -12.5, 9.5), look: new V(0, -5, -2), dx: 0.2 });
  CHIAVI.push({ p: 0.975, pos: new V(0, 0.7, 14.2), look: new V(0, 0.1, 0), dx: 0.26 });
  CHIAVI.push({ p: 0.99, pos: new V(0, 1.0, 15.6), look: new V(0, 0.15, 0), dx: 0.26 });
  CHIAVI.push({ p: 1.0, pos: new V(0, 1.3, 17.2), look: new V(0, 0.2, 0), dx: 0.26 });

  /* curve centripete: transizioni continue, nessuno scatto tra le sezioni */
  try {
    curvaPos = new THREE.CatmullRomCurve3(
      CHIAVI.map((k) => k.pos.clone()),
      false,
      'centripetal',
      0.5
    );
    curvaLook = new THREE.CatmullRomCurve3(
      CHIAVI.map((k) => k.look.clone()),
      false,
      'centripetal',
      0.5
    );
  } catch (errore) {
    curvaPos = null;
    curvaLook = null;
  }
}

function campionePercorso(p, pos, look) {
  const k = CHIAVI;
  const n = k.length;
  if (!n) return;
  if (p <= k[0].p) {
    pos.copy(k[0].pos);
    look.copy(k[0].look);
    dxCampionato = k[0].dx || 0;
    return;
  }
  for (let i = 0; i < n - 1; i++) {
    const a = k[i];
    const b = k[i + 1];
    if (p <= b.p || i === n - 2) {
      const u = Math.min(1, Math.max(0, (p - a.p) / Math.max(1e-6, b.p - a.p)));
      if (curvaPos && curvaLook && n > 2) {
        const t = (i + u) / (n - 1);
        curvaPos.getPoint(t, pos);
        curvaLook.getPoint(t, look);
      } else {
        const s = u * u * (3 - 2 * u);
        pos.lerpVectors(a.pos, b.pos, s);
        look.lerpVectors(a.look, b.look, s);
      }
      const s2 = u * u * (3 - 2 * u);
      dxCampionato = (a.dx || 0) + ((b.dx || 0) - (a.dx || 0)) * s2;
      return;
    }
  }
  const ultimo = k[n - 1];
  pos.copy(ultimo.pos);
  look.copy(ultimo.look);
  dxCampionato = ultimo.dx || 0;
}

function applicaCamera(dt) {
  campionePercorso(scrollAttuale, tmpPos, tmpLook);

  /* schermi stretti: inquadramento più largo e lontano */
  if (camera.aspect < 1.1) {
    tmpPos.sub(tmpLook).multiplyScalar(1.3).add(tmpLook);
  }

  if (dt > 0) {
    const k = 1 - Math.exp(-dt * (ridotto ? 12 : 4.2));
    camPos.lerp(tmpPos, k);
    camLook.lerp(tmpLook, k);
    const kp = 1 - Math.exp(-dt * 3);
    puntatoreAttuale.x += (puntatore.x - puntatoreAttuale.x) * kp;
    puntatoreAttuale.y += (puntatore.y - puntatoreAttuale.y) * kp;
  } else {
    camPos.copy(tmpPos);
    camLook.copy(tmpLook);
  }

  const px = ridotto ? 0 : puntatoreAttuale.x;
  const py = ridotto ? 0 : puntatoreAttuale.y;
  const respiro = ridotto ? 0 : Math.sin(tempo * 0.35) * 0.08;

  /* su schermi larghi il soggetto viene spostato nella metà destra */
  let scarto = 0;
  const a = camera.aspect;
  if (a > 1.1 && dxCampionato > 0) {
    const k = Math.min(1, (a - 1.1) / 0.5);
    const dist = camPos.distanceTo(camLook);
    const halfW = dist * Math.tan((camera.fov * Math.PI) / 360) * a;
    scarto = halfW * dxCampionato * k;
  }

  camera.position.set(camPos.x + px * 0.75, camPos.y + py * 0.45 + respiro, camPos.z);
  camera.lookAt(camLook.x - scarto + px * 0.28, camLook.y + py * 0.18, camLook.z);
  camera.updateMatrixWorld();

  /* key che segue la camera: la faccia vista è sempre illuminata */
  if (luceKey) {
    luceKey.position.set(
      camera.position.x + 3,
      camera.position.y + 5,
      camera.position.z + 6
    );
    luceKey.target.position.copy(camLook);
    luceKey.target.updateMatrixWorld();
  }
  /* rim viola da dietro e sopra: stacca il contorno dal fondo nero */
  if (luceRim) {
    luceRim.position.set(camLook.x - 3.5, camLook.y + 5.5, camLook.z - 7.5);
    luceRim.target.position.copy(camLook);
    luceRim.target.updateMatrixWorld();
  }
  if (luceCiano && luceViola) {
    luceCiano.position.set(camLook.x + 4.2, camLook.y + 3.6, camLook.z + 5.2);
    luceViola.position.set(camLook.x - 4.6, camLook.y - 2.6, camLook.z + 3.6);
  }
}

/* ------------------------------- evidenza -------------------------------- */

function applicaEvidenza(indice) {
  for (let i = 0; i < servizi.length; i++) {
    servizi[i].alvo = i === indice ? 1 : 0;
  }
}

function aggiornaServizi(dt) {
  let inMovimento = false;
  for (const s of servizi) {
    const k = 1 - Math.exp(-dt * 6);
    s.e += (s.alvo - s.e) * k;
    if (Math.abs(s.alvo - s.e) > 0.002) inMovimento = true;
    const e = s.e;

    s.gruppo.position.set(
      s.base.x,
      s.base.y + Math.sin(tempo * 0.6 + s.fase) * 0.16 * movimento,
      s.base.z + e * 1.25
    );
    s.gruppo.scale.setScalar(s.scala * (1 + 0.14 * e));

    /* solo oscillazioni: nessun giro completo, il retro non appare di colpo */
    if (s.spin) s.gruppo.rotation.y = tempo * 0.22 * movimento + s.fase;
    else s.gruppo.rotation.y = Math.sin(tempo * 0.3 + s.fase) * s.ampiezza * movimento;
    s.gruppo.rotation.x = Math.sin(tempo * 0.23 + s.fase) * 0.07 * movimento;

    s.alone.visible = e > 0.01;
    if (s.alone.visible) {
      s.alone.material.opacity = e * 0.6;
      /* sempre rivolto alla camera: mai una riga orizzontale */
      s.alone.lookAt(camera.position);
      s.alone.rotateZ(tempo * 0.3);
      s.alone.scale.setScalar(1 + (1 - e) * 0.15);
    }

    if (Math.abs(e - s.ePrecedente) > 0.001) {
      s.ePrecedente = e;
      for (const r of s.materiali) {
        r.m.emissive.copy(r.colore).lerp(accento, e * 0.5);
        /* tetto 1.0: il bloom non deve far esplodere gli oggetti */
        r.m.emissiveIntensity = Math.min(1.0, r.intensita + e * 0.35);
      }
    }
  }
  return inMovimento;
}

/* --------------------------------- loop ---------------------------------- */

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

  scrollAttuale += (scrollObiettivo - scrollAttuale) * (1 - Math.exp(-dt * (ridotto ? 14 : 5)));
  if (Math.abs(scrollObiettivo - scrollAttuale) < 0.00005) scrollAttuale = scrollObiettivo;

  for (let i = 0; i < aggiornatori.length; i++) aggiornatori[i](tempo, dt);
  applicaCamera(dt);
  const inMovimento = aggiornaServizi(dt);

  if (ridotto) {
    const scrollFermo = Math.abs(scrollObiettivo - scrollAttuale) < 0.0004;
    if (scrollFermo && !inMovimento) return;
  }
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
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(ratio);
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  const largo = camera.aspect > 1.1;
  /* su schermi stretti il logo resta centrato, più piccolo e più tenue */
  logoTenue = largo ? 0.6 : 0.4;
  if (gruppoLogo) gruppoLogo.scale.setScalar(largo ? 0.9 : 1);
  aggiornaPosizioniServizi();
  if (composer) {
    composer.setPixelRatio(ratio);
    composer.setSize(w, h);
  }
  if (bloom && bloom.setSize) bloom.setSize(w, h);
  if (attiva) renderizza();
}

function suMouse(e) {
  if (ridotto) return;
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  puntatore.x = (e.clientX / w) * 2 - 1;
  puntatore.y = -((e.clientY / h) * 2 - 1);
}

function suOrientamento(e) {
  if (ridotto || e.gamma === null || e.beta === null) return;
  const g = Math.max(-35, Math.min(35, e.gamma)) / 35;
  const b = Math.max(-35, Math.min(35, e.beta - 45)) / 35;
  puntatore.x = g;
  puntatore.y = -b;
}

function suVisibilita() {
  if (document.hidden) ferma();
  else if (pronto) avvia();
}

function suContestoPerso(e) {
  e.preventDefault();
  ferma();
}
