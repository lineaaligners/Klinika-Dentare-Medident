/* Medident 2026: progressive layout upgrade for static pages */
(function(){
  var d=document,WA='https://wa.me/38349772307';
  var lang=(d.documentElement.lang||'sq').slice(0,2);
  var T={sq:['Rezervo konsultim','Konsultimi është falas','Pacientë','Implante','Vite në Pejë','Kontakt'],
         en:['Book consultation','Free consultation','Patients','Implants','Years in Pejë','Contact'],
         de:['Termin anfragen','Kostenlose Beratung','Patienten','Implantate','Jahre in Peja','Kontakt'],
         bs:['Zakažite konsultaciju','Besplatna konsultacija','Pacijenata','Implantata','Godina u Peći','Kontakt'],
         sr:['Zakažite konsultaciju','Besplatna konsultacija','Pacijenata','Implantata','Godina u Peći','Kontakt'],
         hr:['Zakažite konzultaciju','Besplatna konzultacija','Pacijenata','Implantata','Godina u Peći','Kontakt'],
         sv:['Boka konsultation','Gratis konsultation','Patienter','Implantat','År i Peja','Kontakt'],
         it:['Prenota consulto','Consulto gratuito','Pazienti','Impianti','Anni a Peja','Contatti']}[lang]||null;
  T=T||['Rezervo konsultim','Konsultimi është falas','Pacientë','Implante','Vite në Pejë','Kontakt'];
  function run(){
    d.body.classList.add('md26');
    var top=d.querySelector('header .top');
    if(top&&!top.querySelector('.mdpill')){
      var pre=d.querySelector('a[href*="wa.me/"][href*="text="]');var a=d.createElement('a');a.className='mdpill';a.href=pre?pre.getAttribute('href'):WA;a.target='_blank';a.rel='noopener';a.textContent=T[0]+' →';top.appendChild(a);
      var nav=top.querySelector('nav');
      if(nav){var bt=d.createElement('button');bt.className='mdburger';bt.setAttribute('aria-label','Menu');bt.innerHTML='<i></i><i></i><i></i>';
        bt.onclick=function(){top.classList.toggle('open')};top.insertBefore(bt,a);}
    }
    /* menu button laid out at build time (scripts/prerender-theme.mjs) still needs its handler */
    var pb=top&&top.querySelector('.mdburger');if(pb&&!pb.onclick)pb.onclick=function(){top.classList.toggle('open')};
    var hero=d.querySelector('header .hero');
    if(hero&&!hero.querySelector('.mdhl')){
      var h1=hero.querySelector('h1'),k=hero.querySelector('.k');
      var L=d.createElement('div');L.className='mdhl';var R=d.createElement('div');R.className='mdhr';
      if(k)L.appendChild(k); if(h1)L.appendChild(h1);
      Array.prototype.slice.call(hero.children).forEach(function(c){if(c!==L&&c!==R)R.appendChild(c)});
      hero.appendChild(L);hero.appendChild(R);
      var st=d.createElement('div');st.className='mdstats';
      st.innerHTML='<div><b>13.000+</b><span>'+T[2]+'</span></div><div><b>4.000+</b><span>'+T[3]+'</span></div><div><b>27</b><span>'+T[4]+'</span></div>';
      R.appendChild(st);
    }
    d.querySelectorAll('main .g').forEach(function(g){
      g.querySelectorAll(':scope > .cd').forEach(function(c,i){if(!c.querySelector('.mdn')){var n=d.createElement('em');n.className='mdn';n.textContent=(i<9?'0':'')+(i+1);c.insertBefore(n,c.firstChild)}});
    });
    var f=d.querySelector('body > footer');
    if(f&&!f.classList.contains('mdf')){
      f.classList.add('mdf');
      var w=d.createElement('div');w.className='mdbig';w.textContent='medident';f.appendChild(w);
      var c=d.createElement('div');c.className='mdcontact';
      c.innerHTML='<a href="tel:+38349272803">+383 49 272 803</a><a href="mailto:info@medident-ks.com">info@medident-ks.com</a><span>Rr. Bajram Kelmendi, Pejë</span>';
      f.insertBefore(c,f.firstChild);
    }
  }
  var ms=d.createElement('script');ms.src='/motion.js';ms.defer=true;d.head.appendChild(ms);
  if(d.readyState!=='loading')run();else d.addEventListener('DOMContentLoaded',run);
})();
