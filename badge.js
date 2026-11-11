/* NextCore-Hinweis für alle Seiten, die NextCore gebaut hat (Mario, 11.11.2026).
   Einbinden mit einer Zeile vor </body>:
     <script src="https://nextcore-technologies.com/badge.js" defer></script>
   Optionen am Script-Tag:
     data-lang="en"       englischer Text (Standard: Deutsch)
     data-pos="right"     unten rechts statt unten links (wenn links schon etwas sitzt)
     data-inline          kein schwebender Hinweis, sondern eine Zeile am Seitenende
     data-theme="light"   helle Variante für helle Seiten
     data-ref="name"      eigener Quellen-Name statt der Domain
   Klick führt auf nextcore-technologies.com/?ref=<quelle>#contact; dort wird gezählt. */
(function () {
  if (window.__ncBadge) return; window.__ncBadge = 1;
  var s = document.currentScript || document.querySelector('script[src*="nextcore-technologies.com/badge.js"]');
  var opt = function (k) { return s ? s.getAttribute('data-' + k) : null; };
  var lang = (opt('lang') || 'de').toLowerCase() === 'en' ? 'en' : 'de';
  var host = String(location.hostname || 'lokal').replace(/^www\./, '');
  var ref = (opt('ref') || host).toLowerCase().replace(/[^a-z0-9.\-]/g, '').slice(0, 60);
  var light = opt('theme') === 'light';
  var inline = s && s.hasAttribute('data-inline');
  var rechts = opt('pos') === 'right';
  var T = lang === 'en'
    ? { q: 'Want a site like this?', b: 'Built by NextCore', k: 'Want a site like this?', kb: 'NextCore', x: 'Hide' }
    : { q: 'Interesse an einer Seite wie dieser?', b: 'Gebaut von NextCore', k: 'So eine Seite?', kb: 'NextCore', x: 'Ausblenden' };
  var href = 'https://nextcore-technologies.com/?ref=' + encodeURIComponent(ref) + '&lang=' + lang + '#contact';

  var fg = light ? '#101418' : '#EDEEEF', fg2 = light ? '#5B636C' : '#9AA1A9';
  var bg = light ? 'rgba(255,255,255,.86)' : 'rgba(14,16,19,.78)';
  var ln = light ? 'rgba(16,20,24,.12)' : 'rgba(237,238,239,.12)';
  var css =
    '.ncb{all:initial;box-sizing:border-box;font:500 12px/1.25 "Instrument Sans","Helvetica Neue",Helvetica,Arial,sans-serif;color:' + fg + ';-webkit-font-smoothing:antialiased}' +
    '.ncb *{box-sizing:border-box}' +
    '.ncb-f{position:fixed;bottom:14px;' + (rechts ? 'right' : 'left') + ':14px;z-index:2147483000;display:flex;align-items:center;gap:2px;' +
      'background:' + bg + ';border:1px solid ' + ln + ';border-radius:999px;padding:3px;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);' +
      'opacity:0;transform:translateY(6px);transition:opacity .5s ease,transform .5s ease}' +
    '.ncb-f.on{opacity:.92;transform:none}.ncb-f:hover{opacity:1}' +
    '.ncb a{display:flex;align-items:center;gap:8px;color:inherit;text-decoration:none;padding:6px 10px 6px 8px;border-radius:999px}' +
    '.ncb a:focus-visible,.ncb button:focus-visible{outline:2px solid #D97757;outline-offset:2px}' +
    '.ncb-m{width:16px;height:16px;flex:none;border-radius:4px;background:#D97757;display:grid;place-items:center;color:#0A0B0D;font:700 10px/1 "IBM Plex Mono",Menlo,monospace}' +
    '.ncb-q{color:' + fg2 + '}.ncb-b{color:' + fg + ';white-space:nowrap}.ncb-b:after{content:" \\2192";color:#D97757}' +
    '.ncb-k,.ncb-kb{display:none}.ncb-k{color:' + fg2 + '}' +
    '.ncb button{all:unset;cursor:pointer;width:22px;height:22px;border-radius:999px;display:grid;place-items:center;color:' + fg2 + ';font:400 14px/1 Arial,sans-serif}' +
    '.ncb button:hover{color:' + fg + '}' +
    '.ncb-i{display:flex;justify-content:center;padding:18px 12px 22px}' +
    '.ncb-i a{border:1px solid ' + ln + ';background:' + bg + '}' +
    '@media (max-width:560px){.ncb-q,.ncb-b{display:none}.ncb-k,.ncb-kb{display:inline}.ncb-f{bottom:10px;' + (rechts ? 'right' : 'left') + ':10px}}' +
    '@media (prefers-reduced-motion:reduce){.ncb-f{transition:none}}' +
    '@media print{.ncb{display:none!important}}';

  function link() {
    var a = document.createElement('a');
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('aria-label', T.q + ' ' + T.b);
    a.innerHTML = '<span class="ncb-m" aria-hidden="true">N</span><span class="ncb-q">' + T.q + '</span><span class="ncb-b">' + T.b + '</span>' +
      '<span class="ncb-k">' + T.k + '</span><span class="ncb-b ncb-kb">' + T.kb + '</span>';
    return a;
  }

  function bauen() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var box = document.createElement('div');
    if (inline) {
      box.className = 'ncb ncb-i'; box.appendChild(link()); document.body.appendChild(box); return;
    }
    try { if (sessionStorage.getItem('nc-badge-weg')) return; } catch (e) {}
    box.className = 'ncb ncb-f'; box.setAttribute('role', 'complementary'); box.setAttribute('aria-label', 'NextCore');
    box.appendChild(link());
    var x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', T.x); x.textContent = '×';
    x.onclick = function () { box.remove(); try { sessionStorage.setItem('nc-badge-weg', '1'); } catch (e) {} };
    box.appendChild(x);
    document.body.appendChild(box);
    setTimeout(function () { box.classList.add('on'); }, 1200);
  }
  if (document.body) bauen(); else document.addEventListener('DOMContentLoaded', bauen);
})();
