{
const CAT={v:'Vita di tutti i giorni',f:'Cibo',a:'Natura',g:'Videogiochi',t:'Informatica',c:'Sport',n:'Napoli',l:'Letteratura',h:'Storia',p:'Filosofia',r:'Arte',b:'Biologia',k:'Chimica',y:'Fisica',x:'Matematica',w:'Geografia',m:'Musica',z:'Cinema e TV',o:'Social',i:'Italiano',e:'Enigmistica',s:'Spazio',u:'Medicina',j:'Mitologia',d:'Diritto e società',q:'Economia e lavoro',mo:'Motori',tc:'Tecnologia',re:'Religioni',li:'Lingue straniere',ms:'Moda',te:'Terra e clima',fu:'Fumetti e anime',gi:'Giochi e hobby',tr:'Viaggi e trasporti',ps:'Psicologia'};
const KOL={v:'#e8772e',f:'#d42a40',a:'#2e9e5b',g:'#7a4fd0',t:'#138a8a',c:'#2e9e5b',n:'#1a45a6',l:'#b7791f',h:'#8a5a2b',p:'#5b6b8c',r:'#c2417a',b:'#d42a40',k:'#138a8a',y:'#2d5fca',x:'#1a45a6',w:'#2e9e5b',m:'#c2417a',z:'#e8772e',o:'#7a4fd0',i:'#b7791f',e:'#5b6b8c',s:'#2d5fca',u:'#d42a40',j:'#b7791f',d:'#5b6b8c',q:'#8a5a2b',mo:'#d42a40',tc:'#138a8a',re:'#7a4fd0',li:'#1a45a6',ms:'#c2417a',te:'#2e9e5b',fu:'#e8772e',gi:'#7a4fd0',tr:'#2d5fca',ps:'#5b6b8c'};
const KEY='cruciverba-v1';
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
  if(ok.length<2)return[e.alt[ok[0]],null];const last=used&&used['~'+e.w];
  let s=last==null?Math.floor(R()*ok.length):ok.findIndex(j=>j>last);if(s<0)s=0;
  const bad=i=>grid&&toks(e.alt[i].clue).some(t=>t.length>2&&grid.has(t));
  for(let k=0;k<ok.length;k++){const i=ok[(s+k)%ok.length];if(!bad(i))return[e.alt[i],i]}
  return[e.alt[ok[s]],ok[s]]}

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
// parole per livello: 3 al livello 1, poi sempre di più fino a 100 (dal livello 108).
// Dal livello 108 la difficoltà non cresce più: i livelli vanno avanti (1000 e oltre) tutti così.
const CFG={f:3,m2:.5,wa:3,wb:1.5,cap:20,age:4,sz:.15,ar:.4,sq:40,maxL:108};
function params(L){L=Math.min(L,CFG.maxL);const n=L<=20?3+Math.floor((L-1)/2):Math.min(100,L-8);
  return{tier:L<=4?1:L<=12?2:L<=30?3:4,n,dim:Math.max(5,Math.min(32,Math.ceil(Math.sqrt(n)*CFG.f)))}}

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

// stato
let S={level:1,stars:{},used:{},cur:null,tip:1};
let pz,sol,cw,sel={i:0,d:'h'},timer=null,saveT=0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){};if(typeof programma==='function')programma()};
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.level)return s}catch(e){}return null};
const total=()=>Object.values(S.stars).reduce((a,b)=>a+b,0);

function newPuzzle(L,reseed){
  // un livello già passato si rigioca sempre con uno schema nuovo; le sue parole contano come uscite adesso (S.level),
  // così non tornano subito nei livelli nuovi
  const q=Math.max(L,S.level);if(L<S.level)reseed=true;
  const seed=(L*7919+(reseed?Math.floor(Math.random()*1e9):(S.seedBase||(S.seedBase=Math.floor(Math.random()*1e9)))))>>>0;
  const p=generate(L,seed,S.used);
  for(const w of p.words)if(!w.two){S.used[w.w]=q;if(w.ci!=null)S.used['~'+w.w]=w.ci}else if(w.td)S.used['#'+w.w]=q;
  S.cur={pz:p,fill:Array(p.W*p.H).fill(''),rev:[],bad:[],hl:0,hw:0,hc:0,t:0,done:false};
  save();
}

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
function size(){if(!pz)return;const r=$('wrap').getBoundingClientRect(),big=pz.W>13||pz.H>13;
  const fit=Math.floor(Math.min((r.width-12-(pz.W-1))/pz.W,(r.height-12-(pz.H-1))/pz.H));
  const c=Math.round(Math.max(12,Math.min(64,Math.max(big?28:22,Math.min(56,fit))*zoom)));
  const b=$('board');b.style.setProperty('--c',c+'px');b.classList.toggle('tiny',c<20);
  $('zoom').hidden=!big}
function seeCur(){const el=$('board').querySelector('.cell.cur');if(!el)return;const w=$('wrap'),e=el.getBoundingClientRect(),r=w.getBoundingClientRect(),m=14;
  if(e.left<r.left+m)w.scrollLeft-=r.left+m-e.left;else if(e.right>r.right-m)w.scrollLeft+=e.right-r.right+m;
  if(e.top<r.top+m)w.scrollTop-=r.top+m-e.top;else if(e.bottom>r.bottom-m)w.scrollTop+=e.bottom-r.bottom+m}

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
  save();draw();
  $('board').classList.add('win');if(pz.words.length<=20)$('board').classList.add('anim');
  setTimeout(()=>{$('winT').textContent=`Livello ${pz.L} completato`;$('winS').innerHTML=STAR(st>=1)+STAR(st>=2)+STAR(st>=3);
    const aiuti=c.hl+c.hw;$('winP').textContent=`Tempo ${fmt(c.t)} · ${aiuti?aiuti+(aiuti===1?' aiuto':' aiuti'):'nessun aiuto'}`+(st<3?' · senza aiuti prendi 3 stelle':'');
    $('goNext').textContent=`Avanti: livello ${pz.L+1}`;
    const tm=$('goMain');tm.hidden=!(pz.L+1<S.level);tm.textContent=`Torna al livello ${S.level}`;   // dopo aver rigiocato un livello vecchio
    $('win').classList.add('on');$('goNext').focus()},650)}
function goNext(){$('win').classList.remove('on');const n=pz.L+1;if(n>S.level)S.level=n;vaiA(n)}
// Livelli: si sblocca uno alla volta (S.level = il più avanti); quelli finiti si rigiocano con uno schema nuovo.
// Mentre se ne rigioca uno vecchio, la partita del livello più avanti resta da parte in S.main.
function vaiA(L){if(!(L>=1&&L<=S.level))return;$('livelli').classList.remove('on');
  if(S.cur&&S.cur.pz&&L===S.cur.pz.L&&!S.cur.done){setup();return}
  if(S.cur&&S.cur.pz&&S.cur.pz.L===S.level&&!S.cur.done)S.main=S.cur;
  if(L===S.level&&S.main&&S.main.pz&&S.main.pz.L===L){S.cur=S.main;delete S.main;save()}
  else newPuzzle(L);
  setup();$('tim').textContent=fmt(S.cur.t);$('board').classList.toggle('win',!!S.cur.done)}
function disegnaLivelli(){const fino=S.level+5,ora=pz?pz.L:S.level;let h='';
  for(let L=1;L<=fino;L++){const st=S.stars[L]||0,aperto=L<=S.level;
    h+=`<button class="lv${L===ora?' ora':''}" data-l="${L}" ${aperto?'':'disabled'} aria-label="Livello ${L}${aperto?'':' (bloccato)'}"><span class="num">${L}</span><span class="stelle">${aperto&&L<S.level?STAR(st>=1)+STAR(st>=2)+STAR(st>=3):aperto?'<small>da fare</small>':'<small>🔒</small>'}</span></button>`}
  $('lvgrid').innerHTML=h}
function apriLivelli(){disegnaLivelli();$('sheet').classList.remove('on');$('livelli').classList.add('on');
  const b=$('lvgrid').querySelector('.ora');if(b)b.scrollIntoView({block:'center'})}

let tT=0;function toast(m,ms=2600){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),ms)}
function persist(){clearTimeout(saveT);saveT=setTimeout(save,300)}

function restart(){S.cur.fill=S.cur.fill.map(()=>'');S.cur.rev=[];S.cur.bad=[];S.cur.done=false;$('sheet').classList.remove('on');save();setup()}

// tastiera
$('kb').innerHTML=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM-'].map(r=>`<div class="r">${[...r].map(c=>c==='-'?'<button class="del" data-k="del" aria-label="Cancella"><svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12.5 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>':`<button data-k="${c}">${c}</button>`).join('')}</div>`).join('');
$('kb').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.dataset.k==='del'?back():type(b.dataset.k)});
$('board').addEventListener('click',e=>{const el=e.target.closest('.cell');if(!el||!el.dataset.k||S.cur.done)return;const k=+el.dataset.k;
  if(k===sel.i){const o=sel.d==='h'?'v':'h';if(cw[k][o]!=null)sel.d=o}else{sel.i=k;if(cw[k][sel.d]==null)sel.d=sel.d==='h'?'v':'h'}draw()});
for(const L of[$('lists'),$('lists2')])L.addEventListener('click',e=>{const li=e.target.closest('li');if(!li)return;selectWord(+li.dataset.w);$('sheet').classList.remove('on')});
$('clueTxt').addEventListener('click',()=>{const o=sel.d==='h'?'v':'h';if(cw[sel.i][o]!=null){sel.d=o;draw()}});
$('prev').addEventListener('click',()=>nextWord(-1));$('next').addEventListener('click',()=>nextWord(1));
$('hLetter').addEventListener('click',hintLetter);$('hWord').addEventListener('click',hintWord);$('hCheck').addEventListener('click',check);
$('openList').addEventListener('click',()=>$('sheet').classList.add('on'));$('closeList').addEventListener('click',()=>$('sheet').classList.remove('on'));
for(const id of['reset1','reset2'])$(id).addEventListener('click',restart);for(const id of['lvl','apriLiv1','apriLiv2'])$(id).addEventListener('click',apriLivelli);$('chiudiLiv').addEventListener('click',()=>$('livelli').classList.remove('on'));
$('lvgrid').addEventListener('click',e=>{const b=e.target.closest('.lv');if(b&&!b.disabled)vaiA(+b.dataset.l)});
$('goNext').addEventListener('click',goNext);$('goMain').addEventListener('click',()=>{$('win').classList.remove('on');vaiA(S.level)});
$('zIn').addEventListener('click',()=>{zoom=Math.min(zoom*1.25,2.4);size();seeCur()});
$('zOut').addEventListener('click',()=>{zoom=Math.max(zoom*.8,.3);size();seeCur()});
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;
  if($('win').classList.contains('on')){if(e.key==='Enter'){e.preventDefault();goNext()}return}
  for(const id of['sheet','livelli'])if($(id).classList.contains('on')){if(e.key==='Escape')$(id).classList.remove('on');return}
  const k=e.key;if(/^[a-zA-Z]$/.test(k)){e.preventDefault();type(k.toUpperCase())}
  else if(k==='Backspace'||k==='Delete'){e.preventDefault();back()}
  else if(k==='ArrowLeft'){e.preventDefault();move(-1,0)}else if(k==='ArrowRight'){e.preventDefault();move(1,0)}
  else if(k==='ArrowUp'){e.preventDefault();move(0,-1)}else if(k==='ArrowDown'){e.preventDefault();move(0,1)}
  else if(k==='Tab'||k==='Enter'){e.preventDefault();nextWord(e.shiftKey?-1:1)}
  else if(k===' '){e.preventDefault();const o=sel.d==='h'?'v':'h';if(cw[sel.i][o]!=null){sel.d=o;draw()}}});
const ro=new ResizeObserver(size);ro.observe($('wrap'));

function tick(){if(document.hidden||!S.cur||S.cur.done||$('win').classList.contains('on')||$('livelli').classList.contains('on'))return;S.cur.t++;$('tim').textContent=fmt(S.cur.t);if(S.cur.t%5===0)save()}

function start(data){
  const d=data&&data.level?data:load();if(d)S=Object.assign(S,d);
  S.used=S.used||{};if(S.recent){for(const w of S.recent)if(S.used[w]==null)S.used[w]=Math.max(0,S.level-1);delete S.recent}
  const fatto=Math.max(0,...Object.keys(S.stars).map(Number).filter(n=>n>=1));if(fatto+1>S.level)S.level=fatto+1;
  if(!S.cur||!S.cur.pz||S.cur.pz.L>S.level||!S.cur.pz.sq)newPuzzle(S.level);
  if(S.cur.done){const n=S.cur.pz.L+1;if(n>S.level)S.level=n;
    if(n===S.level&&S.main&&S.main.pz&&S.main.pz.L===n){S.cur=S.main;delete S.main}else newPuzzle(n)}
  setup();$('tim').textContent=fmt(S.cur.t);
  clearInterval(timer);timer=setInterval(tick,1000);
}

// Salvataggi con il nome: stesso profilo (nome e codice) del Cruciverba a tema, stesso archivio.
// Nell'archivio l'Infinito sta come argomento «infinito»: un livello per ogni livello finito, con le sue stelle.
// La partita a metà resta solo su questo dispositivo (lo schema è generato qui).
const KP='cruciverba-temi-profilo',GIOCO='cruciverba-temi',INDIRIZZO='https://pcantonio180-beep.github.io/archivio/indirizzo.json';
const PROVA_ARCHIVIO=(()=>{if(!/^(localhost|127\.0\.0\.1)$/.test(location.hostname))return null;
  const a=new URLSearchParams(location.search).get('archivio');return a&&/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(a)?a:null})();
const leggiP=()=>{try{const p=JSON.parse(localStorage.getItem(KP)||'null');if(p&&typeof p.nome==='string'&&p.nome)return{nome:p.nome,gettone:typeof p.gettone==='string'?p.gettone:''}}catch(e){}return null};
let P=leggiP(),base=null,inviati='',timerS=0,inviando=false;
function conTempo(url,opz,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);return fetch(url,{...opz,signal:c.signal}).finally(()=>clearTimeout(t))}
async function trovaArchivio(nuovo){
  if(PROVA_ARCHIVIO)return PROVA_ARCHIVIO;
  if(base&&!nuovo)return base;
  const j=await(await conTempo(INDIRIZZO+'?t='+Date.now(),{cache:'no-store'},10000)).json();
  if(!j||typeof j.url!=='string'||!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(j.url))throw new Error('indirizzo');
  return base=j.url}
async function chiama(azione,corpo){let errore;
  for(let giro=0;giro<2;giro++){
    try{const b=await trovaArchivio(giro>0);
      const r=await conTempo(b+'/api/giochi/'+azione,{method:'POST',body:JSON.stringify({gioco:GIOCO,...corpo}),cache:'no-store',credentials:'omit'},20000);
      if((r.headers.get('content-type')||'').includes('application/json')){const j=await r.json();j.codice=r.status;return j}
      errore=new Error('risposta '+r.status)}
    catch(e){errore=e}}
  throw errore}
function datiSrv(){   // l'archivio tiene al massimo 500 livelli per argomento: si mandano gli ultimi 450
  const inf={};for(const L of Object.keys(S.stars).map(Number).filter(n=>n>=1&&n<=9999).sort((a,b)=>b-a).slice(0,450))
    inf[L]={fill:[''],rev:[],bad:[],hl:0,hw:0,hc:0,t:0,done:true,stars:Math.min(3,S.stars[L]|0),agg:1};
  return{v:1,temi:{infinito:inf},tip:1}}
function disegnaSalva(){const b=$('salva');if(!b)return;
  if(P&&P.gettone){b.textContent=P.nome;b.title='I progressi si salvano nell\'archivio con il tuo nome';b.href='../cruciverba-temi/'}
  else{b.textContent='Salva';b.title='Entra con il tuo nome per ritrovare i progressi su ogni telefono e computer';b.href='../cruciverba-temi/#entra'}}
function adottaSrv(srv){const inf=(srv&&srv.temi&&srv.temi.infinito)||{};let max=0;
  for(const [l,p] of Object.entries(inf)){const L=+l;if(!(L>=1)||!p||!p.done)continue;S.stars[L]=Math.max(S.stars[L]||0,Math.min(3,p.stars|0));if(L>max)max=L}
  if(max+1>S.level&&!$('win').classList.contains('on')){const prima=S.level;S.level=max+1;delete S.main;   // da un altro dispositivo: più avanti
    if(S.cur.pz.L>=prima){newPuzzle(S.level);setup();$('tim').textContent=fmt(S.cur.t)}else $('tot').textContent=total()}
  else $('tot').textContent=total();
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
async function sincronizza(forza){
  timerS=0;P=leggiP();disegnaSalva();if(!P||!P.gettone||inviando)return;
  const d=datiSrv(),firma=JSON.stringify(d);if(firma===inviati&&!forza)return;
  inviando=true;const p=P;
  try{const r=await chiama('sincronizza',{nome:p.nome,gettone:p.gettone,dati:d});
    if(r.codice===200&&r.dati){inviati=firma;adottaSrv(r.dati)}
    else if(r.codice===401){P.gettone='';try{localStorage.setItem(KP,JSON.stringify(P))}catch(e){}disegnaSalva()}}
  catch(e){timerS=setTimeout(()=>sincronizza(),60000)}   // archivio spento o tunnel cambiato: riprova tra un minuto
  finally{inviando=false}}
function programma(){if(!timerS&&P&&P.gettone)timerS=setTimeout(()=>sincronizza(),3000)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sincronizza(true)});
window.__cruci={generate,BANK,params,TWO,CFG};
start({});
disegnaSalva();sincronizza(true);
}
