(function(){
const $ = s => document.querySelector(s);
const KEY = 'labOrderDraft.v3', SKEY='labOrderSaved.v1';

const WORKS = ['Kurorë','Urë','Faseta','Inlay / Onlay','Kurorë mbi implant','Abutment individual','Provizor','Splint / Nightguard','Wax-up / Mock-up'];
const MATERIALS = ['Zirkon monolit','Zirkon multilayer','Zirkon me shtresim','E.max press','E.max CAD','Metalo-qeramikë','Kompozit','PMMA (provizor)','Titan','PEEK'];
const STAGES = ['Prova e parë','Prova e dentinës','Para glazurës','Dorëzim'];

const {isClassic,color:shadeColor}=SHADE;
const ZONES=[['shadeC','Qafa'],['shade','Trupi'],['shadeI','Incizali']];
let zone='shade';
const zoneList=(s=state)=>ZONES.filter(([k])=>s[k]).map(([k,l])=>({l,c:s[k],e:SHADE.convert(s[k])}));
const shadeText=(s=state)=>{const z=zoneList(s);return z.map(x=>(z.length>1||x.l!=='Trupi'?x.l+' ':'')+x.c+(x.e&&!x.e.out?` (~${x.e.to})`:'')).join(', ');};

/* ---------- state ---------- */
let state, photos = [];
function newNo(){const d=new Date(),p=n=>String(n).padStart(2,'0');return `LAB-${String(d.getFullYear()).slice(2)}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;}
const rnd4=()=>String(Math.floor(1000+Math.random()*9000));
function blank(){return {no:newNo(),created:new Date().toISOString(),doctor:'',docPhone:'',clinic:'',pFirst:'',pLast:'',pcode:rnd4(),lab:'',labPhone:'',teeth:{},links:[],works:[],sys:'classic',shade:'',shadeC:'',shadeI:'',sketch:null,gradient:'',materials:[],materialOther:'',stage:'',desc:'',dueDate:'',dueTime:'',urgent:false,example:false};}
function addDays(n){const d=new Date();d.setDate(d.getDate()+n);const p=x=>String(x).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;}
function example(){
  return Object.assign(blank(),{doctor:'Dr. Lendita Islami Nallbani',clinic:'Medident Dental Clinic',pFirst:'Arta',pLast:'Krasniqi',pcode:'4821',
    teeth:{'14':'r','15':'p','16':'r','11':'r','21':'r'},links:['16-15','15-14'],works:['Kurorë','Urë'],shade:'A2',shadeC:'A3',
    gradient:'incizal pak transparent',materials:['Zirkon me shtresim'],stage:'Prova e parë',
    desc:'Urë 16–14 me pontik 15, kontakt i lehtë me antagonistin. 11 dhe 21 kurora të veçanta, forma si 12/22; pacientja i do pak më të ndritshme.',
    dueDate:addDays(7),dueTime:'10:00',example:true});
}
function load(){
  try{const raw=localStorage.getItem(KEY); if(raw){const s=Object.assign(blank(),JSON.parse(raw));
    s.works=s.works.filter(w=>WORKS.includes(w)); s.materials=s.materials.filter(m=>MATERIALS.includes(m)); if(!STAGES.includes(s.stage))s.stage=''; return s;}}catch(e){}
  return example();
}
let viewMode=false;
function save(){ if(viewMode)return; try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){} }
function initials(){const f=(state.pFirst||'').trim()[0]||'',l=(state.pLast||'').trim()[0]||'';return (f+l).toUpperCase()||'P';}
const pCode=()=>initials()+'-'+state.pcode;
const pName=()=>[state.pFirst,state.pLast].map(x=>(x||'').trim()).filter(Boolean).join(' ');

/* ---------- saved doctors / labs ---------- */
let saved={doctors:[],labs:[]};
try{const r=localStorage.getItem(SKEY);if(r)saved=Object.assign(saved,JSON.parse(r));}catch(e){}
function storeSaved(){try{localStorage.setItem(SKEY,JSON.stringify(saved));}catch(e){}
  if(DB){DB.doc('settings/saved').set({doctors:saved.doctors,labs:saved.labs}).catch(()=>{});}}
let DB=null;
const KIND={doctors:{key:'doctor',fields:['docPhone','clinic']},labs:{key:'lab',fields:['labPhone']}};
function entryVal(kind,e,f){ if(e[f]!=null)return e[f]; if(e.extra!=null&&f===(kind==='labs'?'labPhone':'clinic'))return e.extra; return ''; }
function remember(kind){
  const k=KIND[kind],name=(state[k.key]||'').trim();if(!name)return false;
  let ex=saved[kind].find(e=>e.name.toLowerCase()===name.toLowerCase());
  const isNew=!ex; if(!ex){ex={name};saved[kind].push(ex);}
  k.fields.forEach(f=>{ex[f]=(state[f]||'').trim()||entryVal(kind,ex,f);}); delete ex.extra;
  storeSaved();renderSaved(kind);return isNew;
}
function renderSaved(kind){
  const k=KIND[kind],box=$('#saved-'+kind),cur=(state[k.key]||'').trim().toLowerCase();
  let h=saved[kind].map((e,i)=>`<button type="button" class="sv${e.name.toLowerCase()===cur?' on':''}" data-i="${i}" title="${esc(KIND[kind].fields.map(f=>entryVal(kind,e,f)).filter(Boolean).join(' · '))}">${esc(e.name)}${entryVal(kind,e,kind==='labs'?'labPhone':'docPhone')?' <span class="mono" style="font-size:11px">✆</span>':''}<span class="del" data-del="${i}" role="button" aria-label="Fshije ${esc(e.name)}" title="Fshije">×</span></button>`).join('');
  const ex=saved[kind].find(e=>e.name.toLowerCase()===cur);
  const changed=ex&&KIND[kind].fields.some(f=>(state[f]||'').trim()&&(state[f]||'').trim()!==entryVal(kind,ex,f));
  if(cur&&!ex)h+=`<button type="button" class="sv add" data-add="1">+ Ruaje</button>`;
  else if(changed)h+=`<button type="button" class="sv add" data-add="1">Ruaj ndryshimin</button>`;
  box.innerHTML=h;
}
['doctors','labs'].forEach(kind=>{
  const k=KIND[kind];
  $('#saved-'+kind).addEventListener('click',e=>{
    const del=e.target.closest('[data-del]');
    if(del){saved[kind].splice(+del.dataset.del,1);storeSaved();renderSaved(kind);return;}
    if(e.target.closest('[data-add]')){remember(kind);status('U ruajt — herën tjetër vetëm zgjidhe.');return;}
    const b=e.target.closest('[data-i]');if(!b)return;
    const en=saved[kind][+b.dataset.i];state[k.key]=en.name;$('#'+k.key).value=en.name;
    k.fields.forEach(f=>{state[f]=entryVal(kind,en,f);$('#'+f).value=state[f];});touch();
  });
});

/* ---------- geometry ---------- */
const UPPER=[18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28];
const LOWER=[48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38];
const PAIRS=[]; [UPPER,LOWER].forEach(a=>{for(let i=0;i<a.length-1;i++)PAIRS.push([a[i],a[i+1]]);});
const pk=(a,b)=>a+'-'+b;
// mesio-distal / bucco-lingual crown sizes in mm
const MM={1:[[8.5,7],[5,6]],2:[[6.5,6],[5.5,6]],3:[[7.5,8],[7,7.5]],4:[[7,9],[7,7.5]],5:[[6.5,9],[7,8]],6:[[10,11],[11,10.5]],7:[[9,11],[10.5,10]],8:[[8.5,10],[10,9.5]]};
const isLower=n=>Math.floor(n/10)>=3;
function mm(n){return MM[n%10][isLower(n)?1:0];}
function toothShape(n,hw,hh,lower){
  const t=n%10, type=t>=6?'M':t>=4?'P':t===3?'C':'I';
  const cfg={M:{p:2.7,lw:.92,mod:.035,lobes:4},P:{p:2.25,lw:.8,mod:0,lobes:0},C:{p:1.75,lw:.7,mod:0,lobes:0},I:{p:2.3,lw:.42,mod:0,lobes:0}}[type];
  const sy=lower?-1:1, pts=[];
  for(let i=0;i<72;i++){
    const a=i/72*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
    let x=hw*Math.sign(c)*Math.pow(Math.abs(c),2/cfg.p), y=hh*Math.sign(s)*Math.pow(Math.abs(s),2/cfg.p);
    if(cfg.lobes){const k=1-cfg.mod*(Math.cos(4*a)+1)/2;x*=k;y*=k;}
    if(type==='C'&&y<0){y*=1.08;}                          // pointed labial cusp
    if(type==='I'&&y<0){y*=.75;x*=1.04;}                   // flat incisal/labial side
    if(y>0)x*=1-(1-cfg.lw)*(y/hh);                         // narrower lingually
    pts.push([x,y*sy]);
  }
  const d='M'+pts.map(p=>p[0].toFixed(2)+' '+p[1].toFixed(2)).join('L')+'Z';
  const P=(x,y)=>`${(x*hw).toFixed(2)} ${(y*hh*sy).toFixed(2)}`;
  let f='';
  if(type==='M'){
    f=`M${P(-.58,.02)}L${P(-.22,-.08)}L${P(.18,.06)}L${P(.58,-.02)}`+
      `M${P(-.03,-.02)}L${P(.02,-.72)}`+
      `M${P(.22,.05)}L${P(.34,.68)}`+
      `M${P(-.62,.18)}L${P(-.5,.02)}L${P(-.62,-.16)}M${P(.62,.14)}L${P(.5,-.02)}L${P(.62,-.18)}`;
  }else if(type==='P'){
    f=`M${P(-.5,.08)}Q${P(0,-.08)} ${P(.5,.08)}M${P(-.5,.08)}L${P(-.62,-.08)}M${P(-.5,.08)}L${P(-.6,.26)}M${P(.5,.08)}L${P(.62,-.08)}M${P(.5,.08)}L${P(.6,.26)}`;
  }else if(type==='C'){
    f=`M${P(-.7,-.05)}Q${P(-.2,-.55)} ${P(0,-.78)}Q${P(.2,-.55)} ${P(.7,-.05)}M${P(0,-.55)}L${P(0,.45)}`;
  }else{
    f=`M${P(-.82,-.42)}Q${P(0,-.66)} ${P(.82,-.42)}M${P(-.2,.2)}Q${P(0,.42)} ${P(.2,.2)}`;
  }
  return {d,f};
}
const CX=220, GEO={};
function arc(list,cy,rx,ry,dir){
  const N=600,pts=[];let len=0;
  for(let i=0;i<=N;i++){const a=Math.PI*i/N,x=CX-rx*Math.cos(a),y=cy-dir*ry*Math.sin(a);if(i)len+=Math.hypot(x-pts[i-1].x,y-pts[i-1].y);pts.push({x,y,len});}
  const widths=list.map(n=>mm(n)[0]+.5),total=widths.reduce((a,b)=>a+b,0),sc=len/total;let acc=0;
  list.forEach((n,k)=>{
    const target=(acc+widths[k]/2)*sc;acc+=widths[k];
    let j=pts.findIndex(p=>p.len>=target);if(j<1)j=1;
    const p=pts[j],q=pts[j-1],ang=Math.atan2(p.y-q.y,p.x-q.x)*180/Math.PI,[w,dp]=mm(n);
    const hw=w/2*sc*.97,hh=dp/2*sc*.92,nx=p.x-CX,ny=p.y-cy,L=Math.hypot(nx,ny)||1,off=hh+10;
    GEO[n]=Object.assign({x:p.x,y:p.y,ang,hw,hh,tx:p.x+nx/L*off,ty:p.y+ny/L*off},toothShape(n,hw,hh,dir<0));
  });
}
arc(UPPER,232,122,192,1); arc(LOWER,266,116,192,-1);
const DEFS=`<radialGradient id="enamel" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#FFFFFD"/><stop offset=".55" stop-color="#F4EEDD"/><stop offset="1" stop-color="#DCD0B4"/></radialGradient>`+
`<radialGradient id="gR" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#7C8F58"/><stop offset="1" stop-color="#44512E"/></radialGradient>`+
`<radialGradient id="gI" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#6275C9"/><stop offset="1" stop-color="#2E3F86"/></radialGradient>`;
const IMPLANT_PATH='M0 -7 V7 M-4 -3 H4 M-4 1 H4 M-3 5 H3';

/* ---------- live chart ---------- */
let mode='r';
const NS='http://www.w3.org/2000/svg';
function el(tag,attrs,parent){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
function buildArch(){
  const svg=$('#arch');svg.innerHTML='<defs>'+DEFS+'</defs>';
  el('line',{x1:CX,x2:CX,y1:200,y2:300,stroke:'var(--line)','stroke-dasharray':'3 4'},svg);
  el('line',{x1:80,x2:360,y1:249,y2:249,stroke:'var(--line)','stroke-dasharray':'3 4'},svg);
  const t1=el('text',{class:'jaw',x:CX,y:175},svg);t1.textContent='SIPËR';
  const t2=el('text',{class:'jaw',x:CX,y:332},svg);t2.textContent='POSHTË';
  const s1=el('text',{class:'side',x:40,y:253},svg);s1.textContent='Djathtas';
  const s2=el('text',{class:'side',x:400,y:253,'text-anchor':'end'},svg);s2.textContent='Majtas';
  [...UPPER,...LOWER].forEach(n=>{
    const G=GEO[n],g=el('g',{class:'t','data-n':n,tabindex:0,role:'button','aria-label':'Dhëmbi '+n},svg);
    const tr=`translate(${G.x.toFixed(1)} ${G.y.toFixed(1)}) rotate(${G.ang.toFixed(1)})`;
    el('path',{class:'body',d:G.d,transform:tr},g);
    el('path',{class:'fis',d:G.f,transform:tr},g);
    el('path',{class:'mark',transform:`translate(${G.x.toFixed(1)} ${G.y.toFixed(1)}) rotate(${(G.ang+90).toFixed(1)})`},g);
    const t=el('text',{class:'num',x:G.tx.toFixed(1),y:G.ty.toFixed(1)},g);t.textContent=n;
  });
  const lg=el('g',{id:'links'},svg);
  PAIRS.forEach(([a,b])=>{
    const A=GEO[a],B=GEO[b],mx=(A.x+B.x)/2,my=(A.y+B.y)/2;
    const g=el('g',{class:'lk','data-k':pk(a,b),tabindex:0,role:'button',transform:`translate(${mx.toFixed(1)} ${my.toFixed(1)})`},lg);
    el('circle',{class:'hit',r:9},g); el('circle',{class:'dot',r:5.2},g);
    el('path',{class:'plus',d:'M-2.6 0 H2.6 M0 -2.6 V2.6'},g);
  });
  svg.addEventListener('click',ev=>{const l=ev.target.closest('.lk');if(l){toggleLink(l.dataset.k);return;}const g=ev.target.closest('.t');if(g)toggleTooth(g.dataset.n);});
  svg.addEventListener('keydown',ev=>{if(ev.key!=='Enter'&&ev.key!==' ')return;const l=ev.target.closest('.lk'),g=ev.target.closest('.t');if(l||g)ev.preventDefault();if(l)toggleLink(l.dataset.k);else if(g)toggleTooth(g.dataset.n);});
}
const solid=s=>s==='r'||s==='p'||s==='i';
function neighbors(n){n=+n;return PAIRS.filter(p=>p.includes(n)).map(p=>p[0]===n?p[1]:p[0]);}
function pairKey(a,b){a=+a;b=+b;const p=PAIRS.find(p=>(p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a));return p?pk(p[0],p[1]):null;}
function setLink(k,on){const i=state.links.indexOf(k);if(on&&i<0)state.links.push(k);if(!on&&i>=0)state.links.splice(i,1);}
function toggleTooth(n){
  const was=state.teeth[n];
  if(was===mode) delete state.teeth[n]; else state.teeth[n]=mode;
  const now=state.teeth[n];
  neighbors(n).forEach(m=>{
    const k=pairKey(n,m), ms=state.teeth[m];
    if(!solid(now)||!solid(ms)) setLink(k,false);
    else if(now==='p'||ms==='p') setLink(k,true);
  });
  touch();
}
function toggleLink(k){const [a,b]=k.split('-');if(!solid(state.teeth[a])||!solid(state.teeth[b]))return;setLink(k,!state.links.includes(k));touch();}
function pruneLinks(){state.links=state.links.filter(k=>{const [a,b]=k.split('-');return solid(state.teeth[a])&&solid(state.teeth[b]);});}
function paintTeeth(){
  pruneLinks();
  const names={r:'kurorë',p:'pontik',i:'implant',m:'mungon'};
  document.querySelectorAll('.t').forEach(g=>{
    const s=state.teeth[g.dataset.n];
    g.setAttribute('class','t'+(s?' s-'+s:''));
    g.querySelector('.mark').setAttribute('d',s==='i'?IMPLANT_PATH:'');
    g.setAttribute('aria-label','Dhëmbi '+g.dataset.n+(s?' – '+names[s]:''));
  });
  document.querySelectorAll('.lk').forEach(g=>{
    const [a,b]=g.dataset.k.split('-'),show=solid(state.teeth[a])&&solid(state.teeth[b]),on=state.links.includes(g.dataset.k);
    g.style.display=show?'':'none';
    g.setAttribute('class','lk'+(on?' on':''));
    g.setAttribute('aria-label',(on?'Ndaji ':'Lidhi ')+a+' dhe '+b);
  });
}

/* units: connected groups */
function units(){
  const order=[...UPPER,...LOWER].filter(n=>state.teeth[n]);
  const out=[];let cur=null;
  order.forEach((n,i)=>{
    const s=state.teeth[n];
    if(s==='m'){out.push({type:'m',teeth:[n]});cur=null;return;}
    const prev=order[i-1], linked=prev&&state.links.includes(pairKey(prev,n));
    if(cur&&linked) cur.teeth.push(n); else {cur={type:'u',teeth:[n]};out.push(cur);}
  });
  return out.map(u=>{
    if(u.type==='m')return {label:'Mungon',teeth:u.teeth,joined:false};
    if(u.teeth.length===1){const s=state.teeth[u.teeth[0]];return {label:s==='i'?'Implant':s==='p'?'Pontik':'Kurorë',teeth:u.teeth,joined:false};}
    const hasP=u.teeth.some(n=>state.teeth[n]==='p');
    return {label:(hasP?'Urë ':'Blok ')+u.teeth[0]+'–'+u.teeth[u.teeth.length-1],teeth:u.teeth,joined:true};
  });
}
function unitsText(){
  return unitsGrouped().map(u=>{
    if(!u.joined) return `${u.label}: ${u.teeth.join(', ')}`;
    const parts=u.teeth.map(n=>state.teeth[n]==='p'?n+' (pontik)':state.teeth[n]==='i'?n+' (implant)':String(n));
    return `${u.label}: ${parts.join(' - ')}`;
  });
}
/* merge non-joined singles of same label for display */
function unitsGrouped(){
  const res=[],singles={};
  units().forEach(u=>{ if(u.joined) res.push(u); else (singles[u.label]=singles[u.label]||[]).push(...u.teeth); });
  Object.keys(singles).forEach(l=>res.push({label:l==='Kurorë'&&singles[l].length>1?'Kurora':l,teeth:singles[l],joined:false}));
  return res;
}

/* ---------- chips ---------- */
function buildChips(box,list,key,single){
  box.innerHTML='';
  list.forEach((w,i)=>{const lab=document.createElement('label');lab.className='chip';
    lab.innerHTML=`<input type="${single?'radio':'checkbox'}" name="${key}" id="${key}-${i}" value="${w}"><span>${w}</span>`;box.appendChild(lab);});
  box.addEventListener('click',e=>{ // allow deselecting radio
    const inp=e.target.closest('input'); if(!inp||!single)return;
    if(state[key]===inp.value){inp.checked=false;state[key]='';touch();}
  });
  box.addEventListener('change',()=>{
    if(single){const c=box.querySelector('input:checked');state[key]=c?c.value:'';}
    else state[key]=[...box.querySelectorAll('input:checked')].map(x=>x.value);
    touch();
  });
}
function paintChips(box,key){box.querySelectorAll('input').forEach(x=>x.checked=Array.isArray(state[key])?state[key].includes(x.value):state[key]===x.value);}

/* ---------- shades ---------- */
function buildShades(){
  $('#zones').innerHTML=ZONES.map(([k,l])=>`<button type="button" class="zone" data-zone="${k}" aria-pressed="${zone===k}"><i style="${state[k]?'background:'+shadeColor(state[k]):''}"></i><div><span>${l}</span><b>${state[k]||'—'}</b></div></button>`).join('');
  $('#shadeGrid').innerHTML=SHADE.grid(state.sys,state[zone]);
  $('#shadeConv').innerHTML=state[zone]?SHADE.card(state[zone],'Kaloje në'):'';
  document.querySelectorAll('.seg [data-sys]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sys===state.sys));
}
function setShade(c){state[zone]=c;if(c)state.sys=isClassic(c)?'classic':'3d';buildShades();touch();}
$('#zones').addEventListener('click',e=>{const b=e.target.closest('[data-zone]');if(!b)return;zone=b.dataset.zone;if(state[zone])state.sys=isClassic(state[zone])?'classic':'3d';buildShades();});
$('#shadeGrid').addEventListener('click',e=>{const b=e.target.closest('.shade');if(b)setShade(state[zone]===b.dataset.shade?'':b.dataset.shade);});
$('#shadeConv').addEventListener('click',e=>{const b=e.target.closest('[data-use],[data-alt]');if(b)setShade(b.dataset.use||b.dataset.alt);});
document.querySelectorAll('.seg [data-sys]').forEach(b=>b.addEventListener('click',()=>{state.sys=b.dataset.sys;buildShades();save();}));
$('#convBtn').addEventListener('click',()=>SHADE.open(state[zone]||'A2',c=>{setShade(c);status(`Ngjyra ${c} u vendos te ${ZONES.find(z=>z[0]===zone)[1].toLowerCase()}.`);}));

/* ---------- drawing pad ---------- */
const pad=PAD.mount($('#pad'),()=>state&&state.sketch,v=>{state.sketch=v;touch();});

/* ---------- files ---------- */
const drop=$('#drop'),fileIn=$('#files');
function addFiles(list){[...list].forEach(f=>photos.push({name:f.name,file:f,url:/^image\/(jpeg|png|webp|gif|bmp|avif|svg)/.test(f.type)?URL.createObjectURL(f):null}));paintThumbs();render();schedulePrebuild();}
fileIn.addEventListener('change',()=>{addFiles(fileIn.files);fileIn.value='';});
['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('over');}));
['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('over');}));
drop.addEventListener('drop',e=>{if(e.dataTransfer&&e.dataTransfer.files)addFiles(e.dataTransfer.files);});
function paintThumbs(){
  const t=$('#thumbs');t.innerHTML='';
  photos.forEach((p,i)=>{
    const d=document.createElement('div');d.className='th';
    d.innerHTML=(p.url?`<img alt="">`:`<div class="doc">${(p.name.split('.').pop()||'').toUpperCase()}</div>`)+`<span class="fn"></span><button type="button" class="x" aria-label="Hiqe">×</button>`;
    if(p.url)d.querySelector('img').src=p.url;
    d.querySelector('.fn').textContent=p.name;
    d.querySelector('.x').addEventListener('click',()=>{if(p.url)URL.revokeObjectURL(p.url);photos.splice(i,1);paintThumbs();render();schedulePrebuild();});
    t.appendChild(d);
  });
}

/* ---------- due ---------- */
$('#quickdays').innerHTML=[['Nesër',1],['3 ditë',3],['1 javë',7],['2 javë',14]].map(([l,n])=>`<button type="button" class="btn" data-d="${n}">${l}</button>`).join('');
$('#quickdays').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b)return;state.dueDate=addDays(+b.dataset.d);$('#dueDate').value=state.dueDate;touch();});

const FIELDS=['doctor','docPhone','clinic','pFirst','pLast','lab','labPhone','gradient','materialOther','desc','dueDate','dueTime'];
$('#regen').addEventListener('click',()=>{state.pcode=rnd4();touch();});
FIELDS.forEach(id=>$('#'+id).addEventListener('input',e=>{state[id]=e.target.value;touch();}));
$('#urgent').addEventListener('change',e=>{state.urgent=e.target.checked;touch();});
document.querySelectorAll('.mode').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;document.querySelectorAll('.mode').forEach(x=>x.setAttribute('aria-pressed',x===b));}));
document.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{
  if(b.dataset.q==='clear'){state.teeth={};state.links=[];}
  else PAIRS.forEach(([a,c])=>{if(solid(state.teeth[a])&&solid(state.teeth[c]))setLink(pk(a,c),true);});
  touch();
}));

/* ---------- sheet ---------- */
const MONTHS=['janar','shkurt','mars','prill','maj','qershor','korrik','gusht','shtator','tetor','nëntor','dhjetor'];
const DAYS=['e diel','e hënë','e martë','e mërkurë','e enjte','e premte','e shtunë'];
function fmtDate(iso){if(!iso)return '';const [y,m,d]=iso.split('-').map(Number);const dt=new Date(y,m-1,d);return `${DAYS[dt.getDay()]}, ${d} ${MONTHS[m-1]} ${y}`;}
function daysLeft(iso){const [y,m,d]=iso.split('-').map(Number);const a=new Date(y,m-1,d),t=new Date();t.setHours(0,0,0,0);return Math.round((a-t)/864e5);}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
const matText=()=>[...state.materials,state.materialOther].filter(Boolean).join(', ');
function render(){
  $('#ordNo').textContent=state.no;$('#sheetNo').textContent=state.no;
  $('#exampleBanner').hidden=!state.example;
  const rows=[],r=(k,v)=>rows.push(`<div class="row"><dt>${k}</dt><dd${v?'':' class="empty"'}>${v||'—'}</dd></div>`);
  r('Doktori',esc(state.doctor)+(state.clinic?`<br><span style="color:var(--muted)">${esc(state.clinic)}</span>`:''));
  r('Pacienti',(pName()?esc(pName())+' ':'')+`<span class="mono">${esc(pCode())}</span>`);
  r('Dhëmbët',unitsGrouped().map(u=>`<div class="unit"><em>${u.label}</em>${u.teeth.map(n=>`<span class="tn ${state.teeth[n]}">${n}</span>`).join(u.joined?'<i class="j"></i>':'')}</div>`).join(''));
  r('Puna',esc(state.works.join(', ')));
  r('Ngjyra',zoneList().map(z=>`<div><span class="shadechip"><i style="background:${shadeColor(z.c)}"></i>${z.c}</span> <span style="color:var(--muted)">${z.e&&!z.e.out?'≈ '+z.e.to+' · ':''}${z.l.toLowerCase()}</span></div>`).join('')+esc(state.gradient));
  r('Materiali',esc(matText()));
  r('Faza',esc(state.stage));
  let due='';
  if(state.dueDate){const dl=daysLeft(state.dueDate);
    due=`${fmtDate(state.dueDate)}${state.dueTime?', ora '+state.dueTime:''} `+(dl<0?`<span class="pill late">ka kaluar</span>`:dl===0?`<span class="pill urg">sot</span>`:`<span class="pill ${dl<=2?'urg':'ok'}">${dl} ditë</span>`);}
  if(state.urgent)due+=` <span class="pill urg">URGJENT</span>`;
  r('Afati',due);
  if(PAD.has(state.sketch))r('Blloku','Me vizatim');
  if(photos.length)r('Skedarë',`${photos.length} skedar${photos.length>1?'ë':''}`);
  $('#sheet').innerHTML=rows.join('');
  const miss=[];if(!Object.keys(state.teeth).length)miss.push('dhëmbët');if(!zoneList().length)miss.push('ngjyra');if(!matText())miss.push('materiali');if(!state.dueDate)miss.push('afati');
  $('#missing').textContent=miss.length?'Mungon: '+miss.join(', '):'';
  $('#pCode').textContent=pCode();
  paintWA();
  renderSaved('doctors');renderSaved('labs');
}
let waTo='lab';
function normNum(v){let d=(v||'').replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);else if(d.startsWith('0'))d='383'+d.slice(1);return d;}
function waTarget(){
  if(waTo==='lab')return {num:normNum(state.labPhone),name:state.lab||'laboratori'};
  if(waTo==='doc')return {num:normNum(state.docPhone),name:state.doctor||'doktori'};
  return {num:'',name:''};
}
function paintWA(){
  document.querySelectorAll('.wato button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.to===waTo)));
  const t=waTarget(),a=$('#waBtn');a.href=waURL();
  if(!$('#sendBtn').hidden){a.textContent='Dërgo dhe njofto në WhatsApp';$('#waHint').textContent=t.num?'+'+t.num:'';return;}
  if(waTo==='pick'){a.textContent='Hap WhatsApp-in — zgjidh kontaktin';$('#waHint').textContent='WhatsApp-i hapet me mesazhin gati; ti zgjedh kujt t\'ia dërgosh.';}
  else if(t.num){a.textContent=`Dërgo në WhatsApp → ${t.name}`;$('#waHint').textContent='+'+t.num;}
  else{a.textContent='Hap WhatsApp-in — zgjidh kontaktin';$('#waHint').textContent=`Nuk ka numër për ${waTo==='lab'?'laboratorin':'doktorin'} — zgjedh kontaktin në WhatsApp.`;}
}
function waURL(){
  const t=`Përshëndetje${waTo!=='pick'&&waTarget().name&&waTarget().num?' '+waTarget().name:''}, porosi e re ${state.no} — pacienti ${pCode()}`+(state.dueDate?`, afati ${fmtDate(state.dueDate)}${state.dueTime?' ora '+state.dueTime:''}`:'')+(state.urgent?' (URGJENT)':'')+`.`+(shareLink?`\n\nFletëporosia PDF:\n${shareLink}`:'')+(state.doctor?`\n\n${state.doctor}`:'');
  const n=waTarget().num;
  return n?`https://wa.me/${n}?text=${encodeURIComponent(t)}`:`https://wa.me/?text=${encodeURIComponent(t)}`;
}

function orderText(){
  const L=[`POROSI PËR LABORATOR — ${state.no}`+(state.urgent?'  (URGJENT)':''),''];
  if(state.doctor)L.push(`Doktori: ${state.doctor}`);if(state.clinic)L.push(`Klinika: ${state.clinic}`);
  L.push(`Pacienti: ${pName()?pName()+' ':''}(${pCode()})`);if(state.lab)L.push(`Laboratori: ${state.lab}`);
  const u=unitsText();if(u.length){L.push('','Dhëmbët (FDI):');u.forEach(t=>L.push('  - '+t));}
  if(state.works.length)L.push(`Puna: ${state.works.join(', ')}`);
  if(shadeText())L.push(`Ngjyra: ${shadeText()}`);
  if(state.gradient)L.push(`Shënim për ngjyrën: ${state.gradient}`);
  if(matText())L.push(`Materiali: ${matText()}`);
  if(state.stage)L.push(`Faza: ${state.stage}`);
  if(state.dueDate)L.push(`Afati: ${fmtDate(state.dueDate)}${state.dueTime?', ora '+state.dueTime:''}`);
  if(state.desc)L.push('','Përshkrimi:',state.desc);
  return L.join('\n');
}

/* ---------- PDF ---------- */
const C={tooth:'#FBFAF6',line:'#B9C6C5',r:'#4C5A35',p:'#B7791F',psoft:'#F6E7CC',i:'#3B4FA0',m:'#9AA7AA',ink:'#262B1D',muted:'#5F6552',grid:'#D3DEDD'};
function exportSVG(){
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 500" width="880" height="1000"><defs>${DEFS}</defs><rect width="440" height="500" fill="#fff"/>`;
  s+=`<line x1="${CX}" x2="${CX}" y1="200" y2="300" stroke="${C.grid}" stroke-dasharray="3 4"/><line x1="80" x2="360" y1="249" y2="249" stroke="${C.grid}" stroke-dasharray="3 4"/>`;
  s+=`<g font-family="Helvetica, Arial, sans-serif" fill="${C.muted}" font-size="10" text-anchor="middle" letter-spacing="1.4"><text x="${CX}" y="175">SIPËR</text><text x="${CX}" y="332">POSHTË</text></g>`;
  s+=`<g font-family="Helvetica, Arial, sans-serif" fill="${C.muted}" font-size="11" font-weight="bold"><text x="40" y="253">Djathtas</text><text x="400" y="253" text-anchor="end">Majtas</text></g>`;
  // links under teeth as bars
  state.links.forEach(k=>{const [a,b]=k.split('-'),A=GEO[a],B=GEO[b];s+=`<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;});
  [...UPPER,...LOWER].forEach(n=>{
    const G=GEO[n],st=state.teeth[n],tr=`translate(${G.x.toFixed(1)} ${G.y.toFixed(1)}) rotate(${G.ang.toFixed(1)})`;
    let fill='url(#enamel)',stroke='#958A72',extra='stroke-width="1.1"',fis='#B3A68A';
    if(st==='r'){fill='url(#gR)';stroke='#333D22';fis='rgba(255,255,255,.45)';}
    if(st==='p'){fill=C.psoft;stroke=C.p;extra='stroke-width="1.6" stroke-dasharray="4 3"';fis='rgba(183,121,31,.35)';}
    if(st==='i'){fill='url(#gI)';stroke='#2C3B7A';fis='rgba(255,255,255,.45)';}
    if(st==='m'){fill='none';stroke=C.m;extra='stroke-width="1.4" stroke-dasharray="1.5 3"';fis='';}
    s+=`<path d="${G.d}" fill="${fill}" stroke="${stroke}" ${extra} transform="${tr}"/>`;
    if(fis)s+=`<path d="${G.f}" fill="none" stroke="${fis}" stroke-width="1" stroke-linecap="round" transform="${tr}"/>`;
    if(st==='i')s+=`<path d="${IMPLANT_PATH}" stroke="#fff" stroke-width="1.6" fill="none" transform="translate(${G.x.toFixed(1)} ${G.y.toFixed(1)}) rotate(${(G.ang+90).toFixed(1)})"/>`;
    s+=`<text x="${G.tx.toFixed(1)}" y="${(G.ty+3.6).toFixed(1)}" font-family="Courier New, monospace" font-size="10.5" text-anchor="middle" fill="${st&&st!=='m'?C.ink:C.muted}" font-weight="${st&&st!=='m'?'bold':'normal'}">${n}</text>`;
  });
  state.links.forEach(k=>{const [a,b]=k.split('-'),A=GEO[a],B=GEO[b];s+=`<circle cx="${(A.x+B.x)/2}" cy="${(A.y+B.y)/2}" r="4.4" fill="${C.ink}" stroke="#fff" stroke-width="1.6"/>`;});
  return s+'</svg>';
}
function loadImg(src){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=src;});}
async function chartPNG(){
  const im=await loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(exportSVG()));
  const cv=document.createElement('canvas');cv.width=880;cv.height=1000;const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,880,1000);cx.drawImage(im,0,0,880,1000);
  return cv.toDataURL('image/png');
}
async function photoJPG(url){
  const im=await loadImg(url);const max=1200,k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));
  const cv=document.createElement('canvas');cv.width=Math.round(im.naturalWidth*k);cv.height=Math.round(im.naturalHeight*k);
  const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(im,0,0,cv.width,cv.height);
  return {data:cv.toDataURL('image/jpeg',0.85),w:cv.width,h:cv.height};
}
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
async function buildPDF(){
  const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'mm',format:'a4'});
  const W=210,M=14;let y=M;
  const ink=()=>doc.setTextColor(38,43,29), mut=()=>doc.setTextColor(95,101,82);
  // header
  doc.setFillColor(76,90,53);doc.rect(0,0,W,17,'F');
  try{const lg=await loadImg('/logo.png'),cv=document.createElement('canvas');cv.width=lg.naturalWidth;cv.height=lg.naturalHeight;cv.getContext('2d').drawImage(lg,0,0);doc.addImage(cv.toDataURL('image/png'),'PNG',M,3.5,10*lg.naturalWidth/lg.naturalHeight,10);}catch(e){}
  doc.setFont('helvetica','bold');doc.setFontSize(12);doc.setTextColor(255,255,255);doc.text('LAB',W-M,10.8,{align:'right'});
  y=28;doc.setFont('helvetica','bold');doc.setFontSize(17);ink();doc.text('Fletëporosi për laboratorin',M,y);
  doc.setFont('courier','normal');doc.setFontSize(10);mut();doc.text(state.no,W-M,y-5,{align:'right'});
  const cd=new Date(state.created);doc.text(`${cd.getDate()}.${cd.getMonth()+1}.${cd.getFullYear()}`,W-M,y,{align:'right'});
  if(state.urgent){doc.setFillColor(180,35,24);doc.roundedRect(W-M-24,y+1.6,24,6.5,1.5,1.5,'F');doc.setFont('helvetica','bold');doc.setFontSize(9);doc.setTextColor(255,255,255);doc.text('URGJENT',W-M-12,y+6,{align:'center'});}
  y+=state.urgent?10:6;
  // info boxes
  const info=[['Doktori',state.doctor],['Klinika',state.clinic],['Pacienti',(pName()||'—')+'\nKodi: '+pCode()],['Laboratori',state.lab]];
  const bw=(W-2*M-9)/4;
  info.forEach(([k,v],i)=>{const x=M+i*(bw+3);doc.setDrawColor(218,223,204);doc.setFillColor(248,249,244);doc.roundedRect(x,y,bw,17,1.5,1.5,'FD');
    doc.setFont('helvetica','bold');doc.setFontSize(7);mut();doc.text(k.toUpperCase(),x+3,y+4.8);
    doc.setFont('helvetica','normal');doc.setFontSize(9);ink();doc.text([].concat(...String(v||'—').split('\n').map(t=>doc.splitTextToSize(t,bw-6))).slice(0,2),x+3,y+9.6);});
  y+=23;
  // chart
  const png=await chartPNG();const cw=86,ch=cw*1000/880;
  doc.addImage(png,'PNG',M,y,cw,ch);
  // legend under chart
  let ly=y+ch+3;const leg=[['Kurorë',C.r,C.r],['Pontik',C.psoft,C.p],['Implant',C.i,C.i],['Mungon','#FFFFFF',C.m]];
  let lx=M+4;doc.setFontSize(8);doc.setFont('helvetica','normal');
  leg.forEach(([t,f,s])=>{doc.setFillColor(...hex(f));doc.setDrawColor(...hex(s));doc.roundedRect(lx,ly-2.6,3.2,3.2,.6,.6,'FD');mut();doc.text(t,lx+4.5,ly);lx+=doc.getTextWidth(t)+10;});
  doc.setFillColor(38,43,29);doc.circle(lx+1.4,ly-1,1.2,'F');doc.text('i lidhur',lx+4,ly);
  // right column
  const rx=M+cw+8,rw=W-M-rx;let ry=y+2;
  const field=(label,val,opts={})=>{
    doc.setFont('helvetica','bold');doc.setFontSize(7.5);mut();doc.text(label.toUpperCase(),rx,ry);ry+=4.6;
    doc.setFont('helvetica',opts.bold?'bold':'normal');doc.setFontSize(10.5);ink();
    const lines=[].concat(...[].concat(val||'—').map(v=>doc.splitTextToSize(String(v),rw-(opts.indent||0))));
    lines.forEach(l=>{doc.text(l,rx+(opts.indent||0),ry);ry+=4.9;});ry+=2.8;
  };
  field('Dhëmbët (FDI)',unitsText());
  field('Lloji i punës',state.works.join(', '));
  // shade with swatch
  doc.setFont('helvetica','bold');doc.setFontSize(7.5);mut();doc.text('NGJYRA E DHËMBIT',rx,ry);ry+=2;
  const zs=zoneList();
  zs.forEach(z=>{doc.setFillColor(...hex(shadeColor(z.c)));doc.setDrawColor(150,150,150);doc.roundedRect(rx,ry,5.4,7.4,1.3,1.3,'FD');
    doc.setFont('helvetica','bold');doc.setFontSize(12.5);ink();doc.text(z.c,rx+8,ry+5);const tw=doc.getTextWidth(z.c);
    doc.setFont('helvetica','normal');doc.setFontSize(8.5);mut();doc.text((z.e&&!z.e.out?'~ '+z.e.to+'  ·  ':'')+z.l,rx+8+tw+3,ry+5);ry+=9.2;});
  if(zs.length)ry+=3.4;else{doc.setFont('helvetica','normal');doc.setFontSize(10.5);ink();ry+=4;doc.text('—',rx,ry);ry+=6;}
  if(state.gradient)field('Shënim për ngjyrën',state.gradient);
  field('Materiali',matText());
  field('Faza e punës',state.stage);
  field('Afati',state.dueDate?`${fmtDate(state.dueDate)}${state.dueTime?', ora '+state.dueTime:''}`:'',{bold:true});
  y=Math.max(ly+6,ry+2);
  // description
  doc.setDrawColor(218,223,204);doc.line(M,y,W-M,y);y+=6;
  doc.setFont('helvetica','bold');doc.setFontSize(7.5);mut();doc.text('PËRSHKRIMI',M,y);y+=5;
  doc.setFont('helvetica','normal');doc.setFontSize(10.5);ink();
  const dl=doc.splitTextToSize(state.desc||'—',W-2*M);
  dl.forEach(l=>{if(y>270){doc.addPage();y=M+4;}doc.text(l,M,y);y+=5;});
  // sketch
  if(PAD.has(state.sketch)){
    const full=W-2*M,room=246-y-7;let w=full,hh=w*PAD.H/PAD.W;
    if(room>=52){hh=Math.min(hh,room);w=hh*PAD.W/PAD.H;}else{doc.addPage();y=M+4;}
    y+=2;doc.setFont('helvetica','bold');doc.setFontSize(7.5);mut();doc.text('BLLOKU',M,y);y+=3;
    doc.addImage(PAD.dataURL(state.sketch),'JPEG',M,y,w,hh);doc.setDrawColor(218,223,204);doc.rect(M,y,w,hh);y+=hh;
  }
  // signature
  let sy=Math.max(y+14,250);if(sy>275){doc.addPage();sy=40;}
  doc.setDrawColor(95,101,82);doc.line(M,sy,M+70,sy);doc.line(W-M-70,sy,W-M,sy);
  doc.setFontSize(8);mut();doc.text('Nënshkrimi i doktorit',M,sy+4);doc.text('Pranuar nga laboratori',W-M-70,sy+4);
  const docs=photos.filter(p=>!p.url);if(docs.length&&sy<270){doc.text(doc.splitTextToSize('Skedarë të bashkëngjitur: '+docs.map(p=>p.name).join(', '),W-2*M).slice(0,3),M,sy+10);}
  // photos
  const imgs=photos.filter(p=>p.url);
  if(imgs.length){
    doc.addPage();y=M+4;doc.setFont('helvetica','bold');doc.setFontSize(13);ink();doc.text(`Fotot — ${state.no}`,M,y);y+=6;
    const colW=(W-2*M-6)/2;let col=0,rowH=0;
    for(const p of imgs){
      let im;try{im=await photoJPG(p.url);}catch(e){continue;}
      let w=colW,h=w*im.h/im.w;if(h>110){h=110;w=h*im.w/im.h;}
      if(y+h+8>285){doc.addPage();y=M;col=0;rowH=0;}
      const x=M+col*(colW+6);doc.addImage(im.data,'JPEG',x,y,w,h);
      doc.setFont('helvetica','normal');doc.setFontSize(7.5);mut();doc.text(doc.splitTextToSize(p.name,colW)[0],x,y+h+3.5);
      rowH=Math.max(rowH,h+8);col++;if(col===2){col=0;y+=rowH;rowH=0;}
    }
  }
  const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(7.5);mut();doc.text(`${state.no}  ·  faqja ${i}/${n}`,W-M,292,{align:'right'});}
  return doc;
}
let dlCap=null;
function status(msg,err){const s=$('#status');s.textContent=msg;s.classList.toggle('err',!!err);}
async function savePDF(b,label){
  if(!window.jspdf){status('Moduli i PDF-së nuk u ngarkua. Rifreskoje faqen.',true);return false;}
  b.disabled=true;b.textContent='Po krijohet PDF…';status('');let ok=false;
  try{
    remember('doctors');remember('labs');
    const doc=await buildPDF();
    const filename=`${state.no}_${pCode()}.pdf`;
    doc.save(filename); ok=true;
  }catch(e){console.error(e);status('PDF nuk u krijua — provo prapë.',true);}
  b.disabled=false;b.textContent=label;return ok;
}
$('#pdfBtn').addEventListener('click',async()=>{if(await savePDF($('#pdfBtn'),'Eksporto PDF')){status('PDF u ruajt.');recordHistory('PDF');}});
document.querySelectorAll('.wato button').forEach(b=>b.addEventListener('click',()=>{waTo=b.dataset.to;paintWA();}));
/* ---------- share PDF straight into WhatsApp (Web Share with files) ---------- */
const CAN_SHARE=(()=>{try{return !!(navigator.canShare&&navigator.canShare({files:[new File(['x'],'t.pdf',{type:'application/pdf'})]}));}catch(e){return false;}})();
let pre={sig:'',file:null},preT;
const sig=()=>JSON.stringify(state)+'|'+photos.map(p=>p.name).join(',');
async function prebuild(){
  if(!CAN_SHARE||!window.jspdf)return;
  const k=sig();if(pre.sig===k)return;
  try{const doc=await buildPDF();if(sig()!==k)return;pre={sig:k,file:new File([doc.output('blob')],`${state.no}_${pCode()}.pdf`,{type:'application/pdf'})};}catch(e){}
}
function schedulePrebuild(){clearTimeout(preT);preT=setTimeout(prebuild,700);}
function shareText(){return decodeURIComponent(waURL().split('text=')[1]||'');}
async function doShare(file){
  try{await navigator.share({files:[file],text:shareText(),title:file.name});status('U dërgua te menyja e ndarjes.');}
  catch(e){if(e&&e.name==='AbortError')status('Dërgimi u anulua.');else if(e&&e.name==='NotAllowedError')status('PDF-ja është gati — shtyp prapë "Dërgo në WhatsApp".');else status('Ndarja nuk punoi — përdor "Eksporto PDF".',true);}
}
/* ---------- order link: the whole order packed into the link (nothing stored on a server) ---------- */
const b64u={enc:u8=>{let t='';for(let i=0;i<u8.length;i+=0x8000)t+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');},
  dec:t=>{t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';const b=atob(t),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}};
const PACK_KEYS=['no','created','doctor','docPhone','clinic','pFirst','pLast','pcode','lab','labPhone','teeth','links','works','sys','shade','shadeC','shadeI','gradient','materials','materialOther','stage','desc','dueDate','dueTime','urgent'];
async function pack(o){
  const data=new TextEncoder().encode(JSON.stringify(o));
  if(window.CompressionStream){const st=new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'));return 'z'+b64u.enc(new Uint8Array(await new Response(st).arrayBuffer()));}
  return 'j'+b64u.enc(data);
}
async function unpack(t){
  const u=b64u.dec(t.slice(1));
  if(t[0]==='z'){const st=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return JSON.parse(await new Response(st).text());}
  return JSON.parse(new TextDecoder().decode(u));
}
const BASE='https://porosi.medident-ks.com';
let shareLink='',linkSig='',linkT;
async function refreshLink(){
  const k=sig(),o={};PACK_KEYS.forEach(x=>o[x]=state[x]);
  try{shareLink=`${BASE}/p/${state.no}.pdf#p=`+(await pack(o));linkSig=k;}catch(e){shareLink='';}
  paintWA();
}
function scheduleLink(){clearTimeout(linkT);linkT=setTimeout(refreshLink,250);}
$('#waBtn').addEventListener('click',e=>{
  if(window.FP_onSend&&window.FP_onSend(e))return;
  remember('doctors');remember('labs');recordHistory('WhatsApp');
  if(linkSig===sig()){$('#waBtn').href=waURL();status('WhatsApp-i u hap me lidhjen e fletëporosisë.');return;}
  e.preventDefault();const w=window.open('','_blank');
  (async()=>{await refreshLink();const u=waURL();if(w)w.location.href=u;else location.href=u;status('WhatsApp-i u hap me lidhjen e fletëporosisë.');})();
});
if(CAN_SHARE)$('#shareFile').hidden=false;
$('#shareFile').addEventListener('click',()=>{
  remember('doctors');remember('labs');recordHistory('WhatsApp');
  if(pre.file&&pre.sig===sig()){doShare(pre.file);return;}
  status('Po përgatitet PDF-ja…');
  (async()=>{await prebuild();if(pre.file)doShare(pre.file);else status('PDF nuk u krijua — provo prapë.',true);})();
});

/* ---------- opening a received order: show only the PDF ---------- */
let pvDoc=null;
async function openReceived(){
  const m=location.hash.match(/^#p=([zj][A-Za-z0-9_-]+)/);if(!m)return;
  $('#app').hidden=true;$('#pdfView').hidden=false;document.title='Fletëporosia PDF';
  try{
    const o=await unpack(m[1]);
    viewMode=true;photos=[];
    state=Object.assign(blank(),o,{example:false});
    $('#pvTitle').textContent=`Fletëporosia ${state.no}`;
    $('#pvSub').textContent=[state.doctor,state.clinic,pName()?pName()+' ('+pCode()+')':pCode()].filter(Boolean).join(' · ');
    document.title=`${state.no}_${pCode()}.pdf`;
    if(!history.some(h=>h.no===state.no&&h.via==='Pranuar')){
      const entry=JSON.parse(JSON.stringify(state));delete entry.example;
      entry.savedAt=new Date().toISOString();entry.via='Pranuar';entry.code=pCode();entry.name=pName();entry.summary=unitsText().join('; ');
      history=history.filter(h=>h.no!==state.no);history.unshift(entry);storeLocalHistory();
    }
    let tries=0;while(!window.jspdf&&tries++<50)await new Promise(r=>setTimeout(r,100));
    pvDoc=await buildPDF();
    const url=URL.createObjectURL(pvDoc.output('blob'));
    if(navigator.pdfViewerEnabled){$('#pvFrame').src=url;$('#pvFrame').hidden=false;$('#pvMsg').textContent='';}
    else{$('#pvMsg').textContent='PDF-ja u shkarkua. Nëse nuk hapet, shtyp "Shkarko PDF".';try{pvDoc.save(`${state.no}_${pCode()}.pdf`);}catch(e){}}
  }catch(e){$('#pvMsg').textContent='Lidhja e fletëporosisë nuk u lexua — kërkoji dërguesit ta ridërgojë.';}
}
$('#pvSave').addEventListener('click',()=>{if(pvDoc)pvDoc.save(`${state.no}_${pCode()}.pdf`);});
window.addEventListener('hashchange',openReceived);

/* ---------- history ---------- */
const HKEY='labOrderHistory.v1';
let history=[];
try{const r=localStorage.getItem(HKEY);if(r)history=JSON.parse(r);}catch(e){}
function storeLocalHistory(){try{localStorage.setItem(HKEY,JSON.stringify(history.slice(0,300)));}catch(e){}}
function recordHistory(via){
  const entry=JSON.parse(JSON.stringify(state));
  delete entry.example;delete entry.sketch;
  entry.savedAt=new Date().toISOString();entry.via=via;entry.code=pCode();entry.name=pName();entry.summary=unitsText().join('; ');
  const i=history.findIndex(h=>h.no===entry.no);if(i>=0)history.splice(i,1);history.unshift(entry);
  storeLocalHistory();renderHistory();
}
let delPending=null,delT;
function renderHistory(){
  $('#histCount').textContent=history.length;
  const q=($('#histSearch').value||'').trim().toLowerCase();
  const list=history.filter(h=>!q||[h.name,h.code,h.lab,h.no,h.doctor].join(' ').toLowerCase().includes(q));
  if(!list.length){$('#histTable').innerHTML=`<div class="hempty">${history.length?'Asnjë porosi nuk përputhet me kërkimin.':'Ende s\'ka porosi. Eksporto PDF-në e parë dhe del këtu.'}</div>`;return;}
  const dd=iso=>{const d=new Date(iso);const p=n=>String(n).padStart(2,'0');return `${p(d.getDate())}.${p(d.getMonth()+1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;};
  const due=h=>{if(!h.dueDate)return '—';const [y,m,d]=h.dueDate.split('-');return `${d}.${m}.${y}${h.dueTime?' '+h.dueTime:''}`;};
  $('#histTable').innerHTML=`<table><thead><tr><th>Dërguar</th><th>Pacienti</th><th>Dhëmbët</th><th>Laboratori</th><th>Afati</th><th></th></tr></thead><tbody>`+
    list.map(h=>`<tr><td>${dd(h.savedAt)}<div class="via">${esc(h.via||'')} · ${esc(h.no)}</div></td>
      <td>${esc(h.name||'—')}<div class="mono">${esc(h.code||'')}</div></td>
      <td>${esc(h.summary||'—')}<div class="via">${esc((h.works||[]).join(', '))}${shadeText(h)?' · '+esc(shadeText(h)):''}</div></td>
      <td>${esc(h.lab||'—')}</td>
      <td>${due(h)}${h.urgent?' <span class="pill urg">URGJENT</span>':''}</td>
      <td class="acts"><button type="button" class="btn" data-open="${esc(h.no)}">Hap</button> <button type="button" class="btn del${delPending===h.no?' confirm':''}" data-del="${esc(h.no)}">${delPending===h.no?'Konfirmo':'Fshi'}</button></td></tr>`).join('')+`</tbody></table>`;
}
$('#histSearch').addEventListener('input',renderHistory);
$('#histBtn').addEventListener('click',()=>{if(window.FP_onHistory&&window.FP_onHistory())return;const h=$('#history');h.hidden=!h.hidden;$('#histBtn').setAttribute('aria-expanded',String(!h.hidden));if(!h.hidden){renderHistory();h.scrollIntoView({behavior:'smooth',block:'start'});}});
$('#histTable').addEventListener('click',e=>{
  const o=e.target.closest('[data-open]');
  if(o){const h=history.find(x=>x.no===o.dataset.open);if(!h)return;
    photos.forEach(p=>p.url&&URL.revokeObjectURL(p.url));photos=[];paintThumbs();
    const st=Object.assign(blank(),JSON.parse(JSON.stringify(h)));['savedAt','via','code','name','summary'].forEach(k=>delete st[k]);st.example=false;
    state=st;save();fill();$('#history').hidden=true;$('#histBtn').setAttribute('aria-expanded','false');
    window.scrollTo({top:0,behavior:'smooth'});status(`Porosia ${h.no} u hap nga historiku.`);return;}
  const d=e.target.closest('[data-del]');
  if(d){const no=d.dataset.del;
    if(delPending!==no){delPending=no;clearTimeout(delT);delT=setTimeout(()=>{delPending=null;renderHistory();},3500);renderHistory();return;}
    delPending=null;history=history.filter(x=>x.no!==no);storeLocalHistory();renderHistory();
  }
});
$('#copyBtn').addEventListener('click',()=>{
  const txt=orderText(),ta=$('#copytext');ta.value=txt;
  const ok=()=>{ta.hidden=true;status('Teksti u kopjua.');};
  const fail=()=>{ta.hidden=false;ta.focus();ta.select();status('Teksti u zgjodh — shtyp Ctrl+C.');};
  try{navigator.clipboard.writeText(txt).then(ok,fail);}catch(e){fail();}
});

let confirmNew=false,cT;
$('#newBtn').addEventListener('click',()=>{
  if(!confirmNew&&!state.example){confirmNew=true;$('#newBtn').textContent='Kliko prapë';clearTimeout(cT);cT=setTimeout(()=>{confirmNew=false;$('#newBtn').textContent='Porosi e re';},3500);return;}
  confirmNew=false;$('#newBtn').textContent='Porosi e re';reset();
});
$('#startNew').addEventListener('click',reset);
function reset(){
  const keep=state.example?{}:{doctor:state.doctor,docPhone:state.docPhone,clinic:state.clinic,lab:state.lab,labPhone:state.labPhone,labId:state.labId||''};
  photos.forEach(p=>p.url&&URL.revokeObjectURL(p.url));photos=[];
  state=Object.assign(blank(),keep);save();fill();paintThumbs();
  status('Porosi e re u hap.');$('#copytext').hidden=true;window.scrollTo({top:0,behavior:'smooth'});
}

function touch(){state.example=false;save();paintTeeth();render();if(typeof schedulePrebuild==='function')schedulePrebuild();if(typeof scheduleLink==='function')scheduleLink();}
function fill(){
  FIELDS.forEach(id=>$('#'+id).value=state[id]||'');$('#urgent').checked=!!state.urgent;
  paintChips($('#works'),'works');paintChips($('#materials'),'materials');paintChips($('#stages'),'stage');
  buildShades();pad.refresh();paintTeeth();render();
  window.dispatchEvent(new Event('fp:fill'));
}

state=load();
buildArch();
buildChips($('#works'),WORKS,'works');
buildChips($('#materials'),MATERIALS,'materials');
buildChips($('#stages'),STAGES,'stage',true);
fill();
renderHistory();
setTimeout(()=>{schedulePrebuild();refreshLink();},300);
openReceived();
window.FP={get state(){return state},set state(v){state=v},fill,save,blank,reset,shadeText,saved,storeSaved,renderSaved,buildPDF,pCode,pName,unitsText,fmtDate,status,recordHistory,
  photos:()=>photos,setPhotos(p){photos=p;paintThumbs();render();}};
if(!/^#p=/.test(location.hash)){
  $('#app').hidden=true;
  const show=()=>{$('#app').hidden=false;};
  const add=(src,cb)=>{const sc=document.createElement('script');sc.src=src;sc.onload=cb;sc.onerror=show;document.head.appendChild(sc);};
  add('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js',()=>add('/portal.js'));
}
})();
