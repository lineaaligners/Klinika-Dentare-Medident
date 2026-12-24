/* Konvertuesi i ngjyrave VITA classical <-> VITA 3D-Master
   3D -> classical: Acta Odontol Scand 2013;71:721-726, Table I (nearest-neighbour table).
   Alternatives and swatches: SpectroShade L*a*b* of both guides, Biomimetics 2023 (PMC10526998), compared with CIEDE2000.
   classical -> 3D: inverse of the published table; where several 3D shades map to one classical shade, the one with the lowest dE00. */
(function(){
const LAB={B1:[75.7,-.9,12.8],A1:[76.5,-.3,14.1],B2:[74.2,.2,18.3],D2:[69.7,.7,13.3],A2:[73.8,1.1,18.2],C1:[70.8,0,13.8],C2:[69,1.1,18.3],D4:[66.9,1,19.4],A3:[71.7,1.8,20.5],D3:[68.9,1.4,17.2],B3:[71,1.6,23.5],'A3.5':[68.9,2.4,23],B4:[69.7,2.1,24.6],C3:[66.4,1.2,18.9],A4:[65.4,3.2,23],C4:[61.2,2.5,19.3],
'0M1':[81.1,-.3,6.7],'0M2':[79.8,-.5,8],'0M3':[79.2,-.7,9.4],'1M1':[77.5,-.3,12.3],'1M2':[77.2,-.5,16.8],'2L1.5':[72.7,-.5,15.7],'2L2.5':[72.3,-.2,22.4],'2M1':[72.5,.2,13],'2M2':[71.8,.3,17],'2M3':[73.2,.3,22.5],'2R1.5':[72.2,.9,15.1],'2R2.5':[73.4,.8,20.9],'3L1.5':[67,1.1,18.3],'3L2.5':[68.6,1.3,23.3],'3M1':[68.1,1.2,14.2],'3M2':[69.2,1.7,20.1],'3M3':[68.5,2.5,26],'3R1.5':[71.8,1,15.2],'3R2.5':[70,3.1,25.2],'4L1.5':[64.8,2.2,20.1],'4L2.5':[65.6,3.5,27.8],'4M1':[65.2,1.9,15.8],'4M2':[65.3,2.5,20.7],'4M3':[66,3.5,28.1],'4R1.5':[65,3.1,19.6],'4R2.5':[65.4,3.8,24.5],'5M1':[60.1,3.2,18.3],'5M2':[61.2,4.6,25.1],'5M3':[62,5.8,32.2]};
const CLASSIC={A:['A1','A2','A3','A3.5','A4'],B:['B1','B2','B3','B4'],C:['C1','C2','C3','C4'],D:['D2','D3','D4']};
const M3D=['0M1','0M2','0M3','1M1','1M2','2L1.5','2L2.5','2M1','2M2','2M3','2R1.5','2R2.5','3L1.5','3L2.5','3M1','3M2','3M3','3R1.5','3R2.5','4L1.5','4L2.5','4M1','4M2','4M3','4R1.5','4R2.5','5M1','5M2','5M3'];
const TO_C={'0M1':'B1','0M2':'B1','0M3':'B1','1M1':'B1','1M2':'A1','2L1.5':'B2','2L2.5':'A3','2M1':'B1','2M2':'A2','2M3':'B3','2R1.5':'C1','2R2.5':'A3','3L1.5':'C2','3L2.5':'B3','3M1':'D2','3M2':'D3','3M3':'B4','3R1.5':'D2','3R2.5':'A3.5','4L1.5':'C3','4L2.5':'A4','4M1':'C3','4M2':'A4','4M3':'A4','4R1.5':'C3','4R2.5':'A4','5M1':'C4','5M2':'C4','5M3':'A4'};
const ALLC=[].concat(...Object.values(CLASSIC));
const rad=d=>d*Math.PI/180;
function dE(x,y){let [L1,a1,b1]=x,[L2,a2,b2]=y;const C=(Math.hypot(a1,b1)+Math.hypot(a2,b2))/2,G=.5*(1-Math.sqrt(C**7/(C**7+25**7)));a1*=1+G;a2*=1+G;
  const c1=Math.hypot(a1,b1),c2=Math.hypot(a2,b2),H=(a,b)=>(Math.atan2(b,a)*180/Math.PI+360)%360,h1=H(a1,b1),h2=H(a2,b2);
  const dH=2*Math.sqrt(c1*c2)*Math.sin(rad(h2-h1)/2),Lm=(L1+L2)/2,Cm=(c1+c2)/2,h=(h1+h2)/2;
  const T=1-.17*Math.cos(rad(h-30))+.24*Math.cos(rad(2*h))+.32*Math.cos(rad(3*h+6))-.2*Math.cos(rad(4*h-63));
  const SL=1+.015*(Lm-50)**2/Math.sqrt(20+(Lm-50)**2),SC=1+.045*Cm,SH=1+.015*Cm*T,RT=-Math.sin(rad(60*Math.exp(-(((h-275)/25)**2))))*2*Math.sqrt(Cm**7/(Cm**7+25**7));
  return Math.sqrt(((L2-L1)/SL)**2+((c2-c1)/SC)**2+(dH/SH)**2+RT*(c2-c1)/SC*dH/SH);}
const diff=(a,b)=>dE(LAB[a],LAB[b]);
const isClassic=c=>ALLC.includes(c);
function near(code){const pool=isClassic(code)?M3D:ALLC;return pool.map(c=>({c,d:diff(code,c)})).sort((a,b)=>a.d-b.d);}
function convert(code){
  if(!LAB[code])return null;let main;
  if(isClassic(code)){const inv=M3D.filter(m=>m[0]!=='0'&&TO_C[m]===code);main=inv.length?inv.sort((a,b)=>diff(code,a)-diff(code,b))[0]:near(code)[0].c;}
  else main=TO_C[code];
  return {from:code,to:main,d:diff(code,main),out:code[0]==='0',alt:near(code).filter(x=>x.c!==main&&(code[0]==='0'?false:x.c[0]!=='0')).slice(0,3)};
}
/* swatch: measured L*a*b* -> sRGB. The tabs are translucent and measure dark, so L* is raised by the same 9 units for every tab. */
function color(code){const v=LAB[code];if(!v)return '#ffffff';const L=v[0]+9,fy=(L+16)/116,fx=fy+v[1]/500,fz=fy-v[2]/200,g=t=>t>6/29?t**3:3*(6/29)**2*(t-4/29);
  const X=.95047*g(fx),Y=g(fy),Z=1.08883*g(fz),lin=[3.2406*X-1.5372*Y-.4986*Z,-.9689*X+1.8758*Y+.0415*Z,.0557*X-.204*Y+1.057*Z];
  return '#'+lin.map(c=>{c=Math.min(1,Math.max(0,c));c=c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055;return Math.round(c*255).toString(16).padStart(2,'0');}).join('');}
const q=r=>r.out?{t:'Më e çelët se çdo ngjyrë classical',k:'far'}:r.d<=1.8?{t:'Përputhje e afërt',k:'ok'}:r.d<=3?{t:'Përafërsisht',k:'mid'}:{t:'Dallim i dukshëm',k:'far'};
const btn=(c,on)=>`<button type="button" class="shade" data-shade="${c}" aria-pressed="${!!on}"><i class="tab" style="background:${color(c)}"></i><span class="lbl">${c}</span></button>`;
function grid(sys,sel){let h='';
  if(sys==='classic')for(const k in CLASSIC)h+=`<div class="shrow"><b>${k}</b>${CLASSIC[k].map(c=>btn(c,c===sel)).join('')}</div>`;
  else for(let L=0;L<=5;L++)h+=`<div class="shrow"><b>${L}</b>${M3D.filter(c=>+c[0]===L).map(c=>btn(c,c===sel)).join('')}</div>`;
  return h;}
const sysName=c=>isClassic(c)?'VITA classical':'VITA 3D-Master';
function card(code,useLabel){const r=convert(code);if(!r)return '';const m=q(r);
  return `<div class="cvres"><div class="cvpair"><div style="background:${color(code)}"><small>${sysName(code)}</small><b>${code}</b></div><div style="background:${color(r.to)}"><small>${sysName(r.to)}</small><b>${r.to}</b></div></div>
  <div class="cvmeta"><span class="cvq ${m.k}">${m.t}</span><span class="mono">ΔE ${r.d.toFixed(1)}</span>${useLabel?`<button type="button" class="btn" data-use="${r.to}">${useLabel} ${r.to}</button>`:''}</div>
  ${r.alt.length?`<div class="cvalt">Të tjera afër sipas matjes: ${r.alt.map(a=>`<button type="button" data-alt="${a.c}"><i style="background:${color(a.c)}"></i>${a.c} <span>${a.d.toFixed(1)}</span></button>`).join('')}</div>`:''}</div>`;}
/* standalone converter dialog */
let cur='A2',sys='classic';
function open(start,onUse){
  if(LAB[start]){cur=start;sys=isClassic(start)?'classic':'3d';}
  const md=document.createElement('div');md.className='modal';md.setAttribute('role','dialog');md.setAttribute('aria-modal','true');md.setAttribute('aria-label','Konvertuesi i ngjyrave');
  const close=()=>{md.remove();document.removeEventListener('keydown',key);};const key=e=>{if(e.key==='Escape')close();};document.addEventListener('keydown',key);
  const draw=()=>{md.innerHTML=`<div class="modal-card cv"><div class="mhead"><h2>Konvertuesi i ngjyrave</h2><button class="btn" type="button" data-x>Mbyll</button></div>
    <div class="seg" role="group" aria-label="Kthe nga"><button type="button" data-cs="classic" aria-pressed="${sys==='classic'}">Classical → 3D-Master</button><button type="button" data-cs="3d" aria-pressed="${sys==='3d'}">3D-Master → Classical</button></div>
    <div class="cvbody"><div>${grid(sys,cur)}</div><div>${card(cur,onUse?'Përdore':'')}
    <p class="note">Dy çelësat nuk përputhen plotësisht, prandaj konvertimi është më i afërti, jo i njëjti. ΔE nën 1.8 zakonisht pranohet klinikisht. Konfirmoje me çelësin fizik.</p></div></div>
    <details class="cvtab"><summary>Tabela e plotë</summary><div class="cvcols"><table><thead><tr><th>Classical</th><th>3D-Master</th></tr></thead><tbody>${ALLC.map(c=>`<tr><td>${c}</td><td>${convert(c).to}</td></tr>`).join('')}</tbody></table><table><thead><tr><th>3D-Master</th><th>Classical</th></tr></thead><tbody>${M3D.map(c=>`<tr><td>${c}</td><td>${c[0]==='0'?'— (më e çelët se B1)':TO_C[c]}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">Burimet: Acta Odontologica Scandinavica 2013;71:721–726 (tabela 3D-Master → classical) dhe Biomimetics 2023, PMC10526998 (matjet L*a*b*, ΔE00).</p></details></div>`;};
  draw();document.body.appendChild(md);
  md.addEventListener('click',e=>{
    if(e.target===md||e.target.closest('[data-x]'))return close();
    const cs=e.target.closest('[data-cs]');if(cs){if(cs.dataset.cs!==sys){cur=convert(cur).to;sys=cs.dataset.cs;}return draw();}
    const s=e.target.closest('[data-shade]');if(s){cur=s.dataset.shade;return draw();}
    const u=e.target.closest('[data-use]')||e.target.closest('[data-alt]');if(u&&onUse){onUse(u.dataset.use||u.dataset.alt);close();}
  });
  md.querySelector('[data-x]').focus();
}
window.SHADE={LAB,CLASSIC,M3D,TO_C,isClassic,convert,color,grid,card,open,sysName};
})();
