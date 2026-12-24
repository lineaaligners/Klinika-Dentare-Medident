/* Blloku digjital: vizatim me stilolaps, gisht ose maus. Vijat ruhen si vektorë te porosia (state.sketch). */
(function(){
const W=1000,H=560,COL=['#262B1D','#C2321F','#2456B8','#4C5A35'],BG=[['none','Bosh'],['front','Dhëmbët e përparmë'],['one','Një dhëmb']];
function tooth(c,x,y,w,h,flip){const s=flip?-1:1,P=(a,b)=>[x+a*w,y+s*b*h];const m=(...p)=>c.bezierCurveTo(...[].concat(...p));
  c.beginPath();c.moveTo(...P(-.3,-.46));m(P(-.42,-.2),P(-.5,.1),P(-.48,.4));m(P(-.47,.49),P(-.3,.5),P(0,.5));m(P(.3,.5),P(.47,.49),P(.48,.4));m(P(.5,.1),P(.42,-.2),P(.3,-.46));m(P(.15,-.56),P(-.15,-.56),P(-.3,-.46));c.closePath();c.stroke();}
const FR=window.TEETH_FRONT||{},IM={},wait=[];Object.keys(FR).forEach(k=>{const i=new Image();i.onload=()=>{IM[k]=i;wait.forEach(f=>f());};i.src=FR[k];});
// real tooth where the image is ready, outline otherwise; left side is the mirrored right side
function face(c,n,x,y,w,h,flip){const q=+n[0],k=n==='one'?n:(q===2?'1':q===3?'4':n[0])+n[1],i=IM[k];if(!i)return tooth(c,x,y,w,h,flip);
  c.save();c.globalAlpha=.8;c.translate(x,y);if(q===2||q===3)c.scale(-1,1);c.drawImage(i,-w/2,-h/2,w,h);c.restore();}
function bg(c,k){c.save();c.strokeStyle='#C7C7CC';c.lineWidth=2.2;c.fillStyle='#6E6E73';c.font='500 17px sans-serif';c.textAlign='center';
  if(k==='front'){let x=140;[['13',105,215],['12',92,200],['11',122,235],['21',122,235],['22',92,200],['23',105,215]].forEach(([n,w,h])=>{x+=w/2;face(c,n,x,162+(235-h)/2,w,h);c.fillText(n,x,24);x+=w/2+16;});
    x=228;[['43',86,185],['42',74,170],['41',70,165],['31',70,165],['32',74,170],['33',86,185]].forEach(([n,w,h])=>{x+=w/2;face(c,n,x,418,w,h,true);c.fillText(n,x,546);x+=w/2+16;});}
  if(k==='one'){face(c,'one',500,285,330,460);c.setLineDash([8,8]);c.lineWidth=1.6;[[190,'Qafa',120],[375,'Trupi',285],[0,'Incizali',460]].forEach(([y,t,ty])=>{if(y){c.beginPath();c.moveTo(330,y);c.lineTo(670,y);c.stroke();}c.textAlign='left';c.fillText(t,705,ty);});}
  c.restore();}
function paint(c,k,sk){c.setTransform(k,0,0,k,0,0);c.fillStyle='#fff';c.fillRect(0,0,W,H);if(!sk)return;bg(c,sk.bg);c.lineCap=c.lineJoin='round';
  (sk.s||[]).forEach(s=>stroke(c,s));}
function stroke(c,s){const p=s.p;c.strokeStyle=c.fillStyle=COL[s.c]||COL[0];c.lineWidth=s.w;if(p.length<4){c.beginPath();c.arc(p[0],p[1],s.w/2+.5,0,7);c.fill();return;}
  c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length-2;i+=2)c.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);c.lineTo(p[p.length-2],p[p.length-1]);c.stroke();}
const has=sk=>!!(sk&&sk.s&&sk.s.length);
function dataURL(sk){const cv=document.createElement('canvas');cv.width=W*1.6;cv.height=H*1.6;paint(cv.getContext('2d'),1.6,sk);return cv.toDataURL('image/jpeg',.9);}
function mount(root,get,set){
  let color=0,w=3.5,erase=false,cur=null,pen=false,pid=null;
  root.innerHTML=`<div class="padbar"><div class="padg" role="group" aria-label="Ngjyra e lapsit">${COL.map((c,i)=>`<button type="button" class="pc" data-c="${i}" aria-label="Lapsi ${['i zi','i kuq','i kaltër','i gjelbër'][i]}" style="--c:${c}"></button>`).join('')}</div>
    <div class="padg"><button type="button" class="btn" data-w="3.5">Hollë</button><button type="button" class="btn" data-w="8">Trashë</button><button type="button" class="btn" data-e>Goma</button></div>
    <div class="padg"><button type="button" class="btn ghost" data-undo>Kthe mbrapa</button><button type="button" class="btn ghost" data-clear>Pastro</button></div>
    <label class="padbg">Sfondi <select>${BG.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label></div><canvas class="pad" role="img" aria-label="Fusha e vizatimit"></canvas>`;
  const cv=root.querySelector('canvas'),sel=root.querySelector('select'),cx=cv.getContext('2d');cv.width=W*2;cv.height=H*2;
  const sk=()=>get()||{bg:'none',s:[]};
  const draw=()=>{paint(cx,2,sk());if(cur)stroke(cx,cur);};
  const ui=()=>{root.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',!erase&&+b.dataset.c===color));root.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',!erase&&+b.dataset.w===w));root.querySelector('[data-e]').setAttribute('aria-pressed',erase);sel.value=sk().bg;};
  const commit=n=>{set(n.s.length||n.bg!=='none'?n:null);draw();ui();};
  const pt=e=>{const r=cv.getBoundingClientRect();return [Math.round((e.clientX-r.left)/r.width*W),Math.round((e.clientY-r.top)/r.height*H)];};
  const rub=([x,y])=>{const n=sk(),k=n.s.filter(s=>{for(let i=0;i<s.p.length;i+=2)if(Math.hypot(s.p[i]-x,s.p[i+1]-y)<16)return false;return true;});if(k.length!==n.s.length)commit({bg:n.bg,s:k});};
  cv.addEventListener('pointerdown',e=>{if(e.pointerType==='pen')pen=true;if(pen&&e.pointerType==='touch')return;if(e.button||pid!==null)return;pid=e.pointerId;try{cv.setPointerCapture(pid);}catch(_){}const p=pt(e);if(erase)rub(p);else{cur={c:color,w,p};draw();}e.preventDefault();});
  cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;(e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]).forEach(v=>{const p=pt(v);if(erase)return rub(p);if(!cur)return;const q=cur.p,l=q.length;if(Math.hypot(q[l-2]-p[0],q[l-1]-p[1])>=3)q.push(...p);});if(cur)draw();});
  const up=e=>{if(e.pointerId!==pid)return;pid=null;if(cur){const n=sk(),c=cur;cur=null;commit({bg:n.bg,s:[...n.s,c]});}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,n=sk();
    if(d.c){color=+d.c;erase=false;}else if(d.w){w=+d.w;erase=false;}else if('e'in d)erase=!erase;else if('undo'in d)return commit({bg:n.bg,s:n.s.slice(0,-1)});else if('clear'in d)return commit({bg:n.bg,s:[]});ui();});
  sel.addEventListener('change',()=>commit({bg:sel.value,s:sk().s}));
  wait.push(draw);draw();ui();return {refresh(){draw();ui();}};
}
window.PAD={mount,dataURL,has,W,H};
})();
