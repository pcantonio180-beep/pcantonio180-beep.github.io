/* Suoni e base rap: tutto generato qui, nessun file audio. */
'use strict';

const Suoni = (() => {
  let ctx = null, uscita = null, musicaVol = null, rumoreBuf = null, timer = null, prossimo = 0, passo = 0;
  const vuole = { suoni: true, musica: false, voce: true };

  function apri() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      uscita = ctx.createDynamicsCompressor(); uscita.connect(ctx.destination);
      musicaVol = ctx.createGain(); musicaVol.gain.value = 0.34; musicaVol.connect(uscita);
      rumoreBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = rumoreBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }

  function nota(f0, f1, durata, { tipo = 'sine', vol = 0.3, quando = 0, dove = uscita, attacco = 0.008 } = {}) {
    const t = (quando || ctx.currentTime), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + durata);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attacco);
    g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
    o.connect(g).connect(dove); o.start(t); o.stop(t + durata + 0.03);
    return o;
  }

  function soffio(durata, freq, vol, { quando = 0, tipo = 'bandpass', q = 1, dove = uscita, f1 = 0 } = {}) {
    const t = (quando || ctx.currentTime), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = rumoreBuf; s.loop = true; f.type = tipo; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + durata);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + durata);
    s.connect(f).connect(g).connect(dove); s.start(t, Math.random() * 0.5); s.stop(t + durata + 0.02);
  }

  const S = {
    tuba() { // il verso del piccione: due note gonfie che tremano
      const t = ctx.currentTime;
      for (const [q, d, a, b] of [[0, 0.24, 300, 410], [0.27, 0.42, 420, 290]]) {
        const o = nota(a, b, d, { vol: 0.34, quando: t + q, attacco: 0.05 });
        const l = ctx.createOscillator(), lg = ctx.createGain();
        l.frequency.value = 27; lg.gain.value = 38; l.connect(lg).connect(o.frequency); l.start(t + q); l.stop(t + q + d);
      }
    },
    gonfia(n = 0) { const f = 260 * Math.pow(1.055, n); nota(f, f * 1.45, 0.13, { tipo: 'triangle', vol: 0.3 }); soffio(0.1, 1400 + n * 90, 0.14, { q: 3 }); },
    sgonfia() {
      const t = ctx.currentTime, o = nota(330, 70, 1.5, { tipo: 'sawtooth', vol: 0.2 });
      const l = ctx.createOscillator(), lg = ctx.createGain();
      l.type = 'square'; l.frequency.setValueAtTime(34, t); l.frequency.linearRampToValueAtTime(11, t + 1.5); lg.gain.value = 60;
      l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + 1.5); soffio(1.4, 1500, 0.2, { f1: 300 });
    },
    aura() { const t = ctx.currentTime; [220, 277.2, 329.6, 440, 554.4, 659.3].forEach((f, i) => nota(f, f, 1.5 - i * 0.12, { tipo: i < 3 ? 'triangle' : 'sine', vol: 0.13, quando: t + i * 0.055 })); nota(55, 50, 1.1, { vol: 0.5 }); },
    gulp() { const t = ctx.currentTime; nota(420, 130, 0.1, { vol: 0.4 }); nota(180, 330, 0.09, { vol: 0.35, quando: t + 0.12 }); },
    soldi() { const t = ctx.currentTime; nota(988, 988, 0.08, { tipo: 'square', vol: 0.09 }); nota(1319, 1319, 0.25, { tipo: 'square', vol: 0.09, quando: t + 0.08 }); },
    giusto() { const t = ctx.currentTime; nota(523, 523, 0.13, { tipo: 'triangle', vol: 0.3 }); nota(784, 784, 0.3, { tipo: 'triangle', vol: 0.3, quando: t + 0.11 }); },
    sbagliato() { const t = ctx.currentTime; nota(196, 185, 0.22, { tipo: 'sawtooth', vol: 0.16 }); nota(147, 131, 0.42, { tipo: 'sawtooth', vol: 0.16, quando: t + 0.2 }); },
    pugno(forte) { nota(forte ? 190 : 150, 42, forte ? 0.24 : 0.14, { vol: forte ? 0.75 : 0.45 }); soffio(forte ? 0.12 : 0.07, forte ? 900 : 600, forte ? 0.55 : 0.3, { tipo: 'lowpass' }); },
    parata() { soffio(0.06, 420, 0.3, { tipo: 'lowpass' }); nota(110, 70, 0.08, { vol: 0.25 }); },
    schiva() { soffio(0.2, 700, 0.22, { f1: 2600, q: 1.4 }); },
    avviso() { nota(740, 880, 0.1, { tipo: 'square', vol: 0.07 }); },
    campana() { const t = ctx.currentTime; for (const q of [0, 0.32]) for (const [f, v] of [[830, 0.2], [1245, 0.12], [2190, 0.07]]) nota(f, f * 0.995, 1.1, { vol: v, quando: t + q }); },
    tocco() { nota(520, 640, 0.05, { tipo: 'triangle', vol: 0.12 }); },
    scatola() { nota(130, 80, 0.1, { vol: 0.5 }); soffio(0.09, 500, 0.35, { tipo: 'lowpass' }); },
  };

  function suona(nome, ...a) { if (!vuole.suoni || !apri()) return; try { S[nome](...a); } catch (e) { /* l'audio non deve mai fermare il gioco */ } }

  /* Base: 86 battiti, la minore, quattro battute in giro */
  const CASSA = [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0];
  const RULLO = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
  const BASSI = [55, 43.65, 49, 41.2];
  const GIRO = [[440, 0, 0, 523.3, 0, 0, 659.3, 0, 0, 587.3, 0, 0, 523.3, 0, 0, 0], [349.2, 0, 0, 440, 0, 0, 523.3, 0, 0, 440, 0, 0, 0, 0, 0, 0], [392, 0, 0, 493.9, 0, 0, 587.3, 0, 0, 523.3, 0, 0, 493.9, 0, 0, 0], [329.6, 0, 0, 415.3, 0, 0, 493.9, 0, 0, 0, 0, 0, 659.3, 0, 0, 0]];
  function batti() {
    const sed = 60 / 86 / 4;
    if (prossimo < ctx.currentTime) prossimo = ctx.currentTime + 0.05;
    while (prossimo < ctx.currentTime + 0.25) {
      const i = passo % 16, b = Math.floor(passo / 16) % 4, t = prossimo + (i % 2 ? sed * 0.22 : 0), o = { quando: t, dove: musicaVol };
      if (CASSA[i]) { nota(130, 42, 0.26, { ...o, vol: 0.9 }); nota(BASSI[b], BASSI[b], 0.42, { ...o, vol: 0.55, tipo: 'triangle' }); }
      if (RULLO[i]) { soffio(0.16, 1900, 0.5, { ...o, q: 0.7 }); nota(210, 150, 0.09, { ...o, vol: 0.3 }); }
      soffio(i % 4 === 2 ? 0.09 : 0.035, 8000, i % 2 ? 0.09 : 0.16, { ...o, tipo: 'highpass' });
      if (GIRO[b][i]) nota(GIRO[b][i], GIRO[b][i], 0.4, { ...o, vol: 0.15, tipo: 'triangle' });
      passo++; prossimo += sed;
    }
  }
  function musica(si) {
    clearInterval(timer); timer = null;
    if (si && vuole.musica && apri()) { prossimo = 0; timer = setInterval(batti, 90); }
  }

  /* La voce di Filippo è quella sintetica del telefono, resa acuta */
  let voce = null;
  function trovaVoce() { if (!window.speechSynthesis) return; const v = speechSynthesis.getVoices().filter((x) => /^it/i.test(x.lang)); voce = v.find((x) => x.localService) || v[0] || null; }
  if (window.speechSynthesis) { trovaVoce(); speechSynthesis.addEventListener?.('voiceschanged', trovaVoce); }
  function parla(testo, { tono = 1.8, velocita = 1.15 } = {}) {
    if (!vuole.voce || !window.speechSynthesis) return;
    if (!voce) trovaVoce();
    if (!voce) return;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(testo); u.voice = voce; u.lang = 'it-IT'; u.pitch = tono; u.rate = velocita; speechSynthesis.speak(u); } catch (e) { /* senza voce va bene lo stesso */ }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { musica(false); window.speechSynthesis?.cancel(); ctx?.suspend().catch(() => {}); } else if (ctx) { apri(); musica(true); }
  });

  return { suona, musica, parla, apri, vuole };
})();
