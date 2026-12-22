/* I due piccioni si vedono davvero. Ogni app dice alla piazza (l'archivio di Antonio) dov'è il suo piccione e com'è
   vestito, e riceve dov'è l'altro. Non parte nient'altro: niente nomi, niente messaggi scritti, niente posizione vera.
   Se il collegamento non c'è, il gioco va avanti uguale. Si spegne dalle impostazioni. */
'use strict';

const Incontri = (() => {
  const ELENCO = 'https://pcantonio180-beep.github.io/archivio/indirizzo.json';
  const inCasa = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  let base = '', timer = null, guai = 0, altro = null, arrivato = 0, gesto = null, occupato = false, connesso = false;

  async function prendi(url, opz = {}) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 7000);
    try { return await fetch(url, { ...opz, signal: c.signal }); } finally { clearTimeout(t); }
  }
  async function indirizzo() {
    if (inCasa) { base = localStorage.getItem('piazza-prova') || ''; return base; }
    const r = await prendi(ELENCO + '?t=' + Date.now(), { cache: 'no-store' }), d = await r.json();
    const u = String(d.url || '').replace(/\/+$/, ''); base = /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(u) ? u : ''; return base;
  }
  const posto = () => ({ ring: 'palestra', tavolo: 'biliardo', racconto: 'famiglia', regalo: 'casa', volo: 'viaggi' }[scena] || scena);
  const stato = (dentro) => ({ io: CHI.id, dentro, dove: posto(), x: Quartiere.posizione, v: S.indosso, l: livello(), g: Math.round(limita(gonfioBase(), 0, 1) * 100), via: dentro ? null : S.viaggi.meta, da: S.amico.ultimo || 0 });
  const attivo = () => S.sett.online && S.aperto && window.PROVA !== true;

  async function giro() {
    clearTimeout(timer); if (!attivo() || document.hidden || occupato) return;
    occupato = true; const mando = gesto; gesto = null;
    try {
      if (!base && !(await indirizzo())) throw new Error('piazza chiusa');
      const r = await prendi(base + '/api/giochi/piazza', { method: 'POST', body: JSON.stringify({ ...stato(true), gesto: mando }), headers: { 'Content-Type': 'text/plain' } });
      if (r.status === 429) { guai = 3; return; }
      if (!r.ok) throw new Error('risposta ' + r.status);
      const d = await r.json(), cera = inLinea(); connesso = true; guai = 0; altro = d.altro; arrivato = Date.now();
      if (altro) altro.vestiti = (altro.vestiti || []).filter((v) => VESTITI.some((x) => x.id === v));
      if (altro) S.amico.vestiti = altro.vestiti;
      $('[data-vai=quartiere]').classList.toggle('nuovo', inLinea()); if (inLinea() && !cera && scena !== 'quartiere') avvisa(`${CHI.nomeAmico} è in giro: ti aspetta nel quartiere`);
      Quartiere.aggiornaAmico(); ricevi(d.gesti || []);
    } catch (e) { connesso = false; base = ''; guai++; Quartiere.aggiornaAmico(); } finally {
      occupato = false; const ritmo = posto() === 'quartiere' && inLinea() ? 2600 : posto() === 'quartiere' ? 5000 : 45000;
      timer = setTimeout(giro, gesto ? 60 : guai ? Math.min(240000, 6000 * 2 ** guai) : ritmo);
    }
  }
  const inLinea = () => S.sett.online && !!altro && altro.dentro && altro.fa + (Date.now() - arrivato) / 1000 < (altro.dove === 'quartiere' ? 22 : 110);

  /* Gesti dell'altro: quelli di adesso si vedono in strada, quelli vecchi diventano un avviso solo */
  function ricevi(lista) {
    if (!lista.length) return;
    S.amico.ultimo = Math.max(S.amico.ultimo || 0, ...lista.map((g) => g.n));
    const caffe = lista.filter((g) => g.g === 'caffe').length, vecchi = lista.filter((g) => g.fa > 40 && g.g !== 'caffe'), nuovi = lista.filter((g) => g.fa <= 40 && g.g !== 'caffe'), n = CHI.nomeAmico;
    if (caffe) { S.carica = limita(S.carica + 20 * caffe, 0, 100); S.umore = limita(S.umore + 5 * caffe, 0, 100); if (!Quartiere.altroFa('caffe')) Suoni.suona('sorso'); avvisa(caffe > 1 ? `${n} ti ha pagato ${caffe} caffè: +${20 * caffe} di carica` : `${n} ti ha pagato un caffè: +20 di carica`); }
    nuovi.forEach((g, i) => setTimeout(() => {
      if (g.g === 'fischio') { Suoni.suona('fischio'); avvisa(`${n} ti fischia: ti aspetta nel quartiere`); return; }
      if (!Quartiere.altroFa(g.g)) avvisa(`${n}: «${GESTI[g.g]?.frase || 'Oh!'}»`);
    }, i * 1500));
    if (vecchi.length && !nuovi.length) avvisa(`${n} è passato a cercarti`);
    salva(); mostraStato();
  }
  /* true se il gesto è partito (uno alla volta) */
  function manda(g) { if (!attivo() || gesto) return false; gesto = g; if (!occupato) giro(); return true; }
  function subito() { if (attivo() && !occupato) giro(); }
  function esci() { clearTimeout(timer); if (attivo() && base) try { navigator.sendBeacon(base + '/api/giochi/piazza', JSON.stringify(stato(false))); } catch (e) { /* pazienza */ } }
  document.addEventListener('visibilitychange', () => { if (document.hidden) esci(); else { guai = 0; setTimeout(subito, 400); } });
  window.addEventListener('online', () => { guai = 0; subito(); });

  return { subito, manda, inLinea, esci, get altro() { return altro && { ...altro, fa: altro.fa + (Date.now() - arrivato) / 1000 }; }, get connesso() { return connesso; } };
})();
