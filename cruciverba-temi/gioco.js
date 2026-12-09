{
// Cruciverba a tema: argomenti → livelli fissi → cruciverba (la parte di gioco è quella del Cruciverba infinito)
const CAT={v:'Vita di tutti i giorni',f:'Cibo',a:'Natura',g:'Videogiochi',t:'Informatica',c:'Sport',n:'Napoli',l:'Letteratura',h:'Storia',p:'Filosofia',r:'Arte',b:'Biologia',k:'Chimica',y:'Fisica',x:'Matematica',w:'Geografia',m:'Musica',z:'Cinema e TV',o:'Social',i:'Italiano',e:'Enigmistica',s:'Spazio',u:'Medicina',j:'Mitologia',d:'Diritto e società',q:'Economia e lavoro',mo:'Motori',tc:'Tecnologia',re:'Religioni',li:'Lingue straniere',ms:'Moda',te:'Terra e clima',fu:'Fumetti e anime',gi:'Giochi e hobby',tr:'Viaggi e trasporti',ps:'Psicologia',
  mr:'Marracash',gu:'Guè',a5:'Artie 5ive',sh:'Shiva',ge:'Geolier',ky:'Kid Yugi',sf:'Sfera Ebbasta',rp:'Rap italiano'};
const KOL={v:'#e8772e',f:'#d42a40',a:'#2e9e5b',g:'#7a4fd0',t:'#138a8a',c:'#2e9e5b',n:'#1a45a6',l:'#b7791f',h:'#8a5a2b',p:'#5b6b8c',r:'#c2417a',b:'#d42a40',k:'#138a8a',y:'#2d5fca',x:'#1a45a6',w:'#2e9e5b',m:'#c2417a',z:'#e8772e',o:'#7a4fd0',i:'#b7791f',e:'#5b6b8c',s:'#2d5fca',u:'#d42a40',j:'#b7791f',d:'#5b6b8c',q:'#8a5a2b',mo:'#d42a40',tc:'#138a8a',re:'#7a4fd0',li:'#1a45a6',ms:'#c2417a',te:'#2e9e5b',fu:'#e8772e',gi:'#7a4fd0',tr:'#2d5fca',ps:'#5b6b8c',
  mr:'#c2417a',gu:'#1a45a6',a5:'#e8772e',sh:'#7a4fd0',ge:'#138a8a',ky:'#8a5a2b',sf:'#d42a40',rp:'#2e9e5b'};
const KEY='cruciverba-temi-v1';
const $=id=>document.getElementById(id);
const TEMI=window.TEMI||{};
const IC={
  mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7"/></svg>',
  pad:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10a5 5 0 0 1 4.8 6.3l-1 3.6a2.6 2.6 0 0 1-4.4 1.1L14 16h-4l-2.4 2a2.6 2.6 0 0 1-4.4-1.1l-1-3.6A5 5 0 0 1 7 7z"/><path d="M8 10.5v3M6.5 12h3M15.5 11h.01M17.5 13h.01"/></svg>',
  palla:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5l3.8 2.8-1.5 4.4H9.7l-1.5-4.4z"/><path d="M12 3v4.5M20.6 9.5l-4.8.8M17.3 19.4l-3-4.7M6.7 19.4l3-4.7M3.4 9.5l4.8.8"/></svg>'
};
// pagina iniziale: gli argomenti (quelli senza id arrivano più avanti)
const ARGOMENTI=[
  {gruppo:'Musica',id:'rap',titolo:'Rap italiano',desc:'Marracash, Guè, Artie 5ive, Shiva, Geolier, Kid Yugi, Sfera Ebbasta e la scena',ic:'mic',k:'#c2417a'},
  {gruppo:'Videogiochi',titolo:'Videogiochi',desc:'Livelli in arrivo',ic:'pad',k:'#7a4fd0'},
  {gruppo:'Altro',titolo:'Sport, cinema e tanto altro',desc:'Livelli in arrivo',ic:'palla',k:'#2e9e5b'}
];
const STARP='M12 2.6l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.2l-5.9 3.2 1.3-6.5L2.5 9.4l6.6-.8z';
const STAR=on=>`<svg viewBox="0 0 24 24" class="${on?'on':''}"><path d="${STARP}" fill="${on?'#ffcf33':'#dfe3ee'}" stroke="${on?'#c79500':'#c3c9d8'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;

// stato: per ogni argomento e livello le lettere scritte, gli aiuti, il tempo e le stelle
let S={v:1,temi:{},tip:1,agg:0};
let tema=null,L=0,C=null,pz,sol,cw,sel={i:0,d:'h'},timer=null,saveT=0;
const save=()=>{S.agg=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.v===1&&s.temi)return s}catch(e){}return null};
const stelle=t=>Object.values(S.temi[t]||{}).reduce((a,p)=>a+(p.stars||0),0);
const fatti=t=>Object.values(S.temi[t]||{}).filter(p=>p.done).length;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function vai(id){for(const s of document.querySelectorAll('.screen'))s.classList.toggle('on',s.id===id);
  $('sheet').classList.remove('on');$('win').classList.remove('on');
  if(id!=='gioco'){clearInterval(timer);timer=null}}

function home(){vai('home');let g='';
  $('argomenti').innerHTML=ARGOMENTI.map(a=>{const h=a.gruppo!==g?`<div class="gruppo">${esc(a.gruppo)}</div>`:'';g=a.gruppo;
    const T=a.id&&TEMI[a.id];
    if(!T)return h+`<button class="scheda" disabled style="--k:${a.k}"><span class="ico">${IC[a.ic]}</span><span><b>${esc(a.titolo)}</b><small>${esc(a.desc)}</small></span><span class="dx"><span class="presto">In arrivo</span></span></button>`;
    const n=T.livelli.length,f=fatti(a.id);
    return h+`<button class="scheda" data-t="${a.id}" style="--k:${a.k}"><span class="ico">${IC[a.ic]}</span><span><b>${esc(a.titolo)}</b><small>${esc(a.desc)}</small></span><span class="dx"><span class="st"><svg viewBox="0 0 24 24"><path d="${STARP}" fill="#ffcf33" stroke="#c79500" stroke-width="1.2"/></svg>${stelle(a.id)}/${n*3}</span><span class="barra" title="${f} livelli su ${n}"><i style="width:${Math.round(f/n*100)}%"></i></span></span></button>`}).join('')}

function livelli(t){tema=t;vai('livelli');const T=TEMI[t],a=ARGOMENTI.find(x=>x.id===t);
  $('lvTitolo').innerHTML=`${esc(T.nome)}<small>${esc(a?a.gruppo:'')} · ${T.livelli.length} livelli</small>`;
  $('lvStelle').textContent=stelle(t)+'/'+T.livelli.length*3;
  $('lvgrid').innerHTML=T.livelli.map(lv=>{const p=(S.temi[t]||{})[lv.L],st=p?p.stars||0:0,nw=lv.words.filter(w=>!w.two).length;
    const stato=p&&p.done?'<span class="stato ok">Completato</span>':p&&p.fill&&p.fill.some(Boolean)?'<span class="stato va">In corso</span>':'<span class="stato">Da fare</span>';
    return`<button class="lv" data-l="${lv.L}" aria-label="Livello ${lv.L}"><span class="num">${lv.L}<small>${nw} parole</small></span>${stato}<span class="stelle">${STAR(st>=1)+STAR(st>=2)+STAR(st>=3)}</span></button>`}).join('')}

function apri(t,l){const lv=TEMI[t]&&TEMI[t].livelli[l-1];if(!lv)return home();tema=t;L=l;pz=lv;
  const T=S.temi[t]||(S.temi[t]={});let p=T[l];
  if(!p||!Array.isArray(p.fill)||p.fill.length!==lv.W*lv.H)p=T[l]={fill:Array(lv.W*lv.H).fill(''),rev:[],bad:[],hl:0,hw:0,hc:0,t:0,done:false,stars:p&&p.stars||0};
  C=p;vai('gioco');setup();$('tim').textContent=fmt(C.t);clearInterval(timer);timer=setInterval(tick,1000);save();
  if(C.done){$('board').classList.add('win');toast('Livello già completato. Con «Ricomincia livello» lo rifai da capo.',4200)}
  else if(S.tip){toast('Tocca una casella e scrivi. Toccala di nuovo per girare la parola.',5200)}}

function setup(){
  sol=Array(pz.W*pz.H).fill('');cw=Array(pz.W*pz.H).fill(null).map(()=>({}));
  pz.words.forEach((w,wi)=>{for(let i=0;i<w.w.length;i++){const x=w.x+(w.d==='h'?i:0),y=w.y+(w.d==='v'?i:0),k=y*pz.W+x;sol[k]=w.w[i];cw[k][w.d]=wi}});
  const f=pz.words[0];sel={i:f.y*pz.W+f.x,d:f.d};
  const b=$('board');b.className='board';b.style.gridTemplateColumns=`repeat(${pz.W},var(--c))`;
  const num={};pz.words.forEach(w=>num[w.y*pz.W+w.x]=w.n);
  b.innerHTML=sol.map((s,k)=>s?`<div class="cell" data-k="${k}">${num[k]?`<span class="n">${num[k]}</span>`:''}<span class="l"></span></div>`:'<div class="cell x"></div>').join('');
  zoom=1;renderLists();size();draw();
  $('lvl').textContent='Livello '+L;$('brand').innerHTML=`${esc(TEMI[tema].nome)}<small>cruciverba a tema</small>`;
}

// schemi grandi: caselle mai sotto i 28px (si scorre), più i tasti + e − per lo zoom
let zoom=1;
function size(){if(!pz||!$('gioco').classList.contains('on'))return;const r=$('wrap').getBoundingClientRect(),big=pz.W>13||pz.H>13;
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
  c.stars=Math.max(c.stars||0,st);S.tip=0;save();draw();
  $('board').classList.add('win');if(pz.words.length<=20)$('board').classList.add('anim');
  const n=TEMI[tema].livelli.length,ultimo=L>=n;
  setTimeout(()=>{$('winT').textContent=`Livello ${L} completato`;$('winS').innerHTML=STAR(st>=1)+STAR(st>=2)+STAR(st>=3);
    const aiuti=c.hl+c.hw;$('winP').textContent=`Tempo ${fmt(c.t)} · ${aiuti?aiuti+(aiuti===1?' aiuto':' aiuti'):'nessun aiuto'}`+(st<3?' · senza aiuti prendi 3 stelle':'');
    $('goNext').textContent=ultimo?'Torna agli argomenti':`Avanti: livello ${L+1}`;
    $('goList').hidden=false;$('win').classList.add('on');$('goNext').focus()},650)}
function goNext(){$('win').classList.remove('on');const n=TEMI[tema].livelli.length;if(L>=n)home();else apri(tema,L+1)}

let tT=0;function toast(m,ms=2600){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),ms)}
function persist(){clearTimeout(saveT);saveT=setTimeout(save,300)}
function restart(){C.fill=C.fill.map(()=>'');C.rev=[];C.bad=[];C.done=false;C.hl=C.hw=C.hc=0;C.t=0;$('sheet').classList.remove('on');save();setup();$('tim').textContent=fmt(0)}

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
$('argomenti').addEventListener('click',e=>{const b=e.target.closest('.scheda');if(b&&b.dataset.t)livelli(b.dataset.t)});
$('lvgrid').addEventListener('click',e=>{const b=e.target.closest('.lv');if(b)apri(tema,+b.dataset.l)});
$('toHome').addEventListener('click',home);$('toLivelli').addEventListener('click',()=>{save();livelli(tema)});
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

const d=load();if(d)S=Object.assign(S,d);
home();
window.__temi={S:()=>S,TEMI,apri,livelli,home};
}
