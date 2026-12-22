/* Il quartiere: una strada lunga dove si cammina, si entra nei posti e si fa amicizia.
   La strada è larga 2760 e alta 620; k la porta alla misura dello schermo. */
'use strict';

const Quartiere = (() => {
  const LARGO = 2760, ALTO = 620, TERRA = 500;
  const POSTI = [
    { id: 'casa', nome: 'Casa', x: 170, da: 40, a: 300 }, { id: 'bar', nome: 'Nonna Bar', x: 490, da: 340, a: 640 }, { id: 'scienze', nome: 'Scuola', x: 885, da: 730, a: 1040 },
    { id: 'palestra', nome: 'Palestra', x: 1215, da: 1130, a: 1300 }, { id: 'biliardo', nome: 'Biliardo', x: 1960, da: 1850, a: 2070 }, { id: 'famiglia', nome: 'Mamma e papà', x: 2280, da: 2160, a: 2400 }, { id: 'viaggi', nome: 'Partenze', x: 2590, da: 2450, a: 2720 },
  ];
  /* ---------- disegno della strada ---------- */
  const R = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${r ? ` rx="${r}"` : ''}/>`;
  const T = (x, y, s, t, f, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" fill="${f}" ${FONT_SVG} ${extra}>${t}</text>`;
  const finestraG = (x, y, w = 38, h = 54, telaio = '#fff') => R(x - 4, y - 4, w + 8, h + 8, telaio, 3) + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--vetri)"/>` + `<path d="M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.42}h${w}" stroke="${telaio}" stroke-width="4"/>`;
  const persiane = (x, y, w, h, c) => R(x - 20, y - 2, 15, h + 4, c, 2) + R(x + w + 5, y - 2, 15, h + 4, c, 2);
  const balcone = (x, y, w) => R(x, y, w, 7, '#5d6884') + Array.from({ length: Math.floor(w / 11) }, (_, i) => R(x + 4 + i * 11, y - 26, 3, 27, '#5d6884')).join('') + R(x, y - 29, w, 5, '#5d6884', 2);
  const vaso = (x, y, c = '#ff5a7a') => `<path d="M${x - 11} ${y - 14}h22l-3 14h-16Z" fill="#b5532f"/><g fill="#2f8f5a"><circle cx="${x - 7}" cy="${y - 19}" r="7"/><circle cx="${x + 7}" cy="${y - 19}" r="7"/><circle cx="${x}" cy="${y - 25}" r="8"/></g><g fill="${c}"><circle cx="${x - 7}" cy="${y - 23}" r="4"/><circle cx="${x + 6}" cy="${y - 27}" r="4"/><circle cx="${x + 1}" cy="${y - 18}" r="3.500"/></g>`;
  const lampione = (x) => R(x - 3, TERRA - 210, 6, 214, '#2a3358') + R(x - 9, TERRA - 8, 18, 12, '#2a3358', 3) + `<path d="M${x - 13} ${TERRA - 210}h26l-5-26h-16Z" fill="var(--lampada)"/>` + R(x - 15, TERRA - 214, 30, 6, '#2a3358', 2) + R(x - 10, TERRA - 242, 20, 7, '#2a3358', 2);
  const alone = (x) => `<circle class="alone" cx="${x}" cy="${TERRA - 222}" r="96" fill="url(#luce)"/><path class="alone" d="M${x - 11} ${TERRA - 211}h22l-4-24h-14Z" fill="#fff3c4"/><ellipse class="alone" cx="${x}" cy="${TERRA + 34}" rx="92" ry="24" fill="url(#luce)"/>`;
  const panni = (x1, x2, y) => `<path d="M${x1} ${y}Q${(x1 + x2) / 2} ${y + 22} ${x2} ${y}" stroke="#eef1f8" stroke-width="2" fill="none"/>` + ['#ff5a4e', '#fff', '#3f86f5', '#ffd23f'].map((c, i) => { const q = (i + 0.7) / 4.4, x = x1 + (x2 - x1) * q, yy = y + 22 * 2 * q * (1 - q) * 1.0; return i % 2 ? `<path class="panno" d="M${x - 13} ${yy}h26v30h-26Z" fill="${c}"/>` : `<path class="panno" d="M${x - 16} ${yy}h32l-3 10-6-2v24h-14v-24l-6 2Z" fill="${c}"/>`; }).join('');

  function strada() {
    const casa = R(40, 236, 260, 264, '#e9a15c') + R(30, 222, 280, 18, '#f3ece0', 3) + R(40, 480, 260, 20, '#c47d3e') + finestraG(74, 270) + finestraG(226, 270) + persiane(74, 270, 38, 54, '#2f8f7a') + persiane(226, 270, 38, 54, '#2f8f7a') + balcone(120, 326, 100) + vaso(136, 298) + vaso(204, 298, '#ffd23f') + '<path d="M138 500V420a32 32 0 0 1 64 0V500Z" fill="#7a3f22"/><path d="M146 500V422a24 24 0 0 1 48 0V500Z" fill="#a8602f"/><circle cx="186" cy="450" r="4" fill="#ffd23f"/>' + `<path d="M112 222Q170 252 228 222Q222 206 170 210T112 222Z" fill="#8a5f34"/>` + T(170, 377, 21, 'Casa di ' + CHI.nome, '#5b2a10');
    const bar = R(340, 176, 300, 324, '#f6c65b') + R(330, 162, 320, 18, '#fff', 3) + finestraG(380, 200, 36, 46) + finestraG(472, 200, 36, 46) + finestraG(564, 200, 36, 46) + R(356, 272, 268, 48, '#7d1a12', 10) + T(490, 306, 33, 'Nonna Bar', '#ffd23f') + R(362, 366, 96, 100, '#fff', 4) + `<rect x="368" y="372" width="84" height="88" fill="var(--vetri)"/>` + R(522, 366, 96, 100, '#fff', 4) + `<rect x="528" y="372" width="84" height="88" fill="var(--vetri)"/>` + `<g transform="translate(386 410)">${CIBI.find((c) => c.id === 'graffa').svg}</g><g transform="translate(547 412)">${CIBI.find((c) => c.id === 'cornetto').svg}</g>` + '<path d="M464 500V366h52v134Z" fill="#7d3b1e"/>' + `<rect x="470" y="374" width="40" height="74" fill="var(--vetri)"/>` + Array.from({ length: 10 }, (_, i) => `<path d="M${350 + i * 28} 326h28v32a14 14 0 0 1-28 0Z" fill="${i % 2 ? '#fff' : '#d3372c'}"/>`).join('') + '<g transform="translate(650 500)"><path d="M-26-46h40M-6-46V0M-18 0h24" stroke="#d3372c" stroke-width="5" stroke-linecap="round"/></g>';
    const scuola = R(730, 196, 310, 304, '#d9b98a') + '<path d="M716 198L885 118L1054 198Z" fill="#c9573f"/><path d="M752 190L885 130L1018 190Z" fill="#e6cda2"/>' + '<circle cx="885" cy="170" r="19" fill="#fff" stroke="#7d5a34" stroke-width="4"/><path d="M885 170v-11M885 170l8 5" stroke="#1d2440" stroke-width="3" stroke-linecap="round"/>' + [752, 812, 930, 990].map((x) => finestraG(x, 262, 32, 54, '#fbf0d6') + finestraG(x, 362, 32, 54, '#fbf0d6')).join('') + R(800, 212, 170, 34, '#1f5a4a', 6) + T(885, 238, 25, 'Scuola', '#eafff7') + '<path d="M856 500V388a29 29 0 0 1 58 0V500Z" fill="#5a3a20"/><path d="M885 362V500" stroke="#7d5a34" stroke-width="4"/>' + R(842, 490, 86, 10, '#f3ece0') + '<path d="M1022 500V300" stroke="#8d95a6" stroke-width="5"/><path d="M1022 302h34v24h-34Z" fill="#fff"/><path d="M1022 302h11.500v24h-11.500Z" fill="#2f8f5a"/><path d="M1044.500 302h11.500v24h-11.500Z" fill="#d3372c"/>';
    const palestra = R(1130, 232, 170, 268, '#a5432f') + Array.from({ length: 13 }, (_, r) => `<path d="M${1130 + (r % 2) * 14} ${252 + r * 20}h${170 - (r % 2) * 14}" stroke="#8a3423" stroke-width="2"/>`).join('') + R(1122, 220, 186, 16, '#3b2320', 3) + R(1142, 256, 146, 44, '#1d2440', 8) + T(1215, 287, 27, 'Palestra', '#ffd23f') + R(1146, 322, 138, 40, '#2a1512', 4) + `<rect x="1150" y="326" width="130" height="32" fill="var(--vetri)"/>` + '<path d="M1186 500V384h58v116Z" fill="#2a1512"/><path d="M1190 500V388h23v112ZM1217 500V388h23v112Z" fill="#5d6884"/>' + '<g transform="translate(1160 420)"><path d="M-10-10C-14-34 16-36 16-12C18 4 10 14 4 16h-12C-14 12-16 2-10-10Z" fill="#ff5a4e"/><path d="M-8 18h16v12h-16Z" fill="#fff"/></g>';
    const piazza = R(1390, 470, 380, 34, '#d9cdb8') + Array.from({ length: 13 }, (_, i) => R(1396 + i * 30, 436, 9, 38, '#eef1f8', 4)).join('') + R(1386, 428, 388, 10, '#fff', 4)
      + '<g transform="translate(1600 500)"><ellipse cx="0" cy="6" rx="86" ry="17" fill="#aab4ca"/><path d="M-80-22H80L66 8H-66Z" fill="#c3cbdf"/><ellipse cx="0" cy="-22" rx="80" ry="15" fill="#dfe5f2"/><ellipse cx="0" cy="-22" rx="70" ry="11" fill="#4aa3d9"/><path d="M-9-24L-6-86H6L9-24Z" fill="#c3cbdf"/><ellipse cx="0" cy="-86" rx="30" ry="8" fill="#dfe5f2"/><ellipse cx="0" cy="-87" rx="24" ry="5" fill="#4aa3d9"/><g class="zampilli" fill="none" stroke="#bfe6ff" stroke-width="5" stroke-linecap="round"><path d="M0-90Q-2-124-26-110T-48-34"/><path d="M0-90Q2-124 26-110T48-34"/><path d="M0-88V-122"/></g></g>'
      + '<g transform="translate(1722 500)"><path d="M-44-30H44M-44-42H44M-44-56H44" stroke="#b5703a" stroke-width="8" stroke-linecap="round"/><path d="M-34-28V2M34-28V2" stroke="#2a3358" stroke-width="7" stroke-linecap="round"/></g>' + T(1722, 482, 0, '', '#fff');
    const sala = R(1850, 206, 220, 294, '#234a3a') + R(1840, 192, 240, 18, '#17332a', 3) + finestraG(1876, 226, 34, 44, '#c9a35a') + finestraG(2010, 226, 34, 44, '#c9a35a') + R(1868, 286, 184, 54, '#0c1d17', 10) + '<g class="neon">' + T(1960, 323, 32, 'Biliardo', '#7dffcf') + '</g>' + ['#ff5a4e', '#3f86f5', '#1b1d26', '#ffd23f'].map((c, i) => `<circle cx="${1924 + i * 24}" cy="${256}" r="9" fill="${c}"/><circle cx="${1921 + i * 24}" cy="253" r="2.500" fill="#fff"/>`).join('') + '<path d="M1930 500V372h60v128Z" fill="#5a3018"/>' + `<rect x="1938" y="382" width="44" height="56" fill="var(--vetri)"/>` + '<path d="M1836 500V214q0-14 14-14" stroke="#8d95a6" stroke-width="13" fill="none"/><path d="M1829 300h15M1829 400h15" stroke="#5d6884" stroke-width="6"/>' + vaso(1894, 500) + vaso(2028, 500);
    const genitori = R(2160, 216, 240, 284, '#f0a0a8') + '<path d="M2146 220L2280 140L2414 220Z" fill="#c9573f"/>' + finestraG(2192, 244) + finestraG(2328, 244) + persiane(2192, 244, 38, 54, '#3f8f6f') + persiane(2328, 244, 38, 54, '#3f8f6f') + balcone(2182, 316, 196) + vaso(2196, 288) + vaso(2280, 288, '#fff') + vaso(2362, 288, '#ffd23f') + '<path d="M2280 178c-14-14-22-6-14 6l14 12 14-12c8-12 0-20-14-6Z" fill="#ff5a7a"/>' + R(2200, 334, 160, 34, '#fff', 8) + T(2280, 359, 22, 'Mamma e papà', '#a5162a') + '<path d="M2250 500V408a30 30 0 0 1 60 0V500Z" fill="#3f8f6f"/><circle cx="2298" cy="456" r="4" fill="#ffd23f"/>' + vaso(2230, 500) + vaso(2330, 500, '#fff');
    const partenze = '<path d="M2470 500V372h230v128Z" fill="#dfe5f2"/><path d="M2456 374h258l-16-26h-226Z" fill="#3f86f5"/>' + R(2488, 392, 194, 40, '#1d2440', 6) + T(2585, 421, 26, 'Partenze', '#ffd23f') + '<path d="M2560 500v-52h60v52Z" fill="#3f86f5"/>' + `<rect x="2492" y="446" width="50" height="38" fill="var(--vetri)"/><rect x="2636" y="446" width="50" height="38" fill="var(--vetri)"/>` + '<path d="M2590 348V230" stroke="#8d95a6" stroke-width="7"/><path d="M2592 236h86l16 14-16 14h-86ZM2588 274h-74l-14 13 14 13h74Z" fill="#fff"/>' + T(2636, 257, 18, 'Luna', '#1d2440') + T(2546, 294, 18, 'Tokyo', '#1d2440') + '<path d="M2592 312h66l13 12-13 12h-66Z" fill="#ffd23f"/>' + T(2626, 330, 17, 'Bar', '#1d2440');
    const terra = R(0, TERRA, LARGO, 120, '#c9c3b8') + R(0, TERRA, LARGO, 9, '#e9e4da') + Array.from({ length: 46 }, (_, i) => `<path d="M${i * 60 + 20} ${TERRA + 9}l-22 111" stroke="#b3ab9d" stroke-width="2"/>`).join('') + `<path d="M0 ${TERRA + 58}H${LARGO}" stroke="#b3ab9d" stroke-width="2"/>`;
    return `<svg class="palazzi" viewBox="0 0 ${LARGO} ${ALTO}" preserveAspectRatio="none" aria-hidden="true">${terra}${casa}${bar}${scuola}${palestra}${piazza}${sala}${genitori}${partenze}${lampione(318)}${lampione(1072)}${lampione(1426)}${lampione(2108)}${lampione(2430)}${panni(1300, 1390, 300)}${panni(2070, 2160, 250)}${panni(300, 340, 262)}<rect class="buio" width="${LARGO}" height="${ALTO}" fill="#0a1030"/><defs><radialGradient id="luce"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".35" stop-color="#ffd98a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>${[318, 1072, 1426, 2108, 2430].map(alone).join('')}</svg>`;
  }
  const lontano = '<svg class="lontano" viewBox="0 0 900 620" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 470C130 440 210 330 270 236C288 208 306 212 320 228C332 240 346 240 358 224C388 184 414 180 436 212C500 316 590 430 730 470V500H-10Z" fill="var(--monte)"/><path d="M0 452H900V520H0Z" fill="var(--mare)"/><path d="M60 474h60M200 486h80M420 472h70M600 488h90M780 474h60" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/><g class="barca"><path d="M640 462h64l-12 16h-42Z" fill="#fff"/><path d="M670 460V424l24 34Z" fill="#ff5a4e"/></g></svg>';

  const sez = $('#quartiere'), via = $('#strada');
  let k = 1, cam = 0, pronto = false, tappeto = 0, IOQ = null, fuoco = null, arrivo = null, voloDa = 0, ultimoPasso = 0;
  const G2 = [];   // tutta la gente in strada: { a (dati), p (piccione), el, x, tx, y }
  let AM = null;   // il piccione dell'amico, se è in linea

  function tizio(x, y, scala, opz, classe, nome) {
    const el = document.createElement(nome ? 'button' : 'div'); el.className = 'tizio ' + classe; if (nome) el.setAttribute('aria-label', nome); el.innerHTML = '<svg aria-hidden="true"></svg>'; via.append(el);
    const p = new Piccione($('svg', el), opz); p.imposta('felice');
    return { el, p, x, tx: x, y, scala, casa: x, su: 0, prossima: caso(1, 6) };
  }
  function metti(t) { const w = 150 * t.scala * k; t.el.style.width = w + 'px'; t.el.style.transform = `translate(${(t.x * k - w / 2).toFixed(1)}px, ${((t.y - t.su) * k - w * 1.03).toFixed(1)}px)`; }
  function misura() {
    const h = sez.clientHeight; if (!h) return; k = h / ALTO; tappeto = sez.clientWidth; via.style.width = LARGO * k + 'px';
    $$('.porta', via).forEach((b, i) => { const q = POSTI[i]; b.style.left = q.da * k + 'px'; b.style.width = (q.a - q.da) * k + 'px'; b.style.top = 120 * k + 'px'; b.style.height = (TERRA - 120) * k + 'px'; });
    G2.forEach(metti); if (IOQ) metti(IOQ); if (AM) metti(AM);
  }
  window.addEventListener('resize', misura);

  function costruisci() {
    pronto = true; via.innerHTML = strada() + POSTI.map((q) => `<button class="porta" data-posto="${q.id}" aria-label="Entra: ${q.nome}"></button>`).join('') + '<div class="nuvoletta" id="dice-strada" role="status" hidden></div>';
    $('#sfondo-strada').innerHTML = lontano;
    for (const a of AMICI) { const t = tizio(a.x, a.id === 'gennarino' ? 566 : 552, a.scala, { g: a.g, colori: a.colori, sempre: a.sempre }, 'gente', a.nome); t.a = a; t.el.dataset.chi = a.id; G2.push(t); }
    IOQ = tizio(S.strada?.x || 260, 590, 1.05, { g: gonfioBase(), vestiti: S.indosso }, 'io');
    IOQ.p.atterra = (u) => { if (u > 0.4) Suoni.suona('atterra'); };
    vivi.quartiere = [];
  }

  /* ---------- camminare ---------- */
  function vaiX(x, poi) {
    x = limita(x, 60, LARGO - 60); IOQ.tx = x; arrivo = poi || null; const d = Math.abs(x - IOQ.x);
    if (d > 620 && !IOQ.vola) { IOQ.vola = true; voloDa = IOQ.x; Suoni.suona('ala', 10); }
    if (d < 6 && poi) { arrivo = null; poi(); }
  }
  function muovi(t, dt, vel) {
    const d = t.tx - t.x, m = t.p.m;
    if (Math.abs(d) < 3) { if (m.tcam) t.p.set({ tcam: 0, tgx: 0 }); return true; }
    const s = Math.sign(d); t.x += s * Math.min(Math.abs(d), vel * dt); t.p.set({ tcam: t.vola ? 0 : 1, tgx: s * 0.9 }); return false;
  }
  aOgniFotogramma.quartiere = (dt) => {
    if (!pronto) return;
    if (giu && !giu.fine && !giu.tiene && performance.now() - giu.t > 280) giu.tiene = true;
    if (giu?.tiene && !IOQ.vola) { arrivo = null; IOQ.tx = limita((giu.ora - sez.getBoundingClientRect().left + cam) / k, 60, LARGO - 60); if (!scheda.hidden) chiudiScheda(); }
    /* io */
    if (IOQ.vola) {
      const tot = Math.abs(IOQ.tx - voloDa) || 1, resta = Math.abs(IOQ.tx - IOQ.x); IOQ.su += (Math.min(170, resta * 0.55, (tot - resta) * 0.8 + 20) - IOQ.su) * Math.min(1, dt * 7); IOQ.p.set({ tvola: 1, tinc: Math.sign(IOQ.tx - IOQ.x) * 9 });
      if (resta < 8) { IOQ.vola = false; IOQ.su = 0; IOQ.p.set({ tvola: 0, tinc: 0 }); IOQ.p.schiaccia(0.6); Suoni.suona('atterra'); }
    }
    const fermo = muovi(IOQ, dt, IOQ.vola ? 1250 : 330), passoN = Math.floor(IOQ.p.fase / Math.PI);
    if (!fermo && !IOQ.vola && passoN !== ultimoPasso) { ultimoPasso = passoN; Suoni.suona('passo'); }
    if (fermo && arrivo) { const f = arrivo; arrivo = null; f(); }
    metti(IOQ); IOQ.p.tick(dt);
    /* gli altri: camminano poco, beccano, guardano chi passa */
    const vista = [cam / k - 120, (cam + tappeto) / k + 120];
    for (const t of G2) {
      t.prossima -= dt; const vicino = Math.abs(t.x - IOQ.x) < 230;
      if (t.x < vista[0] || t.x > vista[1]) { t.x = t.tx; continue; }
      if (t.prossima < 0 && fuoco !== t) { t.prossima = caso(2.2, 6.5); const q = Math.random(); if (q < 0.35) becca(t.p); else if (q < 0.6) t.tx = t.casa + caso(-34, 34); else if (q < 0.75) t.p.salta(300); else if (t.a.id === 'tubo') t.balla = 2.6; else t.p.guarda(caso(-1, 1)); }
      if (t.balla > 0) { t.balla -= dt; t.p.set({ tinc: Math.sin(t.balla * 11) * 9, tsx: 60 + Math.sin(t.balla * 11) * 40, tdx: 60 - Math.sin(t.balla * 11) * 40 }); if (t.balla <= 0) t.p.set({ tinc: 0, tsx: 10, tdx: 10 }); }
      const f = muovi(t, dt, 90); if (f && vicino) t.p.guarda(limita((IOQ.x - t.x) / 90, -1, 1), 0.2);
      metti(t); t.p.tick(dt);
    }
    if (AM) { muovi(AM, dt, Math.abs(AM.tx - AM.x) > 500 ? 1200 : 330); if (Math.abs(AM.tx - AM.x) < 3) AM.p.guarda(limita((IOQ.x - AM.x) / 90, -1, 1)); metti(AM); AM.p.tick(dt); }
    /* telecamera */
    const meta = limita(IOQ.x * k - tappeto / 2, 0, LARGO * k - tappeto); cam += (meta - cam) * Math.min(1, dt * (IOQ.vola ? 9 : 5));
    via.style.transform = `translate3d(${(-cam).toFixed(1)}px,0,0)`; $('#sfondo-strada').style.transform = `translate3d(${(-cam * 0.16).toFixed(1)}px,0,0)`;
  };
  function becca(p) { p.set({ tbec: 1 }); setTimeout(() => p.set({ tbec: 0 }), 130); setTimeout(() => p.set({ tbec: 1 }), 290); setTimeout(() => p.set({ tbec: 0 }), 420); }

  function dice(t, testo, voce, gola) {
    const n = $('#dice-strada'), x = limita(t.x * k, cam + 130, cam + tappeto - 130); n.style.left = x + 'px'; n.style.top = Math.max(96, (t.y - 178 * t.scala) * k - 26) + 'px';
    dici('#dice-strada', testo, t.p); Suoni.parla(testo, { tono: voce, velocita: 1.05, gola });
  }

  /* ---------- amicizia: da 0 a 5 cuori, due punti a cuore ---------- */
  const scheda = $('#scheda-amico');
  const oggi = () => new Date().toDateString();
  const di = (id) => S.amici[id] || { p: 0, g: '', offerto: '' };
  const cuori = (p) => { const n = Math.min(5, Math.floor(p / 2)); return `<span class="cuori" aria-label="${n} cuori su 5">${Array.from({ length: 5 }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < n ? 'si' : ''}" aria-hidden="true"><path d="M12 21C4 14 2 10 2 7a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 3-2 7-10 14Z"/></svg>`).join('')}</span>`; };
  function punti(a, n) {
    const s = { ...di(a.id) }, prima = Math.floor(s.p / 2); s.p = Math.min(10, s.p + n); S.amici[a.id] = s; const dopo = Math.floor(s.p / 2);
    if (dopo > prima) { Suoni.suona('cuore'); const t = G2.find((x) => x.a === a); spruzza(t.el, 'cuore', 7); }
    if (dopo >= 3 && prima < 3) { daiAura(60); avvisa(`${a.nome} adesso ti racconta i segreti`); }
    if (dopo >= 5 && prima < 5 && prendi(a.dono)) avvisa(`Amici per la pelle! ${a.nome} ti regala: ${VESTITI.find((v) => v.id === a.dono).nome}`);
    salva();
  }
  function parlaCon(t) {
    const a = t.a, s = { ...di(a.id) }, nuovo = !s.p && !s.g; fuoco = t; t.tx = t.x;
    vaiX(t.x + (IOQ.x < t.x ? -112 : 112) * Math.max(0.85, t.scala), () => {
      if (scena !== 'quartiere') return;
      IOQ.p.guarda(t.x > IOQ.x ? 0.9 : -0.9); t.p.guarda(t.x > IOQ.x ? -0.9 : 0.9); t.p.salta(280); Suoni.suona('verso', a.gola);
      const primo = s.g !== oggi(); if (primo) { s.g = oggi(); S.amici[a.id] = s; punti(a, nuovo ? 2 : 1); S.umore = limita(S.umore + 4, 0, 100); mostraStato(); }
      setTimeout(() => dice(t, nuovo ? `Piacere! Io sono ${a.nome}.` : frase(a), a.voce, a.gola), 260);
      mostraScheda(t);
      if (nuovo && AMICI.every((x) => S.amici[x.id])) { daiAura(100); avvisa('Adesso conosci tutto il quartiere'); }
    });
  }
  let ultima = '';
  function frase(a) { const l = Math.floor(di(a.id).p / 2) >= 3 ? [...a.frasi, ...a.segreti, ...a.segreti] : a.frasi; let f; do f = pesca(l); while (f === ultima); ultima = f; return f; }
  function mostraScheda(t) {
    const a = t.a, s = di(a.id), g = Biliardo.AVV.findIndex((x) => x.id === a.id), puo = g <= S.biliardo.battuti;
    scheda.innerHTML = `<div class="chi"><div><b>${a.nome}</b><small>${a.mestiere}</small></div>${cuori(s.p)}<button class="tondo" data-via aria-label="Saluta e vai"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="fai"><button data-f="parla">Chiacchiera</button><button data-f="offri" ${s.offerto === oggi() ? 'disabled' : ''}>${s.offerto === oggi() ? 'Ha già mangiato' : 'Offri un cornetto (40)'}</button><button data-f="gioca" ${puo ? '' : 'disabled'}>${puo ? 'Biliardo' : 'Biliardo: più avanti'}</button></div>`;
    scheda.hidden = false; $('#vie').hidden = true;
    scheda.onclick = (e) => {
      if (e.target.closest('[data-via]')) return chiudiScheda();
      const f = e.target.closest('[data-f]')?.dataset.f; if (!f) return;
      if (f === 'parla') { t.p.schiaccia(0.2); dice(t, frase(a), a.voce, a.gola); }
      if (f === 'gioca') { chiudiScheda(); vaiA('biliardo'); Biliardo.sfida(g); }
      if (f === 'offri') {
        if (S.aura < 40) { Suoni.suona('sbagliato'); dice(t, 'Con quale aura? Vai a gasare.', a.voce, a.gola); return; }
        S.aura -= 40; S.amici[a.id] = { ...di(a.id), offerto: oggi() }; t.p.set({ apri: 1 }); Suoni.suona('morso'); setTimeout(() => { t.p.set({ apri: 0 }); t.p.salta(360); spruzza(t.el, 'briciola', 6); }, 260); punti(a, 2); mostraStato(); dice(t, pesca(['Per me? Ma tu sei pazzo.', 'È ancora caldo!', 'Me ne ricorderò. Forse.']), a.voce, a.gola); mostraScheda(t);
      }
    };
  }
  function chiudiScheda() { scheda.hidden = true; $('#vie').hidden = false; fuoco = null; }

  /* ---------- l'altro piccione, quello vero ---------- */
  const DOVE = { casa: 'è a casa', quartiere: 'è in piazza', bar: 'è da Nonna Bar', palestra: 'è in palestra', scienze: 'è a scuola', premi: 'si sta vestendo', viaggi: 'guarda le cartoline', biliardo: 'è in sala biliardo', famiglia: 'è dai suoi' };
  function daQuanto(sec) { const h = sec / 3600; return h < 1 ? 'poco fa' : h < 24 ? `${Math.round(h)} ${Math.round(h) === 1 ? 'ora' : 'ore'} fa` : `${Math.round(h / 24)} ${Math.round(h / 24) === 1 ? 'giorno' : 'giorni'} fa`; }
  function comeSta() {
    const a = Incontri.altro, n = CHI.nomeAmico;
    if (!S.sett.online) return `Gli incontri con ${n} sono spenti`;
    if (!a) return Incontri.connesso ? `${n} non si è ancora visto` : `Cerco ${n}…`;
    if (Incontri.inLinea()) return `${n} ${DOVE[a.dove] || 'è in giro'}`;
    const c = a.via && Mondo.trova(a.via); return c && a.fa > 3600 ? `${n} è in viaggio: ${c.nome}` : `${n} è passato ${daQuanto(a.fa)}`;
  }
  function aggiornaAmico() {
    if (!pronto) return;
    const b = $('#stato-amico'), linea = Incontri.inLinea(); b.textContent = comeSta(); b.classList.toggle('linea', linea);
    const qui = linea && Incontri.altro.dove === 'quartiere';
    if (qui && !AM) {
      AM = tizio(Incontri.altro.x || 1700, 572, 1.05, { ...PICCIONI[CHI.amico], colori: { ...COLORI_FILIPPO, ...PICCIONI[CHI.amico].colori }, vestiti: Incontri.altro.vestiti, g: 0.35 }, 'amico', CHI.nomeAmico); AM.el.dataset.chi = 'amico';
      AM.el.insertAdjacentHTML('beforeend', `<span class="targhetta">${CHI.nomeAmico}</span>`); misura(); if (scena === 'quartiere') { Suoni.suona('verso', 1.05); AM.p.salta(420); }
    }
    if (qui && AM) { AM.tx = Incontri.altro.x; if (AM.vest !== Incontri.altro.vestiti.join()) { AM.vest = Incontri.altro.vestiti.join(); AM.p.vesti(Incontri.altro.vestiti); } AM.p.set({ tg: 0.05 + Incontri.altro.g / 100 }); }
    if (!qui && AM) { AM.el.remove(); AM = null; if (fuoco === 'amico') chiudiScheda(); }
  }
  function schedaAmico() {
    const qui = !!AM, linea = Incontri.inLinea(); fuoco = 'amico';
    const lista = qui ? ['ciao', 'petto', 'balla', 'gasa', 'ridi', 'caffe'] : ['fischio', 'caffe'];
    scheda.innerHTML = `<div class="chi"><div><b>${CHI.nomeAmico}</b><small>${comeSta()}</small></div><button class="tondo" data-via aria-label="Chiudi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${S.sett.online ? `<div class="fai">${lista.map((g) => `<button data-g="${g}">${g === 'caffe' && !linea ? 'Lasciagli un caffè' : GESTI[g].nome}${g === 'caffe' ? ' (35)' : ''}</button>`).join('')}</div>${qui ? '' : `<p>${linea ? `Fischia: a ${CHI.padroneAmico} arriva subito un avviso nell’app.` : `Quando ${CHI.padroneAmico} riapre l’app se lo trova.`}</p>`}` : '<p>Si riaccendono dalle impostazioni.</p>'}`;
    scheda.hidden = false; $('#vie').hidden = true;
    scheda.onclick = (e) => { if (e.target.closest('[data-via]')) return chiudiScheda(); const g = e.target.closest('[data-g]')?.dataset.g; if (g) gesto(g); };
  }
  function gesto(g) {
    if (!Incontri.connesso) { Suoni.suona('sbagliato'); avvisa('Adesso non c’è collegamento con la piazza'); return; }
    if (g === 'caffe') { if (S.aura < 35) { Suoni.suona('sbagliato'); avvisa('Per un caffè servono 35 di aura'); return; } if (!Incontri.manda(g)) return; S.aura -= 35; salva(); mostraStato(); Suoni.suona('soldi'); if (!AM) avvisa(`Caffè pagato per ${CHI.nomeAmico}`); else fa(IOQ, g); return; }
    if (g === 'petto' && AM) { vaiX(AM.x + (IOQ.x < AM.x ? -120 : 120), () => { if (AM && Incontri.manda(g)) petto(); }); return; }
    if (!Incontri.manda(g)) return;
    if (g === 'fischio') { Suoni.suona('fischio'); IOQ.p.parla(500); return; }
    fa(IOQ, g);
  }
  function petto() {
    if (!AM) return; const s = Math.sign(AM.x - IOQ.x) || 1; IOQ.p.guarda(s); AM.p.guarda(-s);
    for (const [t, d] of [[IOQ, s], [AM, -s]]) { t.p.set({ tg: 0.85, tinc: d * -6 }); setTimeout(() => { t.p.set({ tx: d * 62, tinc: d * 10 }); }, 280); setTimeout(() => { t.p.set({ tx: -d * 18, tinc: 0 }); t.p.schiaccia(0.9); }, 430); setTimeout(() => t.p.set({ tx: 0, tg: gonfioBase() }), 900); }
    setTimeout(() => { Suoni.suona('pugno', true); Suoni.suona('aura'); spruzza(IOQ.el, 'stella', 10); }, 420);
    if (S.amico.petto !== oggi()) { S.amico.petto = oggi(); setTimeout(() => { daiAura(60); }, 700); }
  }
  /* un gesto eseguito da uno dei due */
  function fa(t, g) {
    const p = t.p, mio = t === IOQ; if (g === 'petto') return petto();
    dice(t, GESTI[g]?.frase || '…', mio ? 1.7 : 1.5, 1);
    if (g === 'ciao') { p.set({ tdx: 150 }); let n = 0; const o = setInterval(() => { p.set({ tdx: n++ % 2 ? 150 : 105 }); if (n > 6) { clearInterval(o); p.set({ tdx: 10 }); } }, 150); Suoni.suona('verso', mio ? 1 : 1.1); }
    if (g === 'balla') { let n = 0; Suoni.suona('ciance', 6, 1.1); const o = setInterval(() => { p.set({ tinc: n % 2 ? 13 : -13, tsx: n % 2 ? 110 : 30, tdx: n % 2 ? 30 : 110 }); p.schiaccia(0.2); if (++n > 13) { clearInterval(o); p.set({ tinc: 0, tsx: 10, tdx: 10 }); } }, 190); }
    if (g === 'gasa') { p.imposta('gasato'); p.set({ tg: 1, taura: 0.9, tsx: 100, tdx: 100 }); Suoni.suona('gonfia', 9); setTimeout(() => { p.imposta('felice'); p.set({ tg: gonfioBase(), taura: 0, tsx: 10, tdx: 10 }); }, 1500); }
    if (g === 'ridi') { Suoni.suona('risata', mio ? 1 : 1.1); let n = 0; const o = setInterval(() => { p.schiaccia(0.35); if (++n > 5) clearInterval(o); }, 130); }
    if (g === 'caffe') { p.salta(320); Suoni.suona('sorso'); }
  }
  const altroFa = (g) => { if (AM && scena === 'quartiere') { if (g === 'petto') { vaiX(AM.x + (IOQ.x < AM.x ? -120 : 120), petto); } else fa(AM, g); return true; } return false; };

  /* ---------- tocchi ---------- */
  let giu = null;   // il dito sulla strada: se resta giù o si sposta, il piccione lo segue
  sez.addEventListener('pointerdown', (e) => { if (e.target.closest('#scheda-amico, #vie, #stato-amico')) return; giu = { x: e.clientX, ora: e.clientX, t: performance.now(), tiene: false }; });
  sez.addEventListener('pointermove', (e) => { if (!giu || giu.fine) return; giu.ora = e.clientX; if (Math.abs(e.clientX - giu.x) > 14) giu.tiene = true; });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) sez.addEventListener(n, () => { if (!giu || giu.fine) return; if (giu.tiene) { const g = giu = { fine: true }; IOQ.tx = IOQ.x + limita(IOQ.tx - IOQ.x, -40, 40); setTimeout(() => { if (giu === g) giu = null; }, 90); } else giu = null; });
  sez.addEventListener('click', (e) => {
    if (e.target.closest('#scheda-amico, #vie, #stato-amico') || giu?.fine) return;
    const chi = e.target.closest('[data-chi]')?.dataset.chi, posto = e.target.closest('[data-posto]')?.dataset.posto;
    if (!scheda.hidden && !chi) chiudiScheda();
    if (chi === 'amico') { vaiX(AM.x + (IOQ.x < AM.x ? -125 : 125), () => AM && schedaAmico()); return; }
    if (chi) { parlaCon(G2.find((t) => t.a.id === chi)); return; }
    if (posto) { entraIn(posto); return; }
    const r = sez.getBoundingClientRect(); vaiX((e.clientX - r.left + cam) / k);
  });
  function entraIn(id) { const q = POSTI.find((x) => x.id === id); vaiX(q.x, () => { if (scena !== 'quartiere') return; Suoni.suona('porta'); IOQ.p.set({ tsx: 40, tdx: 40 }); setTimeout(() => { IOQ.p.set({ tsx: 10, tdx: 10 }); if (scena === 'quartiere') vaiA(id); }, 160); }); }
  $('#vie').addEventListener('click', (e) => { const b = e.target.closest('[data-via-a]'); if (b) { Suoni.suona('tocco'); entraIn(b.dataset.viaA); } });
  $('#stato-amico').addEventListener('click', () => { Suoni.suona('tocco'); if (AM) vaiX(AM.x + (IOQ.x < AM.x ? -125 : 125), () => AM && schedaAmico()); else schedaAmico(); });

  function entra(da) {
    if (!pronto) costruisci();
    const q = POSTI.find((x) => x.id === da); if (q) { IOQ.x = IOQ.tx = q.x; }
    IOQ.vola = false; IOQ.su = 0; arrivo = null; IOQ.p.vesti(S.indosso); IOQ.p.set({ tg: gonfioBase(), tvola: 0, tinc: 0, tcam: 0 }); IOQ.p.imposta(S.fame < 18 ? 'offeso' : 'felice');
    chiudiScheda(); misura(); cam = limita(IOQ.x * k - tappeto / 2, 0, LARGO * k - tappeto); aggiornaAmico(); Incontri.subito();
  }
  return { entra, aggiornaAmico, altroFa, gesto, comeSta, vaiX, entraIn, POSTI, get io() { return IOQ; }, get gente() { return G2; }, get amico() { return AM; }, get posizione() { return IOQ ? Math.round(IOQ.x) : 260; } };
})();
