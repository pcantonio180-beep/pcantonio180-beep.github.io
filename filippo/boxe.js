/* La palestra: tabellone e incontro visto dagli occhi di Filippo.
   Regola unica: l'avversario alza un'ala, si schiva dall'altra parte, poi si colpisce mentre è scoperto. */
'use strict';

const Boxe = (() => {
  const LUI = [
    { nome: 'Gabbiano del Molo', col: 'il Gabbiano del Molo', fondo: '#1d6ba3', frase: 'Ruba le patatine. Tira piano.', vita: 90, danno: 12, attesa: [0.9, 1.6], carica: 0.88, scoperto: 1.5, combo: 0, finta: 0, premio: 'guantoni', aura: 150, g: 0.25,
      colori: { corpo: '#eef1f6', scuro: '#9aa6ba', pancia: '#ffffff', testa: '#f6f8fb', collo1: '#ffffff', collo2: '#d9e0eb', becco: '#f2a51f', cera: '#d3372c', occhio: '#ffe58a', zampe: '#f2a51f', guanto: '#2f7fd1', guantoScuro: '#1c4f88' }, vestiti: ['guantoni'] },
    { nome: 'Falco di Filadelfia', col: 'il Falco di Filadelfia', fondo: '#a52a3a', frase: 'Corre sulle scale e beve uova crude.', vita: 120, danno: 14, attesa: [0.8, 1.4], carica: 0.74, scoperto: 1.35, combo: 0.15, finta: 0, premio: 'pantaloncini', aura: 260, g: 0.35,
      colori: { corpo: '#a8713f', scuro: '#6f4523', pancia: '#ecd5b2', testa: '#7c4f2a', collo1: '#c08a55', collo2: '#8a5a30', becco: '#2a2d38', cera: '#f2c230', occhio: '#ffd23f', zampe: '#f2c230', guanto: '#d81f32', guantoScuro: '#8e1220' }, vestiti: ['pantaloncini', 'guantoni'] },
    { nome: 'Il Cacciatore', col: 'il Cacciatore', fondo: '#2b5a38', frase: 'Prima di colpire diventa quasi invisibile.', vita: 145, danno: 16, attesa: [0.8, 1.5], carica: 0.66, scoperto: 1.25, combo: 0.2, finta: 0, invisibile: true, premio: 'maschera', aura: 400, g: 0.45,
      colori: { corpo: '#8d8a5c', scuro: '#55532f', pancia: '#c9c08e', testa: '#6d6a42', collo1: '#7b7848', collo2: '#4d4b2a', becco: '#2a2a20', zampe: '#c9c08e', guanto: '#7b7f78', guantoScuro: '#4b4e49' }, vestiti: ['maschera', 'guantoni'] },
    { nome: 'Gallo di Sparta', col: 'il Gallo di Sparta', fondo: '#7d2417', frase: 'È arrabbiato con tutti gli dei. Due colpi di fila.', vita: 165, danno: 17, attesa: [0.7, 1.2], carica: 0.6, scoperto: 1.15, combo: 0.6, finta: 0, premio: 'lame', aura: 600, g: 0.6,
      colori: { corpo: '#d9d2c8', scuro: '#9b9186', pancia: '#eee8df', testa: '#d9d2c8', collo1: '#cfc6ba', collo2: '#b3a89a', becco: '#e0a53a', cera: '#e0a53a', occhio: '#ffb84a', zampe: '#e0a53a' }, vestiti: ['spartano', 'lame'] },
    { nome: 'Aquila del Maradona', col: 'l’Aquila del Maradona', fondo: '#0d5fae', frase: 'Stadio pieno. Fa le finte: guarda bene l’ala.', vita: 175, danno: 18, attesa: [0.6, 1.1], carica: 0.56, scoperto: 1.05, combo: 0.45, finta: 0.35, premio: 'cintura', aura: 1000, g: 0.75,
      colori: { corpo: '#54402f', scuro: '#33261b', pancia: '#7d624a', testa: '#fbfaf6', collo1: '#fbfaf6', collo2: '#d9d4c8', becco: '#f2b21f', cera: '#f2b21f', occhio: '#ffd23f', zampe: '#f2b21f', guanto: '#18a0e8', guantoScuro: '#0b5d8e' }, vestiti: ['cintura', 'guantoni'] },
  ];
  const guanto = (sx) => `<g ${sx ? '' : 'transform="translate(150 0) scale(-1 1)"'}><path d="M44 134h66l8 96H36Z" fill="#8d95a6"/><path d="M40 150h74" stroke="#1d2440" stroke-width="16"/><path d="M22 74C16 14 118-6 130 56C136 92 124 138 110 146H48C34 138 24 108 22 74Z" fill="#cfd5e0"/><path d="M112 66C142 52 150 92 128 112C118 120 106 112 106 98Z" fill="#dfe4ec" stroke="#8d95a6" stroke-width="4"/><path d="M40 44Q66 16 100 32" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/><path d="M36 92Q60 104 96 96" stroke="#8d95a6" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
  $('#guanto-sx').innerHTML = guanto(true); $('#guanto-dx').innerHTML = guanto(false);

  const campo = $('#ring-campo'), svg = $('#avversario'), scritta = $('#ring-scritta');
  let A = null, L = null, P = null, quale = 0;

  function tabellone() {
    $('#tabellone').innerHTML = LUI.map((l, i) => {
      const fatto = i < S.battuti, chiusa = i > S.battuti;
      return `<li class="sfida${chiusa ? ' chiusa' : ''}" style="--fondo:${l.fondo}"><svg aria-hidden="true"></svg><div><h2>${chiusa ? 'Prossimo sfidante' : l.nome}</h2><p>${chiusa ? 'Prima batti chi sta sopra.' : l.frase}</p>${chiusa ? '' : `<button data-sfida="${i}">${fatto ? 'Rivincita' : 'Combatti'}</button>${fatto ? '<span class="fatto">Battuto</span>' : ''}`}</div></li>`;
    }).join('');
    $$('.sfida', $('#tabellone')).forEach((el, i) => new Piccione($('svg', el), { g: LUI[i].g, vestiti: LUI[i].vestiti, colori: LUI[i].colori }));
  }
  $('#tabellone').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sfida]'); if (!b) return;
    if (S.carica < 20) { Suoni.suona('sbagliato'); avvisa('Filippo è scarico: portalo da Nonna Bar a prendere un caffè'); return; }
    inizia(+b.dataset.sfida);
  });

  function scrivi(t, ms) {
    scritta.textContent = t; if (t) riavvia(scritta, 'batte');
    clearTimeout(scrivi.t); if (ms) scrivi.t = setTimeout(() => { scritta.textContent = ''; }, ms);
  }
  const caricaSuper = () => { $$('#super i').forEach((x, i) => x.classList.toggle('si', i < P.energia)); $('#super').disabled = P.energia < 3; };
  const mostraVita = () => { $('#vita-io').style.transform = `scaleX(${Math.max(0, P.io) / 100})`; $('#vita-lui').style.transform = `scaleX(${Math.max(0, P.lui) / L.vita})`; };

  function inizia(i) {
    quale = i; L = LUI[i];
    S.carica -= 20; S.fame = Math.max(0, S.fame - 10); salva(); mostraStato();
    $('#ring').hidden = false; $('#ring').style.setProperty('--fondo', L.fondo);
    $('#nome-lui').textContent = L.nome;
    A = new Piccione(svg, { g: L.g, vestiti: L.vestiti, colori: L.colori }); A.guardia = L.vestiti.includes('guantoni') ? 118 : 40;
    vivi.ring = [A]; scena = 'ring'; aOgniFotogramma.ring = aggiorna;
    P = { fase: 'pausa', t: 0, io: 100, lui: L.vita, lato: 'S', schivo: '', schivoT: 0, pugnoT: 0, energia: 0, colpi: 0, angolo: false, serie: 0, fermo: 0, scossa: 0 };
    campo.className = 'ring-campo'; svg.style.opacity = 1; mostraVita(); caricaSuper(); guardia();
    const via = () => { chiudiFinestra?.(); scrivi('Fuori i secondi', 1000); setTimeout(() => { if (!P || P.fine) return; Suoni.suona('campana'); scrivi('Box!', 700); P.fase = 'attesa'; P.t = 1; }, 1100); };
    if (!S.sett.boxeVista) {
      const f = finestra('<h2>Come si combatte</h2><p>Quando l’avversario alza un’ala, schiva dalla parte opposta. Resta scoperto: riempilo di pugni. Tre schivate caricano il Colpo aura.</p><button class="piena" id="ok-boxe">Ho capito</button>', { chiudibile: false });
      $('#ok-boxe', f).onclick = () => { S.sett.boxeVista = true; salva(); via(); };
    } else via();
  }

  function guardia() { A.set({ tsx: A.guardia, tdx: A.guardia, tgs: 1, tgd: 1, tx: 0, ty: 0, tinc: 0, trosso: 0, testa: 0, tg: L.g }); A.imposta('neutro'); svg.style.zIndex = ''; }
  function inAttesa(breve) { P.fase = 'attesa'; P.t = breve ? 0.35 : caso(...L.attesa); P.serie = 0; guardia(); if (L.invisibile) svg.style.opacity = 0.2; }
  function alzaAla(lato) {
    const s = lato === 'S';
    A.set({ tsx: s ? 158 : 60, tdx: s ? 60 : 158, tgs: s ? 1.35 : 1, tgd: s ? 1 : 1.35, tx: s ? -16 : 16, ty: -8, tinc: s ? -7 : 7, sguardo: s ? -1 : 1 });
  }
  function caricaColpo(veloce) {
    P.fase = 'carica'; P.lato = Math.random() < 0.5 ? 'S' : 'D'; P.durata = P.t = L.carica * (veloce ? 0.72 : 1);
    P.finta = !veloce && Math.random() < L.finta; svg.style.opacity = L.invisibile ? 0.62 : 1;
    alzaAla(P.lato); A.imposta('offeso'); Suoni.suona('avviso');
  }
  function colpisce() {
    P.fase = 'colpo'; P.t = 0.13; svg.style.opacity = 1; svg.style.zIndex = 4;
    const s = P.lato === 'S';
    A.set({ tsx: s ? 32 : 40, tdx: s ? 40 : 32, tgs: s ? 2.2 : 1, tgd: s ? 1 : 2.2, tx: s ? 34 : -34, ty: 30, tinc: s ? 10 : -10 });
  }
  function esito() {
    const giusta = P.lato === 'S' ? 'D' : 'S';
    if (P.schivo === giusta) {
      Suoni.suona('schiva'); P.energia = Math.min(3, P.energia + 1); caricaSuper();
      if (P.serie < 1 && Math.random() < L.combo) { P.serie++; caricaColpo(true); return; }
      P.fase = 'scoperto'; P.t = L.scoperto; P.colpi = 0; guardia(); A.set({ tsx: 22, tdx: 22, ty: 16 }); A.imposta('spavento'); scrivi('Scoperto!', 500);
      return;
    }
    P.io -= L.danno; P.energia = Math.max(0, P.energia - 1); caricaSuper(); mostraVita(); Suoni.suona('pugno', true); botta(0.1, 1);
    $('#ring').classList.add('botta'); setTimeout(() => $('#ring').classList.remove('botta'), 130);
    if (P.io <= 0) return finito(false);
    if (P.io < 38 && !P.angolo) return angolo();
    inAttesa();
  }
  function botta(fermo, scossa) { P.fermo = fermo; P.scossa = Math.min(1, P.scossa + scossa); }

  function angolo() {
    P.angolo = true; P.fase = 'pausa'; guardia(); Suoni.suona('campana');
    const f = finestra('<svg class="grande" aria-hidden="true"></svg><h2>Nonna Bar ti vuole all’angolo</h2><p>«Bevi questo e torna là. E tieni alte le ali.»</p><button class="piena" id="caffe-ring">Caffè al volo (+35)</button>', { chiudibile: false });
    new Piccione($('svg', f), { g: 0.34, vestiti: ['nonnaBar', 'grembiule'], colori: NB.c });
    $('#caffe-ring', f).onclick = () => { chiudiFinestra(); Suoni.suona('gulp'); P.io = Math.min(100, P.io + 35); mostraVita(); scrivi('Box!', 700); inAttesa(); };
  }

  function colpito(danno, lato, forte) {
    P.lui -= danno; mostraVita(); Suoni.suona('pugno', forte || danno > 5);
    A.schiaccia(forte ? 1 : 0.35); A.m.inc += lato === 'S' ? 9 : -9; A.m.testa = lato === 'S' ? 14 : -14; A.m.rosso = 0.7; setTimeout(() => { if (A) A.m.testa = 0; }, 130);
    botta(forte ? 0.13 : 0.045, forte ? 1 : 0.4);
    if (P.lui <= 0) finito(true);
  }
  function mossa(m) {
    if (!P || P.fine || P.fase === 'pausa') return;
    if (m === 'super') {
      if (P.energia < 3 || P.fase === 'colpo') return;
      P.energia = 0; caricaSuper(); svg.style.opacity = 1; Suoni.suona('aura'); scrivi('Aura!', 700); anima('dx'); anima('sx');
      P.fase = 'scoperto'; P.t = 0.9; P.colpi = 0; guardia(); A.set({ tsx: 60, tdx: 60 }); A.imposta('spavento'); colpito(26, 'S', true); return;
    }
    if (m.startsWith('schiva')) {
      const da = m.slice(-1), cambio = P.fase === 'carica' && P.schivo && P.schivo !== da;   // contro le finte si può cambiare lato
      if (P.schivoT > 0 && !cambio) return;
      P.schivo = da; P.schivoT = 0.62; campo.classList.remove('via-sx', 'via-dx'); campo.classList.add(da === 'S' ? 'via-sx' : 'via-dx'); return;
    }
    if (P.pugnoT > 0 || P.schivo) return;
    const lato = m.slice(-1); P.pugnoT = 0.17; anima(lato === 'S' ? 'sx' : 'dx');
    if (P.fase === 'scoperto') { P.colpi++; colpito(7, lato); if (!P.fine && P.colpi >= 6) inAttesa(true); }
    else if (P.fase === 'carica') colpito(3, lato);
    else if (P.fase === 'attesa') { Suoni.suona('parata'); P.lui = Math.max(1, P.lui - 1); mostraVita(); A.schiaccia(0.12); if (Math.random() < 0.3) caricaColpo(); }
  }
  function anima(l) { const g = $('#guanto-' + l); g.classList.add('colpo'); setTimeout(() => g.classList.remove('colpo'), 95); }

  function aggiorna(dt) {
    if (!P) return;
    P.scossa = Math.max(0, P.scossa - dt * 3.2);
    const k = CALMO.matches ? 0 : P.scossa * P.scossa, t = performance.now() / 1000;
    campo.style.transform = k ? `translate(${(Math.sin(t * 71) * 13 * k).toFixed(1)}px, ${(Math.sin(t * 93) * 10 * k).toFixed(1)}px)` : '';
    if (P.fermo > 0) { P.fermo -= dt; return; }
    P.pugnoT -= dt;
    if (P.schivoT > 0 && !(P.schivo && (P.fase === 'carica' || P.fase === 'colpo'))) {   // chi schiva presto resta schivato fino al colpo
      P.schivoT -= dt;
      if (P.schivo && P.schivoT < 0.14) { P.schivo = ''; campo.classList.remove('via-sx', 'via-dx'); }
    }
    if (P.fase === 'pausa' || P.fine) return;
    P.t -= dt;
    if (P.fase === 'carica' && P.finta && P.t < P.durata * 0.62) { P.finta = false; P.lato = P.lato === 'S' ? 'D' : 'S'; P.t = P.durata * 0.85; alzaAla(P.lato); Suoni.suona('avviso'); }
    if (P.t > 0) return;
    if (P.fase === 'attesa') caricaColpo(); else if (P.fase === 'carica') colpisce(); else if (P.fase === 'colpo') esito(); else if (P.fase === 'scoperto') inAttesa();
  }

  function finito(vinto) {
    P.fine = true; svg.style.opacity = 1;
    if (vinto) { A.imposta('ko'); A.set({ tinc: 84, tx: -110, ty: -34, tsx: 60, tdx: 60 }); scrivi('KO!'); } else { scrivi('Sgonfiato'); A.imposta('gasato'); A.set({ tsx: 158, tdx: 158, tgs: 1, tgd: 1, ty: 0, tx: 0, tinc: 0 }); }
    setTimeout(() => Suoni.suona(vinto ? 'campana' : 'sgonfia'), 350);
    setTimeout(() => risultato(vinto), 1900);
  }
  function risultato(vinto) {
    const prima = vinto && quale === S.battuti, v = prima && VESTITI.find((x) => x.id === L.premio);
    const premio = vinto ? (prima ? L.aura : Math.round(L.aura * 0.35)) : 15;
    if (prima) { S.battuti++; prendi(L.premio); }
    S.umore = limita(S.umore + (vinto ? 12 : -4), 8, 100);
    const titolo = vinto ? (quale === 4 && prima ? 'Campione del Maradona!' : 'Hai battuto ' + L.col) : 'Filippo si è sgonfiato';
    const testo = vinto ? `${numero(premio)} di aura per Filippo.${v ? ` Nell’armadio c’è una cosa nuova: ${v.nome}.` : ''}` : `Stavolta ha vinto ${L.col}. Per il coraggio prendi ${premio} di aura.`;
    const f = finestra(`<svg class="grande" aria-hidden="true"></svg><h2>${titolo}</h2><p>${testo}</p>${v ? '<button class="piena gialla" id="metti">Indossa subito</button><button class="vuota" id="esci">Torna in palestra</button>' : '<button class="piena" id="esci">Torna in palestra</button>'}`, { chiudibile: false });
    const p = new Piccione($('svg', f), { g: vinto ? 0.85 : -0.1, vestiti: v ? [...S.indosso.filter((id) => !VESTITI.find((x) => x.id === id).slot.some((s) => v.slot.includes(s))), v.id] : S.indosso });
    p.imposta(vinto ? 'gasato' : 'triste'); if (vinto) p.set({ aura: 0.85, taura: 0.85 }); vivi.ring = [A, p];
    const esci = () => { chiudiFinestra(); chiudi(); if (premio) daiAura(premio); };
    $('#esci', f).onclick = esci;
    if (v) $('#metti', f).onclick = () => { indossa(v); S.visti.push(v.id); salva(); vestiDappertutto(); esci(); vaiA('casa'); setTimeout(() => filippoDice(pesca(FRASI.vai)), 600); };
    if (vinto) Suoni.suona('aura');
  }
  function chiudi() { P = null; A = null; vivi.ring = []; campo.style.transform = ''; scrivi(''); $('#ring').hidden = true; vaiA('palestra'); }

  $('#esci-ring').addEventListener('click', () => {
    if (!P || P.fine || P.fase === 'pausa') return;
    const prima = P.fase; P.fase = 'pausa';
    const f = finestra('<h2>Getti la spugna?</h2><p>L’incontro finisce qui e la carica spesa non torna.</p><button class="piena" id="resta">Continuo a combattere</button><button class="vuota" id="molla">Getto la spugna</button>', { chiudibile: false });
    $('#resta', f).onclick = () => { chiudiFinestra(); if (prima === 'scoperto') P.fase = prima; else inAttesa(); };
    $('#molla', f).onclick = () => { chiudiFinestra(); chiudi(); };
  });
  $$('[data-mossa]').forEach((b) => premi(b, () => mossa(b.dataset.mossa)));
  premi($('#super'), () => mossa('super'));
  document.addEventListener('keydown', (e) => {
    if (!P || e.repeat) return;
    const m = { ArrowLeft: 'schivaS', ArrowRight: 'schivaD', z: 'pugnoS', x: 'pugnoD', a: 'super' }[e.key];
    if (m) { e.preventDefault(); mossa(m); }
  });

  return { tabellone, LUI, get P() { return P; } };
})();
