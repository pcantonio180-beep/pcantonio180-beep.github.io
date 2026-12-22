/* La casa dei genitori, la storia di come è nato e com'è fatto. */
'use strict';

const Famiglia = (() => {
  const MAMMA = { g: 0.4, colori: CHI.mamma.colori, sempre: ['fiore', 'perle'] };
  const PAPA = { g: 0.62, colori: CHI.papa.colori, sempre: ['baffi', 'sopracciglia', 'cravatta'] };
  const M = new Piccione($('#mamma'), MAMMA), B = new Piccione($('#papa'), PAPA), IOF = new Piccione($('#figlio'), { g: 0.2, vestiti: S.indosso });
  vivi.famiglia.push(M, B, IOF);
  const oggi = () => new Date().toDateString();
  const mammaDice = (t) => { const n = $('#dice-famiglia'); n.classList.remove('papa'); dici('#dice-famiglia', t, M); Suoni.parla(t, { tono: 1.3, velocita: 1, gola: 1.12 }); };
  const papaDice = (t) => { const n = $('#dice-famiglia'); n.classList.add('papa'); dici('#dice-famiglia', t, B); Suoni.parla(t, { tono: 0.55, velocita: 0.95, gola: 0.72 }); };

  let occupati = false;
  function fermi() { M.set({ tsx: 10, tdx: 10, tx: 0, tgx: 0.5, tinc: 0 }); B.set({ tsx: 10, tdx: 10, tx: 0, tgx: -0.5, tg: 0.62, tinc: 0 }); IOF.set({ tx: 0, tsx: 10, tdx: 10, tg: gonfioBase(), taura: 0, tinc: 0, tgx: 0, apri: 0 }); IOF.imposta('felice'); M.imposta('felice'); B.imposta('neutro'); occupati = false; }
  function dopo(ms) { setTimeout(() => { if (scena === 'famiglia') fermi(); else occupati = false; }, ms); }

  const FAI = {
    abbraccio() {
      const primo = S.famiglia.abbraccio !== oggi();
      IOF.set({ tx: -70, tinc: -7, tsx: 70, tdx: 30, tg: 0.5 }); M.set({ tx: 60, tinc: 7, tsx: 40, tdx: 96 }); IOF.imposta('sonno'); M.imposta('sonno');
      Suoni.suona('abbraccio'); spruzza($('#figlio'), 'cuore', 9);
      mammaDice(pesca(primo ? FRASI_MAMMA.abbraccio : FRASI_MAMMA.ancora));
      S.umore = limita(S.umore + (primo ? 25 : 4), 0, 100);
      if (primo) { S.famiglia.abbraccio = oggi(); S.famiglia.abbracci++; daiAura(30); if (S.famiglia.abbracci >= 3 && prendi('sciarpa')) avvisa('Mamma ti ha fatto una sciarpa: è nell’armadio'); } else { salva(); mostraStato(); }
      dopo(2600);
    },
    parmigiana() {
      if (S.famiglia.parmigiana === oggi()) { mammaDice('È finita. Torna domani, che la rifaccio.'); return dopo(300); }
      if (S.fame > 122) { IOF.imposta('spavento'); mammaDice('Come sarebbe che sei pieno?'); return dopo(1500); }
      S.famiglia.parmigiana = oggi(); IOF.imposta('felice');
      [0, 380, 760].forEach((q, i) => setTimeout(() => { IOF.set({ apri: i % 2 ? 0.2 : 1 }); IOF.schiaccia(0.3); Suoni.suona('morso'); spruzza($('#figlio'), 'briciola', 5); }, q));
      S.fame = limita(S.fame + 45, 0, 130); S.umore = limita(S.umore + 12, 0, 100); salva(); mostraStato();
      setTimeout(() => { Suoni.suona('gulp'); IOF.set({ tg: 0.75, apri: 0 }); mammaDice(pesca(FRASI_MAMMA.parmigiana)); }, 1150); dopo(3200);
    },
    consiglio() {
      B.set({ tg: 0.95, tsx: 40, tdx: 40 }); B.imposta('gasato'); IOF.set({ tg: 0.55, tgx: 1 }); IOF.imposta('gasato');
      if (S.famiglia.consiglio === oggi()) papaDice(pesca(FRASI_PAPA.ancora));
      else { S.famiglia.consiglio = oggi(); papaDice(FRASI_PAPA.consigli[(giornoN() + (CHI.id === 'peter' ? 4 : 0)) % FRASI_PAPA.consigli.length]); setTimeout(() => { Suoni.suona('soldi'); daiAura(50); }, 900); }
      dopo(3400);
    },
  };
  $('#azioni-famiglia').addEventListener('click', (e) => {
    const k = e.target.closest('[data-fai]')?.dataset.fai; if (!k || occupati) return;
    if (k === 'storia') return storia(); if (k === 'corpo') return corpo();
    occupati = true; FAI[k](); disegna();
  });

  function disegna() {
    const v = (k) => S.famiglia[k] === oggi();
    $('#azioni-famiglia').innerHTML = [
      ['abbraccio', 'Abbraccia la mamma', v('abbraccio') ? 'Oggi già fatto. Fallo ancora.' : 'Umore +25'],
      ['parmigiana', 'Mangia la parmigiana', v('parmigiana') ? 'Torna domani' : 'Una volta al giorno, gratis'],
      ['consiglio', 'Senti papà', v('consiglio') ? 'Un consiglio al giorno' : 'Consiglio e paghetta: +50 aura'],
    ].map(([k, n, d]) => `<button class="azione${v(k) ? ' fatta' : ''}" data-fai="${k}"><b>${n}</b><small>${d}</small></button>`).join('')
      + `<button class="azione larga storia" data-fai="storia"><b>Come è nato ${CHI.nome}</b><small>${S.famiglia.storia ? 'Rileggi la storia' : 'Otto pagine e un uovo'}</small></button><button class="azione larga corpo" data-fai="corpo"><b>Com’è fatto ${CHI.nome}</b><small>${S.famiglia.corpo.length}/${ANATOMIA.length} pezzi scoperti</small></button>`;
  }
  function entra() {
    fermi(); IOF.vesti(S.indosso); disegna();
    setTimeout(() => { if (scena !== 'famiglia') return; if (Math.random() < 0.6) mammaDice(pesca(FRASI_MAMMA.arrivo)); else papaDice(pesca(FRASI_PAPA.arrivo)); }, 300);
  }

  /* ---------- la storia, a pagine ---------- */
  const nido = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-84-14Q0 16 84-14Q74 34 0 38T-84-14Z" fill="#8a5f34"/><path d="M-90-8Q-40 14 10 6T92-12M-80 8Q-20 30 40 18T84 2M-66 22Q0 40 66 18M-94-18l22 12M94-22l-24 14M-30 34l-14 10M40 30l16 10" stroke="#b98549" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  const mareVesuvio = (c1, c2, m) => `<rect width="390" height="330" fill="${c1}"/><rect y="120" width="390" height="100" fill="${c2}"/><path d="M40 206Q120 190 156 134Q166 122 176 134Q186 122 198 136Q250 196 350 206Z" fill="${m}"/><rect y="200" width="390" height="60" fill="#3f7fb8"/><path d="M20 222h50M130 236h60M260 220h54M320 242h40" stroke="#9fd0f0" stroke-width="4" stroke-linecap="round"/>`;
  const insegna = '<path d="M60 232H330V330H60Z" fill="#c9573f"/><rect x="82" y="236" width="226" height="74" rx="16" fill="#7d1a12"/><text x="195" y="288" text-anchor="middle" font-size="42" fill="#ffd23f" ' + FONT_SVG + '>Nonna Bar</text>';
  const SCENE = {
    lungomare: { bg: () => mareVesuvio('#ff9f7a', '#ffd9a8', '#7a5488') + '<circle cx="318" cy="66" r="26" fill="#fff0c0"/><rect y="256" width="390" height="74" fill="#d9cdb8"/><path d="M0 250H390" stroke="#f3ece0" stroke-width="14"/><path d="M20 256V300M85 256V300M150 256V300M215 256V300M280 256V300M345 256V300" stroke="#b9ab93" stroke-width="9"/>',
      chi: [['papa', 24, 46, { tg: 0.98, tgx: 1 }, 'gasato'], ['mamma', 74, 36, { tvola: 0, tgx: -0.7 }, 'neutro']], poi: (a) => { a[0].set({ tg: 1.05, taura: 0.4 }); a[0].schiaccia(0.4); setTimeout(() => a[1].parla(700), 700); } },
    nido: { bg: () => `<rect width="390" height="330" fill="#7fc0ea"/><path d="M40 60a18 18 0 0 1 30-13a24 24 0 0 1 44 7a14 14 0 0 1 4 27H44a14 14 0 0 1-4-21Z" fill="#fff" opacity=".9"/>${insegna}${nido(195, 214, 1.5)}`, avanti: () => nido(195, 218, 1.5),
      chi: [['papa', 33, 38, { tgx: 1 }, 'felice', 24], ['mamma', 67, 34, { tgx: -1 }, 'felice', 24]], poi: (a) => { Suoni.suona('cuore'); spruzza(a[0].svg, 'cuore', 6); } },
    cova: { bg: () => `<rect width="390" height="330" fill="#131a3d"/><circle cx="66" cy="64" r="28" fill="#f3f1e4"/><circle cx="78" cy="56" r="24" fill="#131a3d"/>${Array.from({ length: 18 }, (_, i) => `<circle cx="${(i * 71) % 390}" cy="${(i * 43) % 170}" r="${1 + (i % 3) * 0.6}" fill="#fff"/>`).join('')}${insegna}${nido(195, 214, 1.5)}<ellipse cx="236" cy="196" rx="20" ry="26" fill="#fff6e4"/>`, avanti: () => nido(195, 218, 1.5),
      chi: [['mamma', 46, 40, { tg: 0.7 }, 'sonno', 22], ['papa', 86, 30, { tgx: -0.8 }, 'offeso', 24]], poi: (a) => { zzz(a[0].svg); } },
    uovo: { bg: () => `<rect width="390" height="330" fill="#ffd9a8"/><circle cx="195" cy="150" r="150" fill="#ffe9c8"/>${nido(195, 262, 2)}<g id="uovo-storia" style="transform-origin:195px 250px"><path d="M195 74C236 74 262 150 262 190A67 67 0 0 1 128 190C128 150 154 74 195 74Z" fill="#fff6e4"/><path d="M156 120Q168 94 188 88" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/><g fill="#e8d3b0"><circle cx="226" cy="150" r="6"/><circle cx="168" cy="204" r="5"/><circle cx="214" cy="222" r="7"/></g><path id="crepa1" d="M150 158l18-12 12 16 16-14" stroke="#7d5a34" stroke-width="4" fill="none" stroke-linejoin="round" opacity="0"/><path id="crepa2" d="M196 148l14 18 18-16 20 12M180 162l-6 22 14 10" stroke="#7d5a34" stroke-width="4" fill="none" stroke-linejoin="round" opacity="0"/></g>${nido(195, 272, 2)}`, chi: [] },
    pulcino: { bg: () => `<rect width="390" height="330" fill="#a9dcf5"/><circle cx="330" cy="58" r="28" fill="#fff3c4"/>${insegna}${nido(195, 214, 1.7)}<path d="M150 214q-10-26 6-34l8 14 10-16 6 20Z" fill="#fff6e4"/><path d="M212 216q-4-22 10-26l6 12 12-10 2 26Z" fill="#fff6e4"/>`, avanti: () => nido(195, 220, 1.7),
      chi: [['piccolo', 50, 27, { tg: -0.1 }, 'spavento', 30], ['mamma', 17, 36, { tgx: 1, tgy: 0.6 }, 'felice', 27], ['papa', 83, 39, { tgx: -1, tgy: 0.6 }, 'neutro', 26]], poi: (a) => { Suoni.suona('pio'); a[0].salta(300); a[0].parla(900); } },
    panino: { bg: () => `<rect width="390" height="330" fill="#f6c65b"/><path d="M0 0H390V34H0Z" fill="#fff"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${i * 52} 0h26v34a13 13 0 0 1-26 0Z" fill="#d3372c"/>`).join('')}<rect y="262" width="390" height="68" fill="#7d3b1e"/><rect y="252" width="390" height="14" fill="#f3efe7"/><g transform="translate(168 196) scale(1.4)">${CIBI.find((c) => c.id === 'panino1').svg}</g>`,
      chi: [['nonna', 24, 46, { tdx: 80, tgx: 0.8 }, 'felice', 12], ['piccolo', 78, 30, { tg: 0.4, tgx: -0.9 }, 'felice', 17]], poi: (a) => { [0, 420, 840].forEach((q) => setTimeout(() => { if (!a[1].svg.isConnected) return; Suoni.suona('morso', 1); a[1].schiaccia(0.4); a[1].set({ tg: 0.45 + q / 1700 }); spruzza(a[1].svg, 'briciola', 4); }, q + 300)); } },
    cattedra: { bg: () => `<rect width="390" height="330" fill="#d9c9a8"/><rect x="20" y="16" width="350" height="150" rx="6" fill="#1f5a4a" stroke="#a9713f" stroke-width="10"/><text x="195" y="74" text-anchor="middle" font-size="25" fill="#dff3ea" ${FONT_SVG}>+1000 aura</text><path d="M60 130l26-44 12 12 12-14 30 46" stroke="#dff3ea" stroke-width="4" fill="none" opacity=".6"/><rect y="250" width="390" height="80" fill="#b98f5a"/>`,
      avanti: () => [40, 118, 272, 350].map((x, i) => `<g fill="${['#4f5a7a', '#6b4a5f', '#3f6b5f', '#7a6040'][i]}"><circle cx="${x}" cy="292" r="24"/><path d="M${x - 40} 340q40-50 80 0Z"/></g>`).join(''),
      chi: [['prof', 19, 34, { tgx: 0.9 }, 'spavento', 22], ['grande', 60, 52, { tg: -0.1, tgx: -0.4 }, 'spavento', 13]], poi: (a) => { setTimeout(() => { if (!a[1].svg.isConnected) return; a[1].imposta('gasato'); a[1].set({ tg: 1.05, taura: 1, tsx: 110, tdx: 110 }); Suoni.suona('aura'); setTimeout(() => Suoni.suona('applauso'), 600); }, 1500); } },
    pacco: { bg: () => '<rect width="390" height="330" fill="#17896c"/><circle cx="195" cy="176" r="150" fill="#1c9c7b"/>', avanti: () => '<path d="M70 210H320V330H70Z" fill="#d9a15c"/><path d="M70 210H320V230H70Z" fill="#b97f3e"/><path d="M70 212L24 180L60 168L98 210ZM320 212L366 180L330 168L292 210Z" fill="#e8b571"/><g fill="#5b3a17"><circle cx="112" cy="266" r="8"/><circle cx="136" cy="286" r="8"/><circle cx="110" cy="304" r="8"/><circle cx="280" cy="266" r="8"/><circle cx="254" cy="286" r="8"/></g><path d="M178 210h34v120h-34Z" fill="#ff5a4e"/>',
      chi: [['grande', 50, 58, { tg: 0.4 }, 'felice', 24]], poi: (a) => { a[0].salta(460); a[0].parla(700); Suoni.suona('tuba'); } },
    amici: { bg: () => mareVesuvio('#7fc0ea', '#d2efff', '#6f86b8') + '<rect y="256" width="390" height="74" fill="#e9e4da"/><rect y="256" width="390" height="12" fill="#fff"/>',
      chi: [['amico', 27, 46, { tgx: 0.8, tg: 0.5 }, 'felice'], ['grande', 73, 46, { tgx: -0.8, tg: 0.5 }, 'felice']], poi: (a) => { setTimeout(() => { a[0].set({ tx: 60, tg: 0.9 }); a[1].set({ tx: -60, tg: 0.9 }); Suoni.suona('gonfia', 8); setTimeout(() => { a[0].set({ tx: 0, tg: 0.5 }); a[1].set({ tx: 0, tg: 0.5 }); Suoni.suona('risata'); }, 500); }, 700); } },
  };
  const ATTORE = {
    papa: () => PAPA, mamma: () => MAMMA, piccolo: () => ({ g: -0.1, colori: { ...COLORI_FILIPPO, ...IO.colori, ...CHI.piccolo }, ciuffo: IO.ciuffo }), grande: () => ({ g: 0.3 }),
    nonna: () => ({ g: 0.34, vestiti: ['nonnaBar', 'grembiule'], colori: NB.c }), prof: () => ({ g: 0.16, vestiti: ['nonnaScienze', 'camice'], colori: NS2.c }), amico: () => ({ ...PICCIONI[CHI.amico], g: 0.3, colori: { ...COLORI_FILIPPO, ...PICCIONI[CHI.amico].colori } }),
  };
  function zzz(el) { for (let i = 0; i < 4; i++) setTimeout(() => el.isConnected && spruzza(el, 'zeta', 1), i * 900); }

  function storia() {
    let i = 0, prima = scena; scena = 'racconto'; $('#racconto').hidden = false;
    const chiudi = () => { $('#racconto').hidden = true; $('#racconto').innerHTML = ''; vivi.racconto = []; window.speechSynthesis?.cancel(); scena = prima; if (prima === 'famiglia') { fermi(); disegna(); } };
    const pagina = () => {
      const p = CHI.storia[i], sc = SCENE[p.scena], ultima = i === CHI.storia.length - 1;
      $('#racconto').innerHTML = `<div class="palco"><svg class="fondale" viewBox="0 0 390 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${sc.bg()}</svg>${sc.chi.map(([, x, w, , , su = 3]) => `<svg class="attore" style="left:${x}%;width:${w}%;bottom:${su}%" aria-hidden="true"></svg>`).join('')}${sc.avanti ? `<svg class="fondale" viewBox="0 0 390 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${sc.avanti()}</svg>` : ''}${p.scena === 'uovo' ? '<button class="tocca-uovo" aria-label="Tocca l’uovo"></button>' : ''}<button class="tondo chiudi-storia" aria-label="Chiudi la storia"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
        <div class="pagina-storia"><div class="passi" aria-label="Pagina ${i + 1} di ${CHI.storia.length}">${CHI.storia.map((_, k) => `<i class="${k < i ? 'si' : k === i ? 'ora' : ''}"></i>`).join('')}</div><p class="testo-storia" aria-live="polite">${p.testo}</p><div class="due"><button class="vuota" id="indietro" ${i ? '' : 'disabled'}>Indietro</button><button class="piena" id="gira">${ultima ? 'Fine' : 'Avanti'}</button></div></div>`;
      const a = sc.chi.map(([chi, , , set, um], k) => { const x = new Piccione($$('.attore', $('#racconto'))[k], ATTORE[chi]()); x.set(set); if (set.tg != null) x.m.g = set.tg; x.imposta(um); return x; });
      vivi.racconto = a; Suoni.suona('tocco'); setTimeout(() => a[0]?.svg.isConnected && sc.poi?.(a), 350); Suoni.parla(p.testo, { tono: 1, velocita: 1, gola: 0.9 });
      if (p.scena === 'uovo') uovo(p);
      $('.chiudi-storia', $('#racconto')).onclick = chiudi;
      $('#indietro').onclick = () => { i--; pagina(); };
      $('#gira').onclick = () => {
        if (!ultima) { i++; pagina(); return; }
        chiudi(); if (!S.famiglia.storia) { S.famiglia.storia = true; daiAura(120); avvisa('Adesso sai tutto di lui'); } disegna();
      };
      $('#gira').focus({ preventScroll: true });
    };
    pagina();
  }
  function uovo(p) {
    let colpi = 0; const u = $('#uovo-storia'), avanti = $('#gira');
    $('.tocca-uovo', $('#racconto')).onclick = () => {
      if (colpi > 2) return; colpi++; Suoni.suona('uovo');
      if (!CALMO.matches) u.animate([{ transform: 'none' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'scale(1.05,.95)' }, { transform: 'none' }], { duration: 380 });
      if (colpi === 1) $('#crepa1').setAttribute('opacity', 1);
      if (colpi === 2) $('#crepa2').setAttribute('opacity', 1);
      if (colpi === 3) { $('.testo-storia', $('#racconto')).textContent = p.dopo; Suoni.suona('pio'); setTimeout(() => Suoni.parla(p.dopo, { tono: 1, velocita: 1 }), 400); riavvia(avanti, 'pronta'); }
    };
  }

  /* ---------- com'è fatto ---------- */
  function corpo() {
    const f = finestra(`<h2>Com’è fatto ${CHI.nome}</h2><div class="tavola"><svg id="modello" aria-hidden="true"></svg>${ANATOMIA.map((a) => `<button class="punto${S.famiglia.corpo.includes(a.id) ? ' visto' : ''}" style="left:${a.x / 4}%;top:${a.y / 4.4}%" data-pezzo="${a.id}" aria-label="${a.nome}"></button>`).join('')}</div><div class="spiega" aria-live="polite"><b>Tocca un puntino</b><p>Ce ne sono ${ANATOMIA.length}.</p></div><button class="vuota" data-chiudi>Chiudi</button>`);
    f.classList.add('anatomia');
    const p = new Piccione($('#modello', f), { g: 0.45 }); p.imposta('felice'); vivi.finestra = [p];
    const MOSSE = { bussola: () => p.set({ tinc: 10 }), occhi: () => { p.imposta('spavento'); p.set({ tgx: 1 }); }, becco: () => { p.set({ tbec: 1 }); setTimeout(() => p.set({ tbec: 0 }), 260); }, collo: () => p.set({ testa: 14 }), petto: () => { p.set({ tg: 1.05 }); p.imposta('gasato'); Suoni.suona('gonfia', 10); }, ali: () => { p.set({ tvola: 1, ty: -34 }); Suoni.suona('ala', 6); }, zampe: () => p.set({ tcam: 1 }), coda: () => p.salta(420) };
    $$('.punto', f).forEach((b) => b.addEventListener('click', () => {
      const a = ANATOMIA.find((x) => x.id === b.dataset.pezzo);
      p.set({ tg: 0.45, tinc: 0, tgx: 0, tvola: 0, ty: 0, tcam: 0, testa: 0 }); p.imposta('felice'); Suoni.suona('tocco'); MOSSE[a.id]();
      setTimeout(() => p.set({ tg: 0.45, tinc: 0, tgx: 0, tvola: 0, ty: 0, tcam: 0, testa: 0 }), 1500);
      $$('.punto', f).forEach((x) => x.classList.toggle('ora', x === b)); b.classList.add('visto');
      $('.spiega', f).innerHTML = `<b>${a.nome}</b><p>${a.t}</p>`;
      if (!S.famiglia.corpo.includes(a.id)) { S.famiglia.corpo.push(a.id); salva(); if (S.famiglia.corpo.length === ANATOMIA.length) { daiAura(80); avvisa('Lo conosci pezzo per pezzo'); } }
      if (scena === 'famiglia') disegna();
    }));
  }

  return { entra, storia, corpo, MAMMA, PAPA, SCENE };
})();
