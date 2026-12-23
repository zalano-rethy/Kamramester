{
const $=i=>document.getElementById(i), KEY='olcsobb1', RARE=.25;
const T={
hu:{intro:'Keress egy terméket, és nézd meg, melyik láncban a legolcsóbb. A kosárnál az egész bevásárlást összehasonlítjuk.',q:'Keresés, pl. tej, kávé, Barilla',pick:'Vagy válassz terméktípust',n1:'Összehasonlítás',n2:'Kosár',lang:'English',
filt:'Szűkítés a termék nevére',fph:'pl. bio, füstölt, 1 l',typeSub:'Minden láncnál a legolcsóbb ilyen termék, egységár szerint.',exSub:'Ugyanaz a termék, azonos vonalkóddal.',add:'Kosárba',added:'Kosárban',best:'Legolcsóbb',more:p=>`${p}%-kal drágább`,same:'Ugyanennyi',
pack:'Kiszerelés',upto:p=>`boltonként ${p}-ig`,shops:(a,b)=>`${b} boltból ${a} helyen`,none:'Itt nincs találat: ',nores:'Nincs ilyen termék. Próbálj rövidebb szót.',all:n=>`Mind a ${n} termék`,showmore:'Továbbiak',back:'Hasonló termékek: ',type:'terméktípus',chains:n=>`${n} láncban`,
unc:'a kiszerelés bizonytalan',rare:'kevés boltban',yours:'A kosarad',empty:'Még üres a kosár. Keress egy terméket fent, és tedd a kosárba.',sample:'Mintakosár, írd át nyugodtan.',clear:'Kosár ürítése',sim:'Ha egy konkrét termék nincs egy láncban, számoljunk a legolcsóbb hasonlóval',where:'Ennyibe kerül láncok szerint',found:(a,b)=>a==b?'minden tétel megvan':`${b} tételből ${a} van meg`,range:p=>`boltonként ${p}-ig`,miss:'nincs',subst:'hasonló',
duo:(a,b,t,s)=>`Két boltban vásárolva: ${a} + ${b}, összesen ${t}. Ez ${s} megtakarítás a legolcsóbb egy bolthoz képest.`,left:'Nem szerepel, mert a lista felét sem árulja: ',any:'bármelyik, a legolcsóbb',less:'Kevesebb',plus:'Több',del:'Törlés',
fail:'Az árakat nem sikerült betölteni. Frissítsd az oldalt.',dep:{dairy:'Tejtermék, tojás, sajt',meat:'Hús, felvágott, hal',veg:'Zöldség, gyümölcs',bread:'Pékáru',pantry:'Alapélelmiszer, fagyasztott',drinks:'Ital, kávé, tea',free:'Laktóz- és gluténmentes, vegán',baby:'Baba',home:'Háztartás',care:'Testápolás'},
foot:d=>`<p><b>Az árak napja: ${d}.</b> Forrás: a Gazdasági Versenyhivatal <a href="https://arfigyelo.gvh.hu">Árfigyelő</a> oldalának napi fájlja. Ez egy független prototípus, nem a GVH oldala.</p><p>Az árak országosak, nem csak budapestiek. Ahol egy lánc boltonként eltérő árat ad, a legalacsonyabbat mutatjuk, mellette a legmagasabbal. A fájl nem jelöli, hogy egy ár akciós-e.</p><p>A hasonló termékek minősége eltérhet. Alapból kihagyjuk azt, ami egy lánc boltjainak kevesebb mint negyedében kapható, ha van gyakoribb. A kosarad csak ebben a böngészőben marad meg.</p>`},
en:{intro:'Search for a product and see which chain sells it cheapest. The basket compares your whole shop.',q:'Search, e.g. milk, coffee, Barilla',pick:'Or choose a product type',n1:'Compare',n2:'Basket',lang:'Magyar',
filt:'Narrow by product name',fph:'e.g. bio, füstölt, 1 l',typeSub:'The cheapest product of this type at each chain, by unit price.',exSub:'The same product, with the same barcode.',add:'Add to basket',added:'In basket',best:'Cheapest',more:p=>`${p}% more`,same:'Same price',
pack:'Pack',upto:p=>`up to ${p} in some shops`,shops:(a,b)=>`in ${a} of ${b} shops`,none:'Nothing found at: ',nores:'No such product. Try a shorter word; product names are in Hungarian.',all:n=>`All ${n} products`,showmore:'Show more',back:'Similar products: ',type:'product type',chains:n=>n==1?'1 chain':`${n} chains`,
unc:'pack size uncertain',rare:'in few shops',yours:'Your basket',empty:'Your basket is empty. Search for a product above and add it.',sample:'Sample basket, change it as you like.',clear:'Empty basket',sim:'If a chain lacks an exact product, use its cheapest similar one',where:'What it costs at each chain',found:(a,b)=>a==b?'has every item':`has ${a} of ${b} items`,range:p=>`up to ${p} in some shops`,miss:'not sold',subst:'similar',
duo:(a,b,t,s)=>`Shopping at two chains: ${a} + ${b}, ${t} in total. That saves ${s} compared with the cheapest single chain.`,left:'Left out because they sell less than half the list: ',any:'any, the cheapest',less:'Less',plus:'More',del:'Remove',
fail:'The prices did not load. Please refresh the page.',dep:{dairy:'Dairy, eggs, cheese',meat:'Meat, cold cuts, fish',veg:'Fruit and vegetables',bread:'Bakery',pantry:'Pantry and frozen',drinks:'Drinks, coffee, tea',free:'Lactose-free, gluten-free, vegan',baby:'Baby',home:'Household',care:'Personal care'},
foot:d=>`<p><b>Prices from ${d}.</b> Source: the daily file of <a href="https://arfigyelo.gvh.hu">Árfigyelő</a>, run by the Hungarian Competition Authority (GVH). This is an independent prototype, not a GVH site.</p><p>Prices are nationwide, not only Budapest. Where a chain charges different prices by shop, we show the lowest, with the highest beside it. The file does not mark which prices are promotions.</p><p>Similar products can differ in quality. By default we skip anything sold in under a quarter of a chain's shops when a more common one exists. Your basket is kept only in this browser.</p>`}};
let M,P,byId={},byCat={},cat={},S={lang:'hu',view:'compare',c:1,p:null,f:'',n:20,sim:true,sample:true,b:[{c:1,n:2},{c:14,n:10},{c:46,n:1},{c:105,n:.5},{c:18,n:1},{c:41,n:2},{c:51,n:1},{c:31,n:1}]};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const nrm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const t=()=>T[S.lang], loc=()=>S.lang=='hu'?'hu-HU':'en-GB';
const num=(x,d=0)=>x.toLocaleString(loc(),{maximumFractionDigits:d}), ft=x=>num(Math.round(x))+' Ft';
const amt=(x,u)=>u=='kg'&&x<1?num(x*1000)+' g':u=='l'&&x<1?num(x*1000)+' ml':num(x,2)+' '+(u=='db'&&S.lang=='en'?'pcs':u);
const per=u=>u=='db'&&S.lang=='en'?'pc':u;
const cn=c=>S.lang=='hu'?c.hu:c.en, chain=i=>M.chains[i][0];
const share=(p,i)=>p.at[i][2]/M.chains[i][1];
const toks=q=>nrm(q).split(/\s+/).filter(Boolean), has=(p,ts)=>ts.every(w=>p.k.includes(w));
const up=(p,i)=>p.at[i][0]/p.s;
const usable=(p,i)=>p.at[i]&&p.u==cat[p.c].u&&!p.bad;
// cost of at least n units of p at chain i: whole packs, except loose goods sold by weight
const packs=(p,n)=>p.loose?(p.min?Math.max(1,Math.ceil(n/p.min-1e-6))*p.min:n):Math.max(1,Math.ceil(n/p.s-1e-6));
function choose(c,f,i,score){const ts=toks(f||'');let best=null,rare=null;
  for(const p of byCat[c]){if(!usable(p,i)||!has(p,ts))continue;const v=score(p);
    if(share(p,i)>=RARE){if(!best||v<best.v)best={p,v}}else if(!rare||v<rare.v)rare={p,v}}
  return (best||rare)?.p}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const inB=()=>S.b.some(x=>S.p?x.p==S.p:x.c==S.c&&!x.p&&(x.f||'')==S.f.trim());

function shell(){const L=t();document.documentElement.lang=S.lang;$('intro').textContent=L.intro;$('q').placeholder=L.q;$('q').ariaLabel=L.q;$('pick').ariaLabel=L.pick;$('lang').textContent=L.lang;$('fl').textContent=L.filt;$('f').placeholder=L.fph;
  const g={};M.cats.forEach(r=>(g[r[3]]??=[]).push(cat[r[0]]));
  $('pick').innerHTML=`<option value="">${L.pick}</option>`+Object.keys(L.dep).map(d=>`<optgroup label="${L.dep[d]}">${(g[d]||[]).map(c=>`<option value="${c.id}">${esc(cn(c))}</option>`).join('')}</optgroup>`).join('');
  $('chips').innerHTML=[1,14,46,18,105,31,101,126].map(c=>`<button data-c="${c}">${esc(cn(cat[c]))}</button>`).join('');
  $('foot').innerHTML=L.foot(new Date(M.date+'T12:00').toLocaleDateString(loc(),{year:'numeric',month:'long',day:'numeric'}).replace(/\.$/,''))}

function render(){const L=t();$('n1').textContent=L.n1;$('n2').textContent=`${L.n2} (${S.b.length})`;
  for(const b of [$('n1'),$('n2')])b.setAttribute('aria-pressed',b.dataset.v==S.view);
  $('compare').hidden=S.view!='compare';$('basket').hidden=S.view!='basket';
  S.view=='compare'?compare():basket();save()}

function compare(){const L=t(),ex=S.p&&byId[S.p],c=cat[ex?ex.c:S.c];let off=[];
  M.chains.forEach((_,i)=>{const p=ex?(ex.at[i]&&ex):choose(c.id,S.f,i,p=>up(p,i));if(p)off.push({i,p,v:ex?p.at[i][0]:up(p,i)})});
  off.sort((a,b)=>a.v-b.v);const lo=off[0]?.v,miss=M.chains.map((_,i)=>i).filter(i=>!off.some(o=>o.i==i));
  $('head').innerHTML=`<div><h2>${esc(ex?ex.n:cn(c))}</h2><p>${ex?`${L.exSub} <button class="lnk" data-c="${c.id}">${L.back}${esc(cn(c))}</button>`:L.typeSub}</p></div><button class="go ${inB()?'done':''}" data-add="1">${inB()?L.added:L.add}</button>`;
  $('nar').hidden=!!ex;
  $('shelf').innerHTML=off.length?`<div class="shelf">${off.map(o=>{const [a,b,n]=o.p.at[o.i],d=Math.round((o.v/lo-1)*100),unit=per(o.p.u);
    return `<div class="tag ${o.v==lo?'best':''}"><div><b>${chain(o.i)}</b><span class="big">${num(Math.round(o.v))}<small> Ft${ex?'':'/'+unit}</small></span><span class="diff">${o.v==lo?L.best:d<1?L.same:L.more(d)}</span>${ex?'':`<p>${esc(o.p.n)}</p>`}<span class="meta">${ex?(ex.bad?L.unc:`${num(up(o.p,o.i))} Ft/${unit}`):o.p.loose?'':`${L.pack}: ${amt(o.p.s,o.p.u)}, ${ft(a)}`}${ex||!o.p.loose?'<br>':''}${b>a?L.upto(ft(b))+'<br>':''}${L.shops(n,M.chains[o.i][1])}</span></div></div>`}).join('')}</div>${miss.length?`<p class="none">${L.none}${miss.map(chain).join(', ')}</p>`:''}`:`<p class="none">${L.nores}</p>`;
  if(ex){$('all').innerHTML='';return}
  const ts=toks(S.f),rows=byCat[c.id].filter(p=>has(p,ts)).map(p=>({p,v:Math.min(...Object.keys(p.at).map(i=>up(p,i)))})).sort((a,b)=>(a.p.u!=c.u)-(b.p.u!=c.u)||a.p.bad-b.p.bad||a.v-b.v);
  $('all').innerHTML=rows.length?`<h3>${L.all(num(rows.length))}</h3>${rows.slice(0,S.n).map(({p,v})=>{const w=Object.keys(p.at).sort((a,b)=>p.at[a][0]-p.at[b][0]);
    return `<div class="r"><button class="nm" data-p="${esc(p.id)}">${esc(p.n)}</button><span class="up">${p.bad?'':num(v)+' Ft/'+per(p.u)}</span><button class="add" data-put="${esc(p.id)}" aria-label="${L.add}: ${esc(p.n)}">${S.b.some(x=>x.p==p.id)?'✓':'+'}</button><span class="where">${w.map(i=>`${chain(i)} ${p.at[i][1]>p.at[i][0]?num(p.at[i][0])+'–'+num(p.at[i][1]):num(p.at[i][0])} Ft`).join(' · ')}${p.bad?' · '+L.unc:''}${w.every(i=>share(p,i)<RARE)?' · '+L.rare:''}</span></div>`}).join('')}${rows.length>S.n?`<button class="more" data-more="1">${L.showmore}</button>`:''}`:''}

function price(x,i){ // cheapest way to fill one basket line at chain i
  if(x.p){const p=byId[x.p];if(p.at[i])return{p,lo:p.at[i][0]*x.n,hi:p.at[i][1]*x.n,k:x.n};
    if(!S.sim)return null;const c=cat[p.c];if(p.u!=c.u||p.bad)return null;const need=p.s*x.n,q=choose(p.c,'',i,q=>q.at[i][0]*packs(q,need));
    if(!q)return null;const k=packs(q,need);return{p:q,lo:q.at[i][0]*k,hi:q.at[i][1]*k,k,sub:1}}
  const q=choose(x.c,x.f,i,q=>q.at[i][0]*packs(q,x.n));if(!q)return null;const k=packs(q,x.n);return{p:q,lo:q.at[i][0]*k,hi:q.at[i][1]*k,k}}
function basket(){const L=t(),B=S.b;
  if(!B.length){$('basket').innerHTML=`<h2>${L.yours}</h2><p>${L.empty}</p>`;return}
  const open=new Set([...document.querySelectorAll('details[open]')].map(d=>d.dataset.i));
  const G=M.chains.map((_,i)=>{const l=B.map(x=>price(x,i)),g=l.filter(Boolean);return{i,l,n:g.length,lo:g.reduce((a,x)=>a+x.lo,0),hi:g.reduce((a,x)=>a+x.hi,0)}});
  const R=G.filter(g=>g.n&&g.n>=B.length/2).sort((a,b)=>b.n-a.n||a.lo-b.lo),left=G.filter(g=>!R.includes(g)),mx=Math.max(...R.map(r=>r.lo));
  let duo=null;for(const a of G)for(const b of G)if(a.i<b.i){let n=0,s=0;a.l.forEach((x,j)=>{const m=Math.min(x?.lo??1/0,b.l[j]?.lo??1/0);if(m<1/0){n++;s+=m}});if(!duo||n>duo.n||n==duo.n&&s<duo.s)duo={a,b,n,s}}
  const gain=R[0]&&duo&&duo.n==R[0].n?R[0].lo-duo.s:0;
  $('basket').innerHTML=`<div class="two"><div><h2>${L.yours}</h2>${S.sample?`<p>${L.sample}</p>`:''}${B.map((x,j)=>{const p=x.p&&byId[x.p],c=cat[p?p.c:x.c],nm=p?p.n:cn(c)+(x.f?`: ${x.f}`:'');
    return `<div class="it"><div><button class="lnk" style="text-align:start;color:inherit;min-height:0" data-j="${j}">${esc(nm)}</button><small>${p?amt(p.s,p.u):L.any}</small></div><div class="step"><button data-s="-1" data-k="${j}" aria-label="${L.less}: ${esc(nm)}">−</button><span>${p?x.n+' ×':amt(x.n,c.u)}</span><button data-s="1" data-k="${j}" aria-label="${L.plus}: ${esc(nm)}">+</button></div><button data-del="${j}" aria-label="${L.del}: ${esc(nm)}">×</button></div>`}).join('')}
  <label class="ck"><input type="checkbox" id="sim" ${S.sim?'checked':''}>${L.sim}</label><button class="lnk" data-clear="1">${L.clear}</button></div>
  <div><h2 style="margin-bottom:14px">${L.where}</h2>${gain>0?`<p class="duo">${L.duo(chain(duo.a.i),chain(duo.b.i),ft(duo.s),ft(gain))}</p>`:''}${R.map((g,r)=>`<details class="sum ${r?'':'first'}" data-i="${g.i}" ${open.has(''+g.i)?'open':''}><summary><b>${chain(g.i)}</b><span class="big">${ft(g.lo)}</span><span class="bar"><i style="width:${g.lo/mx*100}%"></i></span><small>${L.found(g.n,B.length)}${g.hi>g.lo?', '+L.range(ft(g.hi)):''}</small></summary><ul>${g.l.map((x,j)=>{const b=B[j];return x?`<li><span>${x.p.loose?amt(x.k,x.p.u):x.k+' ×'} ${esc(x.p.n)}${x.sub?` (${L.subst})`:''}</span><span>${ft(x.lo)}</span></li>`:`<li><span>${esc(b.p?byId[b.p].n:cn(cat[b.c]))}</span><span>${L.miss}</span></li>`}).join('')}</ul></details>`).join('')}${left.length?`<p class="none">${L.left}${left.map(g=>chain(g.i)).join(', ')}</p>`:''}</div></div>`}

function search(){const L=t(),q=$('q').value.trim(),ts=toks(q);if(!ts.length){$('hits').hidden=true;return}
  const rank=k=>{const w=ts[0],W=k.split(/[^a-z0-9]+/);return W.includes(w)?0:W.some(x=>x.startsWith(w))?1:2};
  const cs=M.cats.map(r=>cat[r[0]]).filter(c=>ts.every(w=>c.k.includes(w))).sort((a,b)=>rank(a.k)-rank(b.k)).slice(0,6);
  const ps=P.filter(p=>has(p,ts)).map(p=>({p,r:rank(p.k),n:Object.keys(p.at).length})).sort((a,b)=>a.r-b.r||b.n-a.n).slice(0,8);
  $('hits').hidden=false;$('hits').innerHTML=cs.map(c=>`<button data-c="${c.id}"><b>${esc(cn(c))}</b><small>${L.type}</small></button>`).join('')+ps.map(({p,n})=>`<button data-p="${esc(p.id)}"><span>${esc(p.n)}</span><small>${L.chains(n)}</small></button>`).join('')||`<p>${L.nores}</p>`}

const open=o=>{Object.assign(S,{view:'compare',p:null,f:'',n:20},o);$('f').value=S.f;$('q').value='';$('hits').hidden=true;$('pick').value='';render();$('head').scrollIntoView({block:'nearest'})};
const add=x=>{S.b.push(x);S.sample=false};
function bind(){
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.v){S.view=d.v;render()}
  else if(b.id=='lang'){S.lang=S.lang=='hu'?'en':'hu';shell();search();render()}
  else if(d.c)open({c:+d.c});else if(d.p)open({p:d.p});
  else if(d.add){if(inB())S.view='basket';else add(S.p?{p:S.p,n:1}:{c:S.c,f:S.f.trim(),n:cat[S.c].d});render()}
  else if(d.put){const j=S.b.findIndex(x=>x.p==d.put);j<0?add({p:d.put,n:1}):S.b.splice(j,1);render()}
  else if(d.more){S.n+=40;render()}
  else if(d.j){const x=S.b[d.j];open(x.p?{p:x.p}:{c:x.c,f:x.f||''})}
  else if(d.k){const x=S.b[d.k],s=x.p?1:cat[x.c].d;x.n=Math.max(s,Math.round((x.n+d.s*s)*1e4)/1e4);S.sample=false;render();document.querySelector(`[data-k="${d.k}"][data-s="${d.s}"]`)?.focus()}
  else if(d.del){S.b.splice(d.del,1);S.sample=false;render()}
  else if(d.clear){S.b=[];S.sample=false;render()}});
$('q').addEventListener('input',search);$('q').addEventListener('keydown',e=>{if(e.key=='Enter')$('hits').querySelector('button')?.click();if(e.key=='Escape'){$('q').value='';search()}});
$('f').addEventListener('input',()=>{S.f=$('f').value;S.n=20;render()});
$('pick').addEventListener('change',e=>e.target.value&&open({c:+e.target.value}));
document.addEventListener('change',e=>{if(e.target.id=='sim'){S.sim=e.target.checked;render()}})}

async function start(d){try{
  const get=async u=>{const r=await fetch(u);if(!r.ok)throw r.status;return r.json()};
  const [m,p]=await Promise.all([get('meta.json'),get('products.json')]);M=m;
  for(const [id,hu,en,g,u,df] of m.cats){cat[id]={id,hu,en,u,d:df,k:nrm(hu+' '+en)};byCat[id]=[]}
  P=p.map(([id,n,c,u,s,fl,at,min=0])=>{const o={id,n,c,u,s,min,bad:fl&1,loose:!!(fl&2),at,k:nrm(n)};byId[id]=o;byCat[c].push(o);return o});
  let old={};try{old=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
  Object.assign(S,old,d?.S||{});
  S.b=S.b.filter(x=>x.p?byId[x.p]:cat[x.c]);if(S.p&&!byId[S.p])S.p=null;if(!cat[S.c])S.c=1;
  $('f').value=S.f;$('wait').hidden=true;shell();bind();render();
  window.claude?.hot?.snapshot?.(()=>({S}));
}catch(e){console.error(e);$('wait').textContent=T.hu.fail+' '+T.en.fail}}
const hot=window.claude?.hot;hot?.ready?hot.ready(start):start(hot?.data);
}
