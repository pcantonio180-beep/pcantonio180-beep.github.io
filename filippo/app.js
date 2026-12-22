/* Filippo: stato, casa, bar, scienze, premi. L'incontro di boxe sta in boxe.js.
   Tutto resta sul telefono (localStorage): non parte niente verso internet. */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const pesca = (l) => l[Math.floor(Math.random() * l.length)];
const caso = (a, b) => a + Math.random() * (b - a);
const limita = (v, a, b) => Math.min(b, Math.max(a, v));
const numero = (n) => Math.round(n).toLocaleString('it-IT', { useGrouping: 'always' });
const mescola = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- stato ---------- */
const CHIAVE = 'filippo-lorenzo-v1';
const ORA = 3600000;
const LIVELLI = [[0, 'Piccione da marciapiede'], [500, 'Piccione di piazza'], [2000, 'Piccione gasato'], [5000, 'Piccione con l’aura'], [12000, 'Leggenda del Maradona']];
const VESTITI = [
  { id: 'cuffie', nome: 'Cuffie', slot: ['testa'], prezzo: 250 },
  { id: 'catena', nome: 'Catena d’oro', slot: ['collo'], prezzo: 500 },
  { id: 'cappellino', nome: 'Cappellino', slot: ['testa'], prezzo: 700 },
  { id: 'maglia7', nome: 'Maglia numero 7', slot: ['busto'], prezzo: 900 },
  { id: 'maglia23', nome: 'Maglia numero 23', slot: ['busto'], prezzo: 900 },
  { id: 'occhiali', nome: 'Occhiali dell’aura', slot: ['occhi'], come: 'Prendi almeno 8 da Nonna Scienze' },
  { id: 'guantoni', nome: 'Guantoni argento', slot: ['ali'], come: 'Batti il Gabbiano del Molo' },
  { id: 'pantaloncini', nome: 'Pantaloncini del campione', slot: ['gambe'], come: 'Batti il Falco di Filadelfia' },
  { id: 'maschera', nome: 'Maschera del Cacciatore', slot: ['testa', 'occhi'], come: 'Batti il Cacciatore' },
  { id: 'lame', nome: 'Lame con le catene', slot: ['ali'], come: 'Batti il Gallo di Sparta' },
  { id: 'cintura', nome: 'Cintura del Maradona', slot: ['vita'], come: 'Batti l’Aquila del Maradona' },
];
const NUOVO = () => ({ v: 1, aperto: false, aura: 60, totale: 0, fame: 62, carica: 90, umore: 60, ultimo: Date.now(), presi: [], indosso: [], battuti: 0, usati: {}, visti: [], record: 0, votoMax: 0, sett: { suoni: true, musica: false, voce: true } });

function carica() {
  const base = NUOVO();
  try {
    const s = JSON.parse(localStorage.getItem(CHIAVE));
    if (s && s.v === 1) return { ...base, ...s, sett: { ...base.sett, ...s.sett } };
  } catch (e) { /* salvataggio rovinato: si riparte */ }
  return base;
}
let S = carica();
function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(S)); } catch (e) { /* memoria piena o navigazione privata */ } }

/* Il tempo passa anche ad app chiusa, ma Filippo non muore mai */
function passaTempo() {
  const ore = Math.max(0, (Date.now() - S.ultimo) / ORA);
  S.ultimo = Date.now();
  S.fame = limita(S.fame - ore * 4.2, 0, 130);
  S.carica = limita(S.carica + ore * 17, 0, 100);
  S.umore = limita(S.umore - ore * (S.fame < 20 ? 5 : 2.6), 8, 100);
  return ore;
}

const livello = () => { let i = 0; while (i < LIVELLI.length - 1 && S.totale >= LIVELLI[i + 1][0]) i++; return i; };
const buonoAperto = (b) => S.totale >= b.aura;

function daiAura(n, silenzio) {
  const prima = livello(), buoni = BUONI.filter(buonoAperto).length;
  S.aura = Math.max(0, S.aura + n);
  if (n > 0) S.totale += n;
  if (!silenzio) { volante((n > 0 ? '+' : '−') + numero(Math.abs(n)) + ' aura', n < 0); if (n > 0) riavvia($('.aura-conto'), 'su'); }
  if (livello() > prima) avvisa('Nuovo livello: ' + LIVELLI[livello()][1]);
  if (BUONI.filter(buonoAperto).length > buoni) { avvisa('Hai sbloccato un buono di Antonio: guarda nei Premi'); }
  salva(); mostraStato();
}

function prendi(id) {
  if (S.presi.includes(id)) return false;
  S.presi.push(id); salva(); mostraStato();
  return true;
}

/* ---------- piccole cose in comune ---------- */
function riavvia(el, classe) { el.classList.remove(classe); void el.getBoundingClientRect(); el.classList.add(classe); }
function volante(testo, meno) {
  const d = document.createElement('div');
  d.className = 'volante' + (meno ? ' meno' : ''); d.textContent = testo;
  $('#app').append(d); setTimeout(() => d.remove(), 1500);
}
const codaAvvisi = [];
let avvisoAttivo = false;
function avvisa(testo) { codaAvvisi.push(testo); if (!avvisoAttivo) prossimoAvviso(); }
function prossimoAvviso() {
  const a = $('#avviso'), t = codaAvvisi.shift();
  if (!t) { avvisoAttivo = false; a.hidden = true; return; }
  avvisoAttivo = true; a.textContent = t; a.hidden = false; riavvia(a, 'avviso');
  Suoni.suona('soldi'); setTimeout(prossimoAvviso, 3000);
}
const nuvole = {};
function dici(dove, testo, chi, ms) {
  const n = $(dove);
  n.textContent = testo; n.hidden = false;
  n.style.animation = 'none'; void n.offsetWidth; n.style.animation = '';
  const dura = ms || 1300 + testo.length * 45;
  chi?.parla(Math.min(2200, 250 + testo.length * 52));
  clearTimeout(nuvole[dove]); nuvole[dove] = setTimeout(() => { n.hidden = true; }, dura);
}
function filippoDice(testo, ms) { dici('#dice', testo, F, ms); Suoni.parla(testo); }

let chiudiFinestra = null;
function finestra(html, { chiudibile = true } = {}) {
  const f = $('#finestra'), prima = document.activeElement;
  f.innerHTML = html; $('#velo').hidden = false;
  chiudiFinestra = () => { $('#velo').hidden = true; f.innerHTML = ''; chiudiFinestra = null; prima?.focus?.({ preventScroll: true }); };
  $('#velo').onclick = (e) => { if (chiudibile && e.target.id === 'velo') chiudiFinestra?.(); };
  $$('[data-chiudi]', f).forEach((b) => b.addEventListener('click', () => chiudiFinestra?.()));
  f.querySelector('button')?.focus({ preventScroll: true });
  return f;
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') chiudiFinestra?.(); });

/* Un solo ciclo per tutti i disegni che si muovono; si ferma quando l'app è nascosta */
const vivi = { casa: [], bar: [], scienze: [], ring: [], regalo: [] };
let scena = 'casa', adesso = 0;
const aOgniFotogramma = {};
function ciclo(t) {
  const dt = Math.min(0.04, (t - adesso) / 1000 || 0.016); adesso = t;
  aOgniFotogramma[scena]?.(dt);
  for (const p of vivi[scena] || []) p.tick(dt);
  requestAnimationFrame(ciclo);
}

/* ---------- casa ---------- */
const F = new Piccione($('#filippo'), { g: 0.2, vestiti: S.indosso });
vivi.casa.push(F);
const notte = () => { const h = new Date().getHours(); return h >= 23 || h < 6; };

function gonfioBase() { return 0.04 + S.umore / 100 * 0.3 + Math.max(0, S.fame - 90) / 40 * 0.42; }
function umoreBase() {
  if (notte() && Date.now() > sveglioFino) return 'sonno';
  if (S.fame < 18) return 'offeso';
  return S.umore > 72 ? 'felice' : S.umore < 28 ? 'triste' : 'neutro';
}
let sveglioFino = 0;
function riposa() { F.set({ tg: gonfioBase(), trosso: 0, trema: 0, taura: 0, tsx: 10, tdx: 10, ty: 0, tinc: 0, testa: 0 }); F.imposta(umoreBase()); }

function mostraStato() {
  $('#aura').textContent = numero(S.aura);
  const l = livello(), da = LIVELLI[l][0], a = LIVELLI[l + 1]?.[0];
  $('#livello').textContent = LIVELLI[l][1];
  $('#livello-barra').style.transform = `scaleX(${a ? (S.totale - da) / (a - da) : 1})`;
  $('#misure').innerHTML = [['Pancia', Math.min(100, S.fame)], ['Carica', S.carica], ['Umore', S.umore]].map(([n, v]) => `<div class="misura${v < 25 ? ' poco' : ''}"><span>${n}<b>${Math.round(v)}</b></span><i class="barra"><i style="transform:scaleX(${v / 100})"></i></i></div>`).join('');
  const novita = BUONI.some((b) => buonoAperto(b) && !S.visti.includes(b.id)) || S.presi.some((p) => !S.visti.includes(p));
  $('[data-vai=premi]').classList.toggle('nuovo', novita);
}

function cielo() { const h = new Date().getHours(); $('#app').dataset.cielo = h < 5 || h >= 20 ? 'notte' : h < 8 ? 'alba' : h < 17 ? 'giorno' : 'sera'; }

/* Gasa: ogni colpo lo gonfia e fa salire l'aura in ballo. Vai la incassa. Se esageri vola via. */
const G = { colpi: 0, limite: 0, inVolo: false, valore: 0 };
const valoreGasa = (n) => Math.round(2 * n * (1 + n / 9) * (1 + S.indosso.length * 0.05));
function gasa() {
  if (G.inVolo) return;
  if (!G.colpi) {
    if (S.carica < 12) { Suoni.suona('sbagliato'); filippoDice(pesca(FRASI.scarico)); return; }
    S.carica -= 12; G.limite = Math.round(caso(11, 19) + caso(0, 9)); G.segnale = caso(1.5, 6);   // a volte avvisa presto, a volte quasi per niente
    sveglioFino = Date.now() + 60000; mostraStato();
  }
  G.colpi++;
  if (G.colpi >= G.limite) return scoppia();
  const n = G.colpi, vicino = limita(1 - (G.limite - n - 1) / G.segnale, 0, 1);
  G.valore = valoreGasa(n);
  F.set({ tg: 0.3 + n * 0.043, trosso: vicino, trema: vicino, tsx: 14 + n * 2.4, tdx: 14 + n * 2.4, taura: Math.min(0.5, n * 0.025) });
  F.schiaccia(0.32); F.imposta(vicino > 0.4 ? 'spavento' : 'gasato');
  Suoni.suona('gonfia', n);
  $('#b-vai').disabled = false; $('#b-vai').classList.toggle('pronto', vicino > 0);
  $('#vai-nota').textContent = '+' + numero(G.valore) + ' aura';
  $('#gasa-nota').textContent = vicino > 0 ? 'Rischi che voli via' : 'Ancora';
  if (vicino > 0.2 && !G.avvisato) { G.avvisato = true; dici('#dice', pesca(FRASI.pericolo), F); } else if (n % 5 === 1 && !vicino) dici('#dice', pesca(FRASI.gasa), F, 900);
}
function azzeraGasa() {
  G.colpi = 0; G.valore = 0; G.avvisato = false;
  $('#b-vai').disabled = true; $('#b-vai').classList.remove('pronto');
  $('#vai-nota').textContent = 'Incassa l’aura'; $('#gasa-nota').textContent = 'Gonfialo a colpi';
}
function vai() {
  if (!G.colpi || G.inVolo) return;
  const v = G.valore; azzeraGasa(); G.inVolo = true;
  S.umore = limita(S.umore + 7, 0, 100);
  const nuovo = v > S.record; S.record = Math.max(v, S.record);
  F.imposta('gasato'); F.set({ taura: 1, tsx: 118, tdx: 118, trosso: 0, trema: 0, ty: -16 }); F.schiaccia(-0.5);
  Suoni.suona('aura'); daiAura(v); piume(8);
  filippoDice(pesca(FRASI.vai));
  if (nuovo && v > 60) avvisa('Record di Filippo: ' + numero(v) + ' aura in un colpo');
  setTimeout(() => { G.inVolo = false; riposa(); }, 1900);
}
function scoppia() {
  const v = G.valore; azzeraGasa(); G.inVolo = true;
  S.umore = limita(S.umore - 6, 8, 100); salva(); mostraStato();
  F.imposta('spavento'); F.set({ tg: -0.1, trosso: 0, trema: 0, taura: 0, tsx: 95, tdx: 95 });
  Suoni.suona('sgonfia'); riavvia($('#tocca-filippo'), 'vola'); piume(16);
  volante('−' + numero(v) + ' aura', true);
  setTimeout(() => { $('#tocca-filippo').classList.remove('vola'); G.inVolo = false; F.schiaccia(0.6); riposa(); filippoDice(pesca(FRASI.scoppio)); }, 1720);
}
function piume(n) {
  if (CALMO.matches) return;
  const r = $('#tocca-filippo').getBoundingClientRect(), a = $('#app').getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'piuma';
    p.style.left = (r.left - a.left + r.width / 2) + 'px'; p.style.top = (r.top - a.top + r.height * 0.55) + 'px';
    if (i % 4 === 0) p.style.background = '#17b58d';
    $('#app').append(p);
    const x = caso(-170, 170), y = caso(-230, -30);
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${x}px,${y}px) rotate(${caso(-300, 300)}deg)`, opacity: 1, offset: 0.35, easing: 'ease-in' }, { transform: `translate(${x * 1.3}px,${y + 260}px) rotate(${caso(-700, 700)}deg)`, opacity: 0 }], { duration: caso(1300, 2100), easing: 'cubic-bezier(.1,.8,.4,1)' }).onfinish = () => p.remove();
  }
}
let carezze = 0, ultimaFrase = '';
function toccaFilippo() {
  if (G.inVolo || G.colpi) return;
  const dormiva = umoreBase() === 'sonno';
  if (dormiva && carezze++ % 3 < 2) { filippoDice(pesca(FRASI.notte)); F.schiaccia(0.15); return; }
  sveglioFino = Date.now() + 45000;
  S.umore = limita(S.umore + 1.5, 0, 100); salva(); mostraStato(); riposa();
  F.schiaccia(0.4); F.set({ tsx: 40, tdx: 40, sguardo: caso(-1, 1) }); setTimeout(() => { if (!G.colpi && !G.inVolo) F.set({ tsx: 10, tdx: 10 }); }, 260);
  const lista = S.fame < 18 ? FRASI.fame : S.umore < 28 ? FRASI.triste : Math.random() < 0.6 ? FRASI.classe : FRASI.contento;
  let f; do f = pesca(lista); while (f === ultimaFrase && lista.length > 1);
  ultimaFrase = f; Suoni.suona('tuba'); setTimeout(() => filippoDice(f), 420);
}

/* sul telefono si risponde al primo contatto, con la tastiera al clic */
function premi(el, fn) {
  el.addEventListener('pointerdown', (e) => { if (e.button === 0) { Suoni.apri(); fn(e); } });
  el.addEventListener('click', (e) => { if (e.detail === 0) fn(e); });
}
premi($('#b-gasa'), gasa); premi($('#b-vai'), vai);
$('#tocca-filippo').addEventListener('click', toccaFilippo);

/* ---------- bar ---------- */
const NB = new Piccione($('#nonna-bar'), { g: 0.34, vestiti: ['nonnaBar', 'grembiule'], colori: { corpo: '#b9a1ac', scuro: '#8c7380', pancia: '#d9c8cf', testa: '#a08793', collo1: '#c98aa0', collo2: '#8c7380', occhio: '#6fc3b0' } });
const FB = new Piccione($('#filippo-bar'), { g: 0.2, vestiti: S.indosso });
vivi.bar.push(NB, FB);
const CIBI = [
  { id: 'briciole', nome: 'Briciole', nota: 'Gratis, sempre', prezzo: 0, fame: 7, carica: 0, umore: 0, svg: '<path d="M8 34l6-5 7 4-3 6-8 1zM24 38l5-6 7 3-1 6-8 2zM19 25l5-4 5 3-3 5-6 1zM36 27l5-3 4 4-4 4-5-1z" fill="#d99a4e"/>' },
  { id: 'caffe', nome: 'Caffè', nota: 'Carica +25', prezzo: 35, fame: 0, carica: 25, umore: 3, svg: '<ellipse cx="22" cy="42" rx="20" ry="5" fill="#d3daea"/><path d="M8 20h28v9a14 14 0 0 1-28 0z" fill="#f4f1ea" stroke="#c9b99b" stroke-width="2"/><path d="M36 23h3a5 5 0 0 1 0 11h-5" fill="none" stroke="#c9b99b" stroke-width="3"/><ellipse cx="22" cy="20" rx="14" ry="4" fill="#4a2410"/><path d="M17 13q-3-4 0-8M26 13q-3-4 0-8" stroke="#a9b2c8" stroke-width="2.500" fill="none" stroke-linecap="round"/>' },
  { id: 'cornetto', nome: 'Cornetto', nota: 'Pancia +18', prezzo: 40, fame: 18, carica: 5, umore: 5, svg: '<path d="M4 34C6 14 40 14 42 34C36 26 30 27 28 32H18C16 27 10 26 4 34Z" fill="#e39a3b"/><path d="M12 24l5 8M20 19l1 13M34 24l-5 8M27 19l-2 13" stroke="#b26c1c" stroke-width="2.500" stroke-linecap="round"/>' },
  { id: 'panino1', nome: 'Primo panino', nota: 'È la colazione', prezzo: 60, fame: 30, carica: 8, umore: 5, svg: '<path d="M5 22C6 8 40 8 41 22Z" fill="#dc9440"/><path d="M4 24h38l-4 5-5-3-5 4-6-4-6 4-6-4-5 3z" fill="#4faf4a"/><path d="M5 29h36v4H5z" fill="#ef7f86"/><path d="M5 34h36c0 6-3 8-7 8H12c-4 0-7-2-7-8Z" fill="#c97f2e"/>' },
  { id: 'panino2', nome: 'Secondo panino', nota: 'È il pranzo', prezzo: 60, fame: 34, carica: 8, umore: 5, svg: '<path d="M5 20C6 6 40 6 41 20Z" fill="#c97f2e"/><path d="M5 21h36v4H5z" fill="#ffd84d"/><path d="M5 26h36v5H5z" fill="#8f3f2a"/><path d="M4 31h38l-4 4H8z" fill="#4faf4a"/><path d="M5 35h36c0 5-3 7-7 7H12c-4 0-7-2-7-7Z" fill="#b56c22"/><g fill="#fff3d6"><circle cx="16" cy="13" r="1.500"/><circle cx="24" cy="11" r="1.500"/><circle cx="31" cy="14" r="1.500"/></g>' },
  { id: 'gassosa', nome: 'Gassosa', nota: 'Gasa e basta', prezzo: 80, fame: 4, carica: 40, umore: 12, svg: '<path d="M18 4h10v7l4 8v22a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V19l4-8z" fill="#9fdcf2"/><path d="M14 23h18v12H14z" fill="#d3372c"/><path d="M17 1h12v5H17z" fill="#ffd23f"/><g fill="#fff"><circle cx="19" cy="17" r="1.600"/><circle cx="26" cy="14" r="1.600"/><circle cx="24" cy="39" r="1.600"/></g>' },
  { id: 'graffa', nome: 'Graffa', nota: 'Umore +20', prezzo: 90, fame: 16, carica: 5, umore: 20, svg: '<circle cx="23" cy="24" r="13" fill="none" stroke="#d98b38" stroke-width="12"/><g fill="#fff"><circle cx="12" cy="17" r="1.500"/><circle cx="20" cy="9" r="1.500"/><circle cx="32" cy="13" r="1.500"/><circle cx="37" cy="24" r="1.500"/><circle cx="31" cy="35" r="1.500"/><circle cx="18" cy="37" r="1.500"/><circle cx="10" cy="28" r="1.500"/></g>' },
  { id: 'pizza', nome: 'Pizza a portafoglio', nota: 'Pancia +45', prezzo: 120, fame: 45, carica: 10, umore: 12, svg: '<path d="M6 12Q24 2 42 12L25 44Z" fill="#e0a04a"/><path d="M10 15Q24 8 38 15L25 40Z" fill="#d3372c"/><circle cx="20" cy="19" r="4" fill="#fff"/><circle cx="29" cy="22" r="4" fill="#fff"/><circle cx="24" cy="30" r="3" fill="#fff"/><path d="M24 14q5-1 6 3-5 1-6-3Z" fill="#3b8f3a"/>' },
];
function disegnaBar() {
  $('#menu-bar').innerHTML = CIBI.map((c) => `<button class="voce${c.prezzo > S.aura ? ' cara' : ''}" data-cibo="${c.id}"><svg viewBox="0 0 46 46" aria-hidden="true">${c.svg}</svg><span><b>${c.nome}</b><small>${c.nota}</small><span class="prezzo">${c.prezzo ? c.prezzo + ' aura' : 'Gratis'}</span></span></button>`).join('');
}
let mangiando = false;
function nonnaBarDice(t) { $('#dice-bar').classList.remove('suo'); dici('#dice-bar', t, NB); Suoni.parla(t, { tono: 1.15, velocita: 0.95 }); }
$('#menu-bar').addEventListener('click', (e) => {
  const b = e.target.closest('[data-cibo]'); if (!b || mangiando) return;
  const c = CIBI.find((x) => x.id === b.dataset.cibo);
  if (c.prezzo > S.aura) { Suoni.suona('sbagliato'); nonnaBarDice('Ti manca aura. Vai a casa e gasa.'); return; }
  if (c.fame > 5 && S.fame > 122) { Suoni.suona('sbagliato'); $('#dice-bar').classList.add('suo'); const f = pesca(FRASI.pieno); dici('#dice-bar', f, FB); Suoni.parla(f); return; }
  mangiando = true;
  S.aura -= c.prezzo; mostraStato(); disegnaBar(); Suoni.suona(c.prezzo ? 'soldi' : 'tocco');
  NB.set({ tdx: 95 }); setTimeout(() => NB.set({ tdx: 10 }), 300);
  const v = document.createElement('div'); v.className = 'volo-cibo'; v.innerHTML = `<svg viewBox="0 0 46 46">${c.svg}</svg>`; $('.bar').append(v);
  FB.set({ apri: 1 }); FB.imposta('felice');
  setTimeout(() => {
    v.remove(); Suoni.suona('gulp'); FB.set({ apri: 0 }); FB.schiaccia(0.6);
    S.fame = limita(S.fame + c.fame, 0, 130); S.carica = limita(S.carica + c.carica, 0, 100); S.umore = limita(S.umore + c.umore, 0, 100); salva(); mostraStato();
    if (c.id === 'gassosa') { Suoni.suona('gonfia', 9); FB.set({ tg: 0.95, taura: 0.7 }); FB.imposta('gasato'); }
    else FB.set({ tg: gonfioBase() + 0.14 });
    setTimeout(() => { FB.set({ tg: gonfioBase(), taura: 0 }); FB.imposta(S.fame > 100 ? 'gasato' : 'felice'); mangiando = false; }, c.id === 'gassosa' ? 1300 : 420);
    if (Math.random() < 0.55) nonnaBarDice(c.id === 'panino2' ? 'Il secondo panino è il pranzo.' : pesca(FRASI_NONNA_BAR));
  }, CALMO.matches ? 60 : 540);
});

/* ---------- scienze ---------- */
const NS2 = new Piccione($('#nonna-scienze'), { g: 0.16, vestiti: ['nonnaScienze', 'camice', 'martello'], colori: { corpo: '#a88d72', scuro: '#7b6350', pancia: '#cbb59d', testa: '#8f755e', collo1: '#c9a06a', collo2: '#7b6350', occhio: '#ffd23f' } });
const FS = new Piccione($('#filippo-scienze'), { g: 0.2, vestiti: S.indosso });
vivi.scienze.push(NS2, FS);
const Q = { lista: [], i: 0, esiti: [] };
function profDice(t) { dici('#dice-scienze', t, NS2, 2600); Suoni.parla(t, { tono: 0.95, velocita: 1 }); }
function inizioScienze() {
  Q.lista = []; FS.set({ tg: gonfioBase() }); FS.imposta('neutro');
  $('#interrogazione').innerHTML = `<h1>Interrogazione</h1><p class="sotto">Cinque domande su rocce, vulcani e terremoti. Ogni risposta giusta fa gonfiare Filippo e vale aura.${S.votoMax ? ` Voto migliore: ${S.votoMax}.` : ''}</p><button class="piena" id="b-interroga">Vai alla cattedra</button>`;
  $('#b-interroga').onclick = () => { Q.lista = mescola(DOMANDE).slice(0, 5); Q.i = 0; Q.esiti = []; profDice(pesca(FRASI_NONNA_SCIENZE.inizio)); domanda(); };
}
function domanda() {
  const d = Q.lista[Q.i], box = $('#interrogazione');
  box.scrollTop = 0;
  box.innerHTML = `<div class="passi" aria-label="Domanda ${Q.i + 1} di 5">${[0, 1, 2, 3, 4].map((i) => `<i class="${i < Q.esiti.length ? (Q.esiti[i] ? 'si' : 'no') : i === Q.i ? 'ora' : ''}"></i>`).join('')}</div><p class="domanda">${d.d}</p>${mescola([d.g, ...d.s]).map((r) => `<button class="risposta">${r}</button>`).join('')}<div id="poi"></div>`;
  $$('.risposta', box).forEach((b) => b.addEventListener('click', () => {
    const ok = b.textContent === d.g;
    Q.esiti.push(ok);
    $$('.risposta', box).forEach((x) => { x.disabled = true; if (x.textContent === d.g) x.classList.add('si'); });
    if (!ok) b.classList.add('no');
    Suoni.suona(ok ? 'giusto' : 'sbagliato');
    const g = Q.esiti.filter(Boolean).length;
    FS.set({ tg: 0.1 + g * 0.17, taura: ok ? 0.45 : 0 }); FS.schiaccia(ok ? -0.4 : 0.5); FS.imposta(ok ? 'gasato' : 'triste');
    if (!ok) { NS2.set({ tdx: 120 }); setTimeout(() => NS2.set({ tdx: 10 }), 350); }
    profDice(pesca(ok ? FRASI_NONNA_SCIENZE.giusta : FRASI_NONNA_SCIENZE.sbagliata));
    $('#poi').innerHTML = `<p class="perche">${d.p}</p><button class="piena">${Q.i < 4 ? 'Prossima domanda' : 'Sentiamo il voto'}</button>`;
    const avanti = $('#poi .piena'); avanti.onclick = () => { Q.i++; if (Q.i < 5) domanda(); else voto(); };
    avanti.scrollIntoView({ block: 'end', behavior: CALMO.matches ? 'auto' : 'smooth' });
  }));
}
function voto() {
  const g = Q.esiti.filter(Boolean).length, v = [2, 3, 5, 6, 8, 10][g], oggi = new Date().toDateString();
  S.registro = S.registro?.oggi === oggi ? { oggi, n: S.registro.n + 1 } : { oggi, n: 1 };
  const stanca = S.registro.n > 3, premio = Math.round([0, 10, 30, 90, 160, 260][g] * (stanca ? 0.25 : 1));   // dalla quarta del giorno vale meno
  S.votoMax = Math.max(S.votoMax, v); S.umore = limita(S.umore + (v >= 6 ? 8 : -4), 8, 100);
  FS.imposta(v >= 6 ? 'gasato' : 'triste'); FS.set({ tg: v >= 6 ? 0.95 : -0.05, taura: v >= 8 ? 0.9 : 0 });
  $('#interrogazione').innerHTML = `<div class="voto"><strong>${v}</strong><p>${v === 10 ? 'Dieci. Nonna Scienze si è tolta gli occhiali.' : v >= 6 ? 'Promosso. Filippo lo racconterà a tutti.' : 'Filippo dice che la domanda non era nel programma.'}${stanca ? ' Oggi però ti ha già interrogato tre volte: vale un quarto dell’aura.' : ''}</p></div><button class="piena" id="b-ancora">Un’altra interrogazione</button><button class="vuota" id="b-casa">Torna a casa</button>`;
  $('#b-ancora').onclick = inizioScienze; $('#b-casa').onclick = () => vaiA('casa');
  if (premio) { Suoni.suona('aura'); daiAura(premio); } else { salva(); mostraStato(); }
  if (v >= 8 && prendi('occhiali')) avvisa('Nuovo nell’armadio: Occhiali dell’aura');
}

/* ---------- premi ---------- */
function vestiDappertutto() { for (const p of [F, FB, FS]) p.vesti(S.indosso); }
function disegnaArmadio() {
  $('#armadio').innerHTML = `<div class="vetrina">${VESTITI.map((v) => {
    const mio = S.presi.includes(v.id), su = S.indosso.includes(v.id);
    const tasto = su ? '<button class="messo" data-capo>Togli</button>' : mio ? '<button data-capo>Metti</button>' : v.prezzo ? `<button class="${S.aura >= v.prezzo ? 'compra' : ''}" data-capo ${S.aura >= v.prezzo ? '' : 'disabled'}>${numero(v.prezzo)} aura</button>` : '<button disabled>Da vincere</button>';
    return `<div class="capo${mio || v.prezzo ? '' : ' manca'}" data-id="${v.id}"><svg aria-hidden="true"></svg><b>${v.nome}</b><small>${!mio && v.come ? v.come : ''}</small>${tasto}</div>`;
  }).join('')}</div>`;
  $$('.capo', $('#armadio')).forEach((c) => {
    const v = VESTITI.find((x) => x.id === c.dataset.id);
    new Piccione($('svg', c), { g: 0.25, vestiti: [v.id] });
    $('[data-capo]', c)?.addEventListener('click', () => {
      if (!S.presi.includes(v.id)) { if (S.aura < v.prezzo) return; S.aura -= v.prezzo; S.presi.push(v.id); S.visti.push(v.id); Suoni.suona('soldi'); indossa(v); }
      else if (S.indosso.includes(v.id)) { S.indosso = S.indosso.filter((x) => x !== v.id); Suoni.suona('tocco'); }
      else { indossa(v); Suoni.suona('tocco'); }
      salva(); vestiDappertutto(); mostraStato(); disegnaArmadio();
    });
  });
}
function indossa(v) {
  S.indosso = S.indosso.filter((id) => !VESTITI.find((x) => x.id === id)?.slot.some((s) => v.slot.includes(s)));
  S.indosso.push(v.id);
}
function disegnaBuoni() {
  $('#buoni').innerHTML = BUONI.map((b) => {
    const usato = S.usati[b.id], ok = buonoAperto(b);
    return `<div class="buono${usato ? ' usato' : ok ? ' aperto' : ''}"><div><b>${ok ? b.titolo : 'Buono chiuso'}</b><p>${usato ? 'Usato il ' + new Date(usato).toLocaleDateString('it-IT') : ok ? b.nota : `Si apre a ${numero(b.aura)} di aura guadagnata in tutto. Te ne manca ${numero(b.aura - S.totale)}.`}</p></div>${usato ? '<span>Usato</span>' : ok ? `<button data-buono="${b.id}">Strappa</button>` : '<span aria-hidden="true"><svg viewBox="0 0 24 24" width="30" fill="none" stroke="#7d88a8" stroke-width="2.200"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>'}</div>`;
  }).join('');
}
$('#buoni').addEventListener('click', (e) => {
  const b = BUONI.find((x) => x.id === e.target.closest('[data-buono]')?.dataset.buono); if (!b) return;
  const f = finestra(`<h2>${b.titolo}</h2><p>Strappalo solo davanti ad Antonio: una volta usato non torna indietro.</p><button class="piena gialla" id="strappa">Strappa il buono</button><button class="vuota" data-chiudi>Lo tengo da parte</button>`);
  $('#strappa', f).onclick = () => { S.usati[b.id] = Date.now(); salva(); chiudiFinestra(); disegnaBuoni(); Suoni.suona('aura'); avvisa('Buono usato: ora tocca ad Antonio'); };
});
function linguetta(id) {
  for (const l of ['armadio', 'buoni']) { $('#t-' + l).setAttribute('aria-selected', l === id); $('#' + l).hidden = l !== id; }
  if (id === 'armadio') disegnaArmadio(); else disegnaBuoni();
  const nuovi = id === 'buoni' ? BUONI.filter(buonoAperto).map((b) => b.id) : S.presi;
  S.visti = [...new Set([...S.visti, ...nuovi])]; salva(); mostraStato();
}
$('#t-armadio').onclick = () => linguetta('armadio'); $('#t-buoni').onclick = () => linguetta('buoni');

/* ---------- giro tra le schermate ---------- */
function vaiA(id) {
  if (G.colpi && id !== 'casa') vai();
  scena = id; $('#app').dataset.schermo = id;
  $$('nav button').forEach((b) => { if (b.dataset.vai === id) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (id === 'casa' && !G.inVolo) riposa();
  if (id === 'bar') { disegnaBar(); FB.set({ tg: gonfioBase() }); FB.imposta('felice'); setTimeout(() => scena === 'bar' && nonnaBarDice(S.fame < 30 ? FRASI_NONNA_BAR[0] : pesca(FRASI_NONNA_BAR)), 250); }
  if (id === 'scienze' && (!Q.lista.length || Q.i >= 5)) inizioScienze();
  if (id === 'palestra') Boxe.tabellone();
  if (id === 'premi') linguetta(BUONI.some((b) => buonoAperto(b) && !S.visti.includes(b.id)) ? 'buoni' : 'armadio');
}
$$('nav button').forEach((b) => b.addEventListener('click', () => { Suoni.suona('tocco'); vaiA(b.dataset.vai); }));

/* ---------- impostazioni ---------- */
$('#apri-impostazioni').addEventListener('click', () => {
  const riga = (k, n) => `<button class="scelta" role="switch" aria-checked="${S.sett[k]}" data-sett="${k}">${n}<i></i></button>`;
  const f = finestra(`<h2>Impostazioni</h2>${riga('suoni', 'Suoni')}${riga('musica', 'Base rap')}${riga('voce', 'Voce di Filippo')}<button class="vuota" id="rivedi">Rileggi la dedica</button><button class="piena" data-chiudi>Fatto</button>`);
  $$('[data-sett]', f).forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.sett; S.sett[k] = !S.sett[k]; b.setAttribute('aria-checked', S.sett[k]); salva(); Object.assign(Suoni.vuole, S.sett);
    if (k === 'musica') Suoni.musica(S.sett.musica);
    if (k === 'voce' && !S.sett.voce) window.speechSynthesis?.cancel();
    Suoni.suona('tocco');
  }));
  $('#rivedi', f).onclick = () => { chiudiFinestra(); dedica(); };
});

/* ---------- apertura del regalo ---------- */
const PACCO = '<svg class="pacco" viewBox="0 0 250 250" aria-hidden="true"><ellipse cx="125" cy="230" rx="104" ry="12" fill="#0b4f3e" opacity=".5"/><path d="M28 92h194v132H28z" fill="#d9a15c"/><path d="M28 92h194v18H28z" fill="#b97f3e"/><path d="M18 62h214v38H18z" fill="#e8b571"/><path d="M106 62h38v162h-38z" fill="#ff5a4e"/><path d="M125 62C94 62 66 44 78 24S120 26 125 62C130 26 160 6 172 24S156 62 125 62Z" fill="#ff5a4e"/><path d="M125 60C108 54 88 44 92 34S118 38 125 60C132 38 154 24 158 34S142 54 125 60Z" fill="#c4372d"/><g fill="#5b3a17"><circle cx="58" cy="146" r="8"/><circle cx="80" cy="166" r="8"/><circle cx="56" cy="184" r="8"/><circle cx="194" cy="146" r="8"/><circle cx="170" cy="166" r="8"/><circle cx="192" cy="184" r="8"/></g></svg>';
function schermoRegalo(html) { $('#regalo-dentro').innerHTML = html; $('#regalo').hidden = false; $('#regalo').scrollTop = 0; }
const suIphone = /iPhone|iPod|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const comeApp = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

function apertura() {
  if (suIphone && !comeApp && !window.PROVA) {
    schermoRegalo('<h1>Prima mettilo sulla schermata Home</h1><p>Così si apre a schermo intero e Filippo si ricorda di te.</p><ol><li>Tocca Condividi in Safari (a volte è dentro i tre puntini)</li><li>Scegli «Aggiungi alla schermata Home»</li><li>Apri Filippo dalla sua icona</li></ol><button class="vuota" id="qui">Continua qui lo stesso</button>');
    $('#qui').onclick = pacco;
  } else pacco();
}
function pacco() {
  let colpi = 0;
  schermoRegalo(`<h1>C’è un pacco per te</h1><p id="pacco-testo">Si muove. Toccalo.</p><button class="pacco-tasto" id="pacco" aria-label="Apri il pacco">${PACCO}</button>`);
  $('#pacco').onclick = () => {
    colpi++; riavvia($('#pacco'), 'bum'); Suoni.suona('scatola');
    if (colpi === 1) $('#pacco-testo').textContent = 'Da dentro qualcuno ha detto «fra».';
    if (colpi === 2) { $('#pacco-testo').textContent = 'Ancora uno.'; Suoni.suona('tuba'); }
    if (colpi === 3) dedica(true);
  };
}
function dedica(prima) {
  schermoRegalo(`<svg class="eroe" aria-hidden="true"></svg><h1>${DEDICA.titolo}</h1><p>${DEDICA.testo}</p><p class="firma">${DEDICA.firma}</p><button class="piena gialla" id="inizia">${prima ? 'Portalo a casa' : 'Chiudi'}</button>`);
  const p = new Piccione($('.eroe'), { g: -0.1, vestiti: S.indosso }), dopo = scena;
  vivi.regalo = [p]; scena = 'regalo'; p.imposta('gasato');
  setTimeout(() => { p.set({ tg: 0.85, taura: 0.85, tsx: 105, tdx: 105 }); Suoni.suona('aura'); }, 250);
  setTimeout(() => p.set({ tsx: 14, tdx: 14, tg: 0.6 }), 1700);
  $('#inizia').onclick = () => {
    $('#regalo').hidden = true; $('#regalo-dentro').innerHTML = ''; vivi.regalo = [];
    if (!prima) { scena = dopo; return; }
    S.aperto = true; S.ultimo = Date.now(); salva(); vaiA('casa');
    setTimeout(() => filippoDice('Tocca Gasa e gonfiami. Poi Vai, prima che volo.', 4600), 500);
  };
}

/* ---------- avvio ---------- */
Object.assign(Suoni.vuole, S.sett);
const via = passaTempo(); cielo(); salva(); mostraStato();
document.addEventListener('pointerdown', () => { Suoni.apri(); Suoni.musica(S.sett.musica); }, { once: true });
setInterval(() => { passaTempo(); cielo(); mostraStato(); salva(); if (scena === 'casa' && !G.colpi && !G.inVolo) riposa(); }, 30000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G.colpi) vai(); S.ultimo = Date.now(); salva(); } else { passaTempo(); cielo(); mostraStato(); } });
window.addEventListener('load', () => {
  vaiA('casa'); requestAnimationFrame(ciclo);
  if (!S.aperto) apertura();
  else if (via > 20) setTimeout(() => filippoDice(pesca(FRASI.tornato)), 700);
  try {
    if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.PROVA) navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.storage?.persist?.().catch(() => {});
  } catch (e) { /* dentro un riquadro protetto non si può: l'app va lo stesso */ }
});
