/* «Mettilo tra le app»: aggiunge al menu un pulsante che spiega come mettere la pagina nella schermata Home (iPhone, iPad)
   o la installa direttamente (Android, PC). Non si vede se la pagina è già aperta come app.
   Uso: <script src="/installa.js?v=1" data-dopo="#elemento" data-nome="Cruciverba" data-nota="..."></script> */
(() => {
  'use strict';
  const io = document.currentScript.dataset, ua = navigator.userAgent;
  const iphone = /iPhone|iPod|iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/.test(ua);
  const comeApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (comeApp || window.Capacitor || /; wv\)|Electron/.test(ua)) return;
  let invito = null, tasto = null;

  const stile = document.createElement('style');
  stile.textContent = `
.inst-tasto{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:50px;padding:10px 16px;border:2px solid currentColor;border-radius:16px;background:transparent;color:inherit;font-family:inherit;font-weight:700;font-size:17px;line-height:1.2;cursor:pointer}
.inst-tasto svg{width:24px;height:24px;flex:none}
.inst-velo,.inst-velo *{box-sizing:border-box}
.inst-velo{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;background:rgba(6,12,34,.72)}
.inst-carta{width:100%;max-width:370px;max-height:100%;overflow:auto;background:#fff;color:#16203c;border-radius:24px;padding:24px 22px 18px;text-align:left;font:500 17px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif}
.inst-carta h2{margin:0 0 14px;font-size:24px;line-height:1.15;color:#16203c}
.inst-carta ol{list-style:none;margin:0 0 14px;padding:0;display:grid;gap:12px;counter-reset:p}
.inst-carta li{counter-increment:p;display:grid;grid-template-columns:34px 1fr;gap:12px;align-items:center}
.inst-carta li::before{content:counter(p);display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#1a45a6;color:#fff;font-weight:700}
.inst-carta p{margin:0 0 14px;font-size:15px;color:#4b5a80}
.inst-carta button{width:100%;min-height:50px;border:0;border-radius:14px;background:#1a45a6;color:#fff;font:700 17px system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer}`;
  document.head.append(stile);

  function spiega() {
    const passi = iphone
      ? ['Apri questa pagina con Safari e tocca Condividi (a volte è dentro i tre puntini)', 'Scorri e scegli «Aggiungi alla schermata Home»', `Apri ${io.nome} dalla sua icona`]
      : ['Tocca i tre puntini del browser', 'Scegli «Aggiungi a schermata Home» o «Installa app»', `Apri ${io.nome} dalla sua icona`];
    const v = document.createElement('div'); v.className = 'inst-velo';
    v.innerHTML = '<div class="inst-carta" role="dialog" aria-modal="true" aria-labelledby="inst-t"><h2 id="inst-t"></h2><ol></ol><p></p><button type="button">Ho capito</button></div>';
    v.querySelector('h2').textContent = `Metti ${io.nome} tra le app`;
    for (const p of passi) { const li = document.createElement('li'), s = document.createElement('span'); s.textContent = p; li.append(s); v.querySelector('ol').append(li); }
    if (iphone && io.nota) v.querySelector('p').textContent = io.nota; else v.querySelector('p').remove();
    const chiudi = () => { v.remove(); document.removeEventListener('keydown', esc, true); tasto?.focus(); };
    const esc = (e) => { e.stopPropagation(); if (e.key === 'Escape') chiudi(); };
    document.addEventListener('keydown', esc, true);
    v.addEventListener('click', (e) => { if (e.target === v) chiudi(); });
    v.querySelector('button').addEventListener('click', chiudi);
    document.body.append(v); v.querySelector('button').focus();
  }
  function mostra() {
    if (tasto) return;
    const dopo = document.querySelector(io.dopo); if (!dopo) return;
    tasto = document.createElement('button'); tasto.type = 'button'; tasto.className = 'inst-tasto';
    tasto.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="2.500" width="14" height="19" rx="3"/><path d="M12 8v6M9 11h6"/></svg><span>Mettilo tra le app</span>';
    tasto.addEventListener('click', async () => {
      if (!invito) return spiega();
      const i = invito; invito = null; i.prompt();
      try { if ((await i.userChoice).outcome === 'accepted') tasto.remove(); } catch (e) { /* si può riprovare dal menu del browser */ }
    });
    dopo.after(tasto);
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); invito = e; mostra(); });
  window.addEventListener('appinstalled', () => tasto?.remove());
  if (iphone || android) mostra();
})();
