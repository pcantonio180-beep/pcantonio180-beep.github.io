/* Suoni, rumori dei posti e musica: tutto generato qui, nessun file audio.
   Catena: effetti + un po' di stanza (riverbero corto) -> compressore -> telefono. */
'use strict';

const Suoni = (() => {
  let ctx = null, uscita = null, effetti = null, musicaVol = null, ambVol = null, rumoreBuf = null, timer = null, prossimo = 0, passo = 0;
  const vuole = { suoni: true, musica: false, voce: true, ambiente: true, silenzioso: false };

  /* «ambient» rispetta il tasto del silenzioso e lascia andare la musica di altre app; «playback» suona sempre */
  function sessione() { try { if (navigator.audioSession) navigator.audioSession.type = vuole.silenzioso ? 'playback' : 'ambient'; } catch (e) { /* browser senza questa scelta */ } }

  function apri() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      sessione();
      ctx = new AC();
      uscita = ctx.createDynamicsCompressor(); uscita.threshold.value = -16; uscita.ratio.value = 5; uscita.connect(ctx.destination);
      effetti = ctx.createGain(); effetti.gain.value = 0.95; effetti.connect(uscita);
      const lungo = Math.floor(ctx.sampleRate * 0.85), stanza = ctx.createBuffer(2, lungo, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = stanza.getChannelData(c); for (let i = 0; i < lungo; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / lungo, 3.2); }
      const eco = ctx.createConvolver(), ecoVol = ctx.createGain(); eco.buffer = stanza; ecoVol.gain.value = 0.2;
      effetti.connect(eco); eco.connect(ecoVol).connect(uscita);
      musicaVol = ctx.createGain(); musicaVol.gain.value = 0.32; musicaVol.connect(uscita); musicaVol.connect(eco);
      ambVol = ctx.createGain(); ambVol.gain.value = 0; ambVol.connect(uscita);
      rumoreBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = rumoreBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }

  function nota(f0, f1, durata, { tipo = 'sine', vol = 0.3, quando = 0, dove = effetti, attacco = 0.008, tieni = 0 } = {}) {
    const t = quando || ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + durata);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attacco);
    if (tieni) g.gain.setValueAtTime(vol, t + attacco + tieni);
    g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
    o.connect(g).connect(dove); o.start(t); o.stop(t + durata + 0.03);
    return o;
  }
  function soffio(durata, freq, vol, { quando = 0, tipo = 'bandpass', q = 1, dove = effetti, f1 = 0, attacco = 0 } = {}) {
    const t = quando || ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = rumoreBuf; s.loop = true; f.type = tipo; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + durata);
    if (attacco) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attacco); } else g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
    s.connect(f).connect(g).connect(dove); s.start(t, Math.random() * 1.4); s.stop(t + durata + 0.02);
  }
  /* corda pizzicata: attacco secco e armonici che si spengono in fretta */
  function corda(f, vol, quando, dove = musicaVol, durata = 0.7) { nota(f, f, durata, { tipo: 'triangle', vol, quando, dove, attacco: 0.003 }); nota(f * 2, f * 2, durata * 0.4, { vol: vol * 0.45, quando, dove, attacco: 0.002 }); nota(f * 3.01, f * 3, durata * 0.16, { vol: vol * 0.3, quando, dove, attacco: 0.002 }); }

  /* Una sillaba di piccione: gola che trema, fiato e un secondo armonico */
  function sillaba(t, d, a, b, c, vol) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain(), trem = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), lf = ctx.createGain();
    for (const [x, m] of [[o, 1], [o2, 2]]) { x.frequency.setValueAtTime(a * m, t); x.frequency.linearRampToValueAtTime(b * m, t + d * 0.45); x.frequency.linearRampToValueAtTime(c * m, t + d); }
    o2.type = 'triangle'; g2.gain.value = 0.13;
    l.type = 'triangle'; l.frequency.setValueAtTime(23, t); l.frequency.linearRampToValueAtTime(29, t + d); lg.gain.value = 0.36; lf.gain.value = a * 0.045;
    trem.gain.value = 0.64; l.connect(lg).connect(trem.gain); l.connect(lf).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.07, d * 0.3)); g.gain.setValueAtTime(vol, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); o2.connect(g2).connect(g); g.connect(trem).connect(effetti);
    for (const x of [o, o2, l]) { x.start(t); x.stop(t + d + 0.03); }
    soffio(d, a * 1.6, vol * 0.12, { quando: t, q: 2.5, attacco: d * 0.3 });
  }

  const S = {
    tuba(tono = 1) { const t = ctx.currentTime; sillaba(t, 0.2, 285 * tono, 350 * tono, 330 * tono, 0.36); sillaba(t + 0.23, 0.46, 350 * tono, 455 * tono, 330 * tono, 0.42); sillaba(t + 0.74, 0.24, 320 * tono, 300 * tono, 255 * tono, 0.3); },
    verso(tono = 1) { sillaba(ctx.currentTime, 0.26, 330 * tono, 430 * tono, 340 * tono, 0.36); },
    ciance(n, tono = 1) { const t = ctx.currentTime; for (let i = 0; i < n; i++) { const f = (300 + Math.random() * 130) * tono; sillaba(t + i * 0.135, 0.12, f, f * (1 + Math.random() * 0.25), f * 0.92, 0.2); } },
    pio() { const t = ctx.currentTime; for (const q of [0, 0.13, 0.3]) nota(2500, 3500, 0.07, { vol: 0.13, quando: t + q }); },
    gonfia(n = 0) { const f = 230 * Math.pow(1.055, n); nota(f, f * 1.5, 0.15, { tipo: 'triangle', vol: 0.3 }); nota(f / 2, f * 0.7, 0.13, { vol: 0.22 }); soffio(0.16, 900 + n * 100, 0.2, { q: 2.2, f1: 1700 + n * 120 }); },
    sgonfia() {
      const t = ctx.currentTime, o = nota(330, 70, 1.5, { tipo: 'sawtooth', vol: 0.18 });
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.type = 'square'; l.frequency.setValueAtTime(34, t); l.frequency.linearRampToValueAtTime(11, t + 1.5); lg.gain.value = 60;
      l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + 1.5); soffio(1.4, 1500, 0.24, { f1: 300 });
      for (let i = 0; i < 7; i++) soffio(0.09, 650, 0.2, { quando: t + 0.1 + i * 0.17, tipo: 'lowpass' });
    },
    aura() { const t = ctx.currentTime; [220, 277.2, 329.6, 440, 554.4, 659.3, 880].forEach((f, i) => { nota(f, f, 1.7 - i * 0.1, { tipo: i < 3 ? 'triangle' : 'sine', vol: 0.11, quando: t + i * 0.05 }); nota(f * 1.004, f * 1.004, 1.5 - i * 0.1, { vol: 0.06, quando: t + i * 0.05 }); }); nota(62, 46, 1.2, { vol: 0.55 }); soffio(0.9, 700, 0.12, { f1: 6500, attacco: 0.4 }); },
    gulp() { const t = ctx.currentTime; nota(420, 130, 0.1, { vol: 0.38 }); nota(180, 330, 0.09, { vol: 0.34, quando: t + 0.12 }); },
    rutto() { const t = ctx.currentTime, o = nota(125, 68, 0.62, { tipo: 'sawtooth', vol: 0.26, attacco: 0.03, tieni: 0.3 }), l = ctx.createOscillator(), lg = ctx.createGain(); l.type = 'square'; l.frequency.value = 27; lg.gain.value = 26; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + 0.62); soffio(0.5, 420, 0.2, { tipo: 'lowpass' }); },
    morso(duro) { const t = ctx.currentTime; for (let i = 0; i < 3; i++) soffio(0.045, (duro ? 2600 : 1300) + Math.random() * 700, 0.34 - i * 0.07, { quando: t + i * 0.035, q: 1.3 }); nota(170, 90, 0.07, { vol: 0.24 }); },
    sorso() { const t = ctx.currentTime; for (let i = 0; i < 3; i++) { soffio(0.08, 500 + i * 160, 0.16, { quando: t + i * 0.12, q: 5 }); nota(260 + i * 50, 380 + i * 60, 0.06, { vol: 0.17, quando: t + 0.05 + i * 0.12 }); } },
    soldi() { const t = ctx.currentTime; for (const [f, q, v] of [[1319, 0, 0.12], [1976, 0.07, 0.14], [2637, 0.07, 0.05]]) nota(f, f, 0.42, { vol: v, quando: t + q, attacco: 0.002 }); },
    giusto() { const t = ctx.currentTime; corda(523.3, 0.26, t, effetti); corda(659.3, 0.24, t + 0.09, effetti); corda(784, 0.28, t + 0.18, effetti, 0.9); },
    sbagliato() { const t = ctx.currentTime; nota(196, 185, 0.22, { tipo: 'sawtooth', vol: 0.12 }); nota(147, 128, 0.44, { tipo: 'sawtooth', vol: 0.13, quando: t + 0.19 }); },
    pugno(forte) { nota(forte ? 200 : 155, 40, forte ? 0.26 : 0.15, { vol: forte ? 0.8 : 0.5 }); soffio(forte ? 0.13 : 0.07, forte ? 900 : 600, forte ? 0.6 : 0.32, { tipo: 'lowpass' }); soffio(0.03, 2600, forte ? 0.3 : 0.16, { q: 0.8 }); },
    parata() { soffio(0.06, 420, 0.3, { tipo: 'lowpass' }); nota(110, 70, 0.08, { vol: 0.25 }); },
    schiva() { soffio(0.22, 600, 0.26, { f1: 3000, q: 1.4 }); },
    avviso() { nota(740, 880, 0.1, { tipo: 'square', vol: 0.06 }); },
    campana() { const t = ctx.currentTime; for (const q of [0, 0.32]) for (const [f, v, d] of [[830, 0.2, 1.5], [1245, 0.11, 1.1], [2190, 0.07, 0.7], [3110, 0.04, 0.4]]) nota(f, f * 0.996, d, { vol: v, quando: t + q, attacco: 0.002 }); },
    tocco() { nota(480, 660, 0.055, { tipo: 'triangle', vol: 0.13 }); },
    scatola() { nota(130, 78, 0.12, { vol: 0.5 }); soffio(0.1, 500, 0.38, { tipo: 'lowpass' }); soffio(0.05, 1900, 0.14); },
    passo() { soffio(0.035, 1500 + Math.random() * 900, 0.09, { q: 1.6 }); nota(210, 120, 0.035, { vol: 0.07 }); },
    becca() { nota(900, 420, 0.03, { tipo: 'triangle', vol: 0.2 }); soffio(0.025, 3000, 0.16); },
    ala(n = 1) { const t = ctx.currentTime; for (let i = 0; i < n; i++) soffio(0.085, 520 + (i % 2) * 260, 0.3, { quando: t + i * 0.105, tipo: 'lowpass', attacco: 0.02 }); },
    atterra() { nota(120, 58, 0.11, { vol: 0.32 }); soffio(0.08, 480, 0.18, { tipo: 'lowpass' }); },
    decollo() { S.ala(12); soffio(1.7, 300, 0.2, { f1: 2400, attacco: 0.8 }); },
    timbro() { nota(150, 62, 0.13, { vol: 0.6 }); soffio(0.06, 800, 0.34, { tipo: 'lowpass' }); },
    porta() { const t = ctx.currentTime; for (const [f, q] of [[1568, 0], [1976, 0.1], [2349, 0.21]]) nota(f, f, 0.8, { vol: 0.075, quando: t + q, attacco: 0.002 }); },
    cuore() { const t = ctx.currentTime; corda(659.3, 0.2, t, effetti); corda(830.6, 0.2, t + 0.08, effetti); corda(987.8, 0.22, t + 0.16, effetti, 1); },
    abbraccio() { const t = ctx.currentTime; for (const [f, q] of [[261.6, 0], [329.6, 0.1], [392, 0.2], [523.3, 0.34], [659.3, 0.5]]) nota(f, f, 1.7 - q, { tipo: 'triangle', vol: 0.12, quando: t + q, attacco: 0.12 }); },
    uovo() { const t = ctx.currentTime; for (let i = 0; i < 4; i++) soffio(0.02, 3400 + Math.random() * 1500, 0.4, { quando: t + i * 0.035 + Math.random() * 0.02, q: 3 }); nota(620, 300, 0.05, { tipo: 'triangle', vol: 0.16 }); },
    fischio() { const t = ctx.currentTime; nota(1500, 2300, 0.18, { vol: 0.17, attacco: 0.03 }); nota(2300, 1650, 0.3, { vol: 0.17, quando: t + 0.22, attacco: 0.03 }); },
    risata(tono = 1) { const t = ctx.currentTime; for (let i = 0; i < 5; i++) sillaba(t + i * 0.12, 0.1, (430 - i * 22) * tono, (470 - i * 22) * tono, (390 - i * 22) * tono, 0.28); },
    applauso() { const t = ctx.currentTime; for (let i = 0; i < 34; i++) soffio(0.035, 1100 + Math.random() * 1500, 0.3 + Math.random() * 0.3, { quando: t + Math.pow(Math.random(), 1.3) * 1.5, q: 1.5 }); },
    /* biliardo: v va da 0 (sfiorata) a 1 (botta) */
    stecca(v = 0.5) { soffio(0.03, 1500, 0.16 + v * 0.3, { q: 1.2 }); nota(330, 170, 0.05, { tipo: 'triangle', vol: 0.12 + v * 0.3 }); },
    biglie(v = 0.5) { const f = 2050 + Math.random() * 260; nota(f, f * 0.96, 0.045, { vol: 0.05 + v * 0.34, attacco: 0.001 }); nota(f * 1.83, f * 1.8, 0.025, { vol: 0.02 + v * 0.16, attacco: 0.001 }); },
    sponda(v = 0.5) { nota(135, 80, 0.09, { vol: 0.08 + v * 0.34 }); soffio(0.05, 380, 0.05 + v * 0.2, { tipo: 'lowpass' }); },
    buca() { const t = ctx.currentTime; nota(210, 85, 0.12, { vol: 0.42 }); for (let i = 0; i < 4; i++) nota(170 - i * 16, 120, 0.06, { vol: 0.2 - i * 0.035, quando: t + 0.11 + i * 0.085 }); },
  };

  function suona(nome, ...a) { if (!vuole.suoni || !apri()) return; try { S[nome](...a); } catch (e) { /* l'audio non deve mai fermare il gioco */ } }

  /* ---------- rumori del posto ---------- */
  let postoAmb = '', nodiAmb = [], timerAmb = null;
  const AMB = {
    casa: { vol: 0.045, letto: [[380, 'lowpass', 0.7, 0.13, 0.5]], ogni: [9, 20], fa: () => sillaba(ctx.currentTime, 0.3, 300, 380, 300, 0.05) },
    quartiere: { vol: 0.1, letto: [[430, 'lowpass', 0.6, 0.11, 0.8], [1500, 'bandpass', 0.6, 0.09, 0.16]], ogni: [4, 10], fa: () => { const t = ctx.currentTime; if (Math.random() < 0.55) { for (let i = 0; i < 3; i++) nota(1350, 820, 0.2, { tipo: 'triangle', vol: 0.022, quando: t + i * 0.26, attacco: 0.04 }); } else sillaba(t, 0.35, 280, 360, 280, 0.05); } },
    bar: { vol: 0.07, letto: [[620, 'bandpass', 0.8, 0.31, 0.7]], ogni: [2.5, 6], fa: () => { const t = ctx.currentTime; for (let i = 0; i < 1 + Math.random() * 3; i++) nota(2300 + Math.random() * 1500, 2300, 0.16, { vol: 0.022, quando: t + i * 0.11, attacco: 0.001 }); if (Math.random() < 0.25) soffio(1.1, 4200, 0.03, { attacco: 0.2 }); } },
    biliardo: { vol: 0.045, letto: [[300, 'lowpass', 0.7, 0.2, 0.7]], ogni: [4, 9], fa: () => { nota(2100, 2030, 0.05, { vol: 0.03, attacco: 0.001 }); } },
    viaggi: { vol: 0.04, letto: [[700, 'bandpass', 0.5, 0.16, 0.8]], ogni: [30, 60], fa: () => {} },
  };
  function ambiente(posto) {
    postoAmb = posto; clearTimeout(timerAmb);
    for (const n of nodiAmb) try { n.stop(); } catch (e) { /* già fermo */ }
    nodiAmb = [];
    const a = AMB[posto];
    if (!ctx) return;
    ambVol.gain.cancelScheduledValues(ctx.currentTime); ambVol.gain.setTargetAtTime(a && vuole.ambiente && vuole.suoni ? a.vol : 0, ctx.currentTime, 0.4);
    if (!a || !vuole.ambiente || !vuole.suoni) return;
    for (const [freq, tipo, q, onda, vol] of a.letto) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      s.buffer = rumoreBuf; s.loop = true; f.type = tipo; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; l.frequency.value = onda; lg.gain.value = vol * 0.6;
      l.connect(lg).connect(g.gain); s.connect(f).connect(g).connect(ambVol); s.start(0, Math.random()); l.start(); nodiAmb.push(s, l);
    }
    const giro = () => { timerAmb = setTimeout(() => { if (postoAmb === posto && ctx.state === 'running' && !document.hidden) try { a.fa(); } catch (e) { /* niente */ } giro(); }, (a.ogni[0] + Math.random() * (a.ogni[1] - a.ogni[0])) * 1000); };
    giro();
  }

  /* ---------- musica: tre basi, una per tipo di posto ---------- */
  const BASI = {
    /* rap: 86 battiti, la minore */
    rap: { bpm: 86, sw: 0.22, batti(i, b, o) {
      const CASSA = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0], BASSI = [55, 43.65, 49, 41.2], ACC = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]];
      const GIRO = [[440, 0, 0, 523.3, 0, 0, 659.3, 0, 0, 587.3, 0, 0, 523.3, 0, 0, 0], [349.2, 0, 0, 440, 0, 0, 523.3, 0, 0, 440, 0, 0, 0, 0, 0, 0], [392, 0, 0, 493.9, 0, 0, 587.3, 0, 0, 523.3, 0, 0, 493.9, 0, 0, 0], [329.6, 0, 0, 415.3, 0, 0, 493.9, 0, 0, 0, 0, 0, 659.3, 0, 0, 0]];
      if (CASSA[i]) { nota(135, 40, 0.28, { ...o, vol: 0.95 }); nota(BASSI[b], BASSI[b], 0.5, { ...o, vol: 0.6, tipo: 'triangle' }); nota(BASSI[b] * 2, BASSI[b] * 2, 0.3, { ...o, vol: 0.14, tipo: 'sawtooth' }); }
      if (i === 4 || i === 12) { soffio(0.18, 1800, 0.5, { ...o, q: 0.6 }); soffio(0.07, 5200, 0.22, { ...o, q: 0.7 }); nota(215, 150, 0.1, { ...o, vol: 0.32 }); }
      soffio(i % 4 === 2 ? 0.1 : 0.03, 8500, i % 2 ? 0.07 : 0.15, { ...o, tipo: 'highpass' });
      if (i === 0) for (const f of ACC[b]) nota(f, f, 2.5, { ...o, vol: 0.055, tipo: 'sawtooth', attacco: 0.35 });
      if (GIRO[b][i]) corda(GIRO[b][i], 0.15, o.quando);
    } },
    /* quartiere: mandolino in sei ottavi, re maggiore */
    mandolino: { bpm: 104, sw: 0, giro: 12, batti(i, b, o) {
      const B = [146.8, 110, 98, 110], A = [[293.7, 370, 440], [277.2, 329.6, 440], [293.7, 392, 493.9], [277.2, 392, 440]];
      const M = [[740, 0, 659.3, 587.3, 0, 440, 587.3, 0, 659.3, 740, 0, 0], [659.3, 0, 587.3, 554.4, 0, 440, 554.4, 0, 587.3, 659.3, 0, 0], [784, 0, 740, 659.3, 0, 587.3, 493.9, 0, 587.3, 784, 0, 0], [659.3, 0, 740, 784, 0, 659.3, 554.4, 0, 440, 440, 0, 0]];
      if (i === 0 || i === 6) corda(i ? B[b] * 1.5 : B[b], 0.3, o.quando, musicaVol, 0.9);
      if (i % 3) for (const f of A[b]) corda(f, 0.05, o.quando + Math.random() * 0.012, musicaVol, 0.22);
      if (M[b][i]) { corda(M[b][i], 0.16, o.quando); corda(M[b][i], 0.09, o.quando + 0.075); }
      if (i % 3 === 0) soffio(0.05, 7000, 0.07, { ...o, tipo: 'highpass' });
    } },
    /* sala biliardo: contrabbasso che cammina e spazzole */
    sala: { bpm: 112, sw: 0.55, batti(i, b, o) {
      const W = [[110, 130.8, 146.8, 155.6], [146.8, 130.8, 110, 98], [123.5, 146.8, 164.8, 155.6], [164.8, 146.8, 123.5, 103.8]], A = [[392, 523.3, 659.3], [349.2, 440, 587.3], [370, 493.9, 587.3], [415.3, 493.9, 587.3]];
      if (i % 4 === 0) { nota(W[b][i / 4], W[b][i / 4], 0.42, { ...o, vol: 0.5, tipo: 'triangle' }); soffio(0.16, 6200, 0.1, { ...o, tipo: 'highpass' }); }
      if (i % 8 === 7) soffio(0.09, 6800, 0.07, { ...o, tipo: 'highpass' });
      if (i % 8 === 4) soffio(0.14, 3000, 0.1, { ...o, q: 0.6, attacco: 0.03 });
      if ((i === 6 && b % 2 === 0) || (i === 3 && b % 2)) for (const f of A[b]) nota(f, f, 0.55, { ...o, vol: 0.06, tipo: 'triangle', attacco: 0.012 });
    } },
  };
  let base = 'rap';
  function batti() {
    const B = BASI[base], n = B.giro || 16, sed = 60 / B.bpm / (B.giro ? 3 : 4);
    if (prossimo < ctx.currentTime) prossimo = ctx.currentTime + 0.05;
    while (prossimo < ctx.currentTime + 0.25) {
      const i = passo % n, b = Math.floor(passo / n) % 4;
      B.batti(i, b, { quando: prossimo + (i % 2 ? sed * B.sw : 0), dove: musicaVol });
      passo++; prossimo += sed;
    }
  }
  function musica(si, quale) {
    if (quale && quale !== base) { base = quale; passo = 0; }
    clearInterval(timer); timer = null;
    if (si && vuole.musica && apri()) { prossimo = 0; timer = setInterval(batti, 90); }
  }

  /* ---------- voce: quella italiana del telefono, con un tono per ogni personaggio ---------- */
  let voce = null;
  function trovaVoce() {
    if (!window.speechSynthesis) return;
    const v = speechSynthesis.getVoices().filter((x) => /^it/i.test(x.lang));
    const punti = (x) => (/premium|enhanced|migliorat|ottimizzat|neural|natural/i.test(x.name + x.voiceURI) ? 4 : 0) + (/alice|federica|luca|emma|elsa|isabella/i.test(x.name) ? 2 : 0) + (x.localService ? 1 : 0);
    voce = v.sort((a, b) => punti(b) - punti(a))[0] || null;
  }
  if (window.speechSynthesis) { trovaVoce(); speechSynthesis.addEventListener?.('voiceschanged', trovaVoce); }
  function parla(testo, { tono = 1.7, velocita = 1.12, gola = 1 } = {}) {
    if (vuole.voce && window.speechSynthesis && !voce) trovaVoce();
    if (!vuole.voce || !voce) { suona('ciance', Math.min(7, 1 + Math.round(testo.length / 8)), gola); return; }   // senza voce parla in piccionese
    try {
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(testo.replace(/[«»]/g, '')); u.voice = voce; u.lang = 'it-IT'; u.pitch = tono; u.rate = velocita;
      if (ctx) { musicaVol.gain.setTargetAtTime(0.14, ctx.currentTime, 0.08); u.onend = u.onerror = () => musicaVol.gain.setTargetAtTime(0.32, ctx.currentTime, 0.3); }
      speechSynthesis.speak(u);
    } catch (e) { /* senza voce va bene lo stesso */ }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { musica(false); clearTimeout(timerAmb); window.speechSynthesis?.cancel(); ctx?.suspend().catch(() => {}); } else if (ctx) { apri(); musica(true); ambiente(postoAmb); }
  });

  return { suona, musica, parla, apri, vuole, ambiente, sessione };
})();
