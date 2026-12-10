/* NoisyLight · comportamentos comuns a todas as páginas */
(function(){
  /* modo claro / escuro: guardado neste navegador */
  var raiz=document.documentElement, navIn=document.querySelector('.nav-in');
  if(navIn){
    var bt=document.createElement('button'); bt.type='button'; bt.className='tema';
    bt.innerHTML='<svg class="lua" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg><svg class="sol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
    var marca=function(){var e=raiz.dataset.tema==='escuro'; bt.setAttribute('aria-pressed',e); bt.setAttribute('aria-label',e?'Mudar para o modo claro':'Mudar para o modo escuro'); bt.title=e?'Modo claro':'Modo escuro';};
    bt.addEventListener('click',function(){ if(raiz.dataset.tema==='escuro'){ delete raiz.dataset.tema; } else { raiz.dataset.tema='escuro'; } try{ localStorage.setItem('nl-tema', raiz.dataset.tema||'claro'); }catch(e){} marca(); });
    marca(); navIn.appendChild(bt);
  }

  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* menu no celular */
  var b = document.getElementById('burger'), m = document.getElementById('menu');
  if(b && m){
    b.addEventListener('click', function(){
      var a = m.classList.toggle('aberto');
      b.setAttribute('aria-expanded', a);
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape' && m.classList.contains('aberto')){ m.classList.remove('aberto'); b.setAttribute('aria-expanded','false'); b.focus(); }
    });
  }

  /* entrada suave: só quando o elemento chega na tela */
  var el = [].slice.call(document.querySelectorAll('.surge'));
  if(reduz || !('IntersectionObserver' in window)){ el.forEach(function(x){ x.classList.add('visto'); }); }
  else{
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('visto'); io.unobserve(e.target); } });
    }, {rootMargin:'0px 0px -8% 0px'});
    el.forEach(function(x){ io.observe(x); });
  }

  /* abas genéricas: [data-tabs] com botões data-p → id do painel */
  [].forEach.call(document.querySelectorAll('[data-tabs]'), function(g){
    var t = [].slice.call(g.querySelectorAll('button'));
    t.forEach(function(x, i){
      x.setAttribute('role','tab');
      x.addEventListener('click', function(){ sel(i); });
      x.addEventListener('keydown', function(e){
        if(e.key === 'ArrowRight'){ e.preventDefault(); sel((i+1)%t.length, true); }
        if(e.key === 'ArrowLeft'){ e.preventDefault(); sel((i-1+t.length)%t.length, true); }
      });
    });
    function sel(i, foco){
      t.forEach(function(o, k){
        var on = k === i;
        o.setAttribute('aria-selected', on);
        o.tabIndex = on ? 0 : -1;
        var p = document.getElementById(o.dataset.p);
        if(p) p.hidden = !on;
      });
      if(foco) t[i].focus();
    }
    var ini = t.findIndex(function(o){ return o.getAttribute('aria-selected') === 'true'; });
    sel(ini < 0 ? 0 : ini);
  });

  /* fotos ampliadas */
  [].forEach.call(document.querySelectorAll('img.zoom'), function(i){ i.tabIndex = 0; i.setAttribute('role','button'); });
  var lbx = document.getElementById('lbx');
  if(lbx){
    var li = lbx.querySelector('img'), lp = lbx.querySelector('p'), volta = null;
    document.addEventListener('click', function(e){
      var t = e.target.closest ? e.target.closest('img.zoom') : null;
      if(!t) return;
      volta = t; li.src = t.currentSrc || t.src; li.alt = t.alt; lp.textContent = t.alt;
      lbx.classList.add('open'); lbx.focus();
    });
    document.addEventListener('keydown', function(e){
      var t = e.target;
      if((e.key === 'Enter' || e.key === ' ') && t.matches && t.matches('img.zoom')){ e.preventDefault(); t.click(); }
      if(e.key === 'Escape' && lbx.classList.contains('open')) fecha();
    });
    lbx.addEventListener('click', fecha);
    function fecha(){ lbx.classList.remove('open'); if(volta) volta.focus(); }
  }

  /* trilho de etapas (Desenvolvimento): marca a etapa visível */
  var trilho = document.querySelector('.trilho');
  if(trilho && 'IntersectionObserver' in window){
    var links = [].slice.call(trilho.querySelectorAll('a'));
    var alvos = links.map(function(a){ return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    var vis = new Map();
    var io2 = new IntersectionObserver(function(es){
      es.forEach(function(e){ vis.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0); });
      var melhor = null, r = 0;
      alvos.forEach(function(a){ var v = vis.get(a.id) || 0; if(v > r){ r = v; melhor = a.id; } });
      if(melhor) links.forEach(function(a){ var on = a.getAttribute('href') === '#'+melhor; a.classList.toggle('on', on); if(on) a.setAttribute('aria-current','step'); else a.removeAttribute('aria-current'); });
    }, {threshold:[0,.15,.3,.5], rootMargin:'-80px 0px -35% 0px'});
    alvos.forEach(function(a){ io2.observe(a); });
  }
})();

/* ===== Rastro da travessia: o mouse vira pedestre (só com mouse/trackpad e sem "reduzir movimento") =====
   1) piso tátil: os pontos do fundo acendem em laranja perto do mouse (some sobre texto, botões e imagens)
   2) cada clique solta uma onda de som laranja */
(function(){
  if(!window.matchMedia || !matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var camada=document.createElement('div'); camada.className='rastro'; camada.setAttribute('aria-hidden','true');
  var piso=document.createElement('div'); piso.className='rastro-piso'; camada.appendChild(piso);
  document.body.appendChild(camada);
  var CONTEUDO='a,button,input,select,textarea,label,summary,img,video,canvas,iframe,svg,h1,h2,h3,h4,h5,p,li,figcaption,blockquote,pre,code,small,b,strong,em,td,th,[role=button],.btn,.nav,.fala,.sensor';
  var mx=-999,my=-999,vis=0,alvoVis=0,pedido=false;
  function sobreConteudo(el){ return !!(el&&el.closest&&el.closest(CONTEUDO)); }
  function desenha(){
    pedido=false; vis+=(alvoVis-vis)*.25; if(Math.abs(alvoVis-vis)<.01) vis=alvoVis;
    var m='radial-gradient(circle 120px at '+mx+'px '+my+'px,#000 0,rgba(0,0,0,.55) 45%,transparent 100%)';
    piso.style.webkitMaskImage=m; piso.style.maskImage=m; piso.style.opacity=vis.toFixed(3);
    piso.style.backgroundPosition=(-scrollX%28)+'px '+(-scrollY%28)+'px';
    if(vis!==alvoVis){ pedido=true; requestAnimationFrame(desenha); }
  }
  function pede(){ if(!pedido){ pedido=true; requestAnimationFrame(desenha); } }
  addEventListener('pointermove',function(e){
    if(e.pointerType!=='mouse') return;
    mx=e.clientX; my=e.clientY; alvoVis=sobreConteudo(e.target)?0:1; pede();
  },{passive:true});
  addEventListener('scroll',pede,{passive:true});
  document.addEventListener('mouseleave',function(){ alvoVis=0; pede(); });
  addEventListener('pointerdown',function(e){
    if(e.pointerType!=='mouse') return;
    var o=document.createElement('i'); o.className='onda-clique'; o.style.left=e.clientX+'px'; o.style.top=e.clientY+'px';
    camada.appendChild(o); setTimeout(function(){ o.remove(); },750);
  },{passive:true});
})();
