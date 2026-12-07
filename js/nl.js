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
