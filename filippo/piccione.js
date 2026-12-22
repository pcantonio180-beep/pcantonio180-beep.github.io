/* Filippo e tutti gli altri uccelli: un solo disegno SVG che si gonfia, si veste e si muove.
   Tutto il corpo è disegnato in coordinate proprie (ellisse 74 x 88) e poi stirato:
   così i vestiti si gonfiano insieme a lui. */
'use strict';

const CALMO = window.matchMedia('(prefers-reduced-motion: reduce)');
const COLORI_FILIPPO = {
  corpo: '#8f9ab5', scuro: '#5d6884', pancia: '#b7c0d5', testa: '#56617d',
  collo1: '#17b58d', collo2: '#b2459a', becco: '#363c4e', cera: '#f4f1ea',
  occhio: '#ff9a2e', zampe: '#ff5a4e', guanto: '#cfd5e0', guantoScuro: '#8d95a6',
};
/* I due amici: ognuno gira nella sua app e si vede in quella dell'altro */
const PICCIONI = {
  filippo: { colori: {}, ciuffo: false, lettera: 'F' },
  peter: { colori: { corpo: '#e0ad7c', scuro: '#a66f45', pancia: '#fbe8d0', testa: '#c5895a', collo1: '#ff8a4e', collo2: '#7a4fd0', becco: '#46332b', cera: '#fff3e6', occhio: '#57c7ff', zampe: '#ff5a4e' }, ciuffo: true, lettera: 'P' },
};
const IO = PICCIONI[typeof CHI === 'undefined' ? 'filippo' : CHI.id];
const FONT_SVG = 'font-family="Fredoka, system-ui, sans-serif" font-weight="700"';
let contaPiccioni = 0;
const limitaPup = (v) => Math.max(-1.1, Math.min(1.1, v));

const stella = (x, y, r, col) => {
  let p = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r;
    p += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1);
  }
  return `<path d="${p}Z" fill="${col}"/>`;
};

/* Vestiti del corpo, in coordinate 74 x 88 */
const SUL_CORPO = {
  maglia7: () => `<path d="M-80-90H80V34H-80Z" fill="#cf1427"/><path d="M-30-90Q0-52 30-90Z" fill="#fff"/><path d="M-80 28H80V34H-80Z" fill="#fff"/><text x="0" y="18" text-anchor="middle" font-size="62" fill="#fff" ${FONT_SVG}>7</text>`,
  maglia23: () => `<path d="M-80-90H80V34H-80Z" fill="#fdb927"/><path d="M-80-90h22V34h-22ZM58-90h22V34H58Z" fill="#552583"/><path d="M-30-90Q0-52 30-90Z" fill="#552583"/><text x="0" y="16" text-anchor="middle" font-size="54" fill="#552583" ${FONT_SVG}>23</text>`,
  pantaloncini: () => {
    let s = '';
    for (let i = -5; i < 5; i++) s += `<path d="M${i * 16} 36h8v60h-8Z" fill="#d81f32"/>`;
    return `<path d="M-80 34H80V96H-80Z" fill="#fff"/>${s}<path d="M-80 26H80V41H-80Z" fill="#1f3a8c"/><text x="0" y="38" text-anchor="middle" font-size="11" letter-spacing=".5" fill="#fff" ${FONT_SVG}>CAMPIONE</text><path d="M-80 70H80V96H-80Z" fill="#1f3a8c"/>${[-36, -12, 12, 36].map((x) => stella(x, 77, 6, '#fff')).join('')}`;
  },
  cintura: () => `<path d="M-80 22H80V40H-80Z" fill="#1b1d26"/><ellipse cx="0" cy="31" rx="30" ry="21" fill="#e8a90c"/><ellipse cx="0" cy="31" rx="23" ry="15" fill="#ffd84d"/>${stella(0, 31, 10, '#b77900')}<circle cx="-50" cy="31" r="7" fill="#ffd84d"/><circle cx="50" cy="31" r="7" fill="#ffd84d"/>`,
  spartano: () => '<path d="M34-90C10-50 46-20 22 20L38 24C62-18 30-48 54-84Z" fill="#c81c22"/><path d="M-80 38H80V60H-80Z" fill="#6b3d22"/><circle cx="0" cy="49" r="12" fill="#c99a3d"/>',
  grembiule: () => `<path d="M-46-34H46L54 96H-54Z" fill="#fff"/><path d="M-46-34L-30-80M46-34L30-80" stroke="#fff" stroke-width="7"/><path d="M-26 36H26V62Q0 72-26 62Z" fill="#e4e9f2"/><text x="0" y="18" text-anchor="middle" font-size="30" fill="#d3372c" ${FONT_SVG}>BAR</text>`,
  gilet: () => `<path d="M-80-90H-20L0-10L20-90H80V62H12L0 50L-12 62H-80Z" fill="#5b1f3a"/><path d="M-20-90L0-10L20-90L34-90L4 4H-4L-34-90Z" fill="#7d2f52"/><g fill="#ffc928"><circle cx="0" cy="14" r="4"/><circle cx="0" cy="32" r="4"/></g><path d="M26 14h26M26 14v7M52 14v7" stroke="#7d2f52" stroke-width="4" fill="none"/>`,
  cravatta: () => '<path d="M-13-26H13L8-8H-8Z" fill="#a51f2c"/><path d="M-8-8H8L17 44L0 62L-17 44Z" fill="#c92a38"/><path d="M-11 12L12 4M-14 32L15 22" stroke="#fff" stroke-width="4" opacity=".75"/>',
  camice: () => '<path d="M-80-90H80V96H-80Z" fill="#fbfcff"/><path d="M-20-90L0-30L20-90Z" fill="#2f7f6d"/><path d="M0-30V96" stroke="#c9d2e2" stroke-width="3"/><path d="M-28-84L0-28L-14-36L-24-58ZM28-84L0-28L14-36L24-58Z" fill="#e2e8f3"/><circle cx="7" cy="4" r="3" fill="#9aa6bd"/><circle cx="7" cy="28" r="3" fill="#9aa6bd"/><path d="M24 0h26v24H24Z" fill="#e2e8f3"/><path d="M30-8v14M37-8v14" stroke="#d3372c" stroke-width="4" stroke-linecap="round"/>',
};

/* Cose in testa, centro della testa in 0,0 e raggio 44 */
const SULLA_TESTA = {
  cappellino: (l) => '<path d="M-45-12C-46-62 46-62 45-12Z" fill="#fff"/><path d="M-45-14C-20-24 20-24 45-14L80-8C84-2 78 2 70 1L-45-6Z" fill="#e6eaf2"/><path d="M0-51V-22" stroke="#d5dbe7" stroke-width="2.5"/><circle cx="0" cy="-51" r="4" fill="#d5dbe7"/><text x="-8" y="-24" text-anchor="middle" font-size="19" fill="#1d2440" ' + FONT_SVG + '>' + l + '</text>',
  capindietro: () => '<path d="M-45-10C-46-62 46-62 45-10C22-22-22-22-45-10Z" fill="#17896c"/><path d="M-15-22C-13-42 13-42 15-22Z" fill="#0f5e4a"/><path d="M-17-20Q0-25 17-20" stroke="#ffd23f" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="0" cy="-49" r="4" fill="#0f5e4a"/>',
  toque: () => '<path d="M-34-28C-66-44-48-84-20-74C-12-98 26-96 26-74C54-82 64-42 34-28Z" fill="#fff"/><path d="M-36-34H36V-14Q0-24-36-14Z" fill="#e6eaf2"/><path d="M-14-44V-62M14-44V-62" stroke="#d5dbe7" stroke-width="3" stroke-linecap="round"/>',
  foulard: () => '<path d="M-49 12C-62-62 62-62 49 12C46-22 30-34 0-34S-46-22-49 12Z" fill="#d3372c"/><g fill="#fff"><circle cx="-30" cy="-30" r="4"/><circle cx="0" cy="-43" r="4"/><circle cx="30" cy="-30" r="4"/><circle cx="-44" cy="-8" r="3.500"/><circle cx="44" cy="-8" r="3.500"/></g><path d="M-14 44L-34 58L-20 62ZM14 44L34 58L20 62Z" fill="#a8261d"/><path d="M-47 8Q-34 44 0 47Q34 44 47 8" stroke="#d3372c" stroke-width="9" fill="none"/><circle cx="0" cy="47" r="8" fill="#a8261d"/>',
  capitano: () => '<path d="M-50-34C-54-70 54-70 50-34L42-22H-42Z" fill="#fff"/><path d="M-43-30H43V-16Q0-26-43-16Z" fill="#1d2440"/><path d="M-40-17Q0-28 40-17Q30-4 0-9Q-30-4-40-17Z" fill="#0c1022"/><path d="M0-52v18M-9-41q9 11 18 0M-5-48h10" stroke="#e8a90c" stroke-width="4" fill="none" stroke-linecap="round"/>',
  bombetta: () => '<path d="M-34-24C-38-78 38-78 34-24Z" fill="#2c2f3d"/><path d="M-34-34H34V-24H-34Z" fill="#a8322a"/><path d="M-56-28Q0-10 56-28Q58-16 40-13Q0-4-40-13Q-58-16-56-28Z" fill="#1b1d26"/>',
  coppola: () => '<path d="M-48-14C-58-52-18-62 8-58C44-54 56-32 48-14C24-26-20-26-48-14Z" fill="#6b5a48"/><path d="M-48-14C-20-28 24-28 50-13C54-4 38-3 28-8C6-16-26-14-48-14Z" fill="#4d4033"/><path d="M-20-50L-14-24M12-56L14-26" stroke="#8a7660" stroke-width="3"/><circle cx="0" cy="-57" r="5" fill="#4d4033"/>',
  baffi: () => '<path d="M0 22C-10 12-30 16-42 30C-30 28-22 38-10 34C-4 32 0 28 0 26C0 28 4 32 10 34C22 38 30 28 42 30C30 16 10 12 0 22Z" fill="#3a3f50"/>',
  sopracciglia: () => '<path d="M-42-22Q-26-34-10-24M42-22Q26-34 10-24" stroke="#d5dae6" stroke-width="8" fill="none" stroke-linecap="round"/>',
  fiore: () => '<g transform="translate(34 -34)"><g fill="#ff7d9c"><circle cx="0" cy="-10" r="8"/><circle cx="9" cy="-3" r="8"/><circle cx="6" cy="8" r="8"/><circle cx="-6" cy="8" r="8"/><circle cx="-9" cy="-3" r="8"/></g><circle r="6" fill="#ffd23f"/></g><path d="M-44-10l-9-7M-46-3l-10-2M44-10l9-7M46-3l10-2" stroke="#6d5a64" stroke-width="3" stroke-linecap="round"/>',
  stelle: () => `${stella(-25, -4, 25, '#ff2f7d')}${stella(25, -4, 25, '#ff2f7d')}${stella(-25, -4, 16, '#2a0a30')}${stella(25, -4, 16, '#2a0a30')}<path d="M-8-8H8" stroke="#ff2f7d" stroke-width="6"/><path d="M-32-12l7 7M18-12l7 7" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
  casco: () => '<circle r="62" fill="#bfe6ff" opacity=".32"/><circle r="62" fill="none" stroke="#f1f4fa" stroke-width="9"/><path d="M-42-32Q-28-50-6-52" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="-74" y="-14" width="16" height="30" rx="7" fill="#c9d1e2"/><rect x="58" y="-14" width="16" height="30" rx="7" fill="#c9d1e2"/><path d="M66-14V-44" stroke="#c9d1e2" stroke-width="4"/><circle cx="66" cy="-48" r="6" fill="#ff5a4e"/>',
  occhiali: () => '<path d="M-48-16H48V-9H-48Z" fill="#0c0e16"/><path d="M-44-12H-6V4H-12V10H-38V4H-44ZM6-12H44V4H38V10H12V4H6Z" fill="#0c0e16"/><path d="M-37-7h6v5h-6ZM-31-2h6v5h-6ZM13-7h6v5h-6ZM19-2h6v5h-6Z" fill="#fff"/>',
  cuffie: () => '<path d="M-46-2C-50-68 50-68 46-2" fill="none" stroke="#1b1d26" stroke-width="9"/><rect x="-60" y="-16" width="20" height="34" rx="9" fill="#ff5a4e"/><rect x="40" y="-16" width="20" height="34" rx="9" fill="#ff5a4e"/>',
  maschera: () => '<path d="M-33-40C-20-54 20-54 33-40C48-24 46 6 34 24L16 44H-16L-34 24C-46 6-48-24-33-40Z" fill="#8c8f86"/><path d="M-33-40C-20-54 20-54 33-40L22-24H-22Z" fill="#aeb1a5"/><path d="M-36-14L-7-3L-10 9L-32 4ZM36-14L7-3L10 9L32 4Z" fill="#170b05"/><path d="M-31-9L-11-1L-13 5L-28 2ZM31-9L11-1L13 5L28 2Z" fill="#ff7a1c"/><path d="M0-22V26M-14 28L-8 42M14 28L8 42" stroke="#5d6058" stroke-width="3.5" stroke-linecap="round"/><g fill="#ff2a1f"><circle cx="24" cy="-31" r="2.6"/><circle cx="30" cy="-31" r="2.6"/><circle cx="27" cy="-36" r="2.6"/></g>',
  spartano: () => '<path d="M-28-32C-40-62-20-74-14-54C-14-80 8-80 8-56C16-76 36-64 26-32C10-44-12-44-28-32Z" fill="#c81c22"/><path d="M18-40C30-30 34-14 30 6L38 8C46-14 42-30 32-42Z" fill="#c81c22"/><path d="M-34 8C-38 40-16 66 0 74C16 66 38 40 34 8C24 26 10 22 0 26C-10 22-24 26-34 8Z" fill="#4a2d1c"/><path d="M-12 40L-6 58M12 40L6 58M0 38V62" stroke="#2f1b10" stroke-width="3" stroke-linecap="round"/>',
  nonnaBar: () => '<circle cx="0" cy="-58" r="21" fill="#dfe3ea"/><path d="M-46-6C-52-58 52-58 46-6C34-36-34-36-46-6Z" fill="#dfe3ea"/><path d="M-10-62Q0-54 12-64M-8-52Q2-46 10-54" stroke="#b9c0cd" stroke-width="3" fill="none"/><g fill="none" stroke="#a8322a" stroke-width="4"><circle cx="-24" cy="-4" r="18"/><circle cx="24" cy="-4" r="18"/><path d="M-6-4H6"/></g>',
  nonnaScienze: () => '<path d="M-48 14C-66-60 66-60 48 14C52-28 30-34 0-34S-52-28-48 14Z" fill="#f3f0ea"/><path d="M-40-34C-30-66 30-66 40-34C20-50-20-50-40-34Z" fill="#fff"/><g fill="none" stroke="#2f7f6d" stroke-width="4"><rect x="-42" y="-18" width="35" height="27" rx="9"/><rect x="7" y="-18" width="35" height="27" rx="9"/><path d="M-7-6H7"/></g>',
};

class Piccione {
  constructor(svg, o = {}) {
    this.svg = svg;
    svg.setAttribute('viewBox', '0 0 400 440');
    this.k = 'pic' + (++contaPiccioni);
    this.c = { ...COLORI_FILIPPO, ...(o.colori || IO.colori) };
    this.ciuffo = o.ciuffo ?? (o.colori ? false : IO.ciuffo);
    this.lettera = o.lettera || IO.lettera;
    this.sempre = o.sempre || [];   // cose che ha addosso di suo (gli amici, i genitori)
    this.v = o.vestiti || [];
    const g = o.g ?? 0.2;
    this.m = { g, vg: 0, tg: g, sx: 10, tsx: 10, dx: 10, tdx: 10, gs: 1, tgs: 1, gd: 1, tgd: 1,
      x: 0, tx: 0, y: 0, ty: 0, inc: 0, tinc: 0, sq: 0, vsq: 0, bocca: 0, tbocca: 0,
      rosso: 0, trosso: 0, aura: 0, taura: 0, trema: 0,
      cam: 0, tcam: 0, bec: 0, tbec: 0, vola: 0, tvola: 0, gx: 0, tgx: 0, gy: 0, tgy: 0, s: 0, vs: 0 };
    this.fase = Math.random() * 6;
    this.umore = 'neutro';
    this.tempo = Math.random() * 9;
    this.battito = 1 + Math.random() * 3;
    this.chiusi = 0;
    this.costruisci();
    this.disegna();
  }

  ha(x) { return this.v.includes(x) || this.sempre.includes(x); }

  vesti(lista) { this.v = lista.slice(); this.costruisci(); this.disegna(); }

  costruisci() {
    const c = this.c, k = this.k;
    const corpo = ['maglia7', 'maglia23', 'camice', 'gilet', 'cravatta', 'grembiule', 'pantaloncini', 'spartano', 'cintura'].filter((x) => this.ha(x)).map((x) => SUL_CORPO[x]()).join('');
    const testa = ['sopracciglia', 'cuffie', 'spartano', 'nonnaBar', 'nonnaScienze', 'maschera', 'occhiali', 'stelle', 'fiore', 'foulard', 'cappellino', 'capindietro', 'toque', 'capitano', 'bombetta', 'coppola', 'casco'].filter((x) => this.ha(x)).map((x) => SULLA_TESTA[x](this.lettera)).join('');
    const guanti = this.ha('guantoni'), lame = this.ha('lame'), martello = this.ha('martello');
    const ala = (n) => `<g data-n="${n}">
      <path d="M-4-6C34 2 44 62 8 108C-16 92-26 24-4-6Z" fill="${c.scuro}"/>
      <path d="M2 4C26 14 32 56 8 92C-8 76-14 28 2 4Z" fill="${c.corpo}"/>
      <path d="M-7 56Q10 66 26 54M-3 74Q9 82 20 72" stroke="${c.testa}" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${lame ? '<path d="M8 40L10 98" stroke="#b9bec9" stroke-width="7" stroke-dasharray="7 5"/><path d="M0 100L18 96L22 122L40 128L20 150L22 178L-2 146L4 128Z" fill="#c9ced8"/><path d="M18 96L22 122L40 128L20 150L22 178L10 140Z" fill="#8a909e"/><path d="M4 128L10 140L20 150" stroke="#ff8a1c" stroke-width="4" fill="none"/>' : ''}
      ${martello && n === 'ad' ? '<path d="M8 84L20 150" stroke="#8a5a34" stroke-width="9" stroke-linecap="round"/><path d="M-4 148L44 138L48 156L6 166Z" fill="#7d8596"/>' : ''}
      ${guanti ? `<g data-n="${n}g"><path d="M-10 86H26V104H-10Z" fill="${c.guantoScuro}"/><path d="M-20 122C-26 96 40 92 40 122C42 152-14 156-20 122Z" fill="${c.guanto}"/><path d="M-18 116C-34 112-34 134-16 134Z" fill="${c.guanto}" stroke="${c.guantoScuro}" stroke-width="3"/><path d="M-6 108Q10 102 26 110" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/></g>` : ''}
    </g>`;
    const occhio = (x, n) => `<g transform="translate(${x} -5)">
      <clipPath id="${k}${n}"><circle r="15"/></clipPath>
      <circle r="16.5" fill="${c.scuro}"/><circle r="14.5" fill="${c.occhio}"/>
      <g data-n="pup${n}"><circle r="7.5" fill="#12141d"/><circle cx="2.6" cy="-2.8" r="2.4" fill="#fff"/></g>
      <g clip-path="url(#${k}${n})"><g data-n="lid${n}"><path d="M-24-44H24V-15H-24Z" fill="${c.testa}"/><path d="M-24-15H24" stroke="${c.becco}" stroke-width="3"/></g></g>
      <path data-n="ko${n}" d="M-9-9L9 9M9-9L-9 9" stroke="#fff" stroke-width="6" stroke-linecap="round" style="display:none"/>
    </g>`;
    const treccia = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2 + Math.sign(x1) * 12} ${(y1 + y2) / 2 - 8} ${x2} ${y2}" stroke="#241f1c" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="${x2}" cy="${y2 - 5}" r="5" fill="#c99a3d"/>`;
    this.svg.innerHTML = `
      <defs>
        <linearGradient id="${k}col" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.collo1}"/><stop offset=".55" stop-color="${c.collo2}"/><stop offset="1" stop-color="${c.collo1}"/></linearGradient>
        <clipPath id="${k}c"><ellipse rx="74" ry="88"/></clipPath>
        <radialGradient id="${k}a"><stop offset=".35" stop-color="#ffd23f" stop-opacity=".95"/><stop offset=".7" stop-color="#17b58d" stop-opacity=".55"/><stop offset="1" stop-color="#17b58d" stop-opacity="0"/></radialGradient>
      </defs>
      <g data-n="aura"><circle cx="200" cy="230" r="205" fill="url(#${k}a)"/><g data-n="raggi" fill="#ffd23f">${Array.from({ length: 12 }, (_, i) => `<path d="M-13-120L0-${i % 2 ? 196 : 176}L13-120Z" transform="rotate(${i * 30})"/>`).join('')}</g></g>
      <ellipse data-n="ombra" cx="200" cy="412" rx="80" ry="11" fill="#0c1022" opacity=".22"/>
      <g data-n="tutto">
        <path data-n="coda" fill="${c.scuro}"/>
        <g data-n="zs">${this.zampa()}</g><g data-n="zd">${this.zampa()}</g>
        <g data-n="corpo"><ellipse rx="74" ry="88" fill="${c.corpo}"/><g clip-path="url(#${k}c)"><ellipse cx="0" cy="30" rx="52" ry="66" fill="${c.pancia}"/>${corpo}<path d="M-80 40Q0 118 80 40V96H-80Z" fill="#0c1022" opacity=".12"/></g></g>
        <path data-n="collo" fill="url(#${k}col)"/>
        ${this.ha('catena') ? '<path data-n="catena" fill="none" stroke="#ffc928" stroke-width="9" stroke-dasharray="1 10" stroke-linecap="round"/><g data-n="ciondolo"><circle r="16" fill="#ffc928"/><text y="7" text-anchor="middle" font-size="20" fill="#7a5200" ' + FONT_SVG + '>' + this.lettera + '</text></g>' : ''}
        ${this.ha('perle') ? '<path data-n="perle" fill="none" stroke="#fff" stroke-width="13" stroke-dasharray="0 15" stroke-linecap="round"/>' : ''}
        ${this.ha('sciarpa') ? '<path data-n="sciarpa" fill="none" stroke="#ff5a4e" stroke-width="26" stroke-linecap="round"/><g data-n="frangia"><path d="M-13-8H13V56H-13Z" fill="#ff5a4e"/><path d="M-13 16H13M-13 34H13" stroke="#fff" stroke-width="7"/><path d="M-9 56v9M0 56v9M9 56v9" stroke="#c4372d" stroke-width="4"/></g>' : ''}
        <g data-n="testa">
          ${this.ha('maschera') ? treccia(-36, -20, -66, 34) + treccia(-40, -4, -58, 62) + treccia(-30, 10, -40, 74) + treccia(36, -20, 66, 34) + treccia(40, -4, 58, 62) + treccia(30, 10, 40, 74) : ''}
          ${this.ciuffo && !['cappellino', 'capindietro', 'toque', 'foulard', 'capitano', 'bombetta', 'coppola', 'maschera'].some((x) => this.ha(x)) ? `<path data-n="ciuffo" d="M-20-34C-34-56-24-72-8-76C-14-64-8-58-2-56C-2-74 14-84 30-78C18-70 20-60 22-54C32-60 42-58 46-50C36-50 32-40 24-32Z" fill="${c.scuro}"/>` : ''}
          <circle r="44" fill="${c.testa}"/><circle data-n="rosso" r="44" fill="#ff3b30" opacity="0"/>
          ${occhio(-25, 'S')}${occhio(25, 'D')}
          <g data-n="muso"><path data-n="sotto" d="M-8 16H8L0 32Z" fill="#23283a"/>
          <path d="M-12 14Q0 7 12 14L0 40Z" fill="${c.becco}"/><path d="M-12 13C-14 3-2 3 0 10C2 3 14 3 12 13Q0 18-12 13Z" fill="${c.cera}"/>${this.ha('baffi') ? SULLA_TESTA.baffi() : ''}</g>
          ${testa}
        </g>
        ${ala('as')}${ala('ad')}
      </g>`;
    this.n = {};
    this.svg.querySelectorAll('[data-n]').forEach((e) => { this.n[e.dataset.n] = e; });
  }

  zampa() {
    const z = this.c.zampe;
    return `<path d="M0-30V30M0 30L-18 38M0 30L0 41M0 30L18 38" stroke="${z}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  }

  set(p) { Object.assign(this.m, p); return this; }
  schiaccia(v = 0.25) { this.m.vsq += v * 9; }
  imposta(umore) { this.umore = umore; }

  /* Salto vero: sale, ricade e si schiaccia a terra */
  salta(v = 520) { if (this.m.s <= 0) { this.m.vs = v; this.m.vsq -= 2.2; } }
  guarda(x, y = 0) { this.m.tgx = x; this.m.tgy = y; }

  /* Fa aprire e chiudere il becco per un po' */
  parla(ms) { this.finoParla = this.tempo + ms / 1000; }

  tick(dt) {
    const m = this.m;
    this.tempo += dt;
    const verso = (a, b, v) => a + (b - a) * (1 - Math.exp(-v * dt));
    m.vg += ((m.tg - m.g) * 130 - m.vg * 11) * dt; m.g += m.vg * dt;
    m.vsq += (-m.sq * 260 - m.vsq * 13) * dt; m.sq += m.vsq * dt;
    for (const [a, b, v] of [['sx', 'tsx', 16], ['dx', 'tdx', 16], ['gs', 'tgs', 24], ['gd', 'tgd', 24], ['x', 'tx', 13], ['y', 'ty', 13], ['inc', 'tinc', 11], ['rosso', 'trosso', 6], ['aura', 'taura', 5], ['cam', 'tcam', 9], ['bec', 'tbec', 17], ['vola', 'tvola', 9], ['gx', 'tgx', 9], ['gy', 'tgy', 9]]) m[a] = verso(m[a], m[b], v);
    this.fase += dt * 11.5 * m.cam;
    if (m.s > 0 || m.vs > 0) {
      m.s += m.vs * dt; m.vs -= 2300 * dt;
      if (m.s <= 0) { const urto = Math.min(1, -m.vs / 620); m.s = 0; m.vs = 0; m.vsq += 4.5 * urto; this.atterra?.(urto); }
    }
    m.tbocca = this.finoParla > this.tempo ? (Math.sin(this.tempo * 26) > 0 ? 1 : 0.1) : m.apri || 0;
    m.bocca = verso(m.bocca, m.tbocca, 30);
    this.battito -= dt;
    if (this.battito < 0) { this.chiusi = 0.13; this.battito = 1.6 + Math.random() * 3.6; }
    this.chiusi = Math.max(0, this.chiusi - dt);
    this.disegna();
  }

  disegna() {
    const m = this.m, n = this.n, t = this.tempo, s = (e, a, v) => e && e.setAttribute(a, v);
    const g = Math.max(-0.12, m.g) + (CALMO.matches ? 0 : Math.sin(t * 2.3) * 0.012);
    const rx = 74 + 72 * g, ry = 88 + 36 * g, cy = 374 - ry, hy = cy - ry - 14 + 16 * g;
    const tr = m.trema && !CALMO.matches ? m.trema : 0;
    const jx = Math.sin(t * 61) * 5 * tr, jy = Math.sin(t * 47) * 3 * tr;
    /* camminata: dondola, alza una zampa per volta e tiene la testa ferma un attimo, come i piccioni veri */
    const pf = Math.sin(this.fase), pc = m.cam, su = m.y - m.s - Math.abs(pf) * 7 * pc, fl = m.vola, bt = Math.sin(t * 27);
    s(n.tutto, 'transform', `translate(${(m.x + jx).toFixed(2)} ${(su + jy + bt * 6 * fl).toFixed(2)}) rotate(${(m.inc + pf * 5 * pc).toFixed(2)} 200 400) translate(200 410) scale(${(1 + m.sq * 0.5).toFixed(3)} ${(1 - m.sq * 0.5).toFixed(3)}) translate(-200 -410)`);
    s(n.ombra, 'rx', (rx * 0.95 * Math.max(0.35, 1 + (m.y - m.s) / 500)).toFixed(1)); s(n.ombra, 'cx', 200 + m.x);
    s(n.corpo, 'transform', `translate(200 ${cy.toFixed(2)}) scale(${(rx / 74).toFixed(3)} ${(ry / 88).toFixed(3)})`);
    s(n.coda, 'd', `M${200 - rx * 0.5} ${cy + ry * 0.6}L${200 - rx * 0.72} ${cy + ry * 1.13}L${200 + rx * 0.72} ${cy + ry * 1.13}L${200 + rx * 0.5} ${cy + ry * 0.6}Z`);
    const zx = 24 + 16 * g;
    s(n.zs, 'transform', `translate(${200 - zx} ${(372 - Math.max(0, pf) * 17 * pc - 12 * fl).toFixed(1)}) rotate(${(8 * fl).toFixed(1)})`); s(n.zd, 'transform', `translate(${200 + zx} ${(372 - Math.max(0, -pf) * 17 * pc - 12 * fl).toFixed(1)}) rotate(${(-8 * fl).toFixed(1)})`);
    const hx = (CALMO.matches ? 0 : Math.sin(t * 1.3) * 2.5) + m.gx * 7 - pf * 6 * pc;
    const bob = CALMO.matches ? 0 : Math.max(0, Math.sin(t * 3.1)) * 2;
    const ty = hy + bob + m.bec * 74 + m.gy * 4 + Math.abs(Math.cos(this.fase)) * 5 * pc;
    s(n.testa, 'transform', `translate(${(200 + hx).toFixed(2)} ${ty.toFixed(2)}) rotate(${((m.testa || 0) + m.gx * 5).toFixed(1)}) scale(${(1 + m.bec * 0.06).toFixed(3)})`);
    s(n.muso, 'transform', `translate(${(m.gx * 7).toFixed(1)} ${(m.gy * 3).toFixed(1)})`);
    const lx = rx * 0.66, sy = cy - ry * 0.62;
    s(n.collo, 'd', `M${162 + hx} ${ty + 12}C${158} ${ty + 34} ${200 - lx} ${sy - 8} ${200 - lx} ${sy + 8}Q200 ${sy + 40 + 10 * g} ${200 + lx} ${sy + 8}C${200 + lx} ${sy - 8} 242 ${ty + 34} ${238 + hx} ${ty + 12}Z`);
    s(n.catena, 'd', `M${200 - lx * 0.8} ${sy}Q200 ${sy + 78 + 24 * g} ${200 + lx * 0.8} ${sy}`);
    s(n.perle, 'd', `M${200 - lx * 0.86} ${sy + 4}Q200 ${sy + 70 + 22 * g} ${200 + lx * 0.86} ${sy + 4}`);
    s(n.sciarpa, 'd', `M${200 - lx * 0.94} ${sy - 2}Q200 ${sy + 52 + 16 * g} ${200 + lx * 0.94} ${sy - 2}`);
    s(n.frangia, 'transform', `translate(${200 + lx * 0.42} ${sy + 24 + 8 * g}) rotate(${(-6 + Math.sin(t * 2) * 3 - pf * 8 * pc).toFixed(1)})`);
    s(n.ciondolo, 'transform', `translate(200 ${sy + 48 + 12 * g})`);
    const as = ry / 88, ax = rx * 0.86, ay = cy - ry * 0.4;
    s(n.as, 'transform', `translate(${200 - ax} ${ay}) scale(${-as} ${as}) rotate(${(-(m.sx + (76 + 50 * bt - m.sx) * fl) - pf * 7 * pc).toFixed(1)})`);
    s(n.ad, 'transform', `translate(${200 + ax} ${ay}) scale(${as}) rotate(${(-(m.dx + (76 + 50 * bt - m.dx) * fl) + pf * 7 * pc).toFixed(1)})`);
    s(n.asg, 'transform', `translate(8 118) scale(${m.gs.toFixed(3)}) translate(-8 -118)`);
    s(n.adg, 'transform', `translate(8 118) scale(${m.gd.toFixed(3)}) translate(-8 -118)`);
    s(n.sotto, 'transform', `translate(0 ${(m.bocca * 11).toFixed(1)})`);
    s(n.rosso, 'opacity', (m.rosso * 0.75).toFixed(2));
    s(n.aura, 'opacity', m.aura.toFixed(3));
    n.aura.style.display = m.aura < 0.01 ? 'none' : '';
    s(n.raggi, 'transform', `translate(200 230) rotate(${CALMO.matches ? 0 : (t * 26).toFixed(1)})`);
    /* occhi: 0 aperti, 1 chiusi */
    const u = this.umore;
    const base = { neutro: 0.14, felice: 0.04, gasato: 0.5, offeso: 0.42, triste: 0.36, sonno: 0.97, spavento: -0.1, ko: 0 }[u] ?? 0.14;
    const chiuso = this.chiusi > 0 && u !== 'ko' ? 1 : base;
    const ruota = { offeso: 16, gasato: 4, triste: -16 }[u] || 0;
    s(n.lidS, 'transform', `rotate(${ruota}) translate(0 ${(chiuso * 30).toFixed(1)})`);
    s(n.lidD, 'transform', `rotate(${-ruota}) translate(0 ${(chiuso * 30).toFixed(1)})`);
    const px = limitaPup((m.sguardo || 0) + m.gx) * 5.500, py = m.gy * 4, pr = u === 'spavento' ? 0.6 : u === 'felice' ? 1.2 : 1;
    for (const l of ['S', 'D']) {
      s(n['pup' + l], 'transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${pr})`);
      n['ko' + l].style.display = u === 'ko' ? '' : 'none';
    }
  }
}
