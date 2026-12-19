(()=>{
'use strict';
let J=null;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const BAR=54;

/* ---------- texte ---------- */
let FIX={},FIXKEY='',DC={p:0,i:0,c:{}},GFIX={},DK=null;
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const fmt0=s=>String(s)
  .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
  .replace(/__(.+?)__/g,'<i>$1</i>')
  .replace(/\^\^(.+?)\^\^/g,'<span class="acc">$1</span>')
  .replace(/@@(.+?)@@/g,'<b class="hot">$1</b>')
  .replace(/~~(.+?)~~/g,'<span class="nrm">$1</span>')
  .replace(/\n/g,'<br>')
  .replace(/\{\?(.+?)\?\}/g,(m,t)=>{
    /* les passages douteux ne sont plus signalés dans l'appli : seules les corrections publiées par l'admin s'appliquent */
    const k=(DC.c[t]=(DC.c[t]||0)+1)-1,g=GFIX[DC.p+'|'+t+'|'+k];
    return g&&g.o===t&&g.s==='f'?esc(g.t):t;
  }).replace(/^/,'')+'';
const fmt=s=>xref(fmt0(s));
function xref(h){
  return h.split(/(<[^>]+>)/).map(t=>t[0]==='<'?t:t
    .replace(/\b(questions?)\s+(\d{1,3})/gi,(m,w,n)=>`<span class="xr" data-x="q:${n}">${m}</span>`)
    .replace(/\b(tableaux?)\s+(\d{1,2})(?:\s*,\s*p\.\s*(\d+))?/gi,(m,w,n,p)=>`<span class="xr" data-x="t:${n}:${p||''}">${m}</span>`)
    .replace(/\b((?:focus|encadré)\s*p\.\s*(\d+))/gi,(m,w,p)=>`<span class="xr" data-x="${/^f/i.test(m)?'f':'e'}:${p}">${m}</span>`)
  ).join('');
}
const nrm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[’‘`]/g,"'").toLowerCase();
function mapNorm(t){let o='';const m=[];for(let i=0;i<t.length;i++){const c=nrm(t[i]);for(const ch of c){o+=ch;m.push(i)}}return{o,m}}

/* ---------- blocs ---------- */
const li=a=>a.map(i=>`<li>${fmt(i)}</li>`).join('');
const R={
  h1:(x,k)=>`<h2 class="h1 span${k?' hk':''}">${k?`<small>${k}</small>`:''}${fmt(x)}</h2>`,
  intro:x=>`<p class="intro">${fmt(x)}</p>`,
  lead:x=>`<p class="lead">${fmt(x)}</p>`,
  p:x=>`<p>${fmt(x)}</p>`,
  pb:x=>`<p class="pb">${fmt(x)}</p>`,
  ul:a=>`<ul>${li(a)}</ul>`,
  ol:a=>`<ol>${li(a)}</ol>`,
  note:x=>`<p class="note"><b class="nl">À noter :</b> ${fmt(x)}</p>`,
  src:a=>`<ul class="src">${li(a)}</ul>`,
  h3:x=>`<h3>${fmt(x)}</h3>`,
  h4:x=>`<h4>${fmt(x)}</h4>`,
  sig:(a,b)=>`<p class="sig"><b>${a}</b><br>${b}</p>`,
  band:x=>`<header class="band"><h1>${x}</h1><span>Jeunesse<br>au Plein Air</span></header>`,
  poster:(k,x)=>`<div class="poster"><small>${k}</small><br>${x}</div>`,
  img:(s,a,o)=>`<img class="hero${o&&o.cls?' '+o.cls:''}" src="${J.imgs[s]||s}" alt="${a||''}">`,
  toc:()=>tocHtml(),
  idxp:()=>idxPage(),
  logos:(s,t)=>`<img class="logos span" src="${J.imgs[s]||s}" alt="${t||''}">`,
  big:x=>`<h2 class="h1big span">${fmt(x)}</h2>`,
  orgs:a=>`<div class="orgs">${a.map(([k,n,t,w])=>`<p><b><span class="of" title="${k.includes('–')?'Organisateur et formateur':k==='O'?'Organisateur':'Formateur'}">${k.split(' – ').join(' – ')}</span> ${fmt(n)}</b><br>📞 <a href="tel:${t.replace(/ /g,'')}">${t}</a> – <a href="https://${w}" target="_blank" rel="noopener">${w}</a></p>`).join('')}</div>`,
  cred:a=>`<div class="cred span">${a.map(([k,v])=>`<p><b>${fmt(k)}</b><br>${fmt(v)}</p>`).join('')}</div>`,
  qr:(s,u,c)=>`<a class="qrb" href="${u}" target="_blank" rel="noopener"><img src="${J.imgs[s]||s}" alt="QR code"><span>${c||u}</span></a>`,
  po:x=>`<p class="po">${fmt(x)}</p>`,
  ul2:a=>`<ul class="u2">${li(a)}</ul>`,
  urg:()=>`<div class="urg span"><small>Social-santé</small><h4>Urgence</h4><div class="uq">Qui appeler ?</div>${[
    ['15','Samu','Urgence médicale',''],['17','Police secours','Signaler une infraction',''],['18','Pompiers','Situation de péril ou accident',''],
    ['114','Urgence 114','Accessible par Application, internet et SMS','Pour les personnes sourdes, sourdaveugles, malentendantes et aphasiques.'],
    ['196 et canal 16','En mer','Sauvetage en mer','Depuis le littoral : appelez le 196 ou le 112.<br>En mer : privilégiez le canal 16 de la radio VHF.'],
    ['112','Europe','Urgence médicale - Infraction - Péril','']
  ].map(r=>`<div class="ur"><b>${r[0]}</b><em>${r[1]}</em><span>${r[2]}</span>${r[3]?`<small>${r[3]}</small>`:''}</div>`).join('')}</div>`,
  tb:(n,t,h,rows,o)=>{
    o=o||{};
    const isObj=c=>c&&typeof c==='object'&&!Array.isArray(c);
    const nc=o.nc||Math.max(h.length,...rows.map(r=>Array.isArray(r)?r.reduce((s,c)=>s+(isObj(c)&&c.cs||1),0):0));
    const cell=(c,i,rh)=>{
      let at='',cl=rh?'rh':'';
      if(isObj(c)){if(c.h)rh=false;if(c.cs)at+=` colspan="${c.cs}"`;if(c.rs)at+=` rowspan="${c.rs}"`;if(c.c)cl+=' '+c.c;if(c.h)cl+=' rh';c=c.t}
      let v=Array.isArray(c)?`<ul>${li(c)}</ul>`:fmt(c);
      if(o.tel&&i===nc-1&&!Array.isArray(c))v=`<a class="tel" href="tel:${String(c).replace(/\s/g,'')}">${v}</a>`;
      return `<td${cl?` class="${cl.trim()}"`:''} data-h="${h[i]||''}"${at}>${v}</td>`;
    };
    const head=h.map((x,i)=>`<th${i===h.length-1&&nc>h.length?` colspan="${nc-h.length+1}"`:''}>${fmt(x)}</th>`).join('');
    const body=rows.map(r=>{
      if(Array.isArray(r))return `<tr>${r.map((c,i)=>cell(c,i,i===0)).join('')}</tr>`;
      if(isObj(r)&&r.r)return `<tr>${r.r.map((c,i)=>cell(c,i+(r.o||1),false)).join('')}</tr>`;
      return `<tr class="sec"><td colspan="${nc}">${fmt(r)}</td></tr>`;
    }).join('');
    return `<figure class="tb span${o.plain?' plain':''}${o.cls?' '+o.cls:''}"${n?` data-n="${n}"`:''}><figcaption>${n?`Tableau ${n}. `:''}${fmt(t)}</figcaption><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>${o.foot?`<div class="tfoot">${fmt(o.foot)}</div>`:''}</figure>`;
  },
  box:(t,bs,st)=>`<aside class="box span${st?' '+st:''}">${t?`<h3>${fmt(t)}</h3>`:''}${rb(bs)}</aside>`,
  cols:cs=>`<div class="cols span">${cs.map(c=>`<div class="col">${rb(c)}</div>`).join('')}</div>`
};
function rb(bs){
  let h='',open=false;
  const close=()=>{if(open){h+='</section>';open=false}};
  for(const b of bs){
    const t=b[0];
    if(t==='q'){close();h+=`<section class="qs" data-q="${b[1]}"><div class="q"><span class="qn">${b[1]}</span><span class="qt">${fmt(b[2])}</span></div>`;open=true;continue}
    if(t==='h1')close();
    h+=R[t](...b.slice(1));
  }
  close();return h;
}

/* ---------- sommaire ---------- */
function tocHtml(){
  const ok=p=>J.pages[p]||p===79;
  return `<div class="toc">${J.toc.map(g=>{
    if(g.dos)return `<a class="dos ti${J.pages[g.dos[1]]?'':' off'}" data-p="${g.dos[1]}"><small>DOSSIER p. ${g.dos[1]}</small><b>${g.dos[0]}</b></a>`;
    return (g.t?`<div class="tg" style="color:${g.c}">${g.t}</div>`:'')+g.i.map(([t,p])=>`<a class="ti${ok(p)?'':' off'}${g.big?' big':''}" data-p="${p}"><span class="tt">${t}</span><span class="d"></span><b>${p}</b></a>`).join('');
  }).join('')}</div>`;
}

/* ---------- registre pages / questions / tableaux ---------- */
const walk=(bs,pn)=>bs.forEach(b=>{
  if(b[0]==='q')J.Q2P[b[1]]=pn;
  if(b[0]==='tb'&&b[1])J.T2P[b[1]]=pn;
  if(b[0]==='cols')b[1].forEach(c=>walk(c,pn));
  if(b[0]==='box')walk(b[2],pn);
});

/* ---------- index ---------- */
function parseRefs(s){
  return s.split(',').map(x=>x.trim()).filter(Boolean).map(x=>{
    let m;
    if((m=x.match(/^(\d+)(\s+et\s+suivant(?:e|es|s)?)?$/i)))return{k:'q',n:+m[1],more:!!m[2],x};
    if((m=x.match(/^tableau\s+0*(\d+)(?:\s*p\.?\s*(\d+))?$/i)))return{k:'t',n:+m[1],p:m[2]?+m[2]:0,x};
    if((m=x.match(/^(encadré|focus)\s*p\.?\s*(\d+)(?:\s*-\s*\d+)?$/i)))return{k:m[1][0].toLowerCase()==='e'?'e':'f',p:+m[2],x};
    return{k:'?',x};
  });
}
function prepare(){
  J.Q2P={};J.T2P={};
  Object.values(J.pages).forEach(p=>walk(p.b,p.n));
  J.max=Math.max(...Object.keys(J.pages).map(Number));
  J.idx=[];let cur=null;
  J.indexRaw.split('\n').forEach(l=>{l=l.trim();if(!l)return;if(l[0]==='#'){cur=[l.slice(1),[]];J.idx.push(cur)}else{const i=l.indexOf('|');cur[1].push({t:l.slice(0,i),r:parseRefs(l.slice(i+1))})}});
}
function resolve(r,term){
  if(r.k==='q'){const p=J.Q2P[r.n];return p?{p,spec:{k:'q',n:r.n,term}}:null}
  if(r.k==='t'){const p=r.p||J.T2P[r.n];return p&&J.pages[p]?{p,spec:{k:'t',n:r.n,term}}:null}
  if(r.k==='e'||r.k==='f')return J.pages[r.p]?{p:r.p,spec:{k:r.k,term}}:null;
  return null;
}

/* ---------- pages ---------- */
function blank(){const d=document.createElement('div');d.className='pg blankpg';return d}
function inner(n){
  const p=J.pages[n];DC={p:n,i:0,c:{}};
  const ch=p.ch&&J.ch[p.ch];
  const bs=p.b.slice();let hero='';
  if(bs.length&&(bs[0][0]==='band'||bs[0][0]==='img')){hero=R[bs[0][0]](...bs[0].slice(1));bs.shift()}
  const bar=ch?`<div class="bar"><div class="bi"><img class="bl" alt="JPA" src="${J.imgs.logo}"><span class="bp" aria-label="Page ${n}">${n}</span><span class="bt">${ch.t}</span><span class="bn${ch.n&&isNaN(ch.n)?' bnw':''}">${ch.n||p.ch}</span></div></div>`:'';
  return `<div class="sc">${hero}<div class="main">${bar}<div class="bd">${rb(bs)}</div></div><div class="folio">Spécial Directeur &amp; Directrice ${J.year} · ${n}</div></div>`;
}
function mkPage(n){
  if(n<1)return null;
  const p=J.pages[n];
  const a=document.createElement('article');
  a.className='pg '+(n%2?'odd':'even');a.dataset.n=n;
  if(!p){a.classList.add('soon');a.innerHTML=`<div class="sc"><div class="soonmsg"><b>Page ${n}</b><span>pas encore numérisée</span></div></div>`;return a}
  const ch=p.ch&&J.ch[p.ch];
  if(ch)for(const [k,v] of [['c1',ch.c1],['c2',ch.c2],['qc',ch.qc],['qt',ch.qt],['lc',ch.lc],['hc',ch.hc],['tc',ch.tc],['bx',ch.bx]])if(v)a.style.setProperty('--'+k,v);
  if(p.open)a.classList.add('open');
  if(p.cover)a.classList.add('cover');
  a.innerHTML=inner(n);
  return a;
}
/* passages à vérifier */
function enumDoubts(){
  const out=[];
  for(let n=1;n<=J.max;n++){
    if(!J.pages[n])continue;
    const h=inner(n);
    const tx=x=>x.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&lt;/g,'<');
    h.replace(/<span class="dbt \w" data-d="([^"]+)" data-s="(\w)" data-o="([^"]*)"[^>]*>(.*?)<\/span>/g,(m,id,s,o,t,off)=>{
      const bf=tx(h.slice(Math.max(0,off-260),off)).slice(-45),af=tx(h.slice(off+m.length,off+m.length+260)).slice(0,45);
      out.push({id,s,o,t,p:n,bf,af})});
  }
  return out;
}

/* ---------- livre ---------- */
const book=$('#book');
const st={cur:1};
let pw=0,ph=0,spread=false,busy=false,fl=null,drag=null;
function layout(){
  const W=innerWidth,H=innerHeight-BAR;
  spread=W>=900&&W/H>1.2;
  if(spread){ph=Math.min(H-24,(W-60)/2/0.72);pw=Math.round(ph*0.72);ph=Math.round(ph)}
  else{pw=Math.min(W,780);ph=H}
  const bw=spread?2*pw:pw;
  book.style.cssText=`width:${bw}px;height:${ph}px;left:${Math.round((W-bw)/2)}px;top:${spread?Math.round((H-ph)/2):0}px`;
  book.style.setProperty('--pw',pw+'px');book.style.setProperty('--ph',ph+'px');
  book.style.setProperty('--fs',Math.max(14.5,Math.min(18,pw/34)).toFixed(1)+'px');
  book.classList.toggle('spread',spread);
}
const slotL=()=>$('.slot.L',book),slotR=()=>$('.slot.R',book);
function render(quiet,keep){
  const L=slotL(),Rr=slotR();
  const pos={};if(keep)$$('.slot .pg',book).forEach(e=>{const sc=$('.sc',e);if(sc)pos[e.dataset.n]=sc.scrollTop});
  L.replaceChildren();Rr.replaceChildren();
  if(spread){const s=st.cur>>1;const a=mkPage(2*s),b=mkPage(2*s+1);if(a)L.append(a);if(b)Rr.append(b)}
  else Rr.append(mkPage(st.cur));
  book.classList.toggle('fade',!quiet);
  if(keep)$$('.slot .pg',book).forEach(e=>{const v=pos[e.dataset.n];if(v){const sc=$('.sc',e);if(sc)sc.scrollTop=v}});
  updateUI();
  try{sessionStorage.setItem('jpa_sess',JSON.stringify({y:J.year,p:st.cur}))}catch(e){}
  try{JPAS.page(st.cur)}catch(e){}
}
function updateUI(){
  let t;
  if(spread){const s=st.cur>>1;t=s===0?'p. 1':(2*s+1>J.max?`p. ${2*s}`:`p. ${2*s}–${2*s+1}`)}
  else t='p. '+st.cur;
  $('#pgl').textContent=t+' / '+J.max;
  $('#bPrev').disabled=!canMove(-1);$('#bNext').disabled=!canMove(1);
  refreshDbt();
}
const canMove=d=>spread?((st.cur>>1)+d>=0&&(st.cur>>1)+d<=(J.max>>1)):(st.cur+d>=1&&st.cur+d<=J.max);
const newCur=d=>{if(!spread)return st.cur+d;const s=(st.cur>>1)+d;return s===0?1:2*s};

function prep(dir){
  const L=slotL(),Rr=slotR();
  const leaf=document.createElement('div');leaf.className='leaf';
  const f=document.createElement('div'),b=document.createElement('div');
  f.className='face front';b.className='face back';leaf.append(f,b);
  let from,to;const put=(el,pg)=>{if(pg)el.append(pg)};
  if(spread){
    const s=st.cur>>1,t=s+dir;
    if(dir>0){put(f,mkPage(2*s+1));put(b,mkPage(2*t));Rr.replaceChildren();put(Rr,mkPage(2*t+1));from=0;to=-180}
    else{put(f,mkPage(2*t+1));put(b,mkPage(2*s));L.replaceChildren();put(L,mkPage(2*t));from=-180;to=0}
    leaf.style.left=pw+'px';
  }else{
    const c=st.cur;
    if(dir>0){put(f,mkPage(c));Rr.replaceChildren();put(Rr,mkPage(c+1));from=0;to=-180}
    else{put(f,mkPage(c-1));from=-180;to=0}
    b.append(blank());leaf.style.left='0px';
  }
  book.classList.remove('fade');
  book.append(leaf);
  fl={leaf,dir,from,to,ang:from};
  setAng(from);
}
function setAng(a){fl.ang=a;fl.leaf.style.transform=`rotateY(${a}deg)`;fl.leaf.style.setProperty('--sh',Math.sin(Math.abs(a)*Math.PI/180).toFixed(3))}
function tween(to,ms,cb){
  const from=fl.ang,t0=performance.now(),dur=Math.max(120,ms*Math.abs(to-from)/180);
  const step=t=>{const k=Math.min(1,(t-t0)/dur),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;setAng(from+(to-from)*e);if(k<1)requestAnimationFrame(step);else cb()};
  requestAnimationFrame(step);
}
let afterFlip=null;
function finish(commit){
  const d=fl.dir;fl.leaf.remove();fl=null;busy=false;
  if(commit){st.cur=newCur(d)}else popHist()
  clearHL();render(true);
  const cb=afterFlip;afterFlip=null;if(cb&&commit)cb(d);
}
function flip(dir,ms){
  if(!J||busy||!canMove(dir))return false;
  pushHist();busy=true;clearHL();prep(dir);
  tween(fl.to,ms||650,()=>finish(true));return true;
}

/* glisser avec le doigt ou la souris */
book.addEventListener('dragstart',e=>e.preventDefault());
book.addEventListener('pointerdown',e=>{
  if(!J||busy||e.button>0)return;
  if(e.pointerType==='mouse'&&!e.target.closest('.cover')){const r=book.getBoundingClientRect();const x=(e.clientX-r.left)/r.width;if(x>.18&&x<.82)return}
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),on:false,dir:0,p:0};
});
addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.on){
    if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(dy)*1.4)return;
    const dir=dx<0?1:-1;
    if(!canMove(dir)){drag=null;return}
    drag.on=true;drag.dir=dir;pushHist();busy=true;clearHL();prep(dir);
    try{book.setPointerCapture(e.pointerId)}catch(_){}
  }
  const prog=Math.min(1,Math.abs(dx)/(spread?pw*0.9:pw*0.8));
  const p=drag.dir>0?(dx<0?prog:0):(dx>0?prog:0);
  drag.p=p;setAng(drag.dir>0?-180*p:-180*(1-p));
});
const endDrag=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const d=drag;drag=null;
  if(d.on){
    const fast=performance.now()-d.t<260;
    const commit=d.p>.3||(d.p>.08&&fast);
    const to=d.dir>0?(commit?-180:0):(commit?0:-180);
    tween(to,520,()=>finish(commit));
  }
};
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);

/* ---------- navigation ---------- */
const pageEl=n=>$$('.slot .pg',book).find(e=>+e.dataset.n===n);
let HIST=[],HI=-1;
function snap(){const el=pageEl(st.cur)||$('.slot .pg',book);return{p:st.cur,y:el&&$('.sc',el)?$('.sc',el).scrollTop:0}}
function pushHist(){const s=snap();if(HI<0){HIST=[s];HI=0}else{HIST=HIST.slice(0,HI+1);HIST[HI]=s}HIST.push(null);HI=HIST.length-1;if(HIST.length>80){HIST.shift();HI--}updBack()}
function popHist(){if(HI>0&&HIST[HI]===null){HIST.pop();HI--}updBack()}
function updBack(){
  const b=$('#back');if(!b)return;
  b.hidden=HIST.length<2;
  const pv=HI>0?HIST[HI-1]:null,nx=HI<HIST.length-1?HIST[HI+1]:null;
  $('#backGo').hidden=!pv;$('#fwdGo').hidden=!nx;
  if(pv)$('#backl').textContent='p. '+pv.p;
  if(nx)$('#fwdl').textContent='p. '+nx.p;
}
function backOpen(){}
function histGo(d){
  const j=HI+d;if(busy||j<0||j>=HIST.length||!HIST[j])return;
  HIST[HI]=snap();HI=j;const l=HIST[j];
  closeOv();clearHL();st.cur=l.p;render();updBack();
  requestAnimationFrame(()=>{const el=pageEl(l.p);if(el)$('.sc',el).scrollTop=l.y});
}
const goBack=()=>histGo(-1);
function goTo(p,spec){
  if(!J.pages[p]){toast('Page '+p+' pas encore numérisée');return false}
  if(busy)return false;
  pushHist();
  closeOv();clearHL();
  st.cur=p;render();
  requestAnimationFrame(()=>{
    if(spec)applyHL({...spec,page:p});
    else{const el=pageEl(p);if(el)$('.sc',el).scrollTop=0}
  });
  return true;
}
let tt;
$('#toast').addEventListener('click',()=>{$('#toast').hidden=true});
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>{t.hidden=true},2600)}

/* ---------- surbrillance ---------- */
const STOP=new Set(['avec','pour','dans','entre','leurs','leur','sont','plus','sans','autre','autres','dont','tout','tous','cette','cela']);
function cands(term){
  const base=nrm(term.replace(/\(.*?\)/g,' ').replace(/[«»]/g,' ')).replace(/\s+/g,' ').trim();
  const stem=s=>s.length>4&&s.endsWith('s')?s.slice(0,-1):s;
  const words=[...new Set(base.split(/[^a-z0-9œ]+/).filter(w=>w.length>=5&&!STOP.has(w)).map(stem))];
  return{full:[stem(base)],words};
}
function markIn(root,cs){
  if(!cs.length)return 0;
  let total=0;
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&n.parentElement.closest('mark,.qn')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(tw.nextNode())nodes.push(tw.currentNode);
  for(const node of nodes){
    const {o,m}=mapNorm(node.nodeValue);const hits=[];
    for(const c of cs){if(!c)continue;let i=0;while((i=o.indexOf(c,i))>-1){hits.push([m[i],m[i+c.length-1]+1]);i+=c.length}}
    if(!hits.length)continue;
    hits.sort((a,b)=>a[0]-b[0]);
    const mg=[];for(const h of hits){const l=mg[mg.length-1];if(l&&h[0]<=l[1])l[1]=Math.max(l[1],h[1]);else mg.push(h.slice())}
    let cur=node;
    for(let k=mg.length-1;k>=0;k--){
      const [a,b]=mg[k];cur.splitText(b);const mid=cur.splitText(a);
      const mk=document.createElement('mark');mk.className='hit';mk.textContent=mid.nodeValue;mid.replaceWith(mk);total++;
    }
  }
  return total;
}
function applyHL(spec){
  const pg=pageEl(spec.page);if(!pg)return;
  const sc=$('.sc',pg);let tg=null;
  if(spec.k==='q')tg=$(`.qs[data-q="${spec.n}"]`,pg);
  else if(spec.k==='t')tg=$(`.tb[data-n="${spec.n}"]`,pg);
  else if(spec.k==='e')tg=$('.box',pg);
  else if(spec.k==='f')tg=$('.hk',pg);
  if(tg)tg.classList.add('hl');
  const root=(tg&&(spec.k==='q'||spec.k==='t'))?tg:($('.bd',pg)||pg);
  const c=cands(spec.term);
  let n=markIn(root,c.full);if(!n)n=markIn(root,c.words);
  const first=$('mark.hit',root)||tg||sc;
  const y=first.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop-sc.clientHeight*0.28;
  sc.scrollTop=Math.max(0,y);
  ntSet('hl','<button type="button" class="ntb" data-act="clr">✕ Effacer la surbrillance</button>');
}
function clearHL(){
  $$('mark.hit',book).forEach(m=>m.replaceWith(document.createTextNode(m.textContent)));
  $$('.hl',book).forEach(e=>e.classList.remove('hl'));
  ntSet('hl',null);
}

/* ---------- panneaux ---------- */
const ov=$('#ov'),ovp=$('#ovp');
let chips=[];
const head=t=>`<header><b>${t}</b><button type="button" class="x" aria-label="Fermer">✕</button></header>`;
function closeOv(){ov.hidden=true;ovp.innerHTML='';if(typeof SEL!=='undefined'&&SEL&&!SEL.isConnected)SEL=null;if(typeof updPill==='function')updPill()}
function chipHtml(r,term){
  const t=resolve(r,term);let lab;
  const tp=r.p||J.T2P[r.n];
  if(r.k==='q')lab='Q'+r.n+(r.more?' et suiv.':'');
  else if(r.k==='t')lab='Tableau '+r.n+(tp?' · p.'+tp:'');
  else if(r.k==='e')lab='Encadré p.'+r.p;
  else if(r.k==='f')lab='Focus p.'+r.p;
  else lab=r.x;
  if(!t)return `<span class="chip off" title="Pas encore numérisé">${lab}</span>`;
  chips.push(t);return `<button type="button" class="chip" data-i="${chips.length-1}">${lab}</button>`;
}
function idxBody(){
  chips=[];let tot=0,ok=0;
  const list=J.idx.map(([L,items])=>`<h4 class="il" id="il-${L}">${L}</h4>`+items.map(it=>{
    const cs=it.r.map(r=>{tot++;const h=chipHtml(r,it.t);if(h.includes('data-i'))ok++;return h}).join('');
    return `<div class="ie" data-n="${nrm(it.t)}"><span class="it">${it.t}</span>${cs}</div>`;
  }).join('')).join('');
  const letters=J.idx.map(([L])=>`<button type="button" class="lt" data-l="${L}">${L}</button>`).join('');
  return `<div class="isb"><input id="iq" type="search" placeholder="Chercher un mot clé…" autocomplete="off"><div class="lts">${letters}</div><div class="stat">${ok} liens actifs sur ${tot} · pages numérisées : 1 à ${J.max}</div></div><div class="ovb" id="il">${list}</div>`;
}
let IDXC=null;
function idxPage(){
  if(!IDXC){IDXC=[];}
  const lab=r=>{const tp=r.p||J.T2P[r.n];return r.k==='q'?'Q'+r.n+(r.more?' et suiv.':''):r.k==='t'?'Tableau '+r.n+(tp?' · p.'+tp:''):r.k==='e'?'Encadré p.'+r.p:r.k==='f'?'Focus p.'+r.p:r.x};
  const list=J.idx.map(([L,items])=>`<h4 class="il">${L}</h4>`+items.map(it=>`<div class="ie"><span class="it">${it.t}</span>${it.r.map(r=>{const t=resolve(r,it.t);if(!t)return `<span class="chip off">${lab(r)}</span>`;IDXC.push(t);return `<button type="button" class="chip" data-ic="${IDXC.length-1}">${lab(r)}</button>`}).join('')}</div>`).join('')).join('');
  return `<div class="span idxp"><button type="button" class="idxgo" data-oi="1">🔎 Ouvrir l’index avec recherche</button><div class="idxcols">${list}</div></div>`;
}
const plain=t=>String(t).replace(/\*\*|__|\^\^|~~/g,'').replace(/\{\?(.+?)\?\}/g,'$1').replace(/\n/g,' ');
function pgBody(){
  const gs=[];let last=null;
  for(let n=1;n<=J.max;n++){
    const p=J.pages[n];if(!p)continue;
    const k=p.ch||(n>3?'end':0);
    if(!last||last.k!==k){last={k,rows:[]};gs.push(last)}
    const hs=[],qs=[],ts=[];var s3='';
    (function w(bs){bs.forEach(b=>{if(b[0]==='tb'&&b[1])ts.push(b[1]);if(b[0]==='h1')hs.push(plain(b[1]));if(b[0]==='h3'||(b[0]==='box'&&b[1]))(s3=s3||plain(b[0]==='h3'?b[1]:b[1]));if(b[0]==='q')qs.push(b[1]);if(b[0]==='cols')b[1].forEach(w);if(b[0]==='box')w(b[2])})})(p.b);
    const fq=[];(function w(bs){bs.forEach(b=>{if(b[0]==='q')fq.push(b);if(b[0]==='cols')b[1].forEach(w);if(b[0]==='box')w(b[2])})})(p.b);
    let t=hs.join(' · ');
    if(!t&&qs.length)t=qs.length>1?`Questions ${qs[0]} à ${qs[qs.length-1]}`:`Question ${qs[0]}`;
    if(!t&&ts.length)t=ts.length>1?`Tableaux ${ts[0]} à ${ts[ts.length-1]}`:`Tableau ${ts[0]}`;
    if(n===1)t='Couverture';
    else if(n===78)t='Infos pratiques';else if(n===79)t='Index';else if(n===80)t='Dos de couverture';
    if(!t)t=n===2?'Avant-propos':n===3?'Sommaire':(s3||'Suite du chapitre');
    const art=fq.length?`${fq[0][1]}. ${plain(fq[0][2])}`:'';
    const cc=J.ch[k];last.rows.push(`<button type="button" class="pr${n===st.cur?' on':''}" data-p="${n}"><b style="background:${cc?`linear-gradient(135deg,${cc.c1},${cc.c2})`:'#7a808b'}">${n}</b><span><span class="pt">${t}</span>${art?`<span class="pa">${art}</span>`:''}</span></button>`);
  }
  return gs.map(g=>{
    const c=J.ch[g.k];
    return `<div class="pgg"><div class="pgh${c?'':' neu'}"${c?` style="background:linear-gradient(90deg,${c.c1},${c.c2})"`:''}>${c?`<i${c.n&&isNaN(c.n)?' class="iw"':''}>${c.n||g.k}</i><span>${c.t}</span>`:`<span>${g.k==='end'?'Fin du livre':'Début du livre'}</span>`}</div>${g.rows.join('')}</div>`;
  }).join('');
}
function chkBody(){
  const all=enumDoubts(),todo=all.filter(d=>d.s==='d');
  const rows=all.map(d=>{
    const f=FIX[d.id],cur=f&&f.o===d.o&&f.s==='f'?f.t:d.o;
    const lab=d.s==='d'?'À vérifier':d.s==='f'?'Corrigé':'Confirmé';
    return `<div class="cr ${d.s}"><div class="crm"><b>p. ${d.p}</b><span class="cs">${lab}</span></div><div class="crt"><span class="ctx">…${esc(d.bf)}</span><b>${esc(cur)||'…'}</b><span class="ctx">${esc(d.af)}…</span></div><button type="button" class="go" data-go="${d.id}">Aller</button></div>`;
  }).join('');
  return `<div class="isb"><div class="stat" style="font-size:15px;color:#3a2a00">${todo.length} passage${todo.length>1?'s':''} à vérifier sur ${all.length}. Touchez un mot surligné dans la page pour le confirmer ou le corriger.</div></div><div class="ovb" id="cl">${rows||'<p>Aucun passage douteux.</p>'}<div class="cx"><button type="button" id="cpy">Copier mes corrections</button><small>Pour me les envoyer dans le chat : collez le texte copié.</small></div></div>`;
}
function openOv(kind){
  if(kind==='toc')ovp.innerHTML=head('Sommaire')+`<div class="ovb">${tocHtml()}</div>`;
  else if(kind==='pg')ovp.innerHTML=head('Choisir une page')+`<div class="ovb"><p class="pghint">Touchez une page pour l’ouvrir. Sous chaque titre : la première question de la page.</p>${pgBody()}</div>`;
  else if(kind==='chk')ovp.innerHTML=head('Passages à vérifier')+chkBody();
  else ovp.innerHTML=head('Index des mots clés')+idxBody();
  ovOpener=document.activeElement&&document.activeElement!==document.body?document.activeElement:$('#bToc');
  ov.hidden=false;
  if(kind==='pg'){const on=$('.pr.on',ovp);if(on)on.scrollIntoView({block:'center'})}
  enhance();
  if(PTR()&&typeof ptrOvOpen==='function')ptrOvOpen(kind);
}
function filt(q){
  q=nrm(q.trim());let last=null,any=false;
  $$('#il>*').forEach(el=>{
    if(el.classList.contains('il')){if(last)last.hidden=!any;last=el;any=false;el.hidden=false;return}
    const ok=!q||el.dataset.n.includes(q);el.hidden=!ok;if(ok)any=true;
  });
  if(last)last.hidden=!any;
}
ovp.addEventListener('input',e=>{if(e.target.id==='iq')filt(e.target.value)});
ovp.addEventListener('click',e=>{
  if(e.target.closest('.x')){closeOv();return}
  const lt=e.target.closest('.lt');
  if(lt){const h=$('#il-'+lt.dataset.l),box=$('#il');if(h&&box){$('#iq').value='';filt('');box.scrollTop=h.offsetTop}return}
  const go=e.target.closest('[data-go]');
  if(go){goDoubt(go.dataset.go);return}
  if(e.target.id==='cpy'){copyFixes();return}
  const c=e.target.closest('.chip[data-i]');
  if(c){const t=chips[+c.dataset.i];goTo(t.p,t.spec)}
});
ov.addEventListener('click',e=>{if(e.target===ov)closeOv()});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-oi]')){openOv('idx');return}
  const ic=e.target.closest('[data-ic]');if(ic){e.preventDefault();const t=IDXC[+ic.dataset.ic];if(t)goTo(t.p,t.spec);return}
  const a=e.target.closest('[data-p]');if(!a)return;
  e.preventDefault();const p=+a.dataset.p;
  goTo(p);
});

/* ---------- messages repliables (− / +) ---------- */
const NT={};
function ntSet(id,html){
  if(html===null){delete NT[id]}
  else NT[id]={html,min:NT[id]?NT[id].min:!!NTM[id]};
  ntDraw();
}
const NTM={};
function ntDraw(){
  $('#nt').innerHTML=Object.entries(NT).map(([id,n])=>n.min
    ?`<button type="button" class="ntp" data-nt="${id}" data-act="max" aria-label="Afficher le message">+</button>`
    :`<div class="ntc">${n.html}<button type="button" class="ntm" data-nt="${id}" data-act="min" aria-label="Masquer le message">−</button></div>`).join('');
}
$('#nt').addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const id=b.dataset.nt,a=b.dataset.act;
  if(a==='clr'){clearHL();return}
  if(a==='open'){openOv('chk');return}
  if(NT[id]){NT[id].min=a==='min';NTM[id]=NT[id].min;ntDraw()}
});

/* ---------- passages à vérifier : confirmer ou corriger ---------- */
const saveFix=()=>{try{localStorage.setItem(FIXKEY,JSON.stringify(FIX))}catch(e){}};
function refreshDbt(){
  return;
  const todo=enumDoubts().filter(d=>d.s==='d').length;
  const bd=$('#bChkN');bd.textContent=todo;bd.hidden=!todo;
  const here=$$('.slot .dbt.d',book).length;
  ntSet('dbt',here?`<span class="ntt">${here} passage${here>1?'s':''} à vérifier sur cette page</span><button type="button" class="ntb" data-act="open">Voir</button>`:null);
}
const ed=$('#ed');
let edId=null;
function openEd(span){
  edId=span.dataset.d;
  const o=span.dataset.o,s=span.dataset.s,f=FIX[edId];
  const cur=s==='f'&&f?f.t:o;
  const par=span.parentElement.cloneNode(true);
  par.querySelectorAll('.dbt').forEach(x=>{if(x.dataset.d===edId)x.classList.add('here');else x.classList.remove('d','f','k')});
  ed.innerHTML=`<div class="edp"><h4>Passage à vérifier · p. ${edId.split('.')[0]}</h4>
   <p class="edc">${par.innerHTML}</p>
   <p class="edo">Texte lu au départ : <b>« ${esc(o)} »</b></p>
   <label>Texte exact du livre<input id="edi" type="text" value="${esc(cur)}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
   <div class="edb"><button type="button" class="pri" data-ed="save">Enregistrer</button>
   <button type="button" data-ed="ok">C’est exact</button>
   ${s!=='d'?'<button type="button" data-ed="reset">Rétablir le doute</button>':''}
   <button type="button" data-ed="x">Annuler</button></div></div>`;
  ed.hidden=false;setTimeout(()=>{const i=$('#edi');i.focus();i.select()},60);
}
function applyFix(id,state,text){
  const el=$(`.dbt[data-d="${id}"]`,book);
  if(state==='d')delete FIX[id];else FIX[id]={s:state,t:text,o:el?el.dataset.o:(FIX[id]&&FIX[id].o)};
  saveFix();
  if(el){el.className='dbt '+state;el.dataset.s=state;el.textContent=state==='f'?text:el.dataset.o}
  refreshDbt();
}
ed.addEventListener('click',e=>{
  if(e.target===ed){ed.hidden=true;return}
  const b=e.target.closest('[data-ed]');if(!b)return;
  const el=$(`.dbt[data-d="${edId}"]`,book),o=el?el.dataset.o:'';
  const a=b.dataset.ed,v=$('#edi').value;
  if(a==='save'){if(v===o)applyFix(edId,'k',o);else applyFix(edId,'f',v);ed.hidden=true}
  else if(a==='ok'){applyFix(edId,'k',o);ed.hidden=true}
  else if(a==='reset'){applyFix(edId,'d');ed.hidden=true}
  else ed.hidden=true;
});
ed.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('[data-ed=save]',ed).click()}});
book.addEventListener('click',e=>{
  const d=e.target.closest('.dbt');if(d&&!busy){openEd(d);return}
  const x=e.target.closest('.xr');if(!x||busy)return;
  const [k,a,b]=x.dataset.x.split(':');let p=0,spec=null;
  if(k==='q'){p=J.Q2P[+a];spec={k:'q',n:+a,term:''}}
  else if(k==='t'){p=J.T2P[+a]||+b;spec={k:'t',n:+a,term:''}}
  else{p=+a;spec={k,term:''}}
  if(p&&J.pages[p])setTimeout(()=>backOpen(true),0);
  if(!p||!J.pages[p]){toast((k==='q'?'Question '+a:k==='t'?'Tableau '+a:'Page '+a)+' : pas encore numérisé'+(k==='t'?'':'e'));return}
  goTo(p,spec);
});
function goDoubt(id){
  const p=+id.split('.')[0];
  if(!goTo(p))return;
  setTimeout(()=>{const el=$(`.dbt[data-d="${id}"]`,book);if(!el)return;
    const sc=el.closest('.sc');sc.scrollTop=Math.max(0,el.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop-sc.clientHeight*.3);
    el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),2600)},120);
}
async function copyFixes(){
  const all=enumDoubts().filter(d=>d.s!=='d');
  const txt=`Corrections JPA ${J.year}\n`+all.map(d=>{const f=FIX[d.id];return `p.${d.p} : « ${d.o} » → ${d.s==='f'&&f?'« '+f.t+' »':'exact'}`}).join('\n');
  const btn=$('#cpy'),box=btn&&btn.parentNode;
  let m=$('#cpm');if(!m&&box){m=document.createElement('p');m.id='cpm';m.style.cssText='margin:.6em 0 0;font:700 15px var(--cond);color:#1b6b34';box.append(m)}
  const say=(t,bad)=>{if(m){m.textContent=t;m.style.color=bad?'#b3261e':'#1b6b34'}};
  let ok=false;
  try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(txt);ok=true}}catch(e){}
  if(!ok){
    const t=document.createElement('textarea');t.value=txt;t.setAttribute('readonly','');
    t.style.cssText='position:fixed;left:0;top:0;width:2em;height:2em;opacity:.01;font-size:16px;z-index:99999';
    (box||document.body).append(t);t.focus();t.select();try{t.setSelectionRange(0,txt.length)}catch(e){}
    try{ok=document.execCommand('copy')}catch(e){}t.remove();
  }
  if(ok){say('✔ Corrections copiées ('+all.length+' lignes). Collez-les maintenant dans le chat.');return}
  let ta=$('#cpt');if(!ta&&box){ta=document.createElement('textarea');ta.id='cpt';ta.readOnly=true;ta.rows=8;ta.style.cssText='width:100%;margin-top:.6em;font:15px var(--cond);padding:.5em;border:1px solid #bbb;border-radius:8px';box.append(ta)}
  if(ta){ta.value=txt;ta.focus();ta.select();try{ta.setSelectionRange(0,txt.length)}catch(e){}}
  say('Copie automatique bloquée : le texte est sélectionné ci-dessous, appuyez longuement puis « Copier ».',true);
}

/* ---------- commandes ---------- */
$('#bPrev').addEventListener('click',()=>flip(-1));
$('#bNext').addEventListener('click',()=>flip(1));
$('#bToc').addEventListener('click',()=>openOv('toc'));
$('#bIdx').addEventListener('click',()=>openOv('idx'));
$('#bPg').addEventListener('click',()=>openOv('pg'));

$('#bHome').addEventListener('click',goHome);
$('#backGo').addEventListener('click',()=>histGo(-1));
$('#fwdGo').addEventListener('click',()=>histGo(1));
window.JPAV='38';
const PTR=()=>{try{return localStorage.getItem('jpa_ptr')==='1'&&matchMedia('(pointer:fine)').matches&&!/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)}catch(e){return false}};
const FOC='button:not([disabled]),a[href],input:not([disabled]),[tabindex="0"]';
const visFoc=root=>$$(FOC,root).filter(x=>!x.hidden&&!x.closest('[hidden]')&&x.offsetParent!==null);
let ovOpener=null;
function stepFocus(root,d){
  const l=visFoc(root);if(!l.length)return;
  let i=l.indexOf(document.activeElement);
  i=i<0?(d>0?0:l.length-1):(i+d+l.length)%l.length;
  l[i].focus();try{l[i].scrollIntoView({block:'nearest'})}catch(_){}
}
/* rend focalisables les éléments cliquables (pointeur : Tab = suivant, Entrée = valider) */
const CLK='.lt,.chip,.pr,[data-go],[data-oi],[data-ic],[data-p],[data-act],.xr,.dbt,.x,.il a,.ycard,.go,[data-ed]';
let enhT=0;
function enhance(){enhT=0;if(!PTR())return;$$(CLK).forEach(el=>{if(!el.matches('button,a[href],input,textarea,select')&&!el.hasAttribute('tabindex')){el.tabIndex=0;if(!el.getAttribute('role'))el.setAttribute('role','button')}})}
new MutationObserver(()=>{if(!enhT)enhT=requestAnimationFrame(enhance)}).observe(document.body,{childList:true,subtree:true});
enhance();
/* ===== Pilotage au pointeur de présentation (uniquement sur l'appareil activé) =====
   Deux modes, changés par Fn (= Tab) :
   LECTURE : › avance (descend dans la page, puis page suivante) · ‹ recule (remonte, puis page précédente)
   CHOISIR : › ‹ déplacent le cadre jaune · Fn double-clic (= Entrée) ouvre
   Dans Sommaire / Index / Pages (LISTE) : › ‹ ligne par ligne · Fn = section suivante · Fn double-clic ouvre · appui long = fermer */
let RM=0,SEL=null,tabAt=0,tabPrev=0,KQ=[],LZ=false,LA=null,LASTLONG=1;
const letterItems=()=>$$('.lts .lt',ovp).filter(x=>x.offsetParent!==null);
function toggleLetters(){
  const ls=letterItems();if(!ls.length)return;
  if(LZ){LZ=false;const it=listItems().find(x=>{const r=x.getBoundingClientRect(),b=$('.ovb',ovp)?$('.ovb',ovp).getBoundingClientRect():{top:0};return r.top>=b.top});if(it)setSel(it);updPill();return}
  LZ=true;
  const heads=$$('.il',ovp);let cur=null;if(SEL)heads.forEach(h=>{if(h.compareDocumentPosition(SEL)&Node.DOCUMENT_POSITION_FOLLOWING)cur=h});
  const L=cur?cur.id.slice(3):null;setSel((L&&ls.find(x=>x.dataset.l===L))||ls[0]);updPill();
}
const NEXT=['PageDown','ArrowRight','ArrowDown','MediaTrackNext'],PREV=['PageUp','ArrowLeft','ArrowUp','MediaTrackPrevious'];
function setSel(el){
  if(SEL&&SEL!==el)SEL.classList.remove('psel');
  SEL=el||null;if(!SEL)return;
  SEL.classList.add('psel');try{SEL.focus({preventScroll:true})}catch(_){}
  try{SEL.scrollIntoView({block:'nearest',inline:'nearest'})}catch(_){}
}
function clearSel(){if(SEL)SEL.classList.remove('psel');SEL=null;$$('.psel').forEach(x=>x.classList.remove('psel'));if(document.activeElement&&document.activeElement!==document.body)try{document.activeElement.blur()}catch(_){}}
function updPill(){
  const on=PTR()&&document.body.classList.contains('inbook');
  let p=document.getElementById('rmode');
  if(!on){if(p)p.remove();return}
  if(!p){p=document.createElement('div');p.id='rmode'}
  const host=!ov.hidden&&$('header',ovp)?$('header',ovp):$('#bar');
  if(p.parentNode!==host){if(host.id==='bar')host.append(p);else host.insertBefore(p,$('.x',host));p.dataset.m=''}
  const t=!ov.hidden?(LZ?['Lettres','#a8327d']:['Liste','#6a3fb5']):RM===1?['Choisir','#d9780f']:['Lecture','#1f7fd0'];
  if(p.dataset.m!==t[0]){p.dataset.m=t[0];p.textContent='Mode '+t[0];p.style.background=t[1]}
}
function setMode(m){RM=m;if(m===0)clearSel();updPill()}
/* éléments choisissables */
const okItem=x=>!x.matches('.x,#iq,.lt,.off,.chip:not([data-i])')&&!x.disabled;
function bookItems(){return [...visFoc($('#bar')),...visFoc(book)].filter(okItem)}
function listItems(){return visFoc(ovp).filter(okItem)}
function moveIn(list,d){
  if(!list.length)return;
  let i=SEL?list.indexOf(SEL):-1;
  i=i<0?(d>0?0:list.length-1):Math.min(list.length-1,Math.max(0,i+d));
  setSel(list[i]);
}
function ptrOvOpen(kind){
  enhance();LZ=false;LA=null;
  const first=(kind==='pg'&&$('.pr.on',ovp))||listItems()[0];
  if(first)setSel(first);updPill();
}
function jumpSection(d){
  const items=listItems();if(!items.length)return;
  const heads=$$('.il,.tg,.pgh',ovp);if(!heads.length){moveIn(items,d*8);return}
  const secOf=el=>{let s=-1;heads.forEach((h,k)=>{if(h.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING)s=k});return s};
  const cs=SEL&&items.includes(SEL)?secOf(SEL):-1;
  let t=d>0?items.find(x=>secOf(x)>cs):null;
  if(d<0){const prev=items.filter(x=>secOf(x)<cs);t=prev.length?items.find(x=>secOf(x)===secOf(prev[prev.length-1])):items[0]}
  if(!t)t=items[0];
  setSel(t);const h=heads[secOf(t)];if(h)try{h.scrollIntoView({block:'start'})}catch(_){}
}
/* défilement calculé (pas de valeur périmée pendant l'animation) */
function scTarget(s){return s._t!=null?s._t:s.scrollTop}
function scAnim(s,to){
  const max=s.scrollHeight-s.clientHeight;to=Math.max(0,Math.min(max,to));s._t=to;
  const from=s.scrollTop,t0=performance.now(),dur=260;cancelAnimationFrame(s._r);
  const st=t=>{const k=Math.min(1,(t-t0)/dur);s.scrollTop=from+(to-from)*(1-Math.pow(1-k,3));if(k<1)s._r=requestAnimationFrame(st);else s._t=null};
  s._r=requestAnimationFrame(st);
}
const visSc=()=>$$('.slot .sc',book).filter(s=>s.offsetParent!==null&&s.clientHeight>0).sort((x,y)=>x.getBoundingClientRect().left-y.getBoundingClientRect().left);
/* Lecture : avancer / reculer (descend d'abord, puis tourne la page) */
function advance(d){
  if(!J)return;
  if(busy){if(KQ.length<3)KQ.push(d);return}
  let ss=visSc();const hi=ss.findIndex(s=>s.querySelector('.hl'));
  if(hi>=0)ss=d>0?ss.slice(hi):ss.slice(0,hi+1);       /* après une question / un tableau ouvert : on continue depuis là */
  const order=d>0?ss:ss.slice().reverse();
  for(const s of order){
    const max=s.scrollHeight-s.clientHeight,cur=scTarget(s);
    if(d>0&&cur<max-4){scAnim(s,cur+Math.round(s.clientHeight*.75));return}
    if(d<0&&cur>4){scAnim(s,cur-Math.round(s.clientHeight*.75));return}
  }
  if(!canMove(d))return;
  afterFlip=dir=>{
    if(dir<0)requestAnimationFrame(()=>visSc().forEach(s=>{s._t=null;s.scrollTop=s.scrollHeight}));
    if(KQ.length){const n=KQ.shift();setTimeout(()=>advance(n),20)}
  };
  if(!flip(d,480))afterFlip=null;
}
/* Touches réellement envoyées par le NORWII N27 (mode PgUp/PgDn), mesurées le 16/12/2026 :
   ‹ = PageUp · › = PageDown · ‹ et › ensemble = PageDown + PageUp à 1 ms d'écart
   Fn = Tab · Fn double-clic = Entrée · appui long ‹ ou › = Échap ou « b » (sans distinction de flèche) */
let ARW=null;               /* flèche en attente : on attend 80 ms pour savoir si l'autre arrive (= les deux ensemble) */
function arrowKey(d){
  if(ARW&&ARW.d!==d){clearTimeout(ARW.t);ARW=null;bothArrows();return}
  if(ARW){clearTimeout(ARW.t);const p=ARW.d;ARW=null;oneArrow(p)}
  ARW={d,t:setTimeout(()=>{const x=ARW;ARW=null;if(x)oneArrow(x.d)},80)};
}
function closeList(){LZ=false;clearSel();closeOv();RM=0;updPill()}
function bothArrows(){
  if(!ov.hidden){closeList();return}          /* Sommaire / Index / Pages : fermer sans rien ouvrir */
  if(RM===1)setMode(0);                        /* dans le livre : revenir en Lecture */
}
function oneArrow(d){
  if(!ov.hidden){moveIn(LZ?letterItems():listItems(),d);return}
  if(RM===1){moveIn(bookItems(),d);return}
  advance(d);
}
function longPress(d){
  if(!ov.hidden){LZ=false;jumpSection(d);updPill();return}
  if(!ed.hidden){ed.hidden=true;return}
}
function ptrKey(e){
  const k=e.key,isN=NEXT.includes(k),isP=PREV.includes(k);
  if(k==='F5'){e.preventDefault();return}
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(!J||!document.body.classList.contains('inbook'))return;
  if(e.target.id==='iq'&&!(isN||isP||k==='Tab'||k==='Enter'||k==='Escape'||k==='Home'||k==='End'))return;
  /* appui long sur ‹ ou › : début de la lettre (ou du chapitre) suivant */
  if(k==='Escape'||k==='b'||k==='B'||k==='.'){e.preventDefault();if(!e.repeat)longPress(1);return}
  /* touches Début / Fin (si tu les attribues aux appuis longs dans le logiciel Norwii) */
  if(k==='Home'||k==='End'){e.preventDefault();longPress(k==='Home'?-1:1);return}
  if(isN||isP){e.preventDefault();if(e.repeat&&!ov.hidden){moveIn(LZ?letterItems():listItems(),isN?1:-1);return}if(e.repeat)return;arrowKey(isN?1:-1);return}
  if(k==='Tab'){
    e.preventDefault();if(e.repeat)return;
    if(!ov.hidden){if(letterItems().length)toggleLetters();else jumpSection(1);updPill();return}
    setMode(RM===0?1:0);return}
  if(k==='Enter'||k===' '){
    e.preventDefault();if(e.repeat)return;
    const s=SEL&&SEL.isConnected?SEL:null;
    if(!ov.hidden){
      if(!s)return;
      if(s.classList.contains('lt')){s.click();LZ=false;const h=$('#il-'+s.dataset.l,ovp);const it=h&&listItems().find(x=>h.compareDocumentPosition(x)&Node.DOCUMENT_POSITION_FOLLOWING);if(it){setSel(it);try{h.scrollIntoView({block:'start'})}catch(_){}}updPill();return}
      clearSel();RM=0;LZ=false;s.click();updPill();return}
    if(RM===1&&s){s.click();setTimeout(()=>{if(ov.hidden&&!s.isConnected)setMode(0);updPill()},60)}
    return}
}
setInterval(updPill,500);
addEventListener('keydown',e=>{
  /* activer / désactiver le pilotage au pointeur sur CET appareil : Ctrl + Alt + Maj + P */
  if(e.ctrlKey&&e.altKey&&e.shiftKey&&e.code==='KeyP'){e.preventDefault();const on=LS.get('jpa_ptr')==='1';on?LS.del('jpa_ptr'):LS.set('jpa_ptr','1');RM=0;clearSel();enhance();updPill();toast(on?'Pilotage au pointeur désactivé sur cet appareil':(PTR()?'Pilotage au pointeur activé sur cet appareil':'Pointeur non disponible sur cet appareil'));return}
  if(PTR()){ptrKey(e);return}
  /* tous les autres appareils : clavier classique */
  if(e.key==='Escape'){if(!ed.hidden)ed.hidden=true;else closeOv();return}
  if(!J||!document.body.classList.contains('inbook')||!ov.hidden||!ed.hidden||e.target.tagName==='INPUT')return;
  if(e.key==='ArrowRight')flip(1);
  if(e.key==='ArrowLeft')flip(-1);
});
/* un clic de souris ou un toucher annule le cadre du pointeur */
addEventListener('pointerdown',e=>{if(SEL&&e.pointerType!=='')clearSel()},true);
let rz,lw=innerWidth,lh=innerHeight;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(busy||!J||!document.body.classList.contains('inbook'))return;
  if(innerWidth===lw&&Math.abs(innerHeight-lh)<160){lh=innerHeight;const bw=book.style.height;layout();return}
  lw=innerWidth;lh=innerHeight;layout();render(true,true)},150)});

/* ---------- bibliothèque, code d'accès, déchiffrement ---------- */
const LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const normPw=s=>s.normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();
const b64=u8=>{let s='';u8.forEach(c=>s+=String.fromCharCode(c));return btoa(s)};
const ub=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function openWith(F,k){
  const dk=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(F.w[0])},k,ub(F.w[1]));DK=dk;
  const key=await crypto.subtle.importKey('raw',dk,'AES-GCM',false,['decrypt']);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(F.iv)},key,ub(F.ct))));
}
const GF_URL='https://firestore.googleapis.com/v1/projects/jpa-stats/databases/(default)/documents/fix/';
async function gfDec(b){const key=await crypto.subtle.importKey('raw',DK,'AES-GCM',false,['decrypt']);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(b.iv)},key,ub(b.ct))))}
async function loadGFix(y){
  const ck='jpa_gfix:'+y;let had=false;GFIX={};
  try{const c=JSON.parse(LS.get(ck)||'null');if(c){GFIX=await gfDec(c);had=true}}catch(e){}
  const net=async()=>{try{
    const r=await fetch(GF_URL+y+'?key=AIzaSyABKh72PtJ06NnHWj5b-noWLcBJ42muGz4',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    if(!r.ok)return false;const f=(await r.json()).fields;if(!f||!f.ct||!f.iv)return false;
    const b={iv:f.iv.stringValue,ct:f.ct.stringValue},g=await gfDec(b),ch=JSON.stringify(g)!==JSON.stringify(GFIX);
    GFIX=g;LS.set(ck,JSON.stringify(b));return ch}catch(e){return false}};
  if(had)net().then(ch=>{if(ch&&J&&J.year==y)try{render(true,true)}catch(e){}});
  else await Promise.race([net(),new Promise(r=>setTimeout(r,2500))]);
}
async function decLink(F,lk){
  const k=await crypto.subtle.importKey('raw',ub(lk),'AES-GCM',false,['decrypt']);
  return openWith({...F,w:F.wl},k);
}
async function decrypt(F,pw){
  const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(normPw(pw)),'PBKDF2',false,['deriveKey']);
  const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:ub(F.salt),iterations:F.it,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
  return openWith({...F,w:F.wp},k);
}
const LK0='W8tJwnaJOXywa8eEvkgqJJ_UaHpdv9clHZ2Pdzrm5fE';
/* clé du lien : gardée en 3 endroits (localStorage, IndexedDB, cache) pour ne jamais être perdue */
const KS={
  db:()=>new Promise((ok,ko)=>{try{const q=indexedDB.open('jpa-keep',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)}catch(e){ko(e)}}),
  async idbGet(k){try{const d=await KS.db();return await new Promise(ok=>{const t=d.transaction('kv').objectStore('kv').get(k);t.onsuccess=()=>ok(t.result||null);t.onerror=()=>ok(null)})}catch(e){return null}},
  async idbSet(k,v){try{const d=await KS.db();await new Promise(ok=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=ok;t.onerror=ok})}catch(e){}},
  async cGet(k){try{const c=await caches.open('jpa-keep');const r=await c.match('./__keep/'+k);return r?await r.text():null}catch(e){return null}},
  async cSet(k,v){try{const c=await caches.open('jpa-keep');await c.put('./__keep/'+k,new Response(v))}catch(e){}},
  async set(k,v){LS.set(k,v);await Promise.all([KS.idbSet(k,v),KS.cSet(k,v)]);try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}},
  async get(k){let v=LS.get(k)||await KS.idbGet(k)||await KS.cGet(k);if(v)KS.set(k,v);return v||null}
};
/* lien magique : la clé est lue puis retirée de la barre d'adresse */
(()=>{const m=location.hash.match(/k=([A-Za-z0-9_-]{20,})/);if(m){KS.set('jpa_lk',m[1]);history.replaceState(null,'',location.pathname+location.search)}})();
const lock=$('#lock');
function askPw(msg){
  return new Promise(res=>{
    lock.hidden=false;$('#lkm').textContent=msg||'';$('#lki').value='';$('#lki').type='password';
    setTimeout(()=>$('#lki').focus(),50);
    const done=v=>{lock.hidden=true;lock.onsubmit=null;$('#lkx').onclick=null;res(v)};
    lock.onsubmit=e=>{e.preventDefault();const v=$('#lki').value;if(v.trim())done(v)};
    $('#lkx').onclick=()=>done(null);
  });
}
$('#lks').addEventListener('click',()=>{const i=$('#lki');i.type=i.type==='password'?'text':'password'});
const cache={};
async function openYear(y){
  const busyEl=$('#libmsg');busyEl.textContent='Ouverture…';
  try{
    let data=cache[y.y];
    if(!data){
      const r=await fetch(y.file,{cache:'no-cache'});if(!r.ok)throw new Error('réseau');
      const F=JSON.parse(await r.text());
      const lk=await KS.get('jpa_lk')||LK0;                    /* sans lien : clé intégrée, aucun code demandé */
      if(lk){try{data=await decLink(F,lk)}catch(e){}}            /* jamais effacée, même si un essai échoue */
      let pw=data?'x':await KS.get('jpa_pw'),msg='';
      for(;;){
        if(!pw){pw=await askPw(msg);if(!pw){busyEl.textContent='';return}}
        busyEl.textContent='Déverrouillage…';
        if(data)break;
        try{data=await decrypt(F,pw);KS.set('jpa_pw',pw);try{JPAS.ev('unlock_ok')}catch(_){}break}
        catch(e){try{JPAS.ev('unlock_fail')}catch(_){}pw=null;KS.set('jpa_pw','');msg='Code incorrect, réessayez.'}
      }
      data.year=y.y;cache[y.y]=data;
    }
    busyEl.textContent='';
    try{JPAS.ev('open')}catch(e){}
    try{await loadGFix(y.y)}catch(e){}
    startBook(data,y);
  }catch(e){busyEl.textContent='Impossible d’ouvrir ce livre : vérifiez la connexion (première ouverture) puis réessayez.'}
}
async function showLib(){
  try{JPAS.ev('home')}catch(e){}
  let cfg={collections:[]};
  try{cfg=await (await fetch('years.json',{cache:'no-cache'})).json()}catch(e){}
  $('#libc').innerHTML=cfg.collections.map(c=>`<section class="col2"><h2>${c.title}</h2><p>${c.sub||''}</p><div class="yc">${c.years.map(y=>{
    const cur=LS.get('jpa_cur:'+y.y);
    return `<button type="button" class="ycard" data-y="${y.y}" aria-label="Ouvrir ${c.title} ${y.y}"><span class="cv"><img src="icons/cover-thumb.jpg" alt=""></span><span class="yt"><b>${y.y}</b></span></button>`}).join('')}<div class="soon2">Les prochaines années s’ajouteront ici</div></div></section>`).join('');
  $('#libc').onclick=e=>{const b=e.target.closest('.ycard');if(!b)return;const y=cfg.collections.flatMap(c=>c.years).find(x=>String(x.y)===b.dataset.y);if(y)openYear(y)};
  updInst();
}
/* partage */
const SHARE_URL='https://tinyurl.com/jpa-acm-62zs7';
const SHARE_TXT='Télécharger le livret Spécial Directeur et Directrice ACM qui est la revue juridique de référence publiée par Jeunesse au Plein Air (JPA) à destination des responsables, adjoints et équipes d’Accueils Collectifs de Mineurs (ACM). Elle rassemble plus de 200 questions-réponses validées par des experts juridiques et de terrain.';
$('#share').addEventListener('click',async()=>{
  try{JPAS.ev('share')}catch(e){}
  const data={title:'Spécial Directeur et Directrice ACM',text:SHARE_TXT,url:SHARE_URL};
  if(navigator.share){try{await navigator.share(data)}catch(e){}return}
  const t=SHARE_TXT+'\n'+SHARE_URL;
  try{await navigator.clipboard.writeText(t);$('#libmsg').textContent='Message et lien copiés : collez-les où vous voulez.'}catch(e){$('#libmsg').textContent=SHARE_URL}
});
/* installation de l'application */
let dip=null;
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function updInst(){const s=!!isStandalone();$('#inst').hidden=s;$('#acts').classList.toggle('solo',s)}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;updInst()});
addEventListener('appinstalled',()=>{dip=null;$('#inst').hidden=true;$('#acts').classList.add('solo')});
updInst();
$('#inst').addEventListener('click',async()=>{
  if(dip){dip.prompt();try{await dip.userChoice}catch(e){}dip=null;return}
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  $('#libmsg').textContent=ios?'Touchez Partager, puis « Sur l’écran d’accueil ».':'Ouvrez le menu ⋮ du navigateur, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».';
});
function startBook(data,y){
  J=data;prepare();
  FIXKEY='jpa_fix:'+y.y;try{FIX=JSON.parse(LS.get(FIXKEY)||'{}')}catch(e){FIX={}}
  document.body.classList.add('inbook');$('#lib').hidden=true;
  layout();
  let c0=1;try{const ss=JSON.parse(sessionStorage.getItem('jpa_sess')||'null');if(ss&&ss.y===y.y&&ss.resume)c0=ss.p}catch(e){}
  st.cur=J.pages[c0]?c0:1;
  render();
  setTimeout(()=>toast('Glissez une page ou touchez ‹ › pour la tourner'),700);
}
function goHome(){
  HIST=[];HI=-1;updBack();
  try{sessionStorage.removeItem('jpa_sess')}catch(e){}
  closeOv();ed.hidden=true;clearHL();ntSet('dbt',null);
  document.body.classList.remove('inbook');$('#lib').hidden=false;
  showLib();
}
showLib().then(()=>{
  try{const ss=JSON.parse(sessionStorage.getItem('jpa_sess')||'null');
    if(ss){ss.resume=1;sessionStorage.setItem('jpa_sess',JSON.stringify(ss));openYear({y:ss.y,file:'years/'+ss.y+'.txt'})}}catch(e){}
});
if('serviceWorker' in navigator){let rl=!!0;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(rl)return;rl=true;if(!document.body.classList.contains('inbook'))location.reload()});addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{}))}
})();

/* barre latérale de l'accueil : indique qu'on peut descendre (tous appareils) */
(()=>{const L=document.getElementById('lib'),T=document.getElementById('lsb'),I=T&&T.firstElementChild;if(!L||!T)return;
  const upd=()=>{const ov=L.scrollHeight-L.clientHeight;if(L.hidden||ov<6){T.hidden=true;return}T.hidden=false;
    const th=T.clientHeight,h=Math.max(36,th*L.clientHeight/L.scrollHeight);I.style.height=h+'px';I.style.top=(th-h)*(L.scrollTop/ov)+'px'};
  L.addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);
  new MutationObserver(upd).observe(L,{attributes:true,attributeFilter:['hidden']});const lc=document.getElementById('libc');lc&&new MutationObserver(upd).observe(lc,{childList:true});
  setInterval(upd,1500);upd();
  const mv=e=>{const r=T.getBoundingClientRect(),h=I.offsetHeight,f=Math.min(1,Math.max(0,(e.clientY-r.top-h/2)/(r.height-h)));L.scrollTop=f*(L.scrollHeight-L.clientHeight)};
  T.addEventListener('pointerdown',e=>{T.setPointerCapture(e.pointerId);mv(e);const m=ev=>mv(ev),u=()=>{T.removeEventListener('pointermove',m);T.removeEventListener('pointerup',u)};T.addEventListener('pointermove',m);T.addEventListener('pointerup',u)});
})();
