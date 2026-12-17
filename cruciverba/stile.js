// Stile dei cruciverba (17/12/2026): «rivista» (carta crema, caselle nere, predefinito) o «classico» (cobalto e giallo).
// La scelta vale per tutti e due i giochi e resta sul dispositivo. Va caricato nel <head>, così non si vede il cambio.
(function(){
  const K='cruciverba-stile',H=document.documentElement;
  // dal 17/12/2026 «rivista» è lo stile predefinito: resta classico solo chi l'ha scelto
  const leggi=()=>{try{return localStorage.getItem(K)==='classico'?'classico':'rivista'}catch(e){return'rivista'}};
  const metti=s=>{H.classList.toggle('rivista',s==='rivista');
    let m=document.querySelector('meta[name="theme-color"]');
    if(!m){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m)}
    m.content=s==='rivista'?'#f6f1e4':'#123a8f';
    for(const b of document.querySelectorAll('[data-stile]')){b.querySelector('span').textContent=s==='rivista'?'Rivista':'Classico';
      b.setAttribute('aria-pressed',s==='rivista');b.title='Stile: '+(s==='rivista'?'Rivista':'Classico')+' (tocca per cambiarlo)'}
    // nell'app Android la barra in alto (ora, batteria) deve restare leggibile: icone scure sulla carta crema
    try{const SB=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.SystemBars;if(SB&&SB.setStyle)Promise.resolve(SB.setStyle({style:s==='rivista'?'LIGHT':'DARK'})).catch(()=>{})}catch(e){}};
  metti(leggi());
  document.addEventListener('DOMContentLoaded',()=>{metti(leggi());
    for(const b of document.querySelectorAll('[data-stile]'))b.addEventListener('click',()=>{
      const s=H.classList.contains('rivista')?'classico':'rivista';try{localStorage.setItem(K,s)}catch(e){}metti(s)})});
  // se si cambia stile nell'altro gioco (altra scheda), si aggiorna anche qui
  addEventListener('storage',e=>{if(e.key===K)metti(leggi())});
})();
