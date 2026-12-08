/* Medident motion layer — reveal, counters, parallax. Respects reduced motion. */
(function(){
  var d=document,w=window;
  if(w.__mdMotion)return; w.__mdMotion=1;
  var reduce=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var css=d.createElement('style');css.textContent=[
  '.mv{opacity:0;transform:translateY(34px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform .9s cubic-bezier(.2,.7,.2,1)}',
  '.mv.in{opacity:1;transform:none}',
  '.mv-l{transform:translateX(-40px)}.mv-r{transform:translateX(40px)}.mv-s{transform:scale(.94)}',
  '.mv-l.in,.mv-r.in,.mv-s.in{transform:none}',
  '.mdl .exp img{animation:mdfloat 6s ease-in-out infinite}',
  '@keyframes mdfloat{0%,100%{translate:0 0}50%{translate:0 -14px}}',
  '.mdl .pc i,.md26 .cd:before{transform-origin:left;transition:transform 1s .4s cubic-bezier(.2,.7,.2,1)}',
  '.mdl .pc.mv:not(.in) i{transform:scaleX(0)}',
  '.mdl .ghost,.mdbig{will-change:transform}',
  '.mdl .gal img,.md26 main img{transition:transform .8s cubic-bezier(.2,.7,.2,1)}',
  
  '.mdl .pill,.mdpill,.md26 .btn{transition:transform .25s,box-shadow .25s}',
  '.mdl .pill:hover,.mdpill:hover,.md26 .btn:hover{transform:translateY(-2px);box-shadow:0 10px 24px rgba(0,40,224,.28)}',
  '.mdl .play i{animation:mdpulse 2.4s infinite}',
  '@keyframes mdpulse{0%{box-shadow:0 0 0 0 rgba(0,40,224,.35)}70%{box-shadow:0 0 0 14px rgba(0,40,224,0)}100%{box-shadow:0 0 0 0 rgba(0,40,224,0)}}',
  '.mdhl h1 .wd{display:inline-block;overflow:hidden;vertical-align:bottom;padding:0 .02em .12em;margin-bottom:-.12em}.mdhl h1 .wd>span{display:inline-block;transform:translateY(105%);transition:transform 1s cubic-bezier(.2,.7,.2,1)}',
  '.mdhl.in h1 .wd>span{transform:none}'
  ].join('');
  if(reduce)return;
  d.head.appendChild(css);
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);if(e.target.matches('.pst,.mdstats div'))count(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  function mark(sel,cls,stagger){d.querySelectorAll(sel).forEach(function(el,i){if(el.classList.contains('mv'))return;el.classList.add('mv');if(cls)el.classList.add(cls);if(stagger)el.style.transitionDelay=((i%4)*0.1)+'s';io.observe(el)})}
  function count(root){
    var els=root.matches&&root.matches('b,strong,.n')?[root]:root.querySelectorAll('b,strong');
    Array.prototype.forEach.call(els,function(b){
      var t=b.textContent.trim(),m=t.match(/^(\d{1,3}(?:\.\d{3})*|\d+)(\+?)$/);if(!m||b.dataset.ct)return;b.dataset.ct=1;
      var target=parseInt(m[1].replace(/\./g,''),10),t0=null,dur=1600;
      function fmt(n){return n>=1000?n.toLocaleString('de-DE'):String(n)}
      function step(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/dur),e=1-Math.pow(1-p,3);b.textContent=fmt(Math.round(target*e))+m[2];if(p<1)requestAnimationFrame(step)}
      requestAnimationFrame(step);
    });
  }
  function splitH1(){var h=d.querySelector('.mdhl h1');if(!h||h.dataset.sp)return;h.dataset.sp=1;
    h.innerHTML=h.textContent.split(/\s+/).map(function(x,i){return '<span class="wd"><span style="transition-delay:'+(i*0.06)+'s">'+x+'</span></span>'}).join(' ');}
  function run(){
    // homepage
    mark('.mdl .lh h1, .mdl .lh p, .mdl .lh .ctas, .mdl .play');
    mark('.mdl .co','',true);
    d.querySelectorAll('.mdl .co').forEach(function(c,i){c.style.transitionDelay=(0.5+i*0.25)+'s';var ii=c.querySelector('i');if(ii)ii.style.transitionDelay=(0.7+i*0.25)+'s'});
    // telemetry counters
    d.querySelectorAll('.mdl .htele b[data-to]').forEach(function(b){var to=parseFloat(b.dataset.to),dec=+(b.dataset.dec||0),t0=null;
      setTimeout(function(){requestAnimationFrame(function st(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1800),e=1-Math.pow(1-p,3);b.textContent=(to*e).toFixed(dec);if(p<1)requestAnimationFrame(st)})},900)});
    // subtle 3D tilt following the pointer
    var hc=d.querySelector('.mdl .hcore');
    if(hc&&matchMedia('(pointer:fine)').matches){var hx=hc.closest('.exp');hx.style.perspective='1200px';
      hx.addEventListener('mousemove',function(e){var r=hx.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;hc.style.transform='rotateY('+(x*14)+'deg) rotateX('+(-y*10)+'deg)'});
      hx.addEventListener('mouseleave',function(){hc.style.transform=''})}
    mark('.mdl section h2, .mdl .shead, .mdl .tag');
    mark('.mdl .card, .mdl .pi, .mdl .tn, .mdl .tr, .mdl .ph, .mdl .gal img, .mdl .ilist > div, .mdl .team > *, .mdl .langs a','',true);
    mark('.mdl .panel, .mdl .intl, .mdl .igrid, .mdl .rimg','mv-s');mark('.mdl .rtx','mv-r');
    // inner pages
    splitH1();
    var hl=d.querySelector('.mdhl');if(hl){hl.classList.add('mv');io.observe(hl)}
    mark('.mdhr','mv-r');
    mark('.md26 main h2, .md26 main > section > p, .md26 .tw, .md26 table, .md26 details, .md26 main img');
    mark('.md26 .cd, .md26 ol.steps li','',true);
    mark('.md26 .cta, .md26 form.fm','mv-s');
    mark('.mdstats div','',true);
    mark('.mdcontact');
    // counters in visible stats blocks (no reveal needed)
    d.querySelectorAll('.mdl .pst').forEach(function(x){io.observe(x)});
    // scroll-driven implant assembly
    var asm=d.querySelector('.mdl .asm');
    if(asm&&!asm.dataset.on){asm.dataset.on=1;
      var st=asm.querySelector('.asm-stage'),I={};['bone','screw','abut','crown'].forEach(function(k){I[k]=st.querySelector('.a-'+k)});
      var glow=st.querySelector('.a-glow'),steps=asm.querySelectorAll('.st'),bar=asm.querySelector('.asm-bar i');
      var R={bone:774/900,screw:1327/480,abut:991/672,crown:717/900},L={};
      function lay(){var H=st.clientHeight,W=st.clientWidth;var B=Math.min(W*.8,H*.5,440);
        var bh=B*R.bone,bt=H-bh-(innerWidth<821?100:H*.06);
        var sw=B*.22,sh=sw*R.screw,stop=bt+B*.12;
        var aw=B*.33,ah=aw*R.abut,atop=stop-ah*.72;
        var cw=B*.44,ch=cw*R.crown,ctop=atop+ah*.64-ch;
        L={bone:[B,bt],screw:[sw,stop],abut:[aw,atop],crown:[cw,ctop]};
        for(var k in L){I[k].style.width=L[k][0]+'px';I[k].style.top=L[k][1]+'px';I[k].style.marginLeft=(-L[k][0]/2)+'px'}
        glow.style.top=(ctop-40)+'px';glow.style.height=(stop-ctop+60)+'px';upd()}
      function e3(x){x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)}
      function upd(){var r=asm.getBoundingClientRect(),tot=asm.offsetHeight-innerHeight,p=Math.max(0,Math.min(1,-r.top/tot));
        var H=st.clientHeight;
        var s1=e3(p/0.3),s2=e3((p-0.33)/0.27),s3=e3((p-0.63)/0.27);
        I.bone.style.transform='translateY('+((1-e3(p/0.12))*40)+'px)';I.bone.style.opacity=.3+.7*e3(p/0.12);
        I.screw.style.transform='translateY('+(-(1-s1)*H*.55)+'px) rotate('+((1-s1)*-25)+'deg)';I.screw.style.opacity=Math.min(1,p/0.05);
        I.abut.style.transform='translateY('+(-(1-s2)*H*.5)+'px)';I.abut.style.opacity=s2>0?Math.min(1,(p-0.33)/0.05):0;
        I.crown.style.transform='translateY('+(-(1-s3)*H*.45)+'px) rotate('+((1-s3)*6)+'deg)';I.crown.style.opacity=s3>0?Math.min(1,(p-0.63)/0.05):0;
        glow.style.opacity=(p>0.05&&p<0.92)?.5:0;
        var idx=p<0.33?0:p<0.63?1:2;steps.forEach(function(x,i){x.classList.toggle('on',i===idx)});
        bar.style.width=(p*100)+'%'}
      lay();w.addEventListener('resize',lay);var tk=0;w.addEventListener('scroll',function(){if(tk)return;tk=1;requestAnimationFrame(function(){tk=0;upd()})},{passive:true});
      [].forEach.call(st.querySelectorAll('img'),function(im){im.addEventListener('load',lay)});
    }
    // parallax on ghost words
    var gh=[].slice.call(d.querySelectorAll('.mdl .ghost, .mdbig'));
    if(gh.length){var tick=false;w.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){gh.forEach(function(g){var r=g.getBoundingClientRect(),c=(r.top+r.height/2-innerHeight/2)/innerHeight;g.style.translate=(c*-60)+'px 0'});tick=false})},{passive:true})}
  }
  if(d.readyState!=='loading')setTimeout(run,30);else d.addEventListener('DOMContentLoaded',run);
  w.__mdMotionRun=run;
})();
