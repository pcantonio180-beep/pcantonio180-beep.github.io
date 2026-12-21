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

let geoCubo = null;
let geoSpigoliCubo = null;
let dummy = null;
let accento = null;
let campoPunti = null;
let luceCiano = null;
let luceViola = null;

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

/* Posizioni nel mondo dei 6 oggetti servizio (indice 0..5) */
const POS_SERVIZI = [
  [-4.6, -1.6, -1.5],
  [4.6, -4.2, -4.5],
  [-4.6, -6.8, -7.5],
  [4.6, -9.4, -10.5],
  [-4.6, -12.0, -13.5],
  [4.6, -14.6, -16.5]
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

  scena.add(new THREE.AmbientLight(0x223050, 0.35));

  luceCiano = new THREE.PointLight(CIANO, 60, 48, 2);
  luceViola = new THREE.PointLight(VIOLA, 50, 48, 2);
  scena.add(luceCiano, luceViola);

  costruisciPercorso();
  costruisciParticelle();
  costruisciLogo();
  costruisciServizi();
  costruisciProgetti();
  costruisciMetodo();
  costruisciChi();

  /* post-processing: bloom tenue (forza 0.55, soglia 0.2), solo desktop */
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
        0.35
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

/* ------------------------------- utilità --------------------------------- */

function mStd(colore, opzioni) {
  return new THREE.MeshStandardMaterial(
    Object.assign({ color: colore, roughness: 0.5, metalness: 0.15 }, opzioni || {})
  );
}

function mEmi(colore, intensita, base) {
  return new THREE.MeshStandardMaterial({
    color: base === undefined ? 0x05070d : base,
    emissive: colore,
    emissiveIntensity: intensita === undefined ? 1.2 : intensita,
    roughness: 0.3,
    metalness: 0.0
  });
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
      opacity: opacita === undefined ? 0.45 : opacita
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
    mEmi(CIANO, 1.5, 0x081a26)
  );
  const nucleo2 = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.34, 0),
    mEmi(VIOLA, 1.8, 0x160a26)
  );
  g.add(nucleo, nucleo2);

  const nVoxel = telefono ? 26 : 54;
  const anelloC = anelloVoxel(nVoxel, 2.25, CIANO, 0.42, 0.15, 0.28);
  const anelloV = anelloVoxel(nVoxel, 2.75, VIOLA, -0.55, -0.3, -0.2);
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
  const scuro = mStd(0x0b1424, { roughness: 0.35, metalness: 0.5 });
  const barra = mStd(0x182238, { roughness: 0.4, metalness: 0.45 });

  /* finestra del browser con bordi smussati */
  g.add(smussato(3.0, 1.95, 0.16, 0.07, scuro, 0, 0, 0, 3));
  /* barra superiore */
  g.add(smussato(2.96, 0.46, 0.18, 0.06, barra, 0, 0.74, 0.015));

  /* puntini di navigazione */
  const colori = [VIOLA, CIANO, 0xe8ecf5];
  for (let i = 0; i < 3; i++) {
    g.add(sfera(0.07, mEmi(colori[i], 1.6), -1.22 + i * 0.24, 0.74, 0.115, 12));
  }
  /* barra URL */
  g.add(smussato(1.55, 0.2, 0.06, 0.09, mStd(0x223050, { roughness: 0.5 }), 0.42, 0.74, 0.1));
  g.add(cubo(0.72, 0.04, 0.02, mEmi(CIANO, 0.7), 0.22, 0.74, 0.135));

  /* contenuto: blocco immagine viola + righe di testo */
  g.add(smussato(1.1, 0.7, 0.05, 0.05, mEmi(VIOLA, 0.5), -0.78, 0.1, 0.1));
  for (let i = 0; i < 4; i++) {
    g.add(smussato(1.08 - i * 0.18, 0.09, 0.04, 0.04, mEmi(0xdfe7f5, 0.45), 0.6, 0.38 - i * 0.21, 0.1));
  }
  for (let i = 0; i < 2; i++) {
    g.add(smussato(2.45 - i * 0.6, 0.07, 0.04, 0.03, mEmi(0x9aa4b8, 0.32), -0.1, -0.46 - i * 0.2, 0.1));
  }
  /* bottone call-to-action */
  g.add(smussato(0.72, 0.24, 0.06, 0.1, mEmi(CIANO, 0.95), 0.95, -0.64, 0.11));

  /* cubetti orbitanti */
  const satellite = new THREE.Group();
  const matSat = mEmi(VIOLA, 1.2);
  for (let i = 0; i < 3; i++) satellite.add(cubo(0.13, 0.13, 0.13, matSat));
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
  monitor.add(smussato(2.0, 1.3, 0.12, 0.06, mStd(0x121a2c, { roughness: 0.4, metalness: 0.55 }), 0, 0, 0, 3));
  monitor.add(smussato(1.8, 1.1, 0.03, 0.03, mEmi(CIANO, 0.45), 0, 0.02, 0.07));
  for (let i = 0; i < 5; i++) {
    monitor.add(
      cubo(0.95 - (i % 3) * 0.26, 0.05, 0.012, mEmi(0xe8ecf5, 0.8), -0.3 + (i % 3) * 0.12, 0.36 - i * 0.17, 0.09)
    );
  }
  monitor.add(cubo(0.14, 0.4, 0.14, mStd(0x2a3550, { metalness: 0.6 }), 0, -0.85, 0));
  monitor.add(smussato(0.8, 0.08, 0.4, 0.04, mStd(0x2a3550, { metalness: 0.6 }), 0, -1.06, 0));
  monitor.position.set(-0.55, 0.25, 0);
  monitor.rotation.y = 0.24;
  g.add(monitor);

  /* telefono con schermo acceso */
  const tel = new THREE.Group();
  tel.add(smussato(0.74, 1.5, 0.11, 0.1, mStd(0x0d1526, { roughness: 0.3, metalness: 0.65 }), 0, 0, 0, 3));
  tel.add(smussato(0.62, 1.34, 0.03, 0.06, mEmi(VIOLA, 0.85, 0x120a26), 0, 0, 0.055));
  tel.add(cubo(0.2, 0.04, 0.02, mStd(0x05070d), 0, 0.6, 0.08));
  const icone = mEmi(CIANO, 1.4);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      tel.add(smussato(0.16, 0.16, 0.02, 0.045, icone, -0.14 + c * 0.28, 0.28 - r * 0.3, 0.08));
    }
  }
  tel.add(cubo(0.24, 0.035, 0.02, mEmi(CIANO, 1.1), 0, -0.58, 0.08));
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
        r = 94 + v * 22;
        gg = 157 + v * 26;
        b = 74 + v * 18;
      } else {
        r = 134 + v * 24;
        gg = 96 + v * 20;
        b = 67 + v * 16;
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
  const lato = new THREE.MeshStandardMaterial({ map: textureVoxel('lato'), roughness: 0.95, metalness: 0 });
  const top = new THREE.MeshStandardMaterial({ map: textureVoxel('top'), roughness: 0.95, metalness: 0 });
  const sotto = new THREE.MeshStandardMaterial({ map: textureVoxel('terra'), roughness: 0.95, metalness: 0 });
  const blocco = new THREE.Mesh(geoCubo, [lato, lato, top, sotto, lato, lato]);
  blocco.scale.setScalar(1.15);
  blocco.position.set(-0.55, -0.05, 0);
  g.add(blocco);
  const spigoli = new THREE.LineSegments(
    geoSpigoliCubo,
    new THREE.LineBasicMaterial({ color: 0x0a0f18, transparent: true, opacity: 0.55 })
  );
  spigoli.scale.copy(blocco.scale);
  spigoli.position.copy(blocco.position);
  g.add(spigoli);

  /* piccone di diamante in stile pixel */
  const piccone = new THREE.Group();
  const legno = mStd(0x8a5a33, { roughness: 0.85 });
  const diamante = mStd(0x4fd6e0, { roughness: 0.3, metalness: 0.35, emissive: 0x1b6f7a, emissiveIntensity: 0.6 });
  for (let i = 0; i < 5; i++) {
    piccone.add(cubo(0.14, 0.14, 0.14, legno, -0.34 + i * 0.12, -0.5 + i * 0.14, 0));
  }
  const testa = [
    [-0.4, 0.3], [-0.26, 0.44], [-0.1, 0.53], [0.07, 0.56], [0.24, 0.5], [0.38, 0.38], [0.47, 0.24]
  ];
  for (let i = 0; i < testa.length; i++) {
    piccone.add(cubo(0.17, 0.17, 0.17, diamante, testa[i][0], testa[i][1], 0));
  }
  piccone.position.set(0.85, 0.05, 0.35);
  piccone.rotation.z = -0.35;
  g.add(piccone);

  aggiornatori.push((t, dt) => {
    blocco.rotation.y += dt * 0.35 * movimento;
    spigoli.rotation.y = blocco.rotation.y;
    piccone.rotation.z = -0.35 + Math.sin(t * 1.1) * 0.22 * movimento;
    piccone.position.y = 0.05 + Math.sin(t * 0.8) * 0.1 * movimento;
  });
  return g;
}

function objRoblox() {
  const g = new THREE.Group();
  const pelle = mStd(0xf7cf6b, { roughness: 0.55 });
  const maglia = mStd(0x36d8f0, { roughness: 0.5, emissive: 0x0d4a58, emissiveIntensity: 0.5 });
  const pantaloni = mStd(0x5a3fb8, { roughness: 0.55, emissive: 0x241560, emissiveIntensity: 0.35 });
  const nero = mStd(0x0a0f18, { roughness: 0.4 });

  /* personaggio a blocchi, con spigoli appena smussati */
  const testa = smussato(0.64, 0.64, 0.64, 0.08, pelle, 0, 1.0, 0, 3);
  g.add(testa);
  g.add(cubo(0.1, 0.13, 0.03, nero, -0.15, 1.06, 0.33));
  g.add(cubo(0.1, 0.13, 0.03, nero, 0.15, 1.06, 0.33));
  g.add(cubo(0.26, 0.05, 0.03, nero, 0, 0.86, 0.33));
  g.add(cubo(0.05, 0.05, 0.03, nero, -0.15, 0.89, 0.33));
  g.add(cubo(0.05, 0.05, 0.03, nero, 0.15, 0.89, 0.33));

  const busto = smussato(0.74, 0.84, 0.44, 0.06, maglia, 0, 0.26, 0, 3);
  g.add(busto);

  const braccioS = new THREE.Group();
  braccioS.add(smussato(0.26, 0.78, 0.26, 0.06, pelle, 0, -0.39, 0));
  braccioS.position.set(-0.53, 0.64, 0);
  const braccioD = new THREE.Group();
  braccioD.add(smussato(0.26, 0.78, 0.26, 0.06, pelle, 0, -0.39, 0));
  braccioD.position.set(0.53, 0.64, 0);
  g.add(braccioS, braccioD);

  const gambaS = new THREE.Group();
  gambaS.add(smussato(0.3, 0.8, 0.3, 0.06, pantaloni, 0, -0.4, 0));
  gambaS.position.set(-0.19, -0.16, 0);
  const gambaD = new THREE.Group();
  gambaD.add(smussato(0.3, 0.8, 0.3, 0.06, pantaloni, 0, -0.4, 0));
  gambaD.position.set(0.19, -0.16, 0);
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
  const mat = mStd(colore, { roughness: 0.35, metalness: 0.75, emissive: colore, emissiveIntensity: 0.22 });
  g.add(new THREE.Mesh(new THREE.TorusGeometry(raggio, 0.055, 8, 28), mat));
  for (let i = 0; i < denti; i++) {
    const a = (i / denti) * Math.PI * 2;
    const d = cubo(0.11, 0.11, 0.09, mat, Math.cos(a) * raggio, Math.sin(a) * raggio, 0);
    d.rotation.z = a;
    g.add(d);
  }
  for (let i = 0; i < 3; i++) {
    const r = cubo(raggio * 1.7, 0.05, 0.06, mat, 0, 0, 0);
    r.rotation.z = (i * Math.PI) / 3;
    g.add(r);
  }
  const mozzo = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.11, 12), mat);
  mozzo.rotation.x = Math.PI / 2;
  g.add(mozzo);
  return g;
}

function objBot() {
  const g = new THREE.Group();
  const scocca = mStd(0x8b5cf6, { roughness: 0.35, metalness: 0.4, emissive: 0x2a1a55, emissiveIntensity: 0.5 });
  const scuro = mStd(0x141c30, { roughness: 0.4, metalness: 0.6 });

  /* corpo arrotondato */
  g.add(smussato(1.0, 0.85, 0.66, 0.12, scocca, 0, -0.25, 0, 3));
  g.add(smussato(0.52, 0.3, 0.05, 0.06, mEmi(CIANO, 0.8), 0, -0.22, 0.34));

  /* testa con visore e occhi luminosi */
  g.add(smussato(0.84, 0.62, 0.62, 0.12, scuro, 0, 0.48, 0, 3));
  g.add(smussato(0.62, 0.26, 0.06, 0.08, mStd(0x060a14, { roughness: 0.25, metalness: 0.8 }), 0, 0.5, 0.3));
  const occhi = mEmi(CIANO, 2.2);
  g.add(sfera(0.085, occhi, -0.16, 0.5, 0.35, 14));
  g.add(sfera(0.085, occhi, 0.16, 0.5, 0.35, 14));
  g.add(cubo(0.26, 0.04, 0.03, mEmi(VIOLA, 1.4), 0, 0.28, 0.33));

  const antenna = new THREE.Group();
  antenna.add(cubo(0.05, 0.34, 0.05, scuro, 0, 0.17, 0));
  const punta = sfera(0.11, mEmi(VIOLA, 2.4), 0, 0.4, 0, 14);
  antenna.add(punta);
  antenna.position.set(0, 0.78, 0);
  g.add(antenna);

  g.add(smussato(0.2, 0.52, 0.2, 0.08, scocca, -0.63, -0.2, 0));
  g.add(smussato(0.2, 0.52, 0.2, 0.08, scocca, 0.63, -0.2, 0));

  const ing1 = ingranaggio(0.36, 10, CIANO);
  ing1.position.set(-1.15, 0.45, -0.2);
  const ing2 = ingranaggio(0.26, 8, VIOLA);
  ing2.position.set(1.15, -0.35, 0.15);
  g.add(ing1, ing2);

  aggiornatori.push((t, dt) => {
    ing1.rotation.z += dt * 0.9 * movimento;
    ing2.rotation.z -= dt * 1.25 * movimento;
    antenna.rotation.z = Math.sin(t * 1.6) * 0.18 * movimento;
    punta.material.emissiveIntensity = 2.0 + Math.sin(t * 3.2) * 0.8 * movimento;
    occhi.emissiveIntensity = 2.0 + Math.sin(t * 2.1) * 0.5 * movimento;
  });
  return g;
}

function objVideo() {
  const g = new THREE.Group();
  const scuro = mStd(0x101828, { roughness: 0.45, metalness: 0.35 });
  const nero = mStd(0x05070d, { roughness: 0.5 });
  const bianco = mStd(0xe8ecf5, { roughness: 0.5, emissive: 0x3a4152, emissiveIntensity: 0.3 });

  /* tavola della claquette */
  g.add(smussato(1.8, 1.05, 0.1, 0.05, scuro, 0, -0.22, 0, 3));
  for (let i = 0; i < 3; i++) {
    g.add(cubo(1.45, 0.045, 0.02, mEmi(0x9aa4b8, 0.5), -0.05, -0.06 - i * 0.24, 0.06));
  }
  g.add(cubo(0.5, 0.05, 0.02, mEmi(VIOLA, 0.9), 0.5, -0.06, 0.06));

  /* battente con strisce bianche e nere */
  const battente = new THREE.Group();
  battente.add(smussato(1.8, 0.28, 0.1, 0.04, nero, 0.9, 0, 0));
  for (let i = 0; i < 6; i++) {
    const s = cubo(0.15, 0.28, 0.02, bianco, 0.2 + i * 0.29, 0, 0.06);
    s.rotation.z = 0.35;
    battente.add(s);
  }
  battente.position.set(-0.9, 0.36, 0.01);
  g.add(battente);

  /* triangolo play */
  const play = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.36, 3), mEmi(CIANO, 1.8));
  play.rotation.z = -Math.PI / 2;
  play.rotation.y = Math.PI / 6;
  play.position.set(0.55, -0.45, 0.16);
  g.add(play);

  /* striscia di pellicola */
  const pellicola = new THREE.Group();
  const base = cubo(2.5, 0.36, 0.02, mStd(0x0b1220, { roughness: 0.6 }), 0, 0, 0);
  pellicola.add(base, bordi(base, VIOLA, 0.3));
  for (let i = 0; i < 11; i++) {
    const x = -1.15 + i * 0.23;
    pellicola.add(cubo(0.1, 0.07, 0.03, mEmi(0xe8ecf5, 0.7), x, 0.13, 0.02));
    pellicola.add(cubo(0.1, 0.07, 0.03, mEmi(0xe8ecf5, 0.7), x, -0.13, 0.02));
    if (i % 2 === 0) pellicola.add(cubo(0.16, 0.14, 0.03, mEmi(VIOLA, 0.8), x, 0, 0.02));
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
  const scala = opts.scala || 1;
  gruppo.scale.setScalar(scala);

  const alone = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.016, 8, 72),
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
      materiali.push({ m: m, colore: m.emissive.clone(), intensita: m.emissiveIntensity });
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
    fase: indice * 1.7,
    e: 0,
    alvo: 0,
    ePrecedente: -1
  });
}

function costruisciServizi() {
  aggiungiServizio(0, objBrowser(), {});
  aggiungiServizio(1, objApp(), {});
  aggiungiServizio(2, objMinecraft(), { spin: true, scala: 1.05 });
  aggiungiServizio(3, objRoblox(), {});
  aggiungiServizio(4, objBot(), {});
  aggiungiServizio(5, objVideo(), {});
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
    const lastra = smussato(2.4, 1.5, 0.08, 0.06, mStd(0x0a1120, { roughness: 0.3, metalness: 0.55 }));
    p.add(lastra);
    p.add(smussato(2.1, 0.9, 0.02, 0.03, mEmi(i === 1 ? VIOLA : CIANO, 0.4), 0, 0.16, 0.05));
    p.add(cubo(1.4, 0.06, 0.02, mEmi(0xe8ecf5, 0.55), -0.3, -0.45, 0.05));
    p.add(cubo(0.8, 0.05, 0.02, mEmi(0x9aa4b8, 0.35), -0.6, -0.58, 0.05));
    p.position.set(-3.15 + i * 3.15, i === 1 ? 0.25 : -0.15, i === 1 ? 0.5 : 0);
    p.rotation.y = (1 - i) * 0.28;
    g.add(p);
    pannelli.push(p);
  }
  scena.add(g);

  /* anelli di voxel lungo il corridoio: la camera ci passa in mezzo */
  anelloDecor(telefono ? 14 : 22, 3.4, CIANO, 0.5, 0.2, 0.2, 0, -19.6, 1.4);
  anelloDecor(telefono ? 14 : 22, 3.7, VIOLA, -0.42, 0.3, -0.16, 0, -21.8, 0.4);
  anelloDecor(telefono ? 12 : 20, 3.3, CIANO, 0.55, -0.28, 0.18, 0, -23.6, 1.6);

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

  const asta = cubo(0.05, 4.2, 0.05, mEmi(CIANO, 0.9), 0, 0, 0);
  g.add(asta);

  const nodi = [];
  for (let i = 0; i < 4; i++) {
    const y = 1.6 - i * 1.07;
    const colore = i % 2 === 0 ? CIANO : VIOLA;
    const n = sfera(0.17, mEmi(colore, 1.8), 0, y, 0, 18);
    g.add(n);
    const anello = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.015, 8, 40),
      new THREE.MeshBasicMaterial({ color: colore, transparent: true, opacity: 0.55, depthWrite: false })
    );
    anello.position.set(0, y, 0);
    anello.rotation.x = Math.PI / 2;
    g.add(anello);
    const voxel = cubo(0.14, 0.14, 0.14, mEmi(colore, 1.1), 0.7, y, 0);
    g.add(voxel);
    nodi.push({ n: n, anello: anello, voxel: voxel, y: y, i: i });
  }
  scena.add(g);

  anelloDecor(telefono ? 12 : 18, 2.9, VIOLA, 0.4, 0.2, 0.22, 0, -25.4, 0.6);

  aggiornatori.push((t) => {
    for (const k of nodi) {
      const onda = 1 + Math.sin(t * 1.8 - k.i * 0.9) * 0.7 * movimento;
      k.n.material.emissiveIntensity = 1.4 + onda;
      k.n.scale.setScalar(1 + onda * 0.08);
      k.anello.rotation.z = t * (0.4 + k.i * 0.1) * movimento;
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
  const cuore = sfera(0.3, mEmi(VIOLA, 1.9), 0, 0, 0, 20);
  g.add(cuore);
  g.add(anelloVoxel(telefono ? 18 : 34, 1.9, CIANO, 0.5, 0.2, 0.3));
  scena.add(g);

  aggiornatori.push((t, dt) => {
    nodo.rotation.y += dt * 0.25 * movimento;
    nodo.rotation.x += dt * 0.12 * movimento;
    cuore.material.emissiveIntensity = 1.7 + Math.sin(t * 1.5) * 0.6 * movimento;
    g.position.y = -28 + Math.sin(t * 0.5) * 0.15 * movimento;
  });
}

/* --------------------------- percorso della camera ----------------------- */
/* Mappatura sezioni (p = avanzamento scroll reale 0..1):
   hero 0-0.09 · servizi 0.09-0.41 · progetti 0.41-0.77 ·
   metodo 0.77-0.93 · chi 0.93-0.99 · contatti 0.99-1.
   dx = frazione di mezza larghezza per tenere il soggetto nella
   metà destra dello schermo (solo su schermi larghi, aspect > 1.1). */

function costruisciPercorso() {
  const V = THREE.Vector3;
  CHIAVI.length = 0;

  /* hero: logo a destra su schermi larghi */
  CHIAVI.push({ p: 0.0, pos: new V(0, 0.5, 9.0), look: new V(0, 0.1, 0), dx: 0.26 });
  CHIAVI.push({ p: 0.09, pos: new V(0.4, -0.2, 7.8), look: new V(0, -0.6, -1.4), dx: 0.26 });

  /* servizi: la camera passa davanti ai 6 oggetti in ordine */
  for (let i = 0; i < POS_SERVIZI.length; i++) {
    const o = POS_SERVIZI[i];
    CHIAVI.push({
      p: 0.1 + i * 0.052,
      pos: new V(o[0] * 0.3, o[1] + 0.55, o[2] + 5.6),
      look: new V(o[0], o[1], o[2]),
      dx: 0.28
    });
  }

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
}

function campionePercorso(p, pos, look) {
  const k = CHIAVI;
  if (!k.length) return;
  if (p <= k[0].p) {
    pos.copy(k[0].pos);
    look.copy(k[0].look);
    dxCampionato = k[0].dx || 0;
    return;
  }
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i];
    const b = k[i + 1];
    if (p <= b.p) {
      const u = (p - a.p) / Math.max(1e-6, b.p - a.p);
      const s = u * u * (3 - 2 * u);
      pos.lerpVectors(a.pos, b.pos, s);
      look.lerpVectors(a.look, b.look, s);
      dxCampionato = (a.dx || 0) + ((b.dx || 0) - (a.dx || 0)) * s;
      return;
    }
  }
  const ultimo = k[k.length - 1];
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

    if (s.spin) s.gruppo.rotation.y = tempo * 0.22 * movimento + s.fase;
    else s.gruppo.rotation.y = Math.sin(tempo * 0.3 + s.fase) * 0.3 * movimento;
    s.gruppo.rotation.x = Math.sin(tempo * 0.23 + s.fase) * 0.07 * movimento;

    s.alone.visible = e > 0.01;
    if (s.alone.visible) {
      s.alone.material.opacity = e * 0.7;
      s.alone.rotation.z = tempo * 0.3;
      s.alone.scale.setScalar(1 + (1 - e) * 0.15);
    }

    if (Math.abs(e - s.ePrecedente) > 0.001) {
      s.ePrecedente = e;
      for (const r of s.materiali) {
        r.m.emissive.copy(r.colore).lerp(accento, e * 0.5);
        r.m.emissiveIntensity = r.intensita + e * 1.2;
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
  const inMovimento = aggiornaServizi(dt);
  applicaCamera(dt);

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
