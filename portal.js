/* Fletëporosia — accounts, labs and server-side orders (Supabase) */
(function(){
const SB_URL='https://gwzvtrikxkudostserwe.supabase.co';
const SB_KEY='sb_publishable_DE9sejZ1jtqh81VsLKY0rg_DqIvX_f-';
const SITE='https://porosi.medident-ks.com';
const STATUSES=['E dërguar','Pranuar','Në punë','Gati','Dërguar në klinikë'];
const $=s=>document.querySelector(s);
const FP=window.FP;
if(!FP||!window.supabase){const a=$('#app');if(a)a.hidden=false;return;}
if(/^#p=/.test(location.hash))return;               // old PDF links keep working without login
const sb=window.supabase.createClient(SB_URL,SB_KEY);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let me=null, labs=[], orders=[], urls={}, urlsAt=0, lastSig='', hlDone=false, refreshT=null, busy=false;

/* ---------- styles ---------- */
const css=document.createElement('style');css.textContent=`
.auth{position:fixed;inset:0;z-index:20;background:var(--ground);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto}
.auth-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:22px;width:100%;max-width:380px}
.auth-card p{color:var(--muted);margin:0 0 16px;font-size:13.5px}
.auth-tabs{display:grid;grid-template-columns:1fr 1fr;border:1px solid var(--line);border-radius:9px;overflow:hidden;margin-bottom:14px}
.auth-tabs button{border:0;background:var(--sunk);color:var(--muted);padding:8px;font-weight:600}
.auth-tabs button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}
.auth-card form{display:flex;flex-direction:column;gap:10px}
.auth-card input{font:inherit;font-size:15px;color:var(--ink);background:var(--sunk);border:1px solid var(--line);border-radius:8px;padding:9px 11px;width:100%}
.auth-err{color:var(--urgent);font-size:13px;min-height:1em}
.auth-link{background:none;border:0;color:var(--accent);font-size:13px;padding:0;text-align:left}
.who{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted)}
.who b{color:var(--ink);font-weight:600}
.who .role{font-size:11px;font-weight:600;border-radius:999px;padding:1px 8px;background:var(--accent-soft);color:var(--accent)}
.labsel{margin-bottom:10px}
.ltable{width:100%;border-collapse:collapse;font-size:14px}
.ltable td,.ltable th{padding:8px 6px;border-bottom:1px dashed var(--line);text-align:left;vertical-align:middle}
.ltable th{font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
.codepill{font-family:var(--f-mono);background:var(--accent-soft);color:var(--accent);border-radius:6px;padding:2px 8px;font-weight:500}
.addlab{display:grid;grid-template-columns:1fr 1fr auto;gap:8px;margin-top:12px}
.addlab input{font:inherit;color:var(--ink);background:var(--sunk);border:1px solid var(--line);border-radius:8px;padding:7px 10px;width:100%}
@media (max-width:560px){.addlab{grid-template-columns:1fr}}
.note2{font-size:12.5px;color:var(--muted);margin-top:12px;line-height:1.5}
.st{display:inline-block;font-size:11.5px;font-weight:600;border-radius:999px;padding:2px 9px;white-space:nowrap}
.st-0{background:#E8ECEC;color:#3F5156}.st-1{background:#DDE8FB;color:#2B4C9B}.st-2{background:#FCEFD6;color:#8A5A10}.st-3{background:#D9F0E2;color:#17693A}.st-4{background:#E6E1F5;color:#4B3A8C}
.labview{max-width:900px;margin:0 auto;padding:20px 16px 48px}
.lv-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}
.lv-top h1{margin:0}
.pcode{margin-right:12px}
.lv-filter{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.lv-filter button[aria-pressed="true"]{background:var(--ink);color:var(--surface);border-color:var(--ink)}
.ocard{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px 16px;margin-bottom:10px}
.ocard.hl{box-shadow:0 0 0 2px var(--accent)}
.ohead{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline}
.ohead b{font-family:var(--f-mono);font-weight:500}
.ometa{font-size:13.5px;margin:6px 0 8px;line-height:1.5}
.ometa span{color:var(--muted)}
.oacts{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.oacts a.btn{text-decoration:none}
.stbtns{display:flex;gap:4px;flex-wrap:wrap;margin-top:8px}
.stbtns button{font-size:12.5px;padding:4px 10px;border-radius:999px;border:1px solid var(--line);background:var(--sunk);color:var(--ink)}
.stbtns button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:600}
.empty2{color:var(--muted);text-align:center;padding:30px 0}
.lv-tools{display:flex;gap:10px;flex-wrap:wrap;justify-content:space-between;align-items:center;margin-bottom:12px}
.lv-tools .lv-filter{margin:0}.lv-tools input{max-width:260px}
.lv-sum{font-size:15px;margin:0 0 12px;color:var(--muted)}.lv-sum b{color:var(--urgent)}
.oacts .thumb{width:58px;height:58px;border-radius:8px;overflow:hidden;border:1px solid var(--line);display:block}.oacts .thumb img{width:100%;height:100%;object-fit:cover}
.shs{display:inline-flex;align-items:center;gap:5px;margin-right:10px;color:var(--ink)!important}.shs i{width:12px;height:17px;border-radius:4px;border:1px solid rgba(0,0,0,.15)}
.stbtns button{min-height:40px!important;font-size:14.5px!important;padding:4px 14px!important}.ometa{font-size:15px!important}
.ocard.late{border-color:var(--urgent)}
.lphone{font:inherit;color:var(--ink);background:var(--sunk);border:1px solid var(--line);border-radius:8px;padding:6px 8px;width:100%;min-width:130px}
.orow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 14px;align-items:center;width:100%;text-align:left;border:0;border-top:1px solid var(--line);background:none;color:var(--ink);padding:14px 4px;border-radius:0}
.orow:first-child{border-top:0}@media (hover:hover){.orow:hover{background:var(--sunk)}}
.orow b,.ocard .pcode{font-family:var(--f-display);font-weight:900;font-stretch:108%;font-size:22px;letter-spacing:-.02em;line-height:1.1}
.orow small{font-size:15px;color:var(--muted)}.orow .due{font-size:15px;text-align:right}
.st{font-size:14px;padding:4px 12px}
.oline{font-size:16.5px;font-weight:600;margin:10px 0 0;line-height:1.45}.oline .shs b{font-weight:700}
.onote{margin:8px 0 0;font-size:15.5px;line-height:1.45;white-space:pre-line;overflow-wrap:anywhere}
.obtns{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.obtns .btn{min-height:46px;padding:8px 18px;font-size:16px;display:inline-flex;align-items:center;text-decoration:none}
.omore{margin-top:14px;padding-top:14px;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:12px}
.omore p{margin:0;font-size:15px;line-height:1.55}.omore p span{color:var(--muted)}
.due-l{font-weight:700;color:var(--urgent)}
.nolab{background:var(--accent-soft);border-radius:10px;padding:10px 12px;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}
@media print{.auth,.modal{display:none}}
`;document.head.appendChild(css);

/* ---------- sound and notices ---------- */
let ac=null;
const wake=()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();}catch(e){}};
document.addEventListener('pointerdown',wake);document.addEventListener('keydown',wake);
function chime(){if(!ac||ac.state!=='running')return;[[784,0],[1047,.16],[1319,.32]].forEach(([f,t])=>{const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.35,s+.02);g.gain.exponentialRampToValueAtTime(.001,s+.5);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+.55);});}
const canAsk=()=>'Notification'in window&&Notification.permission==='default';
const toasts=document.createElement('div');toasts.className='toasts';toasts.setAttribute('role','status');document.body.appendChild(toasts);
function notice(title,text,act,sound,ms){
  [...toasts.children].forEach(x=>{if(x.dataset.k===text)x.remove();});
  const t=document.createElement('div');t.className='toast';t.dataset.k=text;t.innerHTML=`<div><b>${esc(title)}</b>${esc(text)}</div><button type="button">${act?'Shiko':'Mbyll'}</button>`;
  t.querySelector('button').onclick=()=>{t.remove();if(act)act();};toasts.append(t);while(toasts.children.length>3)toasts.firstChild.remove();if(ms)setTimeout(()=>t.remove(),ms);
  if(sound){chime();if('Notification'in window&&Notification.permission==='granted'&&document.hidden){try{const n=new Notification(title,{body:text,icon:'/icon-192.png'});n.onclick=()=>{window.focus();n.close();t.remove();if(act)act();};}catch(e){}}}
}
async function askNotify(b){wake();try{await Notification.requestPermission();}catch(e){}b.hidden=!canAsk();chime();}

/* ---------- auth screen ---------- */
const auth=document.createElement('div');auth.className='auth';auth.hidden=true;
auth.innerHTML=`<div class="auth-card">
  <div class="brand" style="margin-bottom:10px"><i class="logo" role="img" aria-label="Medident"></i><h1 style="margin:0">Lab</h1></div><p>Blloku digjital i porosive për laboratorin.</p>
  <div class="auth-tabs"><button type="button" data-t="in" aria-pressed="true">Hyr</button><button type="button" data-t="up" aria-pressed="false">Regjistrohu</button></div>
  <form id="fIn"><input type="email" id="inEmail" placeholder="Email" autocomplete="username" required><input type="password" id="inPass" placeholder="Fjalëkalimi" autocomplete="current-password" required><button class="btn primary" type="submit">Hyr</button><button type="button" class="auth-link" id="forgot">Harrove fjalëkalimin?</button></form>
  <form id="fUp" hidden><input type="text" id="upName" placeholder="Emri dhe mbiemri" required><input type="email" id="upEmail" placeholder="Email" autocomplete="username" required><input type="password" id="upPass" placeholder="Fjalëkalimi (min. 8 shenja)" minlength="8" autocomplete="new-password" required><input type="text" id="upCode" placeholder="Kodi i ftesës (p.sh. AB12CD)" required><button class="btn primary" type="submit">Krijo llogarinë</button></form>
  <div class="auth-err" id="authErr"></div>
</div>`;
document.body.appendChild(auth);
auth.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{auth.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#fIn').hidden=b.dataset.t!=='in';$('#fUp').hidden=b.dataset.t!=='up';$('#authErr').textContent='';}));
const authErr=m=>{$('#authErr').textContent=m||'';};
const trErr=e=>{const m=(e&&e.message)||String(e);if(/Invalid login/i.test(m))return 'Email-i ose fjalëkalimi nuk është i saktë.';if(/already registered/i.test(m))return 'Ky email është i regjistruar. Hyr me të.';if(/Password should/i.test(m))return 'Fjalëkalimi duhet të ketë së paku 8 shenja.';return m;};
$('#fIn').addEventListener('submit',async e=>{e.preventDefault();authErr('');
  const {error}=await sb.auth.signInWithPassword({email:$('#inEmail').value.trim(),password:$('#inPass').value});
  if(error)return authErr(trErr(error));await boot();});
$('#fUp').addEventListener('submit',async e=>{e.preventDefault();authErr('');
  const email=$('#upEmail').value.trim(),password=$('#upPass').value,name=$('#upName').value.trim(),code=$('#upCode').value.trim();
  const {data,error}=await sb.auth.signUp({email,password,options:{data:{full_name:name}}});
  if(error)return authErr(trErr(error));
  if(!data.session){const r=await sb.auth.signInWithPassword({email,password});if(r.error)return authErr(trErr(r.error));}
  const j=await sb.rpc('join_with_code',{p_code:code,p_name:name});
  if(j.error){authErr(j.error.message.includes('Kodi')?'Kodi i ftesës nuk është i saktë. Kontrolloje dhe provo prapë.':j.error.message);return;}
  await boot();});
$('#forgot').addEventListener('click',async()=>{const email=$('#inEmail').value.trim();if(!email)return authErr('Shkruaj email-in, pastaj kliko prapë.');
  const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:SITE});authErr(error?trErr(error):'Të dërguam email për ndryshimin e fjalëkalimit.');});
sb.auth.onAuthStateChange(async(ev)=>{if(ev==='PASSWORD_RECOVERY'){const p=prompt('Fjalëkalimi i ri (min. 8 shenja)');if(p)await sb.auth.updateUser({password:p});}});

/* ---------- header chip ---------- */
function whoChip(){
  let w=$('#who');if(!w){w=document.createElement('div');w.className='who';w.id='who';$('.topr').prepend(w);}
  w.innerHTML='<button class="btn ghost" type="button" id="labsBtn">Cilësimet</button>';$('.topr').append(w);
  $('#labsBtn').onclick=openLabs;
}

/* ---------- boot ---------- */
async function boot(){
  const {data:{session}}=await sb.auth.getSession();
  if(!session){auth.hidden=false;$('#app').hidden=true;return;}
  const {data:prof}=await sb.from('profiles').select('*').eq('id',session.user.id).maybeSingle();
  if(!prof){auth.hidden=false;$('#app').hidden=true;
    auth.querySelector('[data-t="up"]').click();$('#upEmail').value=session.user.email;$('#upName').value=session.user.user_metadata?.full_name||'';
    authErr('Llogaria ekziston, por mungon kodi i ftesës. Shkruaje kodin dhe fjalëkalimin prapë.');return;}
  me={...prof,email:session.user.email};auth.hidden=true;
  if(me.role==='clinic')await bootClinic();else await bootLab();
}

/* ======================= CLINIC ======================= */
const SEEN='labReadySeen.v1';
let known=null,histReload=null,ready_=[];
const seen=()=>{try{return JSON.parse(localStorage.getItem(SEEN))||[];}catch(e){return [];}};
function markSeen(){try{localStorage.setItem(SEEN,JSON.stringify(ready_.map(o=>o.id+o.status_at)));}catch(e){}paintReady();}
function paintReady(){const s=seen(),n=ready_.filter(o=>!s.includes(o.id+o.status_at)).length;let b=$('#rdyBtn');
  if(!b){b=document.createElement('button');b.type='button';b.id='rdyBtn';b.className='btn rdy';b.onclick=()=>openServerHistory('Gati');$('#histBtn').before(b);}
  b.hidden=!n;b.textContent=`${n} gati`;document.title=(n?`(${n} gati) `:'')+'Medident Lab';}
async function countActive(){
  const {data,error}=await sb.from('orders').select('id,no,status,status_at,patient_code,created_at').neq('status','Dërguar në klinikë').order('created_at',{ascending:false}).limit(500);
  if(error||!data)return;$('#histCount').textContent=data.length;ready_=data.filter(o=>o.status==='Gati');
  if(known)data.forEach(o=>{const was=known.get(o.id);if(was&&was!==o.status&&o.status!=='E dërguar')notice(o.status==='Gati'?'Gati':o.status,`Porosia ${o.patient_code}`,()=>openServerHistory(o.status),o.status==='Gati',o.status==='Gati'?0:8000);});
  known=new Map(data.map(o=>[o.id,o.status]));paintReady();if(histReload)histReload();
}
async function loadLabs(){const {data}=await sb.from('labs').select('*').order('name');labs=data||[];}
async function bootClinic(){
  $('#app').hidden=false;whoChip();await loadLabs();
  $('#labGrid').hidden=true;$('#sendBtn').hidden=false;$('.wato').hidden=true;
  if(FP.state.example)FP.reset();
  const st=FP.state;st.doctor=FP.docOf(st.doctor)||FP.docOf(me.full_name);st.clinic='Medident';st.docPhone='';
  window.addEventListener('fp:fill',labPicker);FP.fill();countActive();
  clearInterval(refreshT);refreshT=setInterval(countActive,20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)countActive();});
  const m=location.hash.match(/^#o=([0-9a-f-]{36})/);if(m)openOrderInForm(m[1]);
}
function labPicker(){
  let box=$('#labPick');
  if(!box){box=document.createElement('label');box.className='f labsel';box.id='labPick';
    const labInput=$('#labGrid');box.style.marginTop='12px';labInput.parentNode.insertBefore(box,labInput);}
  const st=FP.state;
  const own=labs.find(l=>/medident/i.test(l.name))||(labs.length===1?labs[0]:null);
  if(!st.labId&&own){st.labId=own.id;st.lab=own.name;st.labPhone=own.phone||'';}
  box.innerHTML=`Laboratori<select id="labSel"><option value="">— zgjidh laboratorin —</option>${labs.map(l=>`<option value="${l.id}"${st.labId===l.id?' selected':''}>${esc(l.name)}</option>`).join('')}</select>`;
  box.hidden=!!own&&labs.length===1;
  $('#labSel').onchange=()=>{const l=labs.find(x=>x.id===$('#labSel').value);const s=FP.state;
    s.labId=l?l.id:'';if(l){s.lab=l.name;s.labPhone=l.phone||'';}else{s.lab='';s.labPhone='';}FP.fill();FP.save();};
}
/* labs admin */
function openLabs(){
  const md=document.createElement('div');md.className='modal';
  md.innerHTML=`<div class="modal-card"><div class="mhead"><h2>Cilësimet</h2><button class="btn" type="button" data-x>Mbyll</button></div>
  <div id="labRows"></div>
  <form class="addlab" id="addLab"${labs.length?" hidden":""}><input id="alName" placeholder="Emri i laboratorit" required><input id="alPhone" placeholder="WhatsApp (p.sh. 044 123 456)"><button class="btn primary" type="submit">Shto</button></form>
  <div class="set-row" style="margin-top:14px"><span>Je i kyçur si <b>${esc(me.full_name||me.email)}</b></span><span style="display:flex;gap:8px"><button class="btn" type="button" id="askBtn"${canAsk()?'':' hidden'}>Aktivizo njoftimet</button><button class="btn" type="button" id="outBtn">Dil</button></span></div>
  <div class="note2">Tekniku regjistrohet te <b>porosi.medident-ks.com</b> me kodin e laboratorit.<br>Për doktorë të rinj të klinikës, kodi është <span class="codepill" id="clinicCode">—</span></div></div>`;
  document.body.appendChild(md);
  md.addEventListener('click',e=>{if(e.target===md||e.target.closest('[data-x]'))md.remove();});
  $('#askBtn').onclick=e=>askNotify(e.target);
  $('#outBtn').onclick=async()=>{await sb.auth.signOut();location.reload();};
  const rows=()=>{$('#labRows').innerHTML=labs.length?`<table class="ltable"><thead><tr><th>Laboratori</th><th>WhatsApp</th><th>Kodi</th><th></th></tr></thead><tbody>${labs.map(l=>`<tr><td>${esc(l.name)}</td><td><input class="lphone" type="tel" data-phone="${l.id}" value="${esc(l.phone||'')}" placeholder="044 123 456" aria-label="WhatsApp i ${esc(l.name)}"></td><td><span class="codepill">${esc(l.invite_code)}</span></td><td><button class="btn" type="button" data-copy="${esc(l.invite_code)}">Kopjo</button></td></tr>`).join('')}</tbody></table>`:'<div class="empty2">Ende s\'ka laboratorë. Shto të parin më poshtë.</div>';};
  rows();
  sb.rpc('clinic_code').then(r=>{if(r.data)$('#clinicCode').textContent=r.data;});
  md.querySelector('#labRows').addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;navigator.clipboard?.writeText(b.dataset.copy).then(()=>{b.textContent='U kopjua';},()=>{});});
  md.querySelector('#labRows').addEventListener('change',async e=>{const b=e.target.closest('[data-phone]');if(!b)return;
    const {error}=await sb.from('labs').update({phone:b.value.trim()}).eq('id',b.dataset.phone);if(error)return alertMsg(error.message);
    const l=labs.find(x=>x.id===b.dataset.phone);l.phone=b.value.trim();if(FP.state.labId===l.id){FP.state.labPhone=l.phone;FP.fill();FP.save();}});
  $('#addLab').addEventListener('submit',async e=>{e.preventDefault();
    const {data,error}=await sb.from('labs').insert({name:$('#alName').value.trim(),phone:$('#alPhone').value.trim()}).select().single();
    if(error)return alertMsg(error.message);labs.push(data);labs.sort((a,b)=>a.name.localeCompare(b.name));rows();FP.fill();$('#alName').value='';$('#alPhone').value='';});
}
const alertMsg=m=>FP.status(m,true);

/* send order */
function normNum(v){let d=(v||'').replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);else if(d.startsWith('0'))d='383'+d.slice(1);return d;}
async function jpegBlob(url){const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url;});
  const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),cv=document.createElement('canvas');cv.width=Math.round(im.naturalWidth*k);cv.height=Math.round(im.naturalHeight*k);
  cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);return await new Promise(r=>cv.toBlob(r,'image/jpeg',0.85));}
async function saveOrder(){
  const s=JSON.parse(JSON.stringify(FP.state));delete s.example;
  s.summary=FP.unitsText().join('; ');
  const row={no:s.no,lab_id:s.labId||null,data:s,patient_code:FP.pCode(),due_date:s.dueDate||null,updated_at:new Date().toISOString()};
  let {data,error}=await sb.from('orders').upsert(row,{onConflict:'no'}).select().single();
  if(error)throw error;
  const files=[],failed=[];
  const doc=await FP.buildPDF();
  const pdfPath=`${data.id}/${s.no}_${FP.pCode()}.pdf`;
  let up=await sb.storage.from('porosi').upload(pdfPath,doc.output('blob'),{contentType:'application/pdf',upsert:true});
  if(up.error)throw up.error;files.push({name:`${s.no}_${FP.pCode()}.pdf`,path:pdfPath,type:'pdf'});
  const ph=FP.photos();
  for(let i=0;i<ph.length;i++){const f=ph[i],type=f.type||(f.url?'img':'file');
    if(f.path&&f.path.startsWith(data.id+'/')){files.push({name:f.name,path:f.path,type});continue;}
    FP.status(`Po dërgohet skedari ${i+1} nga ${ph.length}: ${f.name}`);
    try{const body=f.url?await jpegBlob(f.url):f.file;if(!body)throw new Error('mungon');
      const ext=f.url?'jpg':(f.name.split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'');
      const pth=`${data.id}/${Date.now()}-${i+1}.${ext}`;
      const u=await sb.storage.from('porosi').upload(pth,body,{contentType:f.url?'image/jpeg':(f.file.type||'application/octet-stream')});if(u.error)throw u.error;
      f.path=pth;files.push({name:f.name,path:pth,type});}catch(e){failed.push(f.name);}}
  const fin=await sb.from('orders').update({files}).eq('id',data.id);if(fin.error)throw fin.error;
  data.failed=failed;countActive();
  return data;
}
const failMsg=o=>o.failed.length?` Këta skedarë NUK u dërguan (shumë të mëdhenj ose pa lidhje): ${o.failed.join(', ')}.`:'';
function ready(){const s=FP.state;if(!s.doctor){FP.status('Zgjidh doktorin.',true);return false;}if(Object.keys(s.teeth).length||s.desc.trim()||PAD.has(s.sketch))return true;FP.status('Shëno dhëmbët, vizato ose shkruaj përshkrimin para dërgimit.',true);return false;}
$('#sendBtn').addEventListener('click',async()=>{
  if(busy||!ready())return;const s=FP.state;
  if(!s.labId){FP.status('Zgjidh laboratorin te pjesa "Porosia".',true);$('#labSel')?.focus();return;}
  busy=true;const b=$('#sendBtn');b.disabled=true;b.textContent='Po dërgohet…';FP.status('Po ruhet porosia…');
  try{const o=await saveOrder();FP.recordHistory('Laborator');countActive();FP.status(`Porosia ${o.no} u dërgua te ${s.lab}.`+failMsg(o),!!o.failed.length);}
  catch(err){FP.status('Porosia nuk u dërgua: '+(err.message||err),true);}
  busy=false;b.disabled=false;b.textContent='Dërgo në laborator';
});
window.FP_onSend=function(e){
  if(!me||me.role!=='clinic')return false;
  const s=FP.state;
  if(busy||!ready()){e.preventDefault();return true;}
  if(!s.labId){FP.status('Zgjidh laboratorin te pjesa "Porosia", që tekniku ta shohë porosinë.',true);e.preventDefault();$('#labSel')?.focus();return true;}
  e.preventDefault();
  const w=window.open('','_blank');
  FP.status('Po ruhet porosia…');busy=true;
  (async()=>{
    try{
      const o=await saveOrder();
      const lab=labs.find(l=>l.id===s.labId)||{};
      const num=normNum(s.labPhone||lab.phone);
      const txt=`Përshëndetje ${lab.name||''}, porosi e re ${s.no} — pacienti ${FP.pCode()}`+(s.dueDate?`, afati ${FP.fmtDate(s.dueDate)}${s.dueTime?' ora '+s.dueTime:''}`:'')+(s.urgent?' (URGJENT)':'')+`.\n\nShikoje porosinë dhe PDF-në këtu:\n${SITE}/#o=${o.id}`+(s.doctor?`\n\n${s.doctor}`:'');
      const url=num?`https://wa.me/${num}?text=${encodeURIComponent(txt)}`:`https://wa.me/?text=${encodeURIComponent(txt)}`;
      if(w)w.location.href=url;else location.href=url;
      FP.recordHistory('WhatsApp');countActive();
      FP.status('Porosia u ruajt dhe u dërgua te laboratori.'+failMsg(o),!!o.failed.length);
    }catch(err){if(w)w.close();FP.status('Porosia nuk u ruajt: '+(err.message||err),true);}
    busy=false;
  })();
  return true;
};

/* clinic history from server */
window.FP_onHistory=function(){
  if(!me)return false;
  if(me.role==='clinic'){openServerHistory();return true;}
  return false;
};
async function openServerHistory(start){
  document.querySelectorAll('.modal').forEach(m=>m.remove());
  const md=document.createElement('div');md.className='modal';
  md.innerHTML=`<div class="modal-card"><div class="mhead"><h2>Porositë</h2><button class="btn" type="button" data-x>Mbyll</button></div><input type="text" id="shSearch" placeholder="Kërko pacientin" aria-label="Kërko pacientin" style="margin-bottom:12px" hidden><div class="lv-filter" id="shFilter"></div><div id="shTable"><div class="empty2">Po ngarkohen…</div></div></div>`;
  document.body.appendChild(md);
  md.addEventListener('click',e=>{if(e.target===md||e.target.closest('[data-x]'))md.remove();});
  const get=()=>sb.from('orders').select('id,no,lab_id,data,patient_code,due_date,status,status_at,files,created_at').order('created_at',{ascending:false}).limit(500);
  const {data,error}=await get();
  if(error){$('#shTable').innerHTML=`<div class="empty2">${esc(error.message)}</div>`;return;}
  orders=data||[];
  let sf=start==='Gati'?'ready':'active';
  const F={active:['Aktive',o=>o.status!=='Dërguar në klinikë'],ready:['Gati',o=>o.status==='Gati'],done:['Të kryera',o=>o.status==='Dërguar në klinikë']};
  const draw=()=>{const q=($('#shSearch').value||'').trim().toLowerCase();$('#shSearch').hidden=orders.length<8;
    $('#shFilter').innerHTML=Object.entries(F).map(([k,[l,f]])=>`<button class="btn" type="button" data-sf="${k}" aria-pressed="${sf===k}">${l} ${orders.filter(f).length}</button>`).join('');
    const list=orders.filter(q?o=>[o.no,o.patient_code,o.data?.pFirst,o.data?.pLast,o.data?.doctor].join(' ').toLowerCase().includes(q):F[sf][1]);
    if(sf!=='done'||q)list.sort((a,b)=>(b.status==='Gati')-(a.status==='Gati')||(a.due_date||'9999').localeCompare(b.due_date||'9999'));
    $('#shTable').innerHTML=list.length?list.map(o=>{const d=o.data||{};return `<button type="button" class="orow" data-open="${o.id}"><b>${esc([d.pFirst,d.pLast].filter(Boolean).join(' ')||o.patient_code)}</b>${stPill(o.status)}<small>${esc([shortTeeth(d.summary),d.doctor].filter(Boolean).join(' · '))}</small><span class="due">${dueText(o)}</span></button>`;}).join(''):`<div class="empty2">${sf==='ready'?'Asnjë punë gati ende.':'Nuk ka porosi këtu.'}</div>`;};
  if(!md.isConnected)return;draw();markSeen();
  histReload=async()=>{if(!md.isConnected){histReload=null;return;}const r=await get();if(r.error||!md.isConnected)return;orders=r.data||[];draw();markSeen();};
  $('#shSearch').oninput=draw;$('#shFilter').onclick=e=>{const b=e.target.closest('[data-sf]');if(b){sf=b.dataset.sf;draw();}};
  $('#shTable').addEventListener('click',e=>{const o=e.target.closest('[data-open]');if(o){md.remove();openOrderInForm(o.dataset.open);}});
}
async function openOrderInForm(id){
  const {data}=await sb.from('orders').select('*').eq('id',id).maybeSingle();if(!data)return;
  const st=Object.assign(FP.blank(),data.data,{example:false});FP.setPhotos([]);FP.state=st;FP.fill();FP.save();
  const old=(data.files||[]).filter(f=>f.type!=='pdf');
  if(old.length){FP.status('Po hapen skedarët e porosisë…');busy=true;
    const ph=await Promise.all(old.map(async f=>{let url=null;if(f.type==='img'){const r=await sb.storage.from('porosi').download(f.path);if(r.data)url=URL.createObjectURL(r.data);}return {name:f.name,path:f.path,type:f.type,url};}));
    busy=false;if(FP.state.no===data.no)FP.setPhotos([...ph,...FP.photos()]);}
  FP.status(`Porosia ${data.no} u hap — statusi: ${data.status}.`);window.scrollTo({top:0,behavior:'smooth'});
}
const stPill=(s,k=s)=>`<span class="st st-${Math.max(0,STATUSES.indexOf(k))}">${esc(s)}</span>`;
const shortTeeth=s=>String(s||'').split('; ').filter(Boolean).map(x=>x.replace(/^((?:Urë|Blok) [^:]+):.*$/,'$1').replace(': ',' ')).join(', ');
function dueText(o){const n=daysLeft(o.due_date);if(n==null||o.status==='Dërguar në klinikë')return '';const u=o.data?.urgent?'Urgjent, ':'';const h=o.data?.dueTime?' '+esc(o.data.dueTime):'';
  const tx=n<0?'afati ka kaluar':n===0?'sot'+h:n===1?'nesër'+h:`për ${n} ditë`,s=u+tx;return `<span class="${u||n<=0?'due-l':''}">${s[0].toUpperCase()+s.slice(1)}</span>`;}

/* ======================= LAB ======================= */
let filter='active',lq='';const openIds=new Set();
const FILT={active:['Aktive',o=>o.status!=='Dërguar në klinikë'],done:['Të kryera',o=>o.status==='Dërguar në klinikë']};
const NEXT={'E dërguar':['Pranuar','Prano'],'Pranuar':['Në punë','Fillo punën'],'Në punë':['Gati','Shëno gati'],'Gati':['Dërguar në klinikë','Dërgo në klinikë']};
async function bootLab(){
  $('#app').hidden=true;
  let v=$('#labView');if(!v){v=document.createElement('div');v.className='labview';v.id='labView';document.body.appendChild(v);}
  const {data:lab}=await sb.from('labs').select('*').eq('id',me.lab_id).maybeSingle();
  v.innerHTML=`<div class="lv-top"><div><div class="brand"><i class="logo" role="img" aria-label="Medident"></i><h1>Lab</h1></div></div><div class="oacts"><button class="btn" type="button" id="lvConv">Konverto ngjyrën</button><button class="btn primary" style="font-size:15px;padding:6px 12px" type="button" id="lvAsk"${canAsk()?'':' hidden'}>Aktivizo njoftimet</button><button class="btn ghost" type="button" id="lvOut">Dil</button></div></div>
  <div class="lv-tools"><div class="lv-filter" id="lvFilter"></div><input type="text" id="lvSearch" placeholder="Kërko porosinë" aria-label="Kërko porosinë" hidden></div><div class="miss" id="lvErr" role="status"></div><div id="lvList"><div class="empty2">Po ngarkohen…</div></div>`;
  $('#lvOut').onclick=async()=>{await sb.auth.signOut();location.reload();};
  $('#lvAsk').onclick=e=>askNotify(e.target);
  $('#lvConv').onclick=()=>SHADE.open('A2');
  $('#lvSearch').oninput=e=>{lq=e.target.value.trim().toLowerCase();drawLab();};
  $('#lvFilter').onclick=e=>{const b=e.target.closest('[data-f]');if(b){filter=b.dataset.f;drawLab();}};
  $('#lvList').addEventListener('click',async e=>{
    const c=e.target.closest('[data-conv]');if(c)return SHADE.open(c.dataset.conv);
    const m=e.target.closest('[data-more]');if(m){const id=m.dataset.more;openIds.has(id)?openIds.delete(id):openIds.add(id);return drawLab();}
    const b=e.target.closest('[data-st]');if(!b)return;b.disabled=true;
    const r=await sb.rpc('set_order_status',{p_order:b.dataset.id,p_status:b.dataset.st});
    if(r.error){b.disabled=false;$('#lvErr').textContent='Statusi nuk u ndryshua: '+r.error.message;return;}$('#lvErr').textContent='';
    const o=orders.find(x=>x.id===b.dataset.id);if(o){o.status=b.dataset.st;o.status_at=new Date().toISOString();}drawLab();});
  await loadLabOrders();
  clearInterval(refreshT);refreshT=setInterval(loadLabOrders,20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadLabOrders();});
}
async function loadLabOrders(){
  const {data,error}=await sb.from('orders').select('id,no,data,patient_code,due_date,status,status_at,files,created_at,updated_at').order('created_at',{ascending:false}).limit(500);
  if(error){$('#lvErr').textContent='Porositë nuk u rifreskuan: '+error.message;return;}
  $('#lvErr').textContent='';
  const sig=JSON.stringify(data)+new Date().toDateString(),stale=Date.now()-urlsAt>45*60000;if(sig===lastSig&&!stale)return;
  orders=data||[];
  const fresh=known?orders.filter(o=>o.status==='E dërguar'&&!known.has(o.id)):[];known=new Map(orders.map(o=>[o.id,1]));
  const fs=[].concat(...orders.map(o=>o.files||[]));let ok=true;
  if(fs.length){const r=await sb.storage.from('porosi').createSignedUrls(fs.map(f=>f.path),3600);if(r.error)ok=false;(r.data||[]).forEach(x=>{if(x.signedUrl)urls[x.path]=x.signedUrl;});}
  if(ok){lastSig=sig;urlsAt=Date.now();}
  drawLab();
  if(fresh.length){const o=fresh[0];notice(fresh.length>1?`${fresh.length} punë të reja`:'Punë e re',fresh.length>1?'Janë në listë.':`${o.patient_code} nga ${o.data?.doctor||'klinika'}${o.data?.urgent?', URGJENT':''}`,()=>{filter='active';lq='';$('#lvSearch').value='';drawLab();document.getElementById('o-'+o.id)?.scrollIntoView({block:'center'});},true);}
}
function daysLeft(iso){if(!iso)return null;const [y,m,d]=iso.split('-').map(Number);const a=new Date(y,m-1,d),t=new Date();t.setHours(0,0,0,0);return Math.round((a-t)/864e5);}
const dlUrl=f=>urls[f.path]+'&download='+encodeURIComponent(f.name);
function shadeRow(d){const z=[['shadeC','qafa'],['shade','trupi'],['shadeI','incizali']].filter(([k])=>d[k]);
  return z.length?z.map(([k,l])=>{const e=SHADE.convert(d[k]);return `<span class="shs"><i style="background:${SHADE.color(d[k])}"></i><b>${esc(d[k])}</b>${e&&!e.out?' ≈ '+e.to:''}${z.length>1||k!=='shade'?' '+l:''}</span>`;}).join('')+'':'—';}
function drawLab(){
  const hl=(location.hash.match(/^#o=([0-9a-f-]{36})/)||[])[1];
  const nNew=orders.filter(o=>o.status==='E dërguar').length;document.title=(nNew?`(${nNew}) `:'')+'Medident Lab';
  $('#lvSearch').hidden=orders.length<8;
  $('#lvFilter').innerHTML=Object.entries(FILT).map(([k,[l,f]])=>`<button class="btn" type="button" data-f="${k}" aria-pressed="${filter===k}">${l} ${orders.filter(f).length}</button>`).join('');
  const list=orders.filter(lq?o=>[o.no,o.patient_code,o.data?.doctor,o.data?.summary].join(' ').toLowerCase().includes(lq):FILT[filter][1]);
  if(filter!=='done')list.sort((a,b)=>(a.status==='Gati')-(b.status==='Gati')||(b.data?.urgent?1:0)-(a.data?.urgent?1:0)||(a.due_date||'9999').localeCompare(b.due_date||'9999'));
  $('#lvList').innerHTML=list.length?list.map(o=>{const d=o.data||{},open=openIds.has(o.id),nx=NEXT[o.status];
    const fs=(o.files||[]).filter(f=>urls[f.path]),pdf=fs.find(f=>f.type==='pdf'),imgs=fs.filter(f=>f.type==='img'),raw=fs.filter(f=>f.type==='file'),miss=(o.files||[]).length-fs.length;
    const mat=[...(d.materials||[]),d.materialOther].filter(Boolean).join(', '),nf=imgs.length+raw.length;
    return `<div class="ocard${o.id===hl?' hl':''}" id="o-${o.id}"><div class="ohead"><div><span class="pcode">${esc(o.patient_code)}</span>${dueText(o)}</div>${stPill(o.status==='E dërguar'?'E re':o.status,o.status)}</div>
    <p class="oline">${esc([shortTeeth(d.summary),mat].filter(Boolean).join(' · ')||'Shiko PDF-në')}</p>${d.shade||d.shadeC||d.shadeI?`<p class="oline">${shadeRow(d)}</p>`:''}
    ${d.gradient?`<p class="onote">Ngjyra: ${esc(d.gradient)}</p>`:''}${d.desc?`<p class="onote">${esc(d.desc)}</p>`:''}
    <div class="obtns">${nx?`<button type="button" class="btn primary" data-st="${nx[0]}" data-id="${o.id}">${nx[1]}</button>`:''}${pdf?`<a class="btn" href="${esc(urls[pdf.path])}" target="_blank" rel="noopener">PDF</a>`:''}<button type="button" class="btn ghost" data-more="${o.id}" aria-expanded="${open}">${open?'Mbyll':nf?`Detaje dhe skedarë (${nf})`:'Detaje'}</button></div>
    ${open?`<div class="omore">${nf?`<div class="oacts">${raw.map(f=>`<a class="btn" href="${esc(dlUrl(f))}">Shkarko ${esc(f.name)}</a>`).join('')}${imgs.map((f,i)=>`<a class="thumb" href="${esc(urls[f.path])}" target="_blank" rel="noopener"><img src="${esc(urls[f.path])}" alt="Foto ${i+1}" loading="lazy"></a>`).join('')}</div>`:''}${miss?`<p class="miss">${miss} skedar(ë) nuk u hapën. Rifreskoje faqen.</p>`:''}
      <p><span>Doktori:</span> ${esc(d.doctor||'—')}<br><span>Dhëmbët:</span> ${esc(d.summary||'—')}${(d.works||[]).length?`<br><span>Puna:</span> ${esc(d.works.join(', '))}`:''}${d.stage?`<br><span>Faza:</span> ${esc(d.stage)}`:''}${o.due_date?`<br><span>Afati:</span> ${esc(FP.fmtDate(o.due_date))}${d.dueTime?', ora '+esc(d.dueTime):''}`:''}<br><span>Nr.</span> ${esc(o.no)}</p>
      <div><p><span>Ndrysho statusin</span></p><div class="stbtns">${STATUSES.slice(1).map(s=>`<button type="button" data-st="${s}" data-id="${o.id}" aria-pressed="${o.status===s}">${s}</button>`).join('')}</div></div></div>`:''}</div>`;}).join(''):`<div class="empty2">${lq?'Asnjë porosi nuk u gjet.':'Nuk ka porosi këtu.'}</div>`;
  if(hl&&!hlDone){hlDone=true;const el=document.getElementById('o-'+hl);if(el)el.scrollIntoView({block:'center'});else if(filter==='active'&&orders.some(o=>o.id===hl)){filter='done';hlDone=false;drawLab();}}
}

boot();
})();
