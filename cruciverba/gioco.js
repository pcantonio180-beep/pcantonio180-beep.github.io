{
const CAT={v:'Vita di tutti i giorni',f:'Cibo',a:'Natura',g:'Videogiochi',t:'Informatica',c:'Sport',n:'Napoli',l:'Letteratura',h:'Storia',p:'Filosofia',r:'Arte',b:'Biologia',k:'Chimica',y:'Fisica',x:'Matematica',w:'Geografia',m:'Musica',z:'Cinema e TV',o:'Social',i:'Italiano',e:'Enigmistica',s:'Spazio',u:'Medicina',j:'Mitologia',d:'Diritto e società',q:'Economia e lavoro',mo:'Motori',tc:'Tecnologia',re:'Religioni',li:'Lingue straniere',ms:'Moda',te:'Terra e clima',fu:'Fumetti e anime',gi:'Giochi e hobby',tr:'Viaggi e trasporti',ps:'Psicologia'};
const KOL={v:'#e8772e',f:'#d42a40',a:'#2e9e5b',g:'#7a4fd0',t:'#138a8a',c:'#2e9e5b',n:'#1a45a6',l:'#b7791f',h:'#8a5a2b',p:'#5b6b8c',r:'#c2417a',b:'#d42a40',k:'#138a8a',y:'#2d5fca',x:'#1a45a6',w:'#2e9e5b',m:'#c2417a',z:'#e8772e',o:'#7a4fd0',i:'#b7791f',e:'#5b6b8c',s:'#2d5fca',u:'#d42a40',j:'#b7791f',d:'#5b6b8c',q:'#8a5a2b',mo:'#d42a40',tc:'#138a8a',re:'#7a4fd0',li:'#1a45a6',ms:'#c2417a',te:'#2e9e5b',fu:'#e8772e',gi:'#7a4fd0',tr:'#2d5fca',ps:'#5b6b8c'};
const KEY='cruciverba-v1';          // progressi senza nome; con un nome: KEY+'@'+nome
const KP='cruciverba-profilo';      // {nome,gettone} di chi gioca su questo dispositivo
const GIOCO='cruciverba';
// I salvataggi con il nome vanno nell'app dell'archivio: il suo indirizzo (tunnel) cambia a ogni
// riavvio e l'app lo scrive qui. Solo per le prove in locale si può passare ?archivio=http://127.0.0.1:porta
const INDIRIZZO='https://pcantonio180-beep.github.io/archivio/indirizzo.json';
const IN_LOCALE=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const PROVA_ARCHIVIO=(()=>{if(!IN_LOCALE)return null;
  const a=new URLSearchParams(location.search).get('archivio');return a&&/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(a)?a:null})();
// il nome si usa solo sul sito (e nelle prove in locale); altrove i progressi restano sul dispositivo
const CON_NOME=location.hostname==='pcantonio180-beep.github.io'||IN_LOCALE;
const NOME=/^[\p{L}\p{N}](?:[\p{L}\p{N}_ .'-]*[\p{L}\p{N}])?$/u;
const $=id=>document.getElementById(id);

// banca parole: la stessa parola può avere più definizioni (righe ripetute, anche in file diversi)
const BANK=[];{const by={};
for(const line of String(window.PAROLE||'').split('\n')){const p=line.split('|');if(p.length<4)continue;
const w=p[2].trim().toUpperCase();if(!/^[A-Z]{3,12}$/.test(w))continue;
const a={t:+p[0]||1,cat:p[1].trim(),clue:p.slice(3).join('|').trim()};if(!a.clue)continue;const e=by[w];
if(e){if(!e.alt.some(x=>x.clue===a.clue)){e.alt.push(a);e.t=Math.min(e.t,a.t)}continue}
BANK.push(by[w]={t:a.t,cat:a.cat,w,clue:a.clue,alt:[a]});}}
// si gira tra le definizioni adatte al livello: se la parola è già uscita, tocca alla definizione dopo.
// Come nelle riviste, si evita una definizione che contiene un'altra parola dello stesso schema.
const toks=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().split(/[^A-Z]+/);
function pickClue(e,T,R,used,grid){const ok=[];e.alt.forEach((a,i)=>{if(a.t<=T)ok.push(i)});if(!ok.length)ok.push(0);
  if(ok.length<2)return[e.alt[ok[0]],null];const v=used&&used['~'+e.w];
  // used['~parola'] conta le volte che la parola è uscita e cresce sempre (tra due dispositivi vale il più alto)
  const c=typeof v==='number'?v+1:Math.floor(R()*ok.length),s=c%ok.length;
  const bad=i=>grid&&toks(e.alt[i].clue).some(t=>t.length>2&&grid.has(t));
  for(let k=0;k<ok.length;k++){const i=ok[(s+k)%ok.length];if(!bad(i))return[e.alt[i],c+k]}
  return[e.alt[ok[s]],c]}

// parole di due lettere: definizione vera se c'è, altrimenti un pezzo di un'altra parola, come nelle riviste
// («Le prime due lettere di...», «Gli estremi di...», «Le vocali di...»)
const TWO={},FR={};
for(const line of String(window.DUE||'').split('\n')){const p=line.split('|');if(p.length>=3&&/^[A-Z]{2}$/.test(p[0].trim())){const s=p[0].trim();(TWO[s]||(TWO[s]=[])).push({cat:p[1].trim(),clue:p.slice(2).join('|').trim()})}}
const addF=(s,t,w)=>{if(/^[A-Z]{2}$/.test(s))(FR[s]||(FR[s]=[])).push([t,w])};
for(const e of BANK){const w=e.w,L=w.length,v=w.replace(/[^AEIOU]/g,''),c=w.replace(/[AEIOU]/g,'');
  addF(w.slice(0,2),0,w);addF(w.slice(-2),1,w);addF(w[0]+w[L-1],2,w);
  if(L%2===0&&L>=4)addF(w.slice(L/2-1,L/2+1),3,w);if(v.length===2)addF(v,4,w);if(c.length===2)addF(c,5,w)}
const FRT=[['Le prime due lettere di',"L'inizio di"],['Le ultime due lettere di','La fine di'],['Gli estremi di','La prima e l\'ultima di','I confini di'],['Il cuore di','Il centro di','In mezzo a'],['Le vocali di'],['Le consonanti di']];
// lettere vicine nell'alfabeto italiano: «Precedono la C» = AB, «Seguono la A» = BC
const ALF='ABCDEFGHILMNOPQRSTUVZ',ABC={};
for(let i=0;i+1<ALF.length;i++){const o=[];if(ALF[i+2])o.push('Precedono la '+ALF[i+2]);if(i>0)o.push('Seguono la '+ALF[i-1]);ABC[ALF[i]+ALF[i+1]]=o}
const ok2=s=>!!(TWO[s]||FR[s]||ABC[s]);
const cap=w=>w[0]+w.slice(1).toLowerCase();
function clue2(s,R,avoid,fresh){
  if(TWO[s]&&(fresh||!(FR[s]||ABC[s]))){const o=TWO[s][Math.floor(R()*TWO[s].length)];return{cat:o.cat,clue:o.clue,td:1}}
  let o=FR[s]||[];const f=o.filter(x=>!avoid.has(x[1]));if(f.length)o=f;
  if(ABC[s]&&(!o.length||R()<.3)){const a=ABC[s];return{cat:'e',clue:a[Math.floor(R()*a.length)]+" nell'alfabeto"}}
  const c=o[Math.floor(R()*o.length)],t=FRT[c[0]];avoid.add(c[1]);
  return{cat:'e',clue:`${t[Math.floor(R()*t.length)]} «${cap(c[1])}»`}}

function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// parole per livello: 3 al livello 1, poi sempre di più: 100 al livello 108, poi una in più ogni due livelli fino a 150
// (dal livello 208). Da lì la difficoltà non cresce più: i livelli vanno avanti (1000 e oltre) tutti così.
const CFG={f:3,m2:.5,wa:3,wb:1.5,cap:20,age:4,sz:.15,ar:.4,sq:40,maxL:208};
function params(L){L=Math.min(L,CFG.maxL);const n=L<=20?3+Math.floor((L-1)/2):L<=108?L-8:100+Math.floor((L-108)/2);
  // difficoltà al massimo 3: le definizioni di livello 4 erano troppo difficili (17/12/2026)
  return{tier:L<=6?1:L<=20?2:3,n,dim:Math.max(5,Math.min(37,Math.ceil(Math.sqrt(n)*CFG.f)))}}

// prima le parole mai uscite, poi quelle uscite da più tempo: così non si ripetono da un livello all'altro
// (anche dopo centinaia di livelli torna prima la parola che manca da più tempo)
function pool(P,used,L,R){
  const wg=e=>e.t===P.tier?3:e.t===P.tier-1?2:1;
  let c=BANK.filter(e=>e.t<=P.tier&&e.w.length<=P.dim);
  // niente parole uscite negli ultimi livelli, se ne restano abbastanza
  for(const a of[CFG.age,2]){const f=c.filter(e=>used[e.w]==null||L-used[e.w]>=a);if(f.length>=P.n*5){c=f;break}}
  return c.map(e=>{const last=used[e.w],r=Math.pow(R(),1/wg(e));
    return{e,k:last==null?1e6+r:L-last+r*8}}).sort((a,b)=>b.k-a.k).map(o=>o.e).slice(0,Math.max(150,P.n*CFG.cap));
}

// griglia quadrata: le parole si incrociano e possono stare affiancate se le coppie di lettere che nascono
// sono parole di due lettere (sigle, note, simboli...). Le caselle vuote diventano caselle nere.
function build(cands,P,R){
  const N=P.dim,g=new Map(),K=(x,y)=>(x+512)*2048+y+512,at=(x,y)=>g.get(K(x,y)),placed=[],twos=[],byL={};
  let x0=0,x1=0,y0=0,y1=0,cross=0;const max2=Math.floor(P.n*CFG.m2)+1;
  const fits=(w,x,y,d)=>{const dx=d==='h'?1:0,dy=1-dx,L=w.length,pd=d==='h'?'v':'h';
    if(at(x-dx,y-dy)||at(x+dx*L,y+dy*L))return null;let cr=0;const tw=[];
    for(let i=0;i<L;i++){const cx=x+dx*i,cy=y+dy*i,c=at(cx,cy);
      if(c){if(c.ch!==w[i]||c[d])return null;cr++;continue}
      const a=at(cx-dy,cy-dx),b=at(cx+dy,cy+dx);if(!a&&!b)continue;if(a&&b)return null;
      const o=a||b;if(o[pd])return null;const sg=a?-1:1;if(at(cx+sg*2*dy,cy+sg*2*dx))return null;
      const s=a?a.ch+w[i]:w[i]+b.ch;if(!(P.tier===1?TWO[s]:ok2(s)))return null;
      tw.push({s,x:a?cx-dy:cx,y:a?cy-dx:cy,d:pd,o,cx,cy})}
    if(!cr||tw.length+twos.length>max2)return null;
    const W=Math.max(x1,x+dx*(L-1))-Math.min(x0,x)+1,H=Math.max(y1,y+dy*(L-1))-Math.min(y0,y)+1;
    if(W>N||H>N)return null;return{cr,tw,W,H}};
  const put=(e,x,y,d,tw)=>{const dx=d==='h'?1:0,dy=1-dx;
    for(let i=0;i<e.w.length;i++){const cx=x+dx*i,cy=y+dy*i,k=K(cx,cy);let c=g.get(k);
      if(!c){c={ch:e.w[i],x:cx,y:cy};g.set(k,c);(byL[c.ch]||(byL[c.ch]=[])).push(c)}c[d]=1}
    for(const t of tw||[]){t.o[t.d]=1;at(t.cx,t.cy)[t.d]=1;twos.push({w:t.s,x:t.x,y:t.y,d:t.d})}
    placed.push({...e,x,y,d});x0=Math.min(x0,x);x1=Math.max(x1,x+dx*(e.w.length-1));y0=Math.min(y0,y);y1=Math.max(y1,y+dy*(e.w.length-1))};
  let fi=0;for(let i=1;i<Math.min(6,cands.length);i++)if(cands[i].w.length>cands[fi].w.length)fi=i;
  const first=cands[fi],used=new Set([first.w]);put(first,0,0,R()<.5?'h':'v');
  for(let pass=0;pass<(P.n>14?3:2)&&placed.length<P.n;pass++)for(const e of cands){if(placed.length>=P.n)break;if(used.has(e.w))continue;let best=null;
    for(let i=0;i<e.w.length;i++){const list=byL[e.w[i]];if(!list)continue;
      for(const c of list)for(const nd of['h','v']){if(c[nd])continue;
        const x=nd==='h'?c.x-i:c.x,y=nd==='h'?c.y:c.y-i,f=fits(e.w,x,y,nd);if(!f)continue;
        const s=f.cr*6+f.tw.reduce((a,t)=>a+(TWO[t.s]?CFG.wa:CFG.wb),0)-Math.abs(f.W-f.H)*CFG.ar-(f.W+f.H)*CFG.sz+R()*3;
        if(!best||s>best.s)best={x,y,d:nd,s,f}}}
    if(best){put(e,best.x,best.y,best.d,best.f.tw);used.add(e.w);cross+=best.f.cr}}
  return{placed,twos,x0,y0,x1,y1,cross};
}

function generate(L,seed,used){
  const P=params(L),R=rng(seed);let best=null;
  // tra i tentativi vince quello con tutte le parole e la forma più quadrata (niente righe intere di caselle nere)
  for(let a=0,T=P.n>40?6:P.n>14?14:40;a<T;a++){const c=pool(P,used||{},L,R);if(c.length<2)break;const b=build(c,P,R);
    b.ar=Math.abs((b.x1-b.x0)-(b.y1-b.y0));b.sc=b.placed.length*1000+b.cross*3+b.twos.length-b.ar*CFG.sq;if(!best||b.sc>best.sc)best=b;
    if(best.placed.length>=P.n&&best.ar<=(P.n>40?1:0)&&a>=2)break}
  const W=best.x1-best.x0+1,H=best.y1-best.y0+1,Q=Math.max(W,H),ox=Math.floor((Q-W)/2)-best.x0,oy=Math.floor((Q-H)/2)-best.y0;
  const inP=new Set(best.placed.map(p=>p.w));
  const words=best.placed.map(p=>{const[a,ci]=pickClue(p,P.tier,R,used,inP);const o={w:p.w,clue:a.clue,cat:a.cat,x:p.x+ox,y:p.y+oy,d:p.d};if(ci!=null)o.ci=ci;return o});
  // le definizioni «vere» delle parole di due lettere non si ripetono a ogni livello: se sono uscite da poco si usa un pezzo di un'altra parola
  const t2=new Set();
  for(const t of best.twos){const u=used&&used['#'+t.w],fresh=!t2.has(t.w)&&(u==null||L-u>=8);t2.add(t.w);
    const c=clue2(t.w,R,inP,fresh);words.push({w:t.w,clue:c.clue,cat:c.cat,x:t.x+ox,y:t.y+oy,d:t.d,two:1,td:c.td?1:0})}
  const st=[...new Set(words.map(w=>w.y*Q+w.x))].sort((a,b)=>a-b);
  words.forEach(w=>w.n=st.indexOf(w.y*Q+w.x)+1);
  words.sort((a,b)=>a.d===b.d?a.n-b.n:a.d==='h'?-1:1);
  return{L,W:Q,H:Q,words,sq:1};
}

// stato: il livello in corso (cur, con il suo schema), le stelle di ogni livello, le parole già uscite (used),
// quando è cambiato il livello in corso (agg) e l'impronta delle parole uscite che ha l'archivio (uv)
const vuoto=()=>({level:1,stars:{},used:{},cur:null,tip:1,agg:0});
let S=vuoto(),P=null;
let pz,sol,cw,sel={i:0,d:'h'},timer=null,saveT=0;
const chiaveS=()=>P?KEY+'@'+P.nome.toLowerCase():KEY;
const save=()=>{try{localStorage.setItem(chiaveS(),JSON.stringify(S))}catch(e){}};
const load=k=>{try{const s=JSON.parse(localStorage.getItem(k)||'null');if(s&&s.level)return s}catch(e){}return null};
const leggiP=()=>{try{const p=JSON.parse(localStorage.getItem(KP)||'null');if(p&&typeof p.nome==='string'&&p.nome)return{nome:p.nome,gettone:typeof p.gettone==='string'?p.gettone:''}}catch(e){}return null};
const salvaP=()=>{try{P?localStorage.setItem(KP,JSON.stringify(P)):localStorage.removeItem(KP)}catch(e){}};
const total=()=>Object.values(S.stars).reduce((a,b)=>a+b,0);
const curBuono=(c,L)=>!!(c&&c.pz&&c.pz.L===L&&c.pz.sq&&Array.isArray(c.pz.words)&&c.pz.words.length&&Array.isArray(c.fill)&&c.fill.length===c.pz.W*c.pz.H&&Array.isArray(c.rev)&&Array.isArray(c.bad));

// cambiamenti da mandare all'archivio: modifiche (livello in corso e stelle) e usate (parole uscite, mandate a parte
// perché sono tante: alla prima sincronizzazione e poi solo quando cambiano). agg conta le modifiche: ognuna vale
// uno più di tutte quelle già viste, anche arrivate da altri dispositivi. A pari livello vince chi ne ha di più, così
// un telefono o un PC rimasto indietro (riaperto senza aver ancora ricevuto le novità) non cancella quello fatto
// altrove, e gli orologi dei dispositivi non contano.
let modifiche=0,inviate=0,usate=1,usateInviate=0,aggVisto=0;
function cambiato(){S.agg=aggVisto+1;aggVisto=S.agg;modifiche++}
// le parole di uno schema tra quelle uscite (anche se lo schema arriva da un altro dispositivo); true se ne mancava qualcuna
function segnaUsate(c){const L=c.pz.L;let n=0;const metti=(k,v)=>{if(typeof v==='number'&&!(S.used[k]>=v)){S.used[k]=v;n++}};
  for(const w of c.pz.words)if(!w.two){metti(w.w,L);metti('~'+w.w,w.ci)}else if(w.td)metti('#'+w.w,L);
  return n>0}

// auto: schema fatto dal gioco da solo (aprendo il livello dopo uno finito, o se manca), non da chi gioca: ha agg 0,
// così se l'archivio ha già uno schema giocato per lo stesso livello (da un altro dispositivo) vince quello
function newPuzzle(L,reseed,auto){
  const seed=(L*7919+(reseed?Math.floor(Math.random()*1e9):(S.seedBase||(S.seedBase=Math.floor(Math.random()*1e9)))))>>>0;
  const p=generate(L,seed,S.used);
  S.cur={pz:p,fill:Array(p.W*p.H).fill(''),rev:[],bad:[],hl:0,hw:0,hc:0,t:0,done:false};segnaUsate(S.cur);
  usate++;if(auto){S.agg=0;modifiche++}else cambiato();
  save();
}
// il livello da giocare: se manca lo schema lo fa, se l'ultimo è finito passa al successivo
function prepara(){
  if(!curBuono(S.cur,S.level))newPuzzle(S.level,false,true);
  if(S.cur.done){S.level=S.cur.pz.L+1;newPuzzle(S.level,false,true)}}

function setup(){
  pz=S.cur.pz;sol=Array(pz.W*pz.H).fill('');cw=Array(pz.W*pz.H).fill(null).map(()=>({}));
  pz.words.forEach((w,wi)=>{for(let i=0;i<w.w.length;i++){const x=w.x+(w.d==='h'?i:0),y=w.y+(w.d==='v'?i:0),k=y*pz.W+x;sol[k]=w.w[i];cw[k][w.d]=wi}});
  const f=pz.words[0];sel={i:f.y*pz.W+f.x,d:f.d};
  const b=$('board');b.className='board';b.style.gridTemplateColumns=`repeat(${pz.W},var(--c))`;
  const num={};pz.words.forEach(w=>num[w.y*pz.W+w.x]=w.n);
  b.innerHTML=sol.map((s,k)=>s?`<div class="cell" data-k="${k}">${num[k]?`<span class="n">${num[k]}</span>`:''}<span class="l"></span></div>`:'<div class="cell x"></div>').join('');
  zoom=1;renderLists();size();draw();
  $('lvl').textContent='Livello '+pz.L;
  if(S.tip&&pz.L===1){toast('Tocca una casella e scrivi. Toccala di nuovo per girare la parola.',5200)}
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
  const wi=curWi(),wc=new Set(wordCells(wi)),F=S.cur.fill,rev=new Set(S.cur.rev),bad=new Set(S.cur.bad);
  for(const el of $('board').children){const k=+el.dataset.k;if(!el.dataset.k)continue;
    el.className='cell'+(wc.has(k)?' w':'')+(k===sel.i?' cur':'')+(rev.has(k)?' rev':'')+(bad.has(k)?' bad':'');
    el.lastChild.textContent=F[k]}
  const w=pz.words[wi];
  $('clueMeta').innerHTML=`<span>${w.n} ${w.d==='h'?'orizzontale':'verticale'}</span><span class="pill" style="--k:${KOL[w.cat]||'#2d5fca'}"><i></i>${CAT[w.cat]||''}</span><span>${w.w.length} lettere</span>`;
  $('clueText').textContent=w.clue;
  for(const L of[$('lists'),$('lists2')])for(const li of L.querySelectorAll('li')){const i=+li.dataset.w;
    li.classList.toggle('on',i===wi);li.classList.toggle('ok',wordCells(i).every(k=>F[k]))}
  $('tot').textContent=total();seeCur();
}

function renderLists(){
  const part=d=>pz.words.map((w,i)=>w.d!==d?'':`<li data-w="${i}"><b>${w.n}</b><span>${esc(w.clue)} <span class="q">(${w.w.length})</span></span></li>`).join('');
  const h=`<h3>Orizzontali</h3><ol>${part('h')}</ol><h3>Verticali</h3><ol>${part('v')}</ol>`;
  $('lists').innerHTML=h;$('lists2').innerHTML=h;
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function selectWord(wi,toEmpty=true){const w=pz.words[wi],cells=wordCells(wi);sel.d=w.d;
  sel.i=toEmpty?(cells.find(k=>!S.cur.fill[k])??cells[0]):cells[0];draw()}
function nextWord(step){const wi=curWi(),n=pz.words.length;
  for(let s=1;s<=n;s++){const j=((wi+step*s)%n+n)%n;if(wordCells(j).some(k=>!S.cur.fill[k])||s===n){selectWord(j);return}}}

function type(ch){if(S.cur.done)return;const F=S.cur.fill,k=sel.i,was=F[k];
  if(!S.cur.rev.includes(k)){F[k]=ch;S.cur.bad=S.cur.bad.filter(b=>b!==k)}
  if(complete()){persist();return}
  const cells=wordCells(curWi()),p=cells.indexOf(k),after=cells.slice(p+1).find(c=>!F[c]),any=cells.find(c=>!F[c]);
  if(after!=null)sel.i=after;else if(any!=null)sel.i=any;
  else if(!was){nextWord(1);persist();return}
  else if(p<cells.length-1)sel.i=cells[p+1];
  draw();persist()}
function back(){if(S.cur.done)return;const F=S.cur.fill,rev=S.cur.rev;
  if(F[sel.i]&&!rev.includes(sel.i)){F[sel.i]=''}else{const cells=wordCells(curWi()),p=cells.indexOf(sel.i);
    if(p>0){sel.i=cells[p-1];if(!rev.includes(sel.i))F[sel.i]=''}}
  S.cur.bad=S.cur.bad.filter(b=>b!==sel.i);draw();persist()}
function move(dx,dy){const d=dx?'h':'v';if(cw[sel.i][d]!=null&&sel.d!==d){sel.d=d;draw();return}
  let x=sel.i%pz.W+dx,y=Math.floor(sel.i/pz.W)+dy;
  while(x>=0&&y>=0&&x<pz.W&&y<pz.H){const k=y*pz.W+x;if(sol[k]){sel.i=k;if(cw[k][d]!=null)sel.d=d;draw();return}x+=dx;y+=dy}}

function complete(){const F=S.cur.fill;if(sol.some((s,k)=>s&&!F[k]))return false;
  if(sol.every((s,k)=>!s||F[k]===s)){win();return true}
  toast('Schema pieno, ma c\'è qualche errore. Prova Controlla.');return false}

function hintLetter(){if(S.cur.done)return;const F=S.cur.fill;
  let k=(F[sel.i]!==sol[sel.i])?sel.i:wordCells(curWi()).find(c=>F[c]!==sol[c]);
  if(k==null)k=sol.findIndex((s,i)=>s&&F[i]!==s);if(k<0)return;
  F[k]=sol[k];S.cur.rev.push(k);S.cur.bad=S.cur.bad.filter(b=>b!==k);S.cur.hl++;
  if(!complete())draw();persist()}
function hintWord(){if(S.cur.done)return;const F=S.cur.fill;let ch=0;
  for(const k of wordCells(curWi()))if(F[k]!==sol[k]){F[k]=sol[k];S.cur.rev.push(k);ch++}
  if(!ch){toast('Questa parola è già giusta.');return}
  S.cur.hw++;S.cur.bad=S.cur.bad.filter(b=>F[b]!==sol[b]);if(!complete()){nextWord(1)}persist()}
function check(){if(S.cur.done)return;const F=S.cur.fill;S.cur.bad=sol.map((s,k)=>s&&F[k]&&F[k]!==s?k:-1).filter(k=>k>=0);S.cur.hc++;
  const n=S.cur.bad.length;toast(n?`${n} ${n===1?'lettera sbagliata':'lettere sbagliate'}, segnate in rosso.`:'Finora è tutto giusto!');draw();persist()}

const STAR=on=>`<svg viewBox="0 0 24 24" class="${on?'on':''}"><path d="M12 2.6l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.4l6.6-.8z" fill="${on?'#ffcf33':'#dfe3ee'}" stroke="${on?'#c79500':'#c3c9d8'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const fmt=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
function win(){const c=S.cur;c.done=true;const pen=c.hl+c.hw*3,st=pen===0?3:pen<=3?2:1;
  S.stars[pz.L]=Math.max(S.stars[pz.L]||0,st);S.tip=0;
  cambiato();save();programma(0);draw();
  $('board').classList.add('win');if(pz.words.length<=20)$('board').classList.add('anim');
  setTimeout(()=>{if(S.cur!==c||!$('gioco').classList.contains('on'))return;
    $('winT').textContent=`Livello ${pz.L} completato`;$('winS').innerHTML=STAR(st>=1)+STAR(st>=2)+STAR(st>=3);
    const aiuti=c.hl+c.hw;$('winP').textContent=`Tempo ${fmt(c.t)} · ${aiuti?aiuti+(aiuti===1?' aiuto':' aiuti'):'nessun aiuto'}`+(st<3?' · senza aiuti prendi 3 stelle':'');
    $('goNext').textContent=`Avanti: livello ${pz.L+1}`;$('win').classList.add('on');$('goNext').focus()},650)}
function goNext(){$('win').classList.remove('on');
  if(S.cur&&S.cur.done){S.level=S.cur.pz.L+1;newPuzzle(S.level,false,true);programma(2000)}
  setup();$('tim').textContent=fmt(S.cur.t)}

let tT=0;function toast(m,ms=2600){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),ms)}
function persist(){cambiato();clearTimeout(saveT);saveT=setTimeout(save,300);programma(Date.now()-rete.ora>30000?500:15000)}

function restart(){S.cur.fill=S.cur.fill.map(()=>'');S.cur.rev=[];S.cur.bad=[];S.cur.done=false;$('sheet').classList.remove('on');cambiato();save();programma(2000);setup()}
function reshuffle(){newPuzzle(pz.L,true);$('sheet').classList.remove('on');setup();programma(2000);toast('Nuovo schema per il livello '+pz.L)}

// ------------------------------------------------- menu: il Cruciverba infinito e le modalità in arrivo
function vai(id){
  if(id!=='gioco'&&$('gioco').classList.contains('on')){save();programma(300)}   // uscendo dal gioco si salva subito
  for(const s of document.querySelectorAll('.screen'))s.classList.toggle('on',s.id===id);
  $('sheet').classList.remove('on');$('win').classList.remove('on');$('entra').classList.remove('on');tentativo++;
  if(id!=='gioco'){clearInterval(timer);timer=null}}
function home(){vai('home');disegnaHome()}
function disegnaHome(){disegnaProfilo();
  const lv=S.cur&&S.cur.done&&S.cur.pz&&S.cur.pz.L===S.level?S.level+1:S.level;
  $('hLivello').textContent='Livello '+lv;$('hStelle').textContent=total();
  $('notaSalva').textContent=CON_NOME&&!P?'Senza nome i progressi restano solo su questo dispositivo.':''}
function gioca(){prepara();vai('gioco');setup();$('tim').textContent=fmt(S.cur.t);clearInterval(timer);timer=setInterval(tick,1000);
  if(modifiche!==inviate||usate!==usateInviate)programma(2000)}

// ------------------------------------------------- salvataggi nell'archivio, con il nome di chi gioca
// Senza nome i progressi stanno solo qui (localStorage). Con un nome e un codice segreto vanno anche nell'app
// dell'archivio: entrando, i progressi di questo dispositivo si uniscono a quelli già salvati; poi ogni cambiamento
// parte dopo qualche secondo (subito a fine livello e uscendo). Vince il livello più avanti (a pari livello quello
// cambiato per ultimo), le stelle restano le migliori: così si gioca sul telefono e sul PC senza perdere niente.
let base=null;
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
const perArchivio=conUsate=>{const d={level:S.level,stars:S.stars,cur:S.cur,seedBase:S.seedBase||0,agg:S.agg||0,tip:S.tip};if(conUsate)d.used=S.used;return d};
async function sincronizza(){
  if(!P||!P.gettone)return;
  if(rete.inviando){rete.ancora=true;return}
  rete.inviando=true;rete.ancora=false;clearTimeout(rete.timer);rete.timer=0;segnaRete('salvo');
  const m=modifiche,u=usate,conUsate=usate!==usateInviate,p=P;
  try{const r=await chiama('sincronizza',{nome:p.nome,gettone:p.gettone,dati:perArchivio(conUsate),uv:S.uv||''});
    if(P!==p)return;   // nel frattempo è uscito
    if(r.codice===200&&r.dati){inviate=m;if(conUsate)usateInviate=u;adotta(r.dati);rete.attesa=5000;segnaRete('ok');
      if(modifiche!==inviate||usate!==usateInviate)programma(3000)}
    else if(r.codice===401){P.gettone='';salvaP();segnaRete('');if($('home').classList.contains('on'))disegnaProfilo()}
    else throw new Error(r.errore||'risposta '+r.codice)}
  catch(e){if(P===p){segnaRete('fuori');clearTimeout(rete.timer);rete.alle=Date.now()+rete.attesa;
    rete.timer=setTimeout(()=>{rete.timer=0;sincronizza()},rete.attesa);rete.attesa=Math.min(rete.attesa*2,300000)}}
  finally{rete.inviando=false;if(rete.ancora)programma(1000)}}
function faro(){   // pagina chiusa o nascosta: l'ultimo salvataggio parte anche se la pagina se ne va (senza le parole uscite)
  if(!P||!P.gettone||!base&&!PROVA_ARCHIVIO||modifiche===inviate)return;
  try{navigator.sendBeacon((PROVA_ARCHIVIO||base)+'/api/giochi/sincronizza',JSON.stringify({gioco:GIOCO,nome:P.nome,gettone:P.gettone,dati:perArchivio(false),uv:S.uv||''}))}catch(e){}}
// quanto è avanti uno stato: livello (finito conta mezzo livello in più), poi se ha lo schema, poi quante modifiche (agg)
const posto=d=>[(d.level||0)*2+(d.cur&&d.cur.done?1:0),d.cur?1:0,d.agg||0];
function piuAvanti(a,b){const x=posto(a),y=posto(b);for(let i=0;i<3;i++)if(x[i]!==y[i])return x[i]>y[i];return false}
// a pari posto vince quello dell'archivio (come fa l'archivio), se lo schema o le lettere sono diversi
const firma=c=>c&&c.pz&&Array.isArray(c.pz.words)?JSON.stringify([c.pz.L,c.pz.words.map(w=>w.w+' '+w.x+' '+w.y+' '+w.d),c.fill,!!c.done]):'';
function adotta(srv){   // quello che rimanda l'archivio, unito a quello di qui
  if(!srv||typeof srv!=='object'||!(srv.level>=1))return;
  aggVisto=Math.max(aggVisto,srv.agg||0);
  const prima=S.cur;
  if(piuAvanti(srv,S)||!piuAvanti(S,srv)&&firma(srv.cur)!==firma(S.cur)){
    S.level=srv.level;S.cur=curBuono(srv.cur,srv.level)?srv.cur:null;S.agg=srv.agg||0;if(srv.seedBase)S.seedBase=srv.seedBase;
    if(S.cur&&segnaUsate(S.cur))usate++}
  for(const k in srv.stars||{}){const v=srv.stars[k];if(typeof v==='number'&&v>(S.stars[k]||0))S.stars[k]=v}
  if(srv.used&&typeof srv.used==='object')for(const k in srv.used){const v=srv.used[k];if(typeof v==='number'&&!(S.used[k]>=v))S.used[k]=v}
  if(typeof srv.uv==='string')S.uv=srv.uv;
  if(srv.tip===0)S.tip=0;
  save();
  if($('gioco').classList.contains('on')){
    if(S.cur!==prima){$('win').classList.remove('on');prepara();setup();$('tim').textContent=fmt(S.cur.t);toast('Progressi aggiornati da un altro dispositivo.',3600)}
    else $('tot').textContent=total()}
  else if($('home').classList.contains('on'))disegnaHome()}
const ora2=t=>new Date(t).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'});
function testoRete(){return rete.stato==='salvo'?'Salvataggio nell\'archivio…':rete.stato==='ok'?'Salvato nell\'archivio alle '+ora2(rete.ora):
  rete.stato==='fuori'?'Archivio non raggiungibile: i progressi restano qui e partono appena torna.':'I progressi si salvano nell\'archivio.'}
function segnaRete(s){rete.stato=s;if(s==='ok')rete.ora=Date.now();const el=$('statoRete');if(el){el.textContent=testoRete();el.classList.toggle('err',s==='fuori')}}
const IC_UTENTE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
function disegnaProfilo(){if(!CON_NOME)return;const el=$('profilo');
  if(!P){el.innerHTML=`<span class="av" aria-hidden="true">${IC_UTENTE}</span><span class="pi"><b>Salva i progressi con il tuo nome</b><small>Così li ritrovi su ogni telefono e computer.</small></span><span class="az"><button class="btn pieno" id="apriEntra">Entra</button></span>`;return}
  const ini=esc([...P.nome][0].toUpperCase());
  if(!P.gettone){el.innerHTML=`<span class="av" aria-hidden="true">${ini}</span><span class="pi"><b>${esc(P.nome)}</b><small class="err">Entra di nuovo con il tuo codice per salvare nell'archivio.</small></span><span class="az"><button class="btn pieno" id="apriEntra">Entra</button><button class="btn" id="esci">Esci</button></span>`;return}
  el.innerHTML=`<span class="av" aria-hidden="true">${ini}</span><span class="pi"><b>Ciao, ${esc(P.nome)}</b><small id="statoRete" role="status" class="${rete.stato==='fuori'?'err':''}">${testoRete()}</small></span><span class="az"><button class="btn" id="esci">Esci</button></span>`}

// finestra per entrare (o creare il profilo la prima volta)
let modo='entra',tentativo=0;   // tentativo: ogni finestra aperta o chiusa e ogni schermata nuova annullano la risposta in arrivo
function impostaModo(){const c=modo==='crea';$('eRipetiL').hidden=!c;$('eTitolo').textContent=c?'Nuovo profilo':'Entra con il tuo nome';
  $('eSotto').textContent=c?`Nessuno usa ancora «${$('eNome').value.replace(/\s+/g,' ').trim()}»: ripeti il codice segreto e il profilo è tuo.`:'Scrivi il tuo nome e un codice segreto che scegli tu. La prima volta il profilo si crea qui.';
  $('eVai').textContent=c?'Crea il profilo':'Entra';$('eCodice').setAttribute('autocomplete',c?'new-password':'current-password')}
function apriEntra(){tentativo++;$('eVai').disabled=false;modo='entra';$('eNome').value=P?P.nome:'';$('eCodice').value='';$('eRipeti').value='';$('eErr').textContent='';impostaModo();
  $('entra').classList.add('on');($('eNome').value?$('eCodice'):$('eNome')).focus()}
function chiudiEntra(){tentativo++;$('entra').classList.remove('on');const b=$('apriEntra');if(b)b.focus()}
async function inviaEntra(){
  const nome=$('eNome').value.replace(/\s+/g,' ').trim(),codice=$('eCodice').value,err=$('eErr'),b=$('eVai');
  if(nome.length<2||nome.length>20||!NOME.test(nome)){err.textContent='Il nome deve avere da 2 a 20 caratteri: lettere, cifre e spazi.';$('eNome').focus();return}
  if(codice.length<4||codice.length>40){err.textContent='Il codice segreto deve avere da 4 a 40 caratteri.';$('eCodice').focus();return}
  if(modo==='crea'&&$('eRipeti').value!==codice){err.textContent='I due codici non sono uguali.';$('eRipeti').focus();return}
  const t=++tentativo,mio=!P||P.nome.toLowerCase()===nome.toLowerCase();
  err.textContent='';b.disabled=true;b.textContent='Un attimo…';
  try{const r=await chiama('entra',{nome,codice,crea:modo==='crea',dati:mio?perArchivio(true):null});
    if(t!==tentativo)return;   // finestra chiusa nel frattempo: come se non avesse chiesto niente
    if(r.codice===200&&r.gettone)return entrato(r);
    if(r.codice===404&&r.nuovo){modo='crea';impostaModo();$('eRipeti').focus();return}
    err.textContent=r.errore||'Qualcosa non va: riprova.'}
  catch(e){if(t===tentativo)err.textContent='L\'archivio non risponde adesso: riprova tra un minuto.'}
  finally{if(t===tentativo){b.disabled=false;b.textContent=modo==='crea'?'Crea il profilo':'Entra'}}}
function entrato(r){
  const eraOspite=!P;
  P={nome:r.nome,gettone:r.gettone};salvaP();
  const qui=load(chiaveS());                         // quello che questo profilo aveva già su questo dispositivo
  S=Object.assign(vuoto(),qui||{});S.used=S.used||{};S.stars=S.stars||{};aggVisto=Math.max(aggVisto,S.agg||0);
  const u0=usate;adotta(r.dati);                     // + l'archivio (dove ora ci sono anche i progressi fatti senza nome)
  if(qui){modifiche++;usate++}else{inviate=modifiche;if(usate===u0)usateInviate=usate}
  save();if(eraOspite){try{localStorage.removeItem(KEY)}catch(e){}}
  $('eCodice').value='';$('eRipeti').value='';
  rete.stato='ok';rete.ora=Date.now();chiudiEntra();disegnaHome();programma(1500)}
async function esci(){if(!P)return;const p=P;tentativo++;
  clearTimeout(saveT);save();                                     // le ultime lettere restano nel profilo, qui
  const ultimo=p.gettone?perArchivio(usate!==usateInviate):null;  // e partono per l'archivio in sottofondo
  P=null;salvaP();clearTimeout(rete.timer);rete.timer=0;rete.stato='';
  S=Object.assign(vuoto(),load(KEY)||{});S.used=S.used||{};S.stars=S.stars||{};aggVisto=S.agg||0;usate=1;usateInviate=0;
  if($('gioco').classList.contains('on'))home();else disegnaHome();
  const b=$('apriEntra');if(b)b.focus();
  if(ultimo){try{await chiama('sincronizza',{nome:p.nome,gettone:p.gettone,dati:ultimo,uv:''})}catch(e){}
    chiama('esci',{nome:p.nome,gettone:p.gettone}).catch(()=>{})}}

// tastiera
// index.html di prima rimasto nel browser insieme al gioco.js nuovo: si ricarica una volta sola
if(!$('home')){try{if(!sessionStorage.getItem('cruciverba-ricarica')){sessionStorage.setItem('cruciverba-ricarica','1');location.reload()}}catch(e){}}
$('kb').innerHTML=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM-'].map(r=>`<div class="r">${[...r].map(c=>c==='-'?'<button class="del" data-k="del" aria-label="Cancella"><svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12.5 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>':`<button data-k="${c}">${c}</button>`).join('')}</div>`).join('');
$('kb').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.dataset.k==='del'?back():type(b.dataset.k)});
$('board').addEventListener('click',e=>{const el=e.target.closest('.cell');if(!el||!el.dataset.k||S.cur.done)return;const k=+el.dataset.k;
  if(k===sel.i){const o=sel.d==='h'?'v':'h';if(cw[k][o]!=null)sel.d=o}else{sel.i=k;if(cw[k][sel.d]==null)sel.d=sel.d==='h'?'v':'h'}draw()});
for(const L of[$('lists'),$('lists2')])L.addEventListener('click',e=>{const li=e.target.closest('li');if(!li)return;selectWord(+li.dataset.w);$('sheet').classList.remove('on')});
$('clueTxt').addEventListener('click',()=>{const o=sel.d==='h'?'v':'h';if(cw[sel.i][o]!=null){sel.d=o;draw()}});
$('prev').addEventListener('click',()=>nextWord(-1));$('next').addEventListener('click',()=>nextWord(1));
$('hLetter').addEventListener('click',hintLetter);$('hWord').addEventListener('click',hintWord);$('hCheck').addEventListener('click',check);
$('openList').addEventListener('click',()=>$('sheet').classList.add('on'));$('closeList').addEventListener('click',()=>$('sheet').classList.remove('on'));
for(const id of['reset1','reset2'])$(id).addEventListener('click',restart);for(const id of['new1','new2'])$(id).addEventListener('click',reshuffle);
$('goNext').addEventListener('click',goNext);$('goMenu').addEventListener('click',home);
$('zIn').addEventListener('click',()=>{zoom=Math.min(zoom*1.25,2.4);size();seeCur()});
$('zOut').addEventListener('click',()=>{zoom=Math.max(zoom*.8,.3);size();seeCur()});
// tasto «indietro» del telefono (nell'app): chiude la finestra aperta, poi torna al menu
window.indietro=()=>{
  if($('entra').classList.contains('on')){chiudiEntra();return true}
  if($('sheet').classList.contains('on')){$('sheet').classList.remove('on');return true}
  if(!$('home').classList.contains('on')){home();return true}
  return false};
$('aInfinito').addEventListener('click',gioca);$('toHome').addEventListener('click',home);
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
  if($('win').classList.contains('on')){if(e.key==='Enter'&&!(e.target.closest&&e.target.closest('#win button'))){e.preventDefault();goNext()}return}
  if($('sheet').classList.contains('on')){if(e.key==='Escape')$('sheet').classList.remove('on');return}
  const k=e.key;if(/^[a-zA-Z]$/.test(k)){e.preventDefault();type(k.toUpperCase())}
  else if(k==='Backspace'||k==='Delete'){e.preventDefault();back()}
  else if(k==='ArrowLeft'){e.preventDefault();move(-1,0)}else if(k==='ArrowRight'){e.preventDefault();move(1,0)}
  else if(k==='ArrowUp'){e.preventDefault();move(0,-1)}else if(k==='ArrowDown'){e.preventDefault();move(0,1)}
  else if(k==='Tab'||k==='Enter'){e.preventDefault();nextWord(e.shiftKey?-1:1)}
  else if(k===' '){e.preventDefault();const o=sel.d==='h'?'v':'h';if(cw[sel.i][o]!=null){sel.d=o;draw()}}});
const ro=new ResizeObserver(size);ro.observe($('wrap'));

// il tempo conta solo mentre si gioca e non è un cambiamento da mandare all'archivio (parte con il resto)
function tick(){if(document.hidden||!S.cur||S.cur.done||!$('gioco').classList.contains('on')||$('win').classList.contains('on'))return;S.cur.t++;$('tim').textContent=fmt(S.cur.t);if(S.cur.t%5===0)save()}

function start(data){
  P=CON_NOME?leggiP():null;
  const d=data&&data.level?data:load(chiaveS());if(d)S=Object.assign(vuoto(),d);
  S.used=S.used||{};S.stars=S.stars||{};aggVisto=S.agg||0;
  if(S.recent){for(const w of S.recent)if(S.used[w]==null)S.used[w]=Math.max(0,S.level-1);delete S.recent}
  $('profilo').hidden=!CON_NOME;
  try{sessionStorage.removeItem('cruciverba-ricarica')}catch(e){}
  home();
  if(P&&P.gettone)sincronizza();
}
window.__cruci={generate,BANK,params,TWO,CFG,S:()=>S,P:()=>P,gioca,home};
start({});
}
