/* La sala biliardo: tabellone degli avversari, tavolo disegnato e comandi. Le regole stanno in biliardo-fisica.js. */
'use strict';

const Biliardo = (() => {
  const { Tavolo, pensa, di, L, H, R, BUCHE, PASSO } = Fisica;
  const amicoDi = (id) => AMICI.find((a) => a.id === id);
  const AVV = [
    { id: 'gennarino', fondo: '#1d6ba3', frase: 'Arriva appena alla sponda.', errore: 0.085, testa: 0, aura: 80, premio: 'gilet', dice: ['È entrata? È entrata!', 'Uffa.', 'Ho chiuso gli occhi.'] },
    { id: 'pina', fondo: '#7a4a9c', frase: 'Commenta ogni tiro, soprattutto i tuoi.', errore: 0.06, testa: 0, aura: 140, dice: ['Visto? E tengo pure le perle.', 'C’era corrente.', 'Mah.'] },
    { id: 'ciro', fondo: '#9c6a2a', frase: 'Gioca con le ali infarinate.', errore: 0.044, testa: 1, aura: 200, dice: ['Sfornata!', 'Cruda.', 'Troppo lievito.'] },
    { id: 'salsedine', fondo: '#1f5f8f', frase: 'Usa le sponde come il porto: ci sbatte.', errore: 0.034, testa: 1, aura: 280, dice: ['In porto!', 'Vento contrario.', 'Uomo a mare.'] },
    { id: 'tubo', fondo: '#4a2f8f', frase: 'Tira a tempo. Ha buon tempo.', errore: 0.025, testa: 2, aura: 360, dice: ['Drop!', 'Fuori tempo.', 'Rewind.'] },
    { id: 'toto', fondo: '#2f6b45', frase: 'Dice che non perde dal 1998.', errore: 0.019, testa: 3, aura: 480, dice: ['Come nel 1998.', 'La palla era storta.', 'Interessante.'] },
    { id: 'papa', fondo: '#7d2417', frase: 'Ti ha insegnato tutto. Quasi.', errore: 0.014, testa: 4, aura: 700, premio: 'baffi', dice: ['Si fa così.', 'L’ho fatto apposta.', 'Il petto, figlio mio.'] },
  ].map((a) => (a.id === 'papa' ? { ...a, nome: CHI.papa.nome, voce: 0.55, gola: 0.72, pic: { ...Famiglia.PAPA } } : (() => { const x = amicoDi(a.id); return { ...a, nome: x.nome, voce: x.voce, gola: x.gola, pic: { g: x.g, colori: x.colori, sempre: x.sempre } }; })()));
  const AMICO = { id: 'amico', nome: CHI.nomeAmico, fondo: '#17896c', frase: `Qui lo muove il computer: ${CHI.padroneAmico} non sa niente.`, errore: 0.03, testa: 2, aura: 150, voce: 1.6, gola: 1, dice: ['Fra, hai visto?', 'Quella non conta.', 'Rifacciamo.'], get pic() { return { ...PICCIONI[CHI.amico], colori: { ...COLORI_FILIPPO, ...PICCIONI[CHI.amico].colori }, sempre: S.amico?.vestiti || [], g: 0.4 }; } };

  function tabellone() {
    const riga = (l, i) => {
      const libero = i < 0 || i <= S.biliardo.battuti, fatto = i >= 0 && i < S.biliardo.battuti;
      return `<li class="sfida${libero ? '' : ' chiusa'}" style="--fondo:${l.fondo}"><svg aria-hidden="true"></svg><div><h2>${libero ? l.nome : 'Prossimo sfidante'}</h2><p>${libero ? l.frase : 'Prima batti chi sta sopra.'}</p>${libero ? `<button data-gioca="${i}">${fatto ? 'Rivincita' : 'Gioca'}</button>${fatto ? '<span class="fatto">Battuto</span>' : ''}` : ''}</div></li>`;
    };
    $('#lista-biliardo').innerHTML = AVV.map(riga).join('') + riga(AMICO, -1);
    $$('.sfida', $('#lista-biliardo')).forEach((el, i) => new Piccione($('svg', el), (AVV[i] || AMICO).pic));
  }
  $('#lista-biliardo').addEventListener('click', (e) => { const b = e.target.closest('[data-gioca]'); if (b) sfida(+b.dataset.gioca); });
  function sfida(i) {
    if (S.carica < 10) { Suoni.suona('sbagliato'); avvisa(`${CHI.nome} è scarico: un caffè da Nonna Bar e torna`); return; }
    inizia(i);
  }

  /* ---------- partita ---------- */
  const box = $('#tavolo'), tela = $('#panno'), cx = tela.getContext('2d'), BORDO = 8;
  let T = null, P = null, k = 1, dpr = 1, io = null, lui = null, resto = 0;

  function misura() {
    const c = tela.parentElement.getBoundingClientRect(); if (!c.width) return;
    k = Math.min((c.width - 2) / (L + BORDO * 2), (c.height - 2) / (H + BORDO * 2)); dpr = Math.min(3, window.devicePixelRatio || 1);
    tela.width = Math.round((L + BORDO * 2) * k * dpr); tela.height = Math.round((H + BORDO * 2) * k * dpr);
    tela.style.width = (L + BORDO * 2) * k + 'px'; tela.style.height = (H + BORDO * 2) * k + 'px';
  }
  window.addEventListener('resize', () => { if (P) misura(); });

  function inizia(i) {
    const A = i < 0 ? AMICO : AVV[i];
    S.carica -= 10; salva(); mostraStato();
    box.hidden = false; box.style.setProperty('--fondo', A.fondo);
    T = new Tavolo(); for (const b of T.b) b.p = b.id ? [0.25, -0.2, 0.95] : [0, 0, 1];
    P = { i, A, turno: 'A', fase: 'mira', ang: -Math.PI / 2, forza: 0, t: 0, colpi: 0, suoni: 0 };
    io = new Piccione($('#bil-io'), { g: 0.35, vestiti: S.indosso }); lui = new Piccione($('#bil-lui'), A.pic);
    io.set({ tgx: 0.6 }); lui.set({ tgx: -0.6 }); vivi.tavolo = [io, lui]; scena = 'tavolo'; aOgniFotogramma.tavolo = giro;
    $('#bil-nome-io').textContent = CHI.nome; $('#bil-nome-lui').textContent = A.nome;
    misura(); punti(); Suoni.ambiente('biliardo'); Suoni.musica(S.sett.musica, 'sala');
    const via = () => { scrivi('Apri tu', 1500); turno('A'); };
    if (!S.biliardo.visto) {
      P.fase = 'pausa';
      const f = finestra(`<h2>Come si gioca</h2><p>Le rosse sono di ${CHI.nome}, le blu dell’altro. Trascina il dito sul tavolo per mirare, poi tira giù la stecca a destra e lascia. Metti in buca le tue quattro e alla fine la nera. Se la nera entra prima, hai perso.</p><button class="piena" data-chiudi id="ok-bil">Ho capito</button>`, { chiudibile: false });
      $('#ok-bil', f).addEventListener('click', () => { S.biliardo.visto = true; salva(); via(); });
    } else via();
  }
  function scrivi(t, ms = 1200) { const s = $('#bil-scritta'); s.textContent = t; if (t) riavvia(s, 'batte'); clearTimeout(scrivi.t); scrivi.t = setTimeout(() => { s.textContent = ''; }, ms); }
  function punti() {
    for (const [c, el] of [['A', '#bil-palle-io'], ['B', '#bil-palle-lui']]) { const n = T.restano(c); $(el).innerHTML = n ? Array.from({ length: 4 }, (_, i) => `<i class="${c}${i < n ? '' : ' via'}"></i>`).join('') : '<i class="N"></i>'; }
  }
  function turno(c) {
    P.turno = c; P.fase = c === 'A' ? 'mira' : 'pensa'; P.t = c === 'A' ? 0 : 0.7; P.forza = 0;
    $('#bil-testa').dataset.turno = c; $('#forza').classList.toggle('spenta', c !== 'A'); mostraForza();
    (c === 'A' ? io : lui).schiaccia(-0.2);
    if (c === 'A') { const mie = T.b.filter((b) => b.su && (T.restano('A') ? di(b.id) === 'A' : b.id === 9)), w = T.bianca; mie.sort((p, q) => Math.hypot(p.x - w.x, p.y - w.y) - Math.hypot(q.x - w.x, q.y - w.y)); if (mie[0] && P.colpi) P.ang = Math.atan2(mie[0].y - w.y, mie[0].x - w.x); }
  }
  function tira(ang, forza) {
    P.fase = 'corsa'; P.colpi++; P.suoni = 0; T.tira(ang, forza); Suoni.suona('stecca', forza); P.forza = 0; mostraForza();
  }

  function giro(dt) {
    if (!P || P.fase === 'pausa') return;
    if (P.fase === 'corsa') {
      resto += dt; let n = 0;
      while (resto >= PASSO && n++ < 16) {
        for (const b of T.b) if (b.su && (b.vx || b.vy)) rotola(b, PASSO);
        T.passo(); resto -= PASSO;
      }
      if (n > 15) resto = 0;
      const s = T.colpo.suoni; for (let c = 0; P.suoni < s.length && c < 3; P.suoni++, c++) Suoni.suona(s[P.suoni][0], Math.min(1, s[P.suoni][1])); P.suoni = s.length;
      for (const b of T.b) if (!b.su && b.buca && b.scala !== 0) { b.scala = Math.max(0, (b.scala ?? 1) - dt * 5); }
      if (T.fermo()) finito();
    } else if (P.fase === 'pensa') {
      P.t -= dt; if (P.t < 0) { const x = pensa(T, 'B', P.A); P.scelta = x; P.angDa = P.ang; P.fase = 'punta'; P.t = 0; }
    } else if (P.fase === 'punta') {
      P.t += dt / 0.75; const e = 1 - Math.pow(1 - Math.min(1, P.t), 3); let d = P.scelta.ang - P.angDa; d = Math.atan2(Math.sin(d), Math.cos(d)); P.ang = P.angDa + d * e;
      if (P.t > 1.1) P.forza = Math.min(P.scelta.forza, (P.t - 1.1) * 1.4);
      if (P.t > 1.1 && P.forza >= P.scelta.forza) tira(P.scelta.ang, P.scelta.forza);
    }
    dipingi();
  }
  /* la macchia bianca gira con la biglia: si vede che rotola */
  function rotola(b, dt) {
    const v = Math.hypot(b.vx, b.vy); if (v < 0.1 || !b.p) return;
    const a = v * dt / R, ux = -b.vy / v, uy = b.vx / v, [x, y, z] = b.p, c = Math.cos(a), s = Math.sin(a), d = (ux * x + uy * y) * (1 - c);
    b.p = [x * c + uy * z * s + ux * d, y * c - ux * z * s + uy * d, z * c + (ux * y - uy * x) * s];
  }

  function finito() {
    const chi = P.turno, g = T.giudica(chi), mio = chi === 'A', lei = mio ? io : lui;
    for (const b of T.b) if (b.su) b.scala = 1;
    punti();
    if (g.fine) return fine(g);
    if (g.fallo) { scrivi(g.vuoto ? 'A vuoto!' : 'Bianca in buca!'); lei.imposta('triste'); Suoni.suona('sbagliato'); }
    else if (g.mie) { scrivi(g.mie > 1 ? 'Doppietta!' : mio ? 'Buca!' : ''); lei.imposta('gasato'); lei.salta(380); lei.set({ tg: 0.85 }); setTimeout(() => lei.set({ tg: 0.4 }), 900); if (mio) Suoni.suona('giusto'); }
    else if (g.sue) { scrivi(mio ? 'Era sua!' : 'Grazie!'); }
    if (!mio && (g.mie || g.fallo || Math.random() < 0.3)) { const t = P.A.dice[g.mie ? 0 : g.fallo ? 1 : 2]; dici('#dice-tavolo', t, lui, 1700); Suoni.parla(t, { tono: P.A.voce, velocita: 1.05, gola: P.A.gola }); }
    setTimeout(() => { io.imposta('neutro'); lui.imposta('neutro'); }, 1500);
    turno(g.tocca);
  }
  function fine(g) {
    P.fase = 'pausa'; const vinto = g.vince === 'A', A = P.A, prima = vinto && P.i === S.biliardo.battuti;
    S.biliardo[vinto ? 'vinte' : 'perse']++; if (prima) S.biliardo.battuti++;
    const premio = vinto ? (prima || P.i < 0 ? A.aura : Math.round(A.aura * 0.35)) : 10, nuovo = prima && A.premio && prendi(A.premio) ? VESTITI.find((v) => v.id === A.premio) : null;
    S.umore = limita(S.umore + (vinto ? 10 : -3), 8, 100); salva();
    (vinto ? io : lui).imposta('gasato'); (vinto ? io : lui).set({ tg: 0.95, taura: 0.8, tsx: 100, tdx: 100 }); (vinto ? lui : io).imposta('triste'); (vinto ? lui : io).set({ tg: -0.05 });
    Suoni.suona(vinto ? 'aura' : 'sgonfia'); if (vinto) setTimeout(() => Suoni.suona('applauso'), 500);
    const perche = g.motivo === 'presto' ? (vinto ? `${A.nome} ha messo la nera troppo presto.` : 'La nera è entrata troppo presto.') : g.motivo === 'bianca' ? 'Con la nera è entrata anche la bianca.' : vinto ? 'La nera è tua.' : 'Stavolta la nera è sua.';
    setTimeout(() => {
      const f = finestra(`<svg class="grande" aria-hidden="true"></svg><h2>${vinto ? 'Hai vinto contro ' + A.nome : 'Ha vinto ' + A.nome}</h2><p>${perche} +${numero(premio)} aura.${nuovo ? ` Nell’armadio c’è: ${nuovo.nome}.` : ''}</p><button class="piena" id="bil-ancora">${vinto ? 'Un’altra' : 'Rivincita'}</button><button class="vuota" id="bil-esci">Basta così</button>`, { chiudibile: false });
      const p = new Piccione($('svg', f), { g: vinto ? 0.85 : 0, vestiti: S.indosso }); p.imposta(vinto ? 'gasato' : 'triste'); if (vinto) p.set({ aura: 0.8, taura: 0.8 }); vivi.finestra = [p];
      const i = P.i; daiAura(premio, true);
      $('#bil-ancora', f).onclick = () => { chiudiFinestra(); if (S.carica < 10) { esci(); sfida(i); } else inizia(i); };
      $('#bil-esci', f).onclick = () => { chiudiFinestra(); esci(); };
    }, 1300);
  }
  function esci() { P = null; T = null; vivi.tavolo = []; box.hidden = true; vaiA('biliardo'); }
  $('#esci-tavolo').addEventListener('click', () => {
    if (!P || P.fase === 'pausa') return;
    const era = P.fase; P.fase = 'pausa';
    const f = finestra('<h2>Lasci la partita?</h2><p>Il tavolo si sparecchia e la carica spesa non torna.</p><button class="piena" id="bil-resta">Continuo</button><button class="vuota" id="bil-molla">Lascio</button>', { chiudibile: false });
    $('#bil-resta', f).onclick = () => { chiudiFinestra(); P.fase = era; }; $('#bil-molla', f).onclick = () => { chiudiFinestra(); esci(); };
  });

  /* ---------- comandi ---------- */
  const suTavolo = (e) => { const r = tela.getBoundingClientRect(); return [(e.clientX - r.left) / k - BORDO, (e.clientY - r.top) / k - BORDO]; };
  let dito = null;
  tela.addEventListener('pointerdown', (e) => {
    if (!P || P.fase !== 'mira') return; const [x, y] = suTavolo(e), w = T.bianca;
    try { tela.setPointerCapture(e.pointerId); } catch (err) { /* dito già alzato */ }
    dito = { a: Math.atan2(y - w.y, x - w.x), da: P.ang, x: e.clientX, y: e.clientY, mosso: false };
  });
  tela.addEventListener('pointermove', (e) => {
    if (!dito || !P || P.fase !== 'mira') return; const [x, y] = suTavolo(e), w = T.bianca;
    if (!dito.mosso && Math.hypot(e.clientX - dito.x, e.clientY - dito.y) < 6) return;
    dito.mosso = true; let d = Math.atan2(y - w.y, x - w.x) - dito.a; d = Math.atan2(Math.sin(d), Math.cos(d)); P.ang = dito.da + d;
  });
  const lascia = (e) => { if (dito && !dito.mosso && P?.fase === 'mira' && e.type === 'pointerup') { P.ang = dito.a; Suoni.suona('tocco'); } dito = null; };
  tela.addEventListener('pointerup', lascia); tela.addEventListener('pointercancel', lascia);

  const forza = $('#forza'); let tiro = null;
  function mostraForza() { const v = P ? P.forza : 0; forza.style.setProperty('--f', v.toFixed(3)); forza.setAttribute('aria-valuenow', Math.round(v * 100)); }
  forza.addEventListener('pointerdown', (e) => { if (!P || P.fase !== 'mira') return; try { forza.setPointerCapture(e.pointerId); } catch (err) { /* niente */ } tiro = { y: e.clientY, h: forza.getBoundingClientRect().height * 0.72 }; });
  forza.addEventListener('pointermove', (e) => { if (!tiro || P?.fase !== 'mira') return; P.forza = limita((e.clientY - tiro.y) / tiro.h, 0, 1); mostraForza(); });
  const molla = (e) => { if (!tiro) return; tiro = null; if (P?.fase !== 'mira') return; if (e.type === 'pointerup' && P.forza > 0.05) tira(P.ang, P.forza); else { P.forza = 0; mostraForza(); } };
  forza.addEventListener('pointerup', molla); forza.addEventListener('pointercancel', molla);
  document.addEventListener('keydown', (e) => {
    if (!P || P.fase !== 'mira' || scena !== 'tavolo') return;
    const passo = e.shiftKey ? 0.002 : 0.02;
    if (e.key === 'ArrowLeft') P.ang -= passo; else if (e.key === 'ArrowRight') P.ang += passo;
    else if (e.key === 'ArrowDown') { P.forza = limita(P.forza + 0.05, 0, 1); mostraForza(); } else if (e.key === 'ArrowUp') { P.forza = limita(P.forza - 0.05, 0, 1); mostraForza(); }
    else if (e.key === 'Enter' && P.forza > 0.05 && document.activeElement?.id !== 'esci-tavolo') tira(P.ang, P.forza); else return;
    e.preventDefault();
  });

  /* ---------- disegno ---------- */
  const COL = { bianca: ['#fffdf4', '#d9d2c0'], A: ['#ff5a4e', '#b5291f'], B: ['#3f86f5', '#1f4fa8'], nera: ['#2b2e3a', '#0c0e16'] };
  function biglia(b, scala = 1) {
    const [c1, c2] = COL[di(b.id)], r = R * scala; if (r < 0.1) return;
    if (scala === 1) { cx.fillStyle = 'rgba(6,20,14,.33)'; cx.beginPath(); cx.ellipse(b.x + 0.9, b.y + 1.3, r, r * 0.94, 0, 0, 7); cx.fill(); }
    const g = cx.createRadialGradient(b.x - r * 0.35, b.y - r * 0.4, r * 0.1, b.x, b.y, r * 1.05); g.addColorStop(0, c1); g.addColorStop(0.62, c1); g.addColorStop(1, c2);
    cx.fillStyle = g; cx.beginPath(); cx.arc(b.x, b.y, r, 0, 7); cx.fill();
    if (b.id && b.p && b.p[2] > -0.15) {
      const [px, py, pz] = b.p, q = Math.max(0.12, pz); cx.save(); cx.beginPath(); cx.arc(b.x, b.y, r, 0, 7); cx.clip();
      cx.translate(b.x + px * r, b.y + py * r); cx.rotate(Math.atan2(py, px)); cx.scale(q, 1); cx.fillStyle = '#fffdf4'; cx.beginPath(); cx.arc(0, 0, r * 0.46, 0, 7); cx.fill();
      if (di(b.id) === 'B') { cx.strokeStyle = '#1f4fa8'; cx.lineWidth = r * 0.14; cx.beginPath(); cx.arc(0, 0, r * 0.22, 0, 7); cx.stroke(); }
      cx.restore();
    }
    cx.fillStyle = 'rgba(255,255,255,.75)'; cx.beginPath(); cx.ellipse(b.x - r * 0.36, b.y - r * 0.42, r * 0.24, r * 0.15, -0.7, 0, 7); cx.fill();
  }
  function dipingi() {
    const s = k * dpr; cx.setTransform(s, 0, 0, s, BORDO * s, BORDO * s); cx.clearRect(-BORDO, -BORDO, L + 2 * BORDO, H + 2 * BORDO);
    const rr = (x, y, w, h, r, c) => { cx.fillStyle = c; cx.beginPath(); cx.roundRect ? cx.roundRect(x, y, w, h, r) : cx.rect(x, y, w, h); cx.fill(); };
    rr(-BORDO, -BORDO, L + 2 * BORDO, H + 2 * BORDO, 7, '#5a3018'); rr(-BORDO + 1.2, -BORDO + 1.2, L + 2 * BORDO - 2.4, H + 2 * BORDO - 2.4, 6, '#8a4f28'); rr(-3, -3, L + 6, H + 6, 3, '#0b5a41'); rr(0, 0, L, H, 0.5, '#17896c');
    cx.fillStyle = '#ffe9b8'; for (const y of [1 / 8, 2 / 8, 3 / 8, 5 / 8, 6 / 8, 7 / 8]) for (const x of [-5.4, L + 5.4]) { cx.beginPath(); cx.arc(x, y * H, 0.8, 0, 7); cx.fill(); }
    for (const x of [0.25, 0.5, 0.75]) for (const y of [-5.4, H + 5.4]) { cx.beginPath(); cx.arc(x * L, y, 0.8, 0, 7); cx.fill(); }
    cx.strokeStyle = 'rgba(255,255,255,.16)'; cx.lineWidth = 0.5; cx.beginPath(); cx.moveTo(0, 142); cx.lineTo(L, 142); cx.stroke();
    for (const [x, y, r] of BUCHE) { cx.fillStyle = '#2a1509'; cx.beginPath(); cx.arc(x, y, r + 0.3, 0, 7); cx.fill(); cx.fillStyle = '#05070f'; cx.beginPath(); cx.arc(x, y, r - 0.9, 0, 7); cx.fill(); }
    for (const b of T.b) if (!b.su && b.buca && (b.scala ?? 1) > 0) { b.x += (b.buca[0] - b.x) * 0.3; b.y += (b.buca[1] - b.y) * 0.3; biglia(b, (b.scala ?? 1) * 0.95); }
    const mira = P.fase === 'mira' || P.fase === 'punta', w = T.bianca;
    if (mira && P.turno === 'A') {
      const g = T.linea(P.ang); cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.lineWidth = 0.55; cx.setLineDash([2.4, 1.8]); cx.beginPath(); cx.moveTo(w.x + Math.cos(P.ang) * R * 1.3, w.y + Math.sin(P.ang) * R * 1.3); cx.lineTo(g.x, g.y); cx.stroke(); cx.setLineDash([]);
      cx.beginPath(); cx.arc(g.x, g.y, R, 0, 7); cx.stroke();
      if (g.chi) { const mia = di(g.chi.id) === (T.restano('A') ? 'A' : 'nera'); cx.strokeStyle = mia ? '#ffd23f' : 'rgba(255,255,255,.4)'; cx.lineWidth = 0.9; cx.beginPath(); cx.moveTo(g.chi.x + g.vx * R, g.chi.y + g.vy * R); cx.lineTo(g.chi.x + g.vx * (R + 13), g.chi.y + g.vy * (R + 13)); cx.stroke(); }
    }
    for (const b of T.b) if (b.su) biglia(b);
    if (mira && P.fase !== 'pensa') {
      cx.save(); cx.translate(w.x, w.y); cx.rotate(P.ang); const d = -R - 1.6 - P.forza * 20;
      cx.fillStyle = 'rgba(0,0,0,.22)'; cx.fillRect(d - 92, 1.2, 92, 1.7);
      const g = cx.createLinearGradient(d - 92, 0, d, 0); g.addColorStop(0, '#2a1509'); g.addColorStop(0.4, '#5a3018'); g.addColorStop(0.42, '#e3b878'); g.addColorStop(1, '#f3d49c');
      cx.fillStyle = g; cx.beginPath(); cx.moveTo(d - 92, -1.7); cx.lineTo(d, -0.75); cx.lineTo(d, 0.75); cx.lineTo(d - 92, 1.7); cx.fill(); cx.fillStyle = '#fff'; cx.fillRect(d - 2, -0.8, 1.3, 1.6); cx.fillStyle = '#3f86f5'; cx.fillRect(d - 0.8, -0.75, 0.9, 1.5); cx.restore();
    }
  }

  return { tabellone, sfida, AVV, get P() { return P; }, get T() { return T; }, tira };
})();
