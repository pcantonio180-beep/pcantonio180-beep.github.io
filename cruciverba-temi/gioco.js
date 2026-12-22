{
// Cruciverba a tema: categorie (più «Tutto mescolato») → livelli fissi → cruciverba (la parte di gioco è quella del Cruciverba infinito)
const CAT={v:'Vita di tutti i giorni',f:'Cibo',a:'Natura',g:'Videogiochi',t:'Informatica',c:'Sport',n:'Napoli',l:'Letteratura',h:'Storia',p:'Filosofia',r:'Arte',b:'Biologia',k:'Chimica',y:'Fisica',x:'Matematica',w:'Geografia',m:'Musica',z:'Cinema e TV',o:'Social',i:'Italiano',e:'Enigmistica',s:'Spazio',u:'Medicina',j:'Mitologia',d:'Diritto e società',q:'Economia e lavoro',mo:'Motori',tc:'Tecnologia',re:'Religioni',li:'Lingue straniere',ms:'Moda',te:'Terra e clima',fu:'Fumetti e anime',gi:'Giochi e hobby',tr:'Viaggi e trasporti',ps:'Psicologia',
  mr:'Marracash',gu:'Guè',a5:'Artie 5ive',sh:'Shiva',ge:'Geolier',ky:'Kid Yugi',sf:'Sfera Ebbasta',rp:'Rap italiano'};
const KOL={v:'#e8772e',f:'#d42a40',a:'#2e9e5b',g:'#7a4fd0',t:'#138a8a',c:'#2e9e5b',n:'#1a45a6',l:'#b7791f',h:'#8a5a2b',p:'#5b6b8c',r:'#c2417a',b:'#d42a40',k:'#138a8a',y:'#2d5fca',x:'#1a45a6',w:'#2e9e5b',m:'#c2417a',z:'#e8772e',o:'#7a4fd0',i:'#b7791f',e:'#5b6b8c',s:'#2d5fca',u:'#d42a40',j:'#b7791f',d:'#5b6b8c',q:'#8a5a2b',mo:'#d42a40',tc:'#138a8a',re:'#7a4fd0',li:'#1a45a6',ms:'#c2417a',te:'#2e9e5b',fu:'#e8772e',gi:'#7a4fd0',tr:'#2d5fca',ps:'#5b6b8c',
  mr:'#c2417a',gu:'#1a45a6',a5:'#e8772e',sh:'#7a4fd0',ge:'#138a8a',ky:'#8a5a2b',sf:'#d42a40',rp:'#2e9e5b'};
const KEY='cruciverba-temi-v1';          // progressi senza nome; con un nome: KEY+'@'+nome
const KP='cruciverba-temi-profilo';      // {nome,gettone} di chi gioca su questo dispositivo
const GIOCO='cruciverba-temi';
// I salvataggi con il nome vanno nell'app dell'archivio: il suo indirizzo (tunnel) cambia a ogni
// riavvio e l'app lo scrive qui. Solo per le prove in locale si può passare ?archivio=http://127.0.0.1:porta
const INDIRIZZO='https://pcantonio180-beep.github.io/archivio/indirizzo.json';
const PROVA_ARCHIVIO=(()=>{if(!/^(localhost|127\.0\.0\.1)$/.test(location.hostname))return null;
  const a=new URLSearchParams(location.search).get('archivio');return a&&/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(a)?a:null})();
const NOME=/^[\p{L}\p{N}](?:[\p{L}\p{N}_ .'-]*[\p{L}\p{N}])?$/u;
const $=id=>document.getElementById(id);
const TEMI=window.TEMI||{};
const IC={
  utente:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7"/></svg>',
  pad:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10a5 5 0 0 1 4.8 6.3l-1 3.6a2.6 2.6 0 0 1-4.4 1.1L14 16h-4l-2.4 2a2.6 2.6 0 0 1-4.4-1.1l-1-3.6A5 5 0 0 1 7 7z"/><path d="M8 10.5v3M6.5 12h3M15.5 11h.01M17.5 13h.01"/></svg>',
  palla:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5l3.8 2.8-1.5 4.4H9.7l-1.5-4.4z"/><path d="M12 3v4.5M20.6 9.5l-4.8.8M17.3 19.4l-3-4.7M6.7 19.4l3-4.7M3.4 9.5l4.8.8"/></svg>',
  mescola:'<path d="M3 7h3.2c2 0 3.2 1 4.3 2.8l2.6 4.4c1.1 1.8 2.3 2.8 4.3 2.8H20M3 17h3.2c1.4 0 2.5-.5 3.4-1.6M14 8.6c.9-1.1 2-1.6 3.4-1.6H20M17.5 4l3 3-3 3M17.5 14l3 3-3 3"/>',
  nota:'<path d="M9 17.5V5.5l11-2.2v12"/><circle cx="6.2" cy="17.5" r="2.8"/><circle cx="17.2" cy="15.3" r="2.8"/>',
  film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7.5 4v16M16.5 4v16M3 8.5h4.5M3 12h4.5M3 15.5h4.5M16.5 8.5H21M16.5 12H21M16.5 15.5H21"/>',
  maglia:'<path d="M8.5 3.5 3.5 6.3l1.8 3.9 2.7-1.3v11.6h8V8.9l2.7 1.3 1.8-3.9-5-2.8c-.6 1.4-1.9 2.3-3.5 2.3s-2.9-.9-3.5-2.3z"/>',
  libro:'<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/>',
  tempio:'<path d="M3 9 12 4l9 5M4.5 9h15M6.5 9v8M10 9v8M14 9v8M17.5 9v8M4.5 17h15M3 20.5h18"/>',
  tavolozza:'<path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.7 2-1.7 0-.5-.2-.9-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11.5" r="1.3"/><circle cx="10.5" cy="7.3" r="1.3"/><circle cx="15.5" cy="7.8" r="1.3"/>',
  fumetti:'<path d="M4 4.5h10a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-4 3.2v-3.2H4A1.5 1.5 0 0 1 2.5 12V6A1.5 1.5 0 0 1 4 4.5z"/><path d="M18.5 9h1A1.5 1.5 0 0 1 21 10.5v5.5a1.5 1.5 0 0 1-1.5 1.5h-.5v3l-3.8-3H12a1.5 1.5 0 0 1-1.5-1.5"/>',
  calcolo:'<path d="M7.5 4.5v6M4.5 7.5h6M13.5 7.5h6M5 14.5l5 5M10 14.5l-5 5M13.5 15.5h6M13.5 18.5h6"/>',
  cuore:'<path d="M12 20s-7.6-4.6-8.7-9.7C2.6 6.9 4.8 4.5 7.6 4.5c1.8 0 3.3 1 4.4 2.6 1.1-1.6 2.6-2.6 4.4-2.6 2.8 0 5 2.4 4.3 5.8C19.6 15.4 12 20 12 20z"/><path d="M7 12h2.3l1.4-2.5 2.4 4.8 1.4-2.3H17"/>',
  beuta:'<path d="M9 3h6M10 3v6.2L4.6 18.4A1.7 1.7 0 0 0 6.1 21h11.8a1.7 1.7 0 0 0 1.5-2.6L14 9.2V3M7 15h10"/>',
  vulcano:'<path d="M2.5 20.5 8.5 11h7l6 9.5zM9.8 11l2.2 2.6 2.2-2.6"/><path d="M10 7.5a2 2 0 0 1 2.4-2.6 2.5 2.5 0 0 1 4.6.8 1.8 1.8 0 0 1 .5 3.3"/>',
  globo:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  foglia:'<path d="M20 4C10.5 4 5 9 5 15.8c0 1.3.2 2.4.6 3.4 1 .4 2.1.6 3.4.6C15.8 19.8 20 14 20 4z"/><path d="M3.5 21.5c3-5.2 7-9 11.5-11.5"/>',
  posate:'<path d="M6.5 3v5.5a2.5 2.5 0 0 0 5 0V3M9 3v18M17.5 21V3c-2 1.5-3 4.5-3 8.5h3"/>',
  casa:'<path d="M3.5 11 12 4l8.5 7M5.5 9.5V20h13V9.5M10 20v-5.5h4V20"/>',
  fulmine:'<path d="M13.5 2.5 4.5 13.5h6.5l-1 8 9-11.5h-6.6z"/>',
  bilancia:'<path d="M12 3.5v17M8 20.5h8M5 7h14M5 7l-2.8 6.5M5 7l2.8 6.5M2.2 13.5a2.8 2.8 0 0 0 5.6 0zM19 7l-2.8 6.5M19 7l2.8 6.5M16.2 13.5a2.8 2.8 0 0 0 5.6 0z"/>'
};
// le icone nuove sono solo il disegno: qui gli si mette intorno lo stesso <svg> delle altre
for(const k in IC)if(!IC[k].startsWith('<svg'))IC[k]='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>';
// pagina iniziale: in cima «Tutto mescolato», poi le categorie a gruppi
// (una categoria senza il suo file livelli-<id>.js esce come «In arrivo»)
const TUTTO={id:'tutto',titolo:'Tutto mescolato',desc:'Tutte le categorie insieme, rap compreso',ic:'mescola',k:'#1a45a6'};
const ARGOMENTI=[
  {gruppo:'Musica',id:'rap',titolo:'Rap italiano',desc:'Marracash, Guè, Geolier, Sfera e la scena',ic:'mic',k:'#c2417a'},
  {gruppo:'Musica',id:'musica',titolo:'Musica',desc:'Cantanti, strumenti e generi',ic:'nota',k:'#7a4fd0'},
  {gruppo:'Tempo libero',id:'videogiochi',titolo:'Videogiochi e giochi',desc:'Videogiochi, carte e giochi da tavolo',ic:'pad',k:'#2d5fca'},
  {gruppo:'Tempo libero',id:'sport',titolo:'Sport e motori',desc:'Campioni, squadre e motori',ic:'palla',k:'#2e9e5b'},
  {gruppo:'Tempo libero',id:'cinema',titolo:'Cinema, TV e anime',desc:'Film, serie, fumetti e anime',ic:'film',k:'#e8772e'},
  {gruppo:'Tempo libero',id:'moda',titolo:'Moda e social',desc:'Vestiti, stilisti e social',ic:'maglia',k:'#c2417a'},
  {gruppo:'Scuola',id:'lettere',titolo:'Letteratura e italiano',desc:'Libri, poeti e lingua italiana',ic:'libro',k:'#b7791f'},
  {gruppo:'Scuola',id:'lingue',titolo:'Lingue straniere',desc:'Parole inglesi, francesi, spagnole e tedesche',ic:'fumetti',k:'#1a45a6'},
  {gruppo:'Scuola',id:'storia',titolo:'Storia',desc:"Dall'antichità a oggi",ic:'tempio',k:'#8a5a2b'},
  {gruppo:'Scuola',id:'arte',titolo:'Arte e filosofia',desc:'Pittori, opere e filosofi',ic:'tavolozza',k:'#c2417a'},
  {gruppo:'Scuola',id:'matematica',titolo:'Matematica e informatica',desc:'Numeri, figure, computer e tecnologia',ic:'calcolo',k:'#138a8a'},
  {gruppo:'Scuola',id:'chimfis',titolo:'Chimica e fisica',desc:'Elementi, forze ed energia',ic:'beuta',k:'#7a4fd0'},
  {gruppo:'Scuola',id:'biomedicina',titolo:'Biologia e medicina',desc:'Corpo umano, cellule e medicina',ic:'cuore',k:'#d42a40'},
  {gruppo:'Mondo',id:'napoli',titolo:'Napoli',desc:'Quartieri, cibo, calcio e tradizioni',ic:'vulcano',k:'#1f7fc4'},
  {gruppo:'Mondo',id:'cibo',titolo:'Cibo',desc:'Piatti, ingredienti e cucina',ic:'posate',k:'#d42a40'},
  {gruppo:'Mondo',id:'casa',titolo:'Vita di tutti i giorni',desc:'Casa, scuola e cose di ogni giorno',ic:'casa',k:'#e8772e'},
  {gruppo:'Mondo',id:'geografia',titolo:'Geografia e viaggi',desc:'Paesi, città e viaggi',ic:'globo',k:'#2d5fca'},
  {gruppo:'Mondo',id:'natura',titolo:'Natura e spazio',desc:'Animali, piante, clima e spazio',ic:'foglia',k:'#2e9e5b'},
  {gruppo:'Mondo',id:'miti',titolo:'Miti e religioni',desc:'Dei, eroi e religioni',ic:'fulmine',k:'#b7791f'},
  {gruppo:'Mondo',id:'societa',titolo:'Società ed economia',desc:'Leggi, lavoro, soldi ed emozioni',ic:'bilancia',k:'#5b6b8c'}
];
const argomento=t=>t===TUTTO.id?TUTTO:ARGOMENTI.find(x=>x.id===t);
const STARP='M12 2.6l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.4l6.6-.8z';
const STAR=on=>`<svg viewBox="0 0 24 24" class="${on?'on':''}"><path d="${STARP}" fill="${on?'#ffcf33':'#dfe3ee'}" stroke="${on?'#c79500':'#c3c9d8'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;

// stato: per ogni argomento e livello le lettere scritte, gli aiuti, il tempo, le stelle e quando è cambiato (agg)
const vuoto=()=>({v:1,temi:{},tip:1,agg:0});
let S=vuoto(),P=null;
let tema=null,L=0,C=null,pz,sol,cw,sel={i:0,d:'h'},timer=null,saveT=0;
const chiaveS=()=>P?KEY+'@'+P.nome.toLowerCase():KEY;
const save=()=>{S.agg=Date.now();try{localStorage.setItem(chiaveS(),JSON.stringify(S))}catch(e){}};
const load=k=>{try{const s=JSON.parse(localStorage.getItem(k)||'null');if(s&&s.v===1&&s.temi)return s}catch(e){}return null};
const leggiP=()=>{try{const p=JSON.parse(localStorage.getItem(KP)||'null');if(p&&typeof p.nome==='string'&&p.nome)return{nome:p.nome,gettone:typeof p.gettone==='string'?p.gettone:''}}catch(e){}return null};
const salvaP=()=>{try{P?localStorage.setItem(KP,JSON.stringify(P)):localStorage.removeItem(KP)}catch(e){}};
const stelle=t=>Object.values(S.temi[t]||{}).reduce((a,p)=>a+(p.stars||0),0);
const fatti=t=>Object.values(S.temi[t]||{}).filter(p=>p.done).length;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function vai(id){
  if(id!=='gioco'&&$('gioco').classList.contains('on')){save();programma(300)}   // uscendo da un livello si salva subito
  for(const s of document.querySelectorAll('.screen'))s.classList.toggle('on',s.id===id);
  $('sheet').classList.remove('on');$('win').classList.remove('on');$('entra').classList.remove('on');
  if(id!=='gioco'){clearInterval(timer);timer=null}}

function home(){vai('home');disegnaHome()}
const STELLINA=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STARP}" fill="#ffcf33" stroke="#c79500" stroke-width="1.2"/></svg>`;
// stelle prese e barra dei livelli finiti di una categoria
const punti=id=>{const n=TEMI[id].livelli.length,f=fatti(id);
  return`<span class="st">${STELLINA}${stelle(id)}/${n*3}</span><span class="barra" title="${f} livelli finiti su ${n}"><i style="width:${Math.round(f/n*100)}%"></i></span>`};
function disegnaHome(){disegnaProfilo();
  $('notaSalva').textContent=P?'':'Senza nome i progressi restano solo su questo dispositivo.';
  const a=TUTTO,tutto=TEMI[a.id]?`<button class="scheda tutto" data-t="${a.id}" style="--k:${a.k}"><span class="ico">${IC[a.ic]}</span><span><b>${esc(a.titolo)}</b><small>${esc(a.desc)} · ${TEMI[a.id].livelli.length} livelli</small></span><span class="dx">${punti(a.id)}</span></button>`:'';
  const gruppi=[];for(const x of ARGOMENTI){const g=gruppi.find(g=>g.nome===x.gruppo);g?g.voci.push(x):gruppi.push({nome:x.gruppo,voci:[x]})}
  $('argomenti').innerHTML=tutto+gruppi.map(g=>`<h2 class="gruppo">${esc(g.nome)}</h2><div class="griglia">`+g.voci.map(x=>{const T=TEMI[x.id];
    const sotto=x.desc?`<small>${esc(x.desc)}</small>`:'';
    if(!T)return`<button class="tessera" disabled style="--k:${x.k}"><span class="ico">${IC[x.ic]}</span><b>${esc(x.titolo)}</b>${sotto}<span class="piede"><span class="presto">In arrivo</span></span></button>`;
    return`<button class="tessera" data-t="${x.id}" style="--k:${x.k}"><span class="ico">${IC[x.ic]}</span><b>${esc(x.titolo)}</b>${sotto}<span class="piede">${punti(x.id)}</span></button>`}).join('')+'</div>').join('')}

function livelli(t){tema=t;vai('livelli');disegnaLivelli()}
function disegnaLivelli(){const t=tema,T=TEMI[t],a=argomento(t);
  $('lvTitolo').innerHTML=`${esc(a?a.titolo:T.nome)}<small>${a&&a.gruppo&&a.gruppo!==a.titolo?esc(a.gruppo)+' · ':''}${T.livelli.length} livelli</small>`;
  $('lvStelle').textContent=stelle(t)+'/'+T.livelli.length*3;
  $('lvgrid').innerHTML=T.livelli.map(lv=>{const p=(S.temi[t]||{})[lv.L],st=p?p.stars||0:0,nw=lv.words.filter(w=>!w.two).length;
    const vec=p&&(p.ver||1)!==(lv.ver||1),stato=vec?'<span class="stato">Nuovo schema</span>':p&&p.done?'<span class="stato ok">Completato</span>':p&&p.fill&&p.fill.some(Boolean)?'<span class="stato va">In corso</span>':'<span class="stato">Da fare</span>';
    return`<button class="lv" data-l="${lv.L}" aria-label="Livello ${lv.L}"><span class="num">${lv.L}<small><span>${lv.W}×${lv.H}</span><span>${nw} parole</span></small></span>${stato}<span class="stelle">${STAR(st>=1)+STAR(st>=2)+STAR(st>=3)}</span></button>`}).join('')}

function apri(t,l){const lv=TEMI[t]&&TEMI[t].livelli[l-1];if(!lv)return home();tema=t;L=l;pz=lv;
  const T=S.temi[t]||(S.temi[t]={});let p=T[l];
  if(!p||!Array.isArray(p.fill)||p.fill.length!==lv.W*lv.H||(p.ver||1)!==(lv.ver||1))p=T[l]={fill:Array(lv.W*lv.H).fill(''),rev:[],bad:[],hl:0,hw:0,hc:0,t:0,done:false,stars:p&&p.stars||0,agg:p?Date.now():0,ver:lv.ver||1,nuovo:1};
  if(p.nuovo){delete p.nuovo;regala(lv,p)}
  C=p;vai('gioco');setup();$('tim').textContent=fmt(C.t);clearInterval(timer);timer=setInterval(tick,1000);save();
  if(C.done){$('board').classList.add('win');toast('Livello già completato. Con «Ricomincia livello» lo rifai da capo.',4200)}
  else if(S.tip){toast('Tocca una casella e scrivi. Toccala di nuovo per girare la parola.',5200)}}

// nei primi livelli alcune lettere sono già scritte (lv.dati: caselle), come aiuto che non toglie stelle
function regala(lv,p){const so={};lv.words.forEach(w=>{for(let i=0;i<w.w.length;i++)so[(w.y+(w.d==='v'?i:0))*lv.W+w.x+(w.d==='h'?i:0)]=w.w[i]});
  for(const k of lv.dati||[])if(so[k]&&!p.rev.includes(k)){p.fill[k]=so[k];p.rev.push(k)}}
function setup(){
  sol=Array(pz.W*pz.H).fill('');cw=Array(pz.W*pz.H).fill(null).map(()=>({}));
  pz.words.forEach((w,wi)=>{for(let i=0;i<w.w.length;i++){const x=w.x+(w.d==='h'?i:0),y=w.y+(w.d==='v'?i:0),k=y*pz.W+x;sol[k]=w.w[i];cw[k][w.d]=wi}});
  const f=pz.words[0];sel={i:f.y*pz.W+f.x,d:f.d};
  const b=$('board');b.className='board';b.style.gridTemplateColumns=`repeat(${pz.W},var(--c))`;
  const num={};pz.words.forEach(w=>num[w.y*pz.W+w.x]=w.n);
  b.innerHTML=sol.map((s,k)=>s?`<div class="cell" data-k="${k}">${num[k]?`<span class="n">${num[k]}</span>`:''}<span class="l"></span></div>`:'<div class="cell x"></div>').join('');
  zoom=1;renderLists();size();draw();
  $('lvl').textContent='Livello '+L;const a=argomento(tema);$('brand').innerHTML=`${esc(a?a.titolo:TEMI[tema].nome)}<small>cruciverba a tema</small>`;
}

// schemi grandi: caselle mai sotto i 28px (si scorre), più i tasti + e − per lo zoom
let zoom=1;
function size(){if(!pz||!$('gioco').classList.contains('on'))return;const r=$('wrap').getBoundingClientRect(),big=pz.W>13||pz.H>13;
  const fit=Math.floor(Math.min((r.width-12-(pz.W-1))/pz.W,(r.height-12-(pz.H-1))/pz.H));
  const c=Math.round(Math.max(12,Math.min(64,Math.max(big?28:22,Math.min(56,fit))*zoom)));
  const b=$('board');b.style.setProperty('--c',c+'px');b.classList.toggle('tiny',c<20);
  $('zoom').hidden=!big;
  // se si scorre, un po' di spazio sotto: le ultime caselle non restano dietro ai tasti + e −
  b.style.marginBottom=big&&(b.offsetWidth+4>r.width||b.offsetHeight+4>r.height)?'60px':''}
function seeCur(){const el=$('board').querySelector('.cell.cur');if(!el)return;const w=$('wrap'),e=el.getBoundingClientRect(),r=w.getBoundingClientRect(),m=14;
  if(e.left<r.left+m)w.scrollLeft-=r.left+m-e.left;else if(e.right>r.right-m)w.scrollLeft+=e.right-r.right+m;
  if(e.top<r.top+m)w.scrollTop-=r.top+m-e.top;else if(e.bottom>r.bottom-m)w.scrollTop+=e.bottom-r.bottom+m;
  if(!$('zoom').hidden){const a=el.getBoundingClientRect(),z=$('zoom').getBoundingClientRect();if(a.right>z.left-4&&a.bottom>z.top-4)w.scrollTop+=a.bottom-z.top+8}}

const wordCells=wi=>{const w=pz.words[wi];return[...w.w].map((_,i)=>(w.y+(w.d==='v'?i:0))*pz.W+w.x+(w.d==='h'?i:0))};
const curWi=()=>{const c=cw[sel.i];if(c[sel.d]==null)sel.d=sel.d==='h'?'v':'h';return c[sel.d]};
function draw(){
  const wi=curWi(),wc=new Set(wordCells(wi)),F=C.fill,rev=new Set(C.rev),bad=new Set(C.bad);
  for(const el of $('board').children){if(!el.dataset.k)continue;const k=+el.dataset.k;
    el.className='cell'+(wc.has(k)?' w':'')+(k===sel.i?' cur':'')+(rev.has(k)?' rev':'')+(bad.has(k)?' bad':'');
    el.lastChild.textContent=F[k]}
  const w=pz.words[wi];
  $('clueMeta').innerHTML=`<span>${w.n} ${w.d==='h'?'orizzontale':'verticale'}</span><span class="pill" style="--k:${KOL[w.cat]||'#2d5fca'}"><i></i>${esc(CAT[w.cat]||'')}</span><span>${w.w.length} lettere</span>`;
  $('clueText').textContent=w.clue;
  for(const Ls of[$('lists'),$('lists2')])for(const li of Ls.querySelectorAll('li')){const i=+li.dataset.w;
    li.classList.toggle('on',i===wi);li.classList.toggle('ok',wordCells(i).every(k=>F[k]))}
  seeCur();
}
function renderLists(){
  const part=d=>pz.words.map((w,i)=>w.d!==d?'':`<li data-w="${i}"><b>${w.n}</b><span>${esc(w.clue)} <span class="q">(${w.w.length})</span></span></li>`).join('');
  const h=`<h3>Orizzontali</h3><ol>${part('h')}</ol><h3>Verticali</h3><ol>${part('v')}</ol>`;
  $('lists').innerHTML=h;$('lists2').innerHTML=h;
}

function selectWord(wi,toEmpty=true){const w=pz.words[wi],cells=wordCells(wi);sel.d=w.d;
  sel.i=toEmpty?(cells.find(k=>!C.fill[k])??cells[0]):cells[0];draw()}
function nextWord(step){const wi=curWi(),n=pz.words.length;
  for(let s=1;s<=n;s++){const j=((wi+step*s)%n+n)%n;if(wordCells(j).some(k=>!C.fill[k])||s===n){selectWord(j);return}}}

function type(ch){if(C.done)return;const F=C.fill,k=sel.i,was=F[k];
  if(!C.rev.includes(k)){F[k]=ch;C.bad=C.bad.filter(b=>b!==k)}
  if(complete()){persist();return}
  const cells=wordCells(curWi()),p=cells.indexOf(k),after=cells.slice(p+1).find(c=>!F[c]),any=cells.find(c=>!F[c]);
  if(after!=null)sel.i=after;else if(any!=null)sel.i=any;
  else if(!was){nextWord(1);persist();return}
  else if(p<cells.length-1)sel.i=cells[p+1];
  draw();persist()}
function back(){if(C.done)return;const F=C.fill,rev=C.rev;
  if(F[sel.i]&&!rev.includes(sel.i)){F[sel.i]=''}else{const cells=wordCells(curWi()),p=cells.indexOf(sel.i);
    if(p>0){sel.i=cells[p-1];if(!rev.includes(sel.i))F[sel.i]=''}}
  C.bad=C.bad.filter(b=>b!==sel.i);draw();persist()}
function move(dx,dy){const d=dx?'h':'v';if(cw[sel.i][d]!=null&&sel.d!==d){sel.d=d;draw();return}
  let x=sel.i%pz.W+dx,y=Math.floor(sel.i/pz.W)+dy;
  while(x>=0&&y>=0&&x<pz.W&&y<pz.H){const k=y*pz.W+x;if(sol[k]){sel.i=k;if(cw[k][d]!=null)sel.d=d;draw();return}x+=dx;y+=dy}}

function complete(){const F=C.fill;if(sol.some((s,k)=>s&&!F[k]))return false;
  if(sol.every((s,k)=>!s||F[k]===s)){win();return true}
  toast('Schema pieno, ma c\'è qualche errore. Prova Controlla.');return false}

function hintLetter(){if(C.done)return;const F=C.fill;
  let k=(F[sel.i]!==sol[sel.i])?sel.i:wordCells(curWi()).find(c=>F[c]!==sol[c]);
  if(k==null)k=sol.findIndex((s,i)=>s&&F[i]!==s);if(k<0)return;
  F[k]=sol[k];C.rev.push(k);C.bad=C.bad.filter(b=>b!==k);C.hl++;
  if(!complete())draw();persist()}
function hintWord(){if(C.done)return;const F=C.fill;let ch=0;
  for(const k of wordCells(curWi()))if(F[k]!==sol[k]){F[k]=sol[k];C.rev.push(k);ch++}
  if(!ch){toast('Questa parola è già giusta.');return}
  C.hw++;C.bad=C.bad.filter(b=>F[b]!==sol[b]);if(!complete()){nextWord(1)}persist()}
function check(){if(C.done)return;const F=C.fill;C.bad=sol.map((s,k)=>s&&F[k]&&F[k]!==s?k:-1).filter(k=>k>=0);C.hc++;
  const n=C.bad.length;toast(n?`${n} ${n===1?'lettera sbagliata':'lettere sbagliate'}, segnate in rosso.`:'Finora è tutto giusto!');draw();persist()}

const fmt=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
function win(){const c=C;c.done=true;const pen=c.hl+c.hw*3,st=pen===0?3:pen<=3?2:1;
  c.stars=Math.max(c.stars||0,st);c.agg=Date.now();S.tip=0;save();modifiche++;programma(0);draw();
  $('board').classList.add('win');if(pz.words.length<=20)$('board').classList.add('anim');
  const n=TEMI[tema].livelli.length,ultimo=L>=n;
  setTimeout(()=>{$('winT').textContent=`Livello ${L} completato`;$('winS').innerHTML=STAR(st>=1)+STAR(st>=2)+STAR(st>=3);
    const aiuti=c.hl+c.hw;$('winP').textContent=`Tempo ${fmt(c.t)} · ${aiuti?aiuti+(aiuti===1?' aiuto':' aiuti'):'nessun aiuto'}`+(st<3?' · senza aiuti prendi 3 stelle':'');
    $('goNext').textContent=ultimo?'Torna alle categorie':`Avanti: livello ${L+1}`;
    $('goList').hidden=false;$('win').classList.add('on');$('goNext').focus()},650)}
function goNext(){$('win').classList.remove('on');const n=TEMI[tema].livelli.length;if(L>=n)home();else apri(tema,L+1)}

let tT=0;function toast(m,ms=2600){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),ms)}
function persist(){C.agg=Date.now();modifiche++;clearTimeout(saveT);saveT=setTimeout(save,300);programma(15000)}
function restart(){C.fill=C.fill.map(()=>'');C.rev=[];C.bad=[];C.done=false;C.hl=C.hw=C.hc=0;C.t=0;C.agg=Date.now();modifiche++;regala(pz,C);
  $('sheet').classList.remove('on');save();programma(2000);setup();$('tim').textContent=fmt(0)}

// ------------------------------------------------- salvataggi nell'archivio, con il nome di chi gioca
// Senza nome i progressi stanno solo qui (localStorage). Con un nome e un codice segreto vanno anche nell'app
// dell'archivio: entrando, i progressi di questo dispositivo si uniscono a quelli già salvati; poi ogni cambiamento
// parte dopo qualche secondo (subito a fine livello e uscendo). Per ogni livello vince la versione cambiata per
// ultima e le stelle restano le migliori: così si gioca sul telefono e sul PC senza perdere niente.
let base=null,ultimo=null,modifiche=0,inviate=-1;
const rete={stato:'',ora:0,timer:0,alle:0,inviando:false,ancora:false,attesa:5000};
function conTempo(url,opz,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);return fetch(url,{...opz,signal:c.signal}).finally(()=>clearTimeout(t))}
async function trovaArchivio(nuovo){
  if(PROVA_ARCHIVIO)return PROVA_ARCHIVIO;
  if(base&&!nuovo)return base;
  const j=await(await conTempo(INDIRIZZO+'?t='+Date.now(),{cache:'no-store'},10000)).json();
  if(!j||typeof j.url!=='string'||!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(j.url))throw new Error('indirizzo');
  return base=j.url}
async function chiama(azione,corpo){   // POST con testo semplice: niente richiesta OPTIONS; se il tunnel è cambiato riprova
  let errore;
  for(let giro=0;giro<2;giro++){
    try{const b=await trovaArchivio(giro>0);
      const r=await conTempo(b+'/api/giochi/'+azione,{method:'POST',body:JSON.stringify({gioco:GIOCO,...corpo}),cache:'no-store',credentials:'omit'},20000);
      if((r.headers.get('content-type')||'').includes('application/json')){const j=await r.json();j.codice=r.status;return j}
      errore=new Error('risposta '+r.status)}
    catch(e){errore=e}}
  throw errore}
function programma(ms){if(!P||!P.gettone)return;const quando=Date.now()+ms;if(rete.timer&&rete.alle<=quando)return;
  clearTimeout(rete.timer);rete.alle=quando;rete.timer=setTimeout(()=>{rete.timer=0;sincronizza()},ms)}
async function sincronizza(){
  if(!P||!P.gettone)return;
  if(rete.inviando){rete.ancora=true;return}
  rete.inviando=true;rete.ancora=false;clearTimeout(rete.timer);rete.timer=0;segnaRete('salvo');
  const m=modifiche,p=P;
  try{const r=await chiama('sincronizza',{nome:p.nome,gettone:p.gettone,dati:S});
    if(P!==p)return;   // nel frattempo è uscito
    if(r.codice===200&&r.dati){adotta(r.dati);inviate=m;rete.attesa=5000;segnaRete('ok');if(modifiche!==m)programma(3000)}
    else if(r.codice===401){P.gettone='';salvaP();segnaRete('');if($('home').classList.contains('on'))disegnaProfilo()}
    else throw new Error(r.errore||'risposta '+r.codice)}
  catch(e){if(P===p){segnaRete('fuori');clearTimeout(rete.timer);rete.alle=Date.now()+rete.attesa;
    rete.timer=setTimeout(()=>{rete.timer=0;sincronizza()},rete.attesa);rete.attesa=Math.min(rete.attesa*2,300000)}}
  finally{rete.inviando=false;if(rete.ancora)programma(1000)}}
function faro(){   // pagina chiusa o nascosta: l'ultimo salvataggio parte anche se la pagina se ne va
  if(!P||!P.gettone||!base&&!PROVA_ARCHIVIO||modifiche===inviate)return;
  try{navigator.sendBeacon((PROVA_ARCHIVIO||base)+'/api/giochi/sincronizza',JSON.stringify({gioco:GIOCO,nome:P.nome,gettone:P.gettone,dati:S}))}catch(e){}}
function unisci(a,b){   // a = qui, b = archivio: per ogni livello il più recente, le stelle migliori; a parità resta quello di qui
  const out={...a,temi:{},tip:a.tip!==0&&b.tip!==0?1:0};
  for(const t of new Set([...Object.keys(a.temi||{}),...Object.keys(b.temi||{})])){
    const la=(a.temi||{})[t]||{},lb=(b.temi||{})[t]||{};out.temi[t]={};
    for(const l of new Set([...Object.keys(la),...Object.keys(lb)])){const pa=la[l],pb=lb[l];let p=pa||pb;
      if(pa&&pb){p=(pb.agg||0)>(pa.agg||0)?pb:pa;
        p.stars=Math.max(pa.stars||0,pb.stars||0);if((pa.agg||0)===(pb.agg||0))p.t=Math.max(pa.t||0,pb.t||0)}
      out.temi[t][l]=p}}
  return out}
function adotta(srv){
  ultimo=srv;const n=unisci(S,srv);S.temi=n.temi;S.tip=n.tip;
  try{localStorage.setItem(chiaveS(),JSON.stringify(S))}catch(e){}
  if($('gioco').classList.contains('on')&&tema&&L){const p=S.temi[tema]&&S.temi[tema][L];   // dall'altro dispositivo una versione più nuova
    if(p&&p!==C&&Array.isArray(p.fill)&&p.fill.length===C.fill.length){C=p;draw();$('tim').textContent=fmt(C.t);$('board').classList.toggle('win',!!C.done)}}
  else if($('livelli').classList.contains('on')&&tema)disegnaLivelli();
  else if($('home').classList.contains('on'))disegnaHome()}
const ora2=t=>new Date(t).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
function testoRete(){return rete.stato==='salvo'?'Salvataggio nell\'archivio…':rete.stato==='ok'?'Salvato nell\'archivio alle '+ora2(rete.ora):
  rete.stato==='fuori'?'Archivio non raggiungibile: i progressi restano qui e partono appena torna.':'I progressi si salvano nell\'archivio.'}
function segnaRete(s){rete.stato=s;if(s==='ok')rete.ora=Date.now();const el=$('statoRete');if(el){el.textContent=testoRete();el.classList.toggle('err',s==='fuori')}}
function disegnaProfilo(){const el=$('profilo');
  if(!P){el.innerHTML=`<span class="av" aria-hidden="true">${IC.utente}</span><span class="pi"><b>Salva i progressi con il tuo nome</b><small>Così li ritrovi su ogni telefono e computer.</small></span><span class="az"><button class="btn pieno" id="apriEntra">Entra</button></span>`;return}
  const ini=esc([...P.nome][0].toUpperCase());
  if(!P.gettone){el.innerHTML=`<span class="av" aria-hidden="true">${ini}</span><span class="pi"><b>${esc(P.nome)}</b><small class="err">Entra di nuovo con il tuo codice per salvare nell'archivio.</small></span><span class="az"><button class="btn pieno" id="apriEntra">Entra</button><button class="btn" id="esci">Esci</button></span>`;return}
  el.innerHTML=`<span class="av" aria-hidden="true">${ini}</span><span class="pi"><b>Ciao, ${esc(P.nome)}</b><small id="statoRete" role="status" class="${rete.stato==='fuori'?'err':''}">${testoRete()}</small></span><span class="az"><button class="btn" id="esci">Esci</button></span>`}

// finestra per entrare (o creare il profilo la prima volta)
let modo='entra';
function impostaModo(){const c=modo==='crea';$('eRipetiL').hidden=!c;$('eTitolo').textContent=c?'Nuovo profilo':'Entra con il tuo nome';
  $('eSotto').textContent=c?`Nessuno usa ancora «${$('eNome').value.replace(/\s+/g,' ').trim()}»: ripeti il codice segreto e il profilo è tuo.`:'Scrivi il tuo nome e un codice segreto che scegli tu. La prima volta il profilo si crea qui.';
  $('eVai').textContent=c?'Crea il profilo':'Entra';$('eCodice').setAttribute('autocomplete',c?'new-password':'current-password')}
function apriEntra(){modo='entra';$('eNome').value=P?P.nome:'';$('eCodice').value='';$('eRipeti').value='';$('eErr').textContent='';impostaModo();
  $('entra').classList.add('on');($('eNome').value?$('eCodice'):$('eNome')).focus()}
function chiudiEntra(){$('entra').classList.remove('on');const b=$('apriEntra');if(b)b.focus()}
async function inviaEntra(){
  const nome=$('eNome').value.replace(/\s+/g,' ').trim(),codice=$('eCodice').value,err=$('eErr'),b=$('eVai');
  if(nome.length<2||nome.length>20||!NOME.test(nome)){err.textContent='Il nome deve avere da 2 a 20 caratteri: lettere, cifre e spazi.';$('eNome').focus();return}
  if(codice.length<4||codice.length>40){err.textContent='Il codice segreto deve avere da 4 a 40 caratteri.';$('eCodice').focus();return}
  if(modo==='crea'&&$('eRipeti').value!==codice){err.textContent='I due codici non sono uguali.';$('eRipeti').focus();return}
  err.textContent='';b.disabled=true;b.textContent='Un attimo…';
  try{const r=await chiama('entra',{nome,codice,crea:modo==='crea',dati:S});
    if(r.codice===200&&r.gettone)return entrato(r);
    if(r.codice===404&&r.nuovo){modo='crea';impostaModo();$('eRipeti').focus();return}
    err.textContent=r.errore||'Qualcosa non va: riprova.'}
  catch(e){err.textContent='L\'archivio non risponde adesso: riprova tra un minuto.'}
  finally{b.disabled=false;b.textContent=modo==='crea'?'Crea il profilo':'Entra'}}
function entrato(r){
  const eraOspite=!P;
  P={nome:r.nome,gettone:r.gettone};salvaP();
  S=Object.assign(vuoto(),load(chiaveS())||{});   // quello che questo profilo aveva già qui
  adotta(r.dati);save();                          // + l'archivio (dove ora ci sono anche i progressi fatti senza nome)
  if(eraOspite){try{localStorage.removeItem(KEY)}catch(e){}}
  rete.stato='ok';rete.ora=Date.now();chiudiEntra();disegnaHome();programma(1500)}
async function esci(){if(!P)return;const p=P;
  if(p.gettone){await sincronizza();chiama('esci',{nome:p.nome,gettone:p.gettone}).catch(()=>{})}
  P=null;salvaP();clearTimeout(rete.timer);rete.timer=0;rete.stato='';ultimo=null;
  S=Object.assign(vuoto(),load(KEY)||{});disegnaHome();const b=$('apriEntra');if(b)b.focus()}

// tastiera sullo schermo
$('kb').innerHTML=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM-'].map(r=>`<div class="r">${[...r].map(c=>c==='-'?'<button class="del" data-k="del" aria-label="Cancella"><svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12.5 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>':`<button data-k="${c}">${c}</button>`).join('')}</div>`).join('');
$('kb').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.dataset.k==='del'?back():type(b.dataset.k)});
$('board').addEventListener('click',e=>{const el=e.target.closest('.cell');if(!el||!el.dataset.k||C.done)return;const k=+el.dataset.k;
  if(k===sel.i){const o=sel.d==='h'?'v':'h';if(cw[k][o]!=null)sel.d=o}else{sel.i=k;if(cw[k][sel.d]==null)sel.d=sel.d==='h'?'v':'h'}draw()});
for(const Ls of[$('lists'),$('lists2')])Ls.addEventListener('click',e=>{const li=e.target.closest('li');if(!li)return;selectWord(+li.dataset.w);$('sheet').classList.remove('on')});
$('clueTxt').addEventListener('click',()=>{const o=sel.d==='h'?'v':'h';if(cw[sel.i][o]!=null){sel.d=o;draw()}});
$('prev').addEventListener('click',()=>nextWord(-1));$('next').addEventListener('click',()=>nextWord(1));
$('hLetter').addEventListener('click',hintLetter);$('hWord').addEventListener('click',hintWord);$('hCheck').addEventListener('click',check);
$('openList').addEventListener('click',()=>$('sheet').classList.add('on'));$('closeList').addEventListener('click',()=>$('sheet').classList.remove('on'));
for(const id of['reset1','reset2'])$(id).addEventListener('click',restart);
$('goNext').addEventListener('click',goNext);$('goList').addEventListener('click',()=>livelli(tema));
$('zIn').addEventListener('click',()=>{zoom=Math.min(zoom*1.25,2.4);size();seeCur()});
$('zOut').addEventListener('click',()=>{zoom=Math.max(zoom*.8,.3);size();seeCur()});
$('argomenti').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b&&TEMI[b.dataset.t])livelli(b.dataset.t)});
// tasto «indietro» del telefono (nell'app): chiude la finestra aperta, poi livello → livelli → categorie → menu
window.indietro=()=>{
  if($('entra').classList.contains('on')){chiudiEntra();return true}
  if($('sheet').classList.contains('on')){$('sheet').classList.remove('on');return true}
  if($('gioco').classList.contains('on')){livelli(tema);return true}
  if($('livelli').classList.contains('on')){home();return true}
  return false};
$('lvgrid').addEventListener('click',e=>{const b=e.target.closest('.lv');if(b)apri(tema,+b.dataset.l)});
$('toHome').addEventListener('click',home);$('toLivelli').addEventListener('click',()=>livelli(tema));
$('profilo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='apriEntra')apriEntra();else if(b.id==='esci')esci()});
$('fEntra').addEventListener('submit',e=>{e.preventDefault();inviaEntra()});
$('eAnnulla').addEventListener('click',chiudiEntra);
$('eNome').addEventListener('input',()=>{if(modo==='crea'){modo='entra';impostaModo()}});
$('entra').addEventListener('keydown',e=>{if(e.key==='Escape')chiudiEntra()});
$('entra').addEventListener('click',e=>{if(e.target===$('entra'))chiudiEntra()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){save();faro()}else programma(500)});
window.addEventListener('online',()=>programma(1000));
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||!$('gioco').classList.contains('on'))return;
  if(e.target.closest&&e.target.closest('input,textarea'))return;
  if($('win').classList.contains('on')){if(e.key==='Enter'){e.preventDefault();goNext()}return}
  if($('sheet').classList.contains('on')){if(e.key==='Escape')$('sheet').classList.remove('on');return}
  const k=e.key;if(/^[a-zA-Z]$/.test(k)){e.preventDefault();type(k.toUpperCase())}
  else if(k==='Backspace'||k==='Delete'){e.preventDefault();back()}
  else if(k==='ArrowLeft'){e.preventDefault();move(-1,0)}else if(k==='ArrowRight'){e.preventDefault();move(1,0)}
  else if(k==='ArrowUp'){e.preventDefault();move(0,-1)}else if(k==='ArrowDown'){e.preventDefault();move(0,1)}
  else if(k==='Tab'||k==='Enter'){e.preventDefault();nextWord(e.shiftKey?-1:1)}
  else if(k===' '){e.preventDefault();const o=sel.d==='h'?'v':'h';if(cw[sel.i][o]!=null){sel.d=o;draw()}}});
new ResizeObserver(size).observe($('wrap'));
function tick(){if(document.hidden||!C||C.done||!$('gioco').classList.contains('on')||$('win').classList.contains('on'))return;C.t++;$('tim').textContent=fmt(C.t);if(C.t%5===0)save()}

P=leggiP();
S=Object.assign(vuoto(),load(chiaveS())||{});
home();
if(P&&P.gettone)sincronizza();
window.__temi={S:()=>S,P:()=>P,TEMI,apri,livelli,home};
}
