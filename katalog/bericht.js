/* Shared behaviour for /katalog/ subpages: theme toggle (key 'nc-theme', same as the
   rest of the site), reveal on scroll, and the hover/focus tooltip for bar charts. */
(function(){
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var btn = document.getElementById('themeBtn');
  if (btn){
    var now = function(){ return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; };
    var sync = function(){ btn.setAttribute('aria-pressed', now() === 'dark' ? 'true' : 'false'); };
    sync();
    btn.addEventListener('click', function(){
      var next = now() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next); sync();
      try { localStorage.setItem('nc-theme', next); } catch(e){}
    });
  }

  /* menu drawer below 1040 px: site pages + reports */
  var bg = document.getElementById('burger'), dr = document.getElementById('drawer');
  if (bg && dr){
    var close = function(){ dr.hidden = true; bg.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
    bg.addEventListener('click', function(){ var o = dr.hidden; dr.hidden = !o; bg.setAttribute('aria-expanded', o ? 'true' : 'false'); document.body.style.overflow = o ? 'hidden' : ''; });
    dr.addEventListener('click', function(e){ if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !dr.hidden){ close(); bg.focus(); } });
    window.addEventListener('resize', function(){ if (window.innerWidth >= 1040 && !dr.hidden) close(); });
  }

  var els = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)){ for (var i = 0; i < els.length; i++) els[i].classList.add('in'); }
  else {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    for (var j = 0; j < els.length; j++) io.observe(els[j]);
  }

  /* chart tooltip: every <g class="hit" data-tip="…"> shows its text on hover and focus */
  Array.prototype.forEach.call(document.querySelectorAll('.chart'), function(c){
    var tip = c.querySelector('.tip'); if (!tip) return;
    c.style.position = 'relative';
    function show(g){
      var r = g.getBoundingClientRect(), cr = c.getBoundingClientRect();
      tip.textContent = g.getAttribute('data-tip');
      tip.style.left = (r.left - cr.left + Math.min(r.width, 260) / 2) + 'px';
      tip.style.top = (r.top - cr.top) + 'px';
      tip.classList.add('on');
    }
    function hide(){ tip.classList.remove('on'); }
    Array.prototype.forEach.call(c.querySelectorAll('g.hit'), function(g){
      g.addEventListener('mouseenter', function(){ show(g); });
      g.addEventListener('mouseleave', hide);
      g.addEventListener('focus', function(){ show(g); });
      g.addEventListener('blur', hide);
    });
  });

  /* stacked tables on phones: copy each column header into its cells */
  Array.prototype.forEach.call(document.querySelectorAll('table.tbl'), function(t){
    var hs = t.querySelectorAll('thead th'); if (!hs.length) return;
    Array.prototype.forEach.call(t.querySelectorAll('tbody tr'), function(tr){
      Array.prototype.forEach.call(tr.children, function(c, i){ if (i > 0 && hs[i] && c.tagName === 'TD') c.setAttribute('data-l', hs[i].textContent.trim()); });
    });
  });

  window.addEventListener('beforeprint', function(){ for (var k = 0; k < els.length; k++) els[k].classList.add('in'); });
})();
