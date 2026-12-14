// Builds the web pages:
//   /solutions/index.html, /downloads/index.html, /downloads/links/index.html, /downloads/nextcore-links-medien.md
//   node _build/solutions/build.mjs
// The PDFs are built from _build/solutions/druck.mjs + pdf.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { SITE, MAIL, BRAND, STAND, CASE, ERGEBNISSE, PROBLEME, LEISTUNGEN, CHECK, FAQ, DOWNLOADS, LINKS } from './inhalt.mjs';
import { flow } from './diagramm.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const kb = f => { const b = fs.statSync(path.join(ROOT, f)).size; return b > 1e6 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.round(b / 1024) + ' KB'; };
const exists = f => fs.existsSync(path.join(ROOT, f));
const ARROW = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M1 7h11M8 3l4 4-4 4" stroke="currentColor" stroke-width="1.6"/></svg>';
const MARK = '<svg class="mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6" fill="#1D1A17" class="mark-bg"/><circle cx="12" cy="12" r="6.6" stroke="#D97757" stroke-opacity=".55" stroke-width="1.2"/><circle cx="12" cy="12" r="2.7" fill="#D97757"/></svg>';
const THEME_BTN = '<button class="theme" id="themeBtn" type="button" aria-pressed="false" aria-label="Dunkelmodus" title="Dunkelmodus"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="moonCut"><rect width="24" height="24" fill="#fff"/><circle class="cut" cx="24" cy="4" r="7" fill="#000"/></mask></defs><circle class="orb" cx="12" cy="12" r="5" mask="url(#moonCut)"/><g class="rays"><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g></svg></button>';

function head({ title, desc, canon, preload = '' }) {
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${canon}">
<meta name="theme-color" content="#F7F4EF" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#151311" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="NextCore">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${canon}">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:locale" content="de_DE">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/logo.png">
<link rel="preload" href="/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
${preload}<script>
(function(){var d=document.documentElement,t;try{t=localStorage.getItem('nc-theme')}catch(e){}
if(t!=='light'&&t!=='dark')t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
d.setAttribute('data-theme',t);d.className+=" js";})();
</script>
<link rel="stylesheet" href="/solutions/sol.css">
</head>
<body>
<a class="skip" href="#main">Zum Inhalt springen</a>
`;
}

function header({ small, links, drawer, cta = ['#anfrage', 'Problem schildern'] }) {
  return `<header id="hdr">
  <div class="wrap">
    <nav class="nav" aria-label="${esc(small)}">
      <a class="brand" href="/" aria-label="NextCore, Startseite">${MARK}<b>Next<span>Core</span></b><small>${esc(small)}</small></a>
      <div class="navlinks">${links.map(([h, t]) => `<a href="${h}"${h.startsWith('#') ? ` data-spy="${h.slice(1)}"` : ''}>${esc(t)}</a>`).join('')}</div>
      <div class="nav-right">${THEME_BTN}<a class="btn btn-primary" href="${cta[0]}">${esc(cta[1])}</a><button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="drawer" aria-label="Menü"><span></span></button></div>
    </nav>
  </div>
</header>
<div class="drawer" id="drawer" hidden>
  <nav aria-label="Abschnitte">${drawer.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join('')}</nav>
  <a class="btn btn-primary" href="${cta[0]}">${esc(cta[1])}</a>
</div>
`;
}

function footer() {
  return `  <footer>
    <div class="foot-top">
      <a class="brand" href="/" aria-label="NextCore, Startseite">${MARK}<b>Next<span>Core</span></b></a>
      <a class="tlink" href="mailto:${MAIL}">${MAIL}</a>
    </div>
    <nav class="footnav" aria-label="Weitere Seiten">
      <a href="/">Startseite</a>
      <a href="/solutions/">Solutions</a>
      <a href="/katalog/">Leistungskatalog</a>
      <a href="/downloads/">Downloads</a>
      <a href="/founder/">Gründer: Mario De Luca</a>
      <a href="/imprint/">Impressum</a>
      <a href="/privacy/">Datenschutz</a>
    </nav>
    <p>${BRAND}. Leistungen ausschließlich für Unternehmen.</p>
    <p>Alle Firmen in Screenshots und Renderings sind erfunden. Stand: ${STAND}.</p>
  </footer>
`;
}

// shared JS: theme toggle, drawer, scroll spy, reveal, form
function script({ form = false, ref = 'solutions' } = {}) {
  return `<script>
(function(){
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tb = document.getElementById('themeBtn');
  function setT(t){ root.setAttribute('data-theme', t); if (tb){ tb.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false'); tb.setAttribute('aria-label', t === 'dark' ? 'Hellmodus' : 'Dunkelmodus'); tb.title = tb.getAttribute('aria-label'); } }
  setT(root.getAttribute('data-theme') || 'light');
  if (tb) tb.addEventListener('click', function(){ var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'; setT(t); try{ localStorage.setItem('nc-theme', t); }catch(e){} });
  var bg = document.getElementById('burger'), dr = document.getElementById('drawer');
  function close(){ if (!dr) return; dr.hidden = true; bg.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
  if (bg && dr){
    bg.addEventListener('click', function(){ var o = dr.hidden; dr.hidden = !o; bg.setAttribute('aria-expanded', o ? 'true' : 'false'); document.body.style.overflow = o ? 'hidden' : ''; });
    dr.addEventListener('click', function(e){ if (e.target.closest('a')) close(); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !dr.hidden){ close(); bg.focus(); } });
    window.addEventListener('resize', function(){ if (window.innerWidth >= 1180) close(); });
  }
  var spy = document.querySelectorAll('.navlinks a[data-spy]');
  if (spy.length && 'IntersectionObserver' in window){
    var map = {}; spy.forEach(function(a){ map[a.getAttribute('data-spy')] = a; });
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ spy.forEach(function(a){ a.removeAttribute('aria-current'); }); var a = map[e.target.id]; if (a) a.setAttribute('aria-current', 'true'); } }); }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function(id){ var el = document.getElementById(id); if (el) io.observe(el); });
  }
  var rv = document.querySelectorAll('[data-reveal]');
  if (!reduce && 'IntersectionObserver' in window){
    var ro = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); ro.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function(el){ ro.observe(el); });
  } else rv.forEach(function(el){ el.classList.add('in'); });
  /* topic buttons preselect the form */
  document.addEventListener('click', function(e){ var a = e.target.closest('[data-thema]'); if (!a) return; var s = document.getElementById('thema'); if (s) s.value = a.getAttribute('data-thema'); });
${form ? `  /* enquiry form: same endpoint as home page and /katalog/, source marked '${ref}'. Fallback: mail draft. */
  (function(){
    var ENDPOINT = 'https://nextcore-anfrage.vercel.app/api/anfrage';
    var MAIL = '${MAIL}';
    var form = document.getElementById('cform'); if (!form) return;
    var note = document.getElementById('fnote'), submit = document.getElementById('fsubmit');
    function say(m, c){ note.textContent = m; note.className = 'fnote' + (c ? ' ' + c : ''); }
    function validate(){ var bad = null; Array.prototype.forEach.call(form.querySelectorAll('[required]'), function(el){ var ok = el.type === 'checkbox' ? el.checked : String(el.value).trim() !== ''; if (ok && el.type === 'email') ok = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(el.value.trim()); el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok && !bad) bad = el; }); return bad; }
    form.addEventListener('change', function(e){ if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false'); });
    form.addEventListener('input', function(e){ if (e.target.getAttribute('aria-invalid') === 'true') e.target.setAttribute('aria-invalid', 'false'); });
    function payload(){ var d = new FormData(form), o = {}; d.forEach(function(v, k){ o[k] = v; }); if (o.thema) o.process = '[Interesse: ' + o.thema + ']\\n' + o.process; delete o.thema; o.language = 'de'; o.page = location.href; o.ref = '${ref}'; return o; }
    function mailHref(o){ var body = ['Name: ' + (o.name || ''), 'Unternehmen: ' + (o.company || ''), 'E-Mail: ' + (o.email || ''), '', (o.process || '')].join('\\n'); return 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Problem-Check: ' + (o.company || o.name || '')) + '&body=' + encodeURIComponent(body); }
    form.addEventListener('submit', function(e){
      e.preventDefault();
      if (form.querySelector('[name="_fax"]').value){ say('Danke. Ihre Anfrage ist angekommen.', 'ok'); form.reset(); return; }
      var bad = validate(); if (bad){ say('Bitte füllen Sie die markierten Felder aus.', 'err'); bad.focus(); return; }
      var o = payload(); submit.disabled = true; say('Wird gesendet…', '');
      fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(o) })
        .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); form.reset(); say('Danke. Ihre Anfrage ist angekommen; Sie hören innerhalb eines Werktags von uns.', 'ok'); })
        .catch(function(){ say('Das ließ sich nicht senden. ', 'err'); var a = document.createElement('a'); a.href = mailHref(o); a.textContent = 'Stattdessen per E-Mail senden'; note.appendChild(a); })
        .then(function(){ submit.disabled = false; });
    });
  })();
` : ''}})();
</script>
</body>
</html>
`;
}

const img = (name, w1, w2, alt, sizes, W, H, lazy = true) =>
  `<img src="/solutions/img/${name}-${w1}.webp" srcset="/solutions/img/${name}-${w1}.webp ${w1}w, /solutions/img/${name}-${w2}.webp ${w2}w" sizes="${sizes}" width="${W}" height="${H}"${lazy ? ' loading="lazy"' : ' fetchpriority="high"'} decoding="async" alt="${esc(alt)}">`;

// ─────────────── service section media (web) ───────────────
function media(l) {
  switch (l.id) {
    case 'voice':
      return `<div class="honest mt"><p class="label">${esc(l.heute.label)}</p><ul>${l.heute.li.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="hon-end"><b>Ehrlich gesagt:</b> ${esc(l.heute.ehrlich)}</p></div>`;
    case 'automation':
      return `<div class="g2 l mt"><figure><div class="shot vid"><video src="/downloads/medien/${l.video.src}.mp4" poster="/solutions/img/demo-${l.video.src}-1200.webp" muted loop playsinline preload="none" controls width="1280" height="720" aria-label="${esc(l.video.t)}"></video></div><figcaption class="shot-cap"><span class="ex">Beispieldaten</span> ${esc(l.video.cap)}</figcaption></figure>
        <ul class="feat one">${l.beispiele.map(([b, t]) => `<li><h3>${esc(b)}</h3><p>${esc(t)}</p></li>`).join('')}</ul></div>`;
    case 'assistent':
      return `<div class="g2 l mt"><figure><div class="shot vid"><video src="/downloads/medien/${l.video.src}.mp4" poster="/solutions/img/demo-${l.video.src}-1200.webp" muted loop playsinline preload="none" controls width="1280" height="720" aria-label="${esc(l.video.t)}"></video></div><figcaption class="shot-cap"><span class="ex">Beispieldaten</span> ${esc(l.video.cap)}</figcaption></figure>
        <ul class="feat one">${l.varianten.map(([b, t]) => `<li><h3>${esc(b)}</h3><p>${esc(t)}</p></li>`).join('')}</ul></div>`;
    case 'visuell':
      return `<div class="case mt" id="fall-solar">
          <div class="case-head"><p class="label">Ergebnis aus einem Projekt · Solar-Kampagne</p><h3>${esc(CASE.text)}</h3></div>
          <div class="stats">
            <div class="stat"><span class="label">Antwortquote</span><span class="v">${CASE.vorher} <small>&rarr;</small> <em>${CASE.nachher}</em></span><p>${esc(CASE.antwort)}</p></div>
            <div class="stat"><span class="label">Umsatz im Projekt</span><span class="v"><em>${CASE.umsatz}</em></span><p>${esc(CASE.umsatzText)}</p></div>
          </div>
          <p class="src"><b>Quelle:</b> ${esc(CASE.quelle)}. ${esc(CASE.grenze)} <a class="tlink" href="/katalog/berichte/solar/">Fallbericht ansehen</a> · <a class="tlink" href="#ergebnisse">Weitere Ergebnisse</a></p>
        </div>
        <div class="g2 mt">
          <figure><div class="shot">${img('acuvend-angebot', 640, 1200, 'Angebot als PDF mit Flächen und Positionen', '(min-width:860px) 600px, 92vw', 1200, 900)}</div><figcaption class="shot-cap"><span class="ex">Beispieldaten</span> Angebot Architektur, Flächen nach DIN 277 und WoFlV. Preise erfunden.</figcaption></figure>
          <figure><div class="shot">${img('acuvend-erklaer', 640, 1200, 'Erklärseite Pool: woher der Wasserinhalt im Angebot kommt', '(min-width:860px) 600px, 92vw', 1200, 750)}</div><figcaption class="shot-cap"><span class="ex">Beispieldaten</span> Erklärseite Pool: woher ein Wert im Angebot kommt.</figcaption></figure>
        </div>
        <div class="g4 mt">${['kino-efh-anflug|Einfamilienhaus im Anflug', 'kino-wohnbau-anflug|Wohnbau im Anflug', 'kino-tiny-strasse|Tiny Houses aus Straßenperspektive', 'kino-halle-anflug|Halle im Anflug'].map(s => { const [n, a] = s.split('|'); return img(n, 640, 960, a, '(min-width:860px) 290px, 46vw', 952, 531); }).join('')}</div>
        <p class="shot-cap">Standbilder aus Kamerafahrten. Fiktive Beispielfirma „Musterbau“, Gebäude und Umgebung als Darstellung, nicht vermessen.</p>
        <div class="honest mt"><p class="label">Für jede Branche</p><p>Fertige Module gibt es heute für 11 Gewerke aus Handwerk und Bau. Überall sonst, wo Kunden sich etwas schwer vorstellen können, etwa Einrichtung, Messestand, Anlage oder Produkt mit Logo, bauen wir die passende Ansicht im Projekt. Der Aufbau bleibt gleich: Daten rein, Ihr Katalog, Prüfregeln, Bild und Angebot raus.</p></div>
        <p class="mt"><a class="btn btn-quiet" href="/downloads/acuvend-katalog-visuelle-ki-systeme.pdf" download>Acuvend-Katalog als PDF${ARROW}</a></p>`;
    case 'meeting':
      return `<figure class="mt"><div class="shot">${img('plenro-board', 720, 1400, 'Meeting-Board mit Notizen und Moderatorpult', '(min-width:1240px) 1144px, 92vw', 1400, 967)}</div><figcaption class="shot-cap"><span class="ex">Beispieldaten</span> Board links, Pitch-Zahlen am Pult rechts. Alle Werte aus einer Vorschau-Firma. Vorführung im Gespräch.</figcaption></figure>`;
    case 'content':
      return `<div class="merch mt">${['merch-hoodie|Hoodie', 'merch-shirt|Shirt', 'merch-cap|Cap', 'merch-tasse|Tasse'].map(s => { const [n, a] = s.split('|'); return `<img src="/solutions/img/${n}-640.webp" width="640" height="800" loading="lazy" decoding="async" alt="Gerendertes Produktbild: ${a} mit Beispiel-Logo">`; }).join('')}</div><p class="shot-cap">Renderings mit dem Logo des erfundenen Beispielbetriebs „Tischlerei Brandt“.</p>`;
    case 'individual':
      return `<ul class="feat t3 mt">${l.felder.map(([b, t]) => `<li><h3>${esc(b)}</h3><p>${esc(t)}</p></li>`).join('')}</ul>`;
    default:
      return l.ehrlich ? `<div class="honest mt"><p class="label">Zu den Bildern</p><p>${esc(l.ehrlich)}</p></div>` : '';
  }
}

function service(l) {
  const f = flow('fl-' + l.id, l.flow);
  const extraHonest = (l.id === 'web' || l.id === 'content') && l.ehrlich ? `<div class="honest mt"><p class="label">Zu den Beispielen</p><p>${esc(l.ehrlich)}</p></div>` : '';
  return `
  <section id="${l.id}" class="svc print-break" aria-labelledby="h-${l.id}">
    <div class="svc-head">
      <div>
        <p class="label svc-n"><b>${l.nr}</b> ${esc(l.name)}</p>
        <h2 id="h-${l.id}" class="h2s">${esc(l.title)}</h2>
        <p class="sub">${esc(l.lead)}</p>
      </div>
      <div class="solves">
        <p class="label">Was es löst</p>
        <ul class="does">${l.loest.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      </div>
    </div>
    <figure class="dia" data-reveal>${f.d}${f.m}<figcaption>${esc(l.flowCap)}</figcaption></figure>
    ${media(l)}${extraHonest}
    <div class="svc-foot mt">
      <div><p class="label">Was Sie bekommen</p><ul class="deliv2">${l.bekommen.map(([b, t]) => `<li><b>${esc(b)}</b><span>${esc(t)}</span></li>`).join('')}</ul></div>
      <div class="first"><p class="label">Typischer erster Schritt</p><p>${esc(l.erster)}</p><a class="btn btn-primary" href="#anfrage" data-thema="${esc(l.thema)}">Dazu anfragen${ARROW}</a></div>
    </div>
  </section>`;
}

// ─────────────── /solutions/ ───────────────
function solutions() {
  const nav = [['#probleme', 'Probleme'], ['#leistungen', 'Leistungen'], ['#voice', 'Voice'], ['#visuell', 'Acuvend'], ['#ergebnisse', 'Ergebnisse'], ['#check', 'Problem-Check'], ['/downloads/', 'Downloads']];
  const drawer = [['#probleme', 'Probleme'], ['#leistungen', 'Alle Leistungen'], ...LEISTUNGEN.map(l => ['#' + l.id, l.name]), ['#ergebnisse', 'Ergebnisse aus Projekten'], ['#check', 'Problem-Check'], ['#faq', 'Fragen'], ['/downloads/', 'Kataloge und Downloads'], ['/', 'Zur Startseite']];
  const chk = flow('fl-check', CHECK.flow);
  return head({ title: 'NextCore Solutions | Wir lösen Probleme in Ihrem Betrieb mit KI', desc: 'NextCore von M. De Luca schaut sich jedes Problem in Ihrem Betrieb an und löst es mit KI: Voice Agents, KI-Automatisierungen, KI-Assistenten, visuelle Systeme (Acuvend), Meeting-KI, CRM, Websites und Individualentwicklung.', canon: '/solutions/', preload: '<link rel="preload" as="image" href="/solutions/img/kino-efh-strasse-640.webp" imagesrcset="/solutions/img/kino-efh-strasse-640.webp 640w, /solutions/img/kino-efh-strasse-960.webp 952w" imagesizes="(min-width:1040px) 260px, 46vw" fetchpriority="high">\n' })
    + header({ small: 'Solutions', links: nav, drawer })
    + `<main id="main">
<div class="wrap">
  <section class="hero" aria-labelledby="h-hero">
    <div class="hero-grid">
      <div>
        <p class="eyebrow label">NextCore Solutions · ${BRAND}</p>
        <h1 id="h-hero" class="h1s">Wir schauen uns jedes Problem in Ihrem Betrieb an und <em>lösen es mit KI</em>.</h1>
        <p class="lede">Sie schildern, wo Zeit, Anfragen oder Geld verloren gehen. Wir sagen Ihnen, welche Lösung passt, und bauen sie: <strong>Voice Agents, KI-Automatisierungen, KI-Assistenten, visuelle Systeme, Meeting-KI, CRM, Websites und Software nach Maß.</strong> Wenn KI nicht die richtige Antwort ist, sagen wir auch das.</p>
        <div class="actions"><a class="btn btn-primary" href="#anfrage">Problem schildern${ARROW}</a><a class="btn btn-quiet" href="/downloads/">Kataloge herunterladen</a></div>
        <p class="hero-note">Nur für Unternehmen. Antwort innerhalb eines Werktags.</p>
      </div>
      <figure class="mosaic" aria-label="Vier der neun Systeme">
        <div class="mo"><img src="/solutions/img/kino-efh-strasse-640.webp" srcset="/solutions/img/kino-efh-strasse-640.webp 640w, /solutions/img/kino-efh-strasse-960.webp 952w" sizes="(min-width:1040px) 260px, 46vw" width="952" height="531" fetchpriority="high" decoding="async" alt="Gerendertes Einfamilienhaus aus einer Kamerafahrt"><span>Visuelle Systeme</span></div>
        <div class="mo"><img src="/solutions/img/demo-automation-anfrage-640.webp" width="640" height="360" decoding="async" alt="Ablauf einer Automation mit KI-Schritt"><span>KI-Automatisierung</span></div>
        <div class="mo"><img src="/solutions/img/plenro-board-720.webp" width="720" height="498" decoding="async" alt="Meeting-Board mit Notizen aus einem Gespräch"><span>Meeting-KI</span></div>
        <div class="mo"><img src="/solutions/img/demo-kundenservice-antwortentwurf-640.webp" width="640" height="360" decoding="async" alt="Antwortentwurf eines KI-Assistenten mit Quelle"><span>KI-Assistent</span></div>
        <figcaption>Bilder aus vier der neun Systeme auf dieser Seite. Alle Firmen und Werte sind Beispieldaten.</figcaption>
      </figure>
    </div>
    <dl class="keyfacts">
      <div><dt class="label">Für wen</dt><dd>Unternehmen jeder Branche</dd></div>
      <div><dt class="label">Start</dt><dd>Problem-Check im Gespräch</dd></div>
      <div><dt class="label">Preis</dt><dd>Auf Anfrage, nach festem Umfang</dd></div>
      <div><dt class="label">Ansprechpartner</dt><dd>Mario De Luca, direkt</dd></div>
    </dl>
  </section>

  <section id="probleme" aria-labelledby="h-pr">
    <div class="sec-head"><p class="label"><b>01</b> Probleme zuerst</p><h2 id="h-pr">Womit Betriebe zu uns kommen.</h2><p class="sub">Die meisten Gespräche beginnen mit einem dieser Sätze. Rechts steht, was wir dagegen bauen. Steht Ihr Satz nicht dabei, ist das kein Hindernis.</p></div>
    <ul class="pa mt">${PROBLEME.map(([q, k, id, a]) => `<li><p class="q"><b>${esc(q)}</b>${esc(k)}</p><p class="a"><b>${esc(a)}</b></p><a class="go tlink" href="#${id}">Ansehen</a></li>`).join('')}</ul>
  </section>

  <section id="leistungen" aria-labelledby="h-le">
    <div class="sec-head"><p class="label"><b>02</b> Leistungen</p><h2 id="h-le">Neun Leistungen, ein Ansprechpartner.</h2><p class="sub">Jede Leistung läuft allein oder zusammen mit den anderen. Unter jeder steht, was sie löst, wie sie arbeitet, was Sie bekommen und womit man anfängt.</p></div>
    <ol class="lines mt">${LEISTUNGEN.map(l => `<li><a href="#${l.id}"><span class="n">${l.nr}</span><span><b>${esc(l.name)}</b><small>${esc(l.loest[0])}</small></span><i aria-hidden="true">→</i></a></li>`).join('')}
      <li class="lc"><a href="#check"><span class="n">+</span><span><b>Problem-Check</b><small>Ihr Problem steht nicht dabei? Hier fängt jedes Projekt an.</small></span><i aria-hidden="true">→</i></a></li></ol>
  </section>
${LEISTUNGEN.map(service).join('\n')}

  <section id="ergebnisse" aria-labelledby="h-er">
    <div class="sec-head"><p class="label"><b>03</b> Belege</p><h2 id="h-er">${esc(ERGEBNISSE.titel)}</h2><p class="sub">${esc(ERGEBNISSE.lead)}</p></div>
    <ul class="erg mt">${ERGEBNISSE.liste.map(e => `<li id="erg-${e.id}"><p class="label">${esc(e.label)}</p><h3>${esc(e.titel)}</h3><p>${esc(e.text)}</p>
      <div class="erg-kz">${e.kz.map(([l, a, b]) => `<div><span class="label">${esc(l)}</span><span class="v">${a ? `<span class="nw">${esc(a)} <small>&rarr;</small></span> ` : ''}<em class="nw">${esc(b)}</em></span></div>`).join('')}</div>
      <p class="src"><b>Quelle:</b> ${esc(e.quelle)}. Keine Zusage. <a class="tlink" href="${e.link}">${esc(e.linkT)}</a></p></li>`).join('')}</ul>
    <p class="src mt">${esc(ERGEBNISSE.grenze)}</p>
  </section>

  <section id="check" class="print-break" aria-labelledby="h-ch">
    <div class="sec-head"><p class="label"><b>04</b> Problem-Check</p><h2 id="h-ch">${esc(CHECK.title)}</h2><p class="sub">${esc(CHECK.lead)}</p></div>
    <figure class="dia" data-reveal>${chk.d}${chk.m}<figcaption>Die Lösungsskizze ist der Entscheidungspunkt: Erst danach entscheiden Sie, ob gebaut wird.</figcaption></figure>
    <ol class="track mt">${CHECK.schritte.map(([b, t], i) => `<li${i === 1 ? ' class="you"' : ''}><b>${esc(b)}</b><small>${esc(t)}</small></li>`).join('')}</ol>
  </section>

  <section id="downloads" aria-labelledby="h-dl">
    <div class="sec-head"><p class="label"><b>05</b> Zum Verschicken</p><h2 id="h-dl">Kataloge, Links und Medien.</h2><p class="sub">Alles als PDF, mit klickbaren Links. Zum Weiterleiten an Kollegen oder als Anhang an eine Mail.</p></div>
    <ul class="dls mt">${DOWNLOADS.slice(0, 4).map(d => `<li><a href="/downloads/${d.file}" download><span class="ft">PDF</span><span><b>${esc(d.t)}</b><small>${esc(d.d)}</small></span><i aria-hidden="true">↓</i></a></li>`).join('')}</ul>
    <p class="mt"><a class="tlink" href="/downloads/">Alle Downloads, Links und Videos</a></p>
  </section>

  <section id="faq" aria-labelledby="h-fq">
    <div class="sec-head"><p class="label"><b>06</b> Fragen</p><h2 id="h-fq">Bevor Sie fragen.</h2></div>
    <div class="faq">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}<i aria-hidden="true"></i></summary><div class="fa"><p>${esc(a)}</p></div></details>`).join('')}</div>
  </section>

  <section id="anfrage" aria-labelledby="h-an">
    <div class="cpanel">
      <div>
        <div class="sec-head"><p class="label"><b>07</b> Problem-Check</p><h2 id="h-an">Schildern Sie uns Ihr Problem.</h2><p class="sub">Eine grobe Beschreibung reicht. Wir sagen Ihnen, welche Lösung passt oder ob keine passt.</p></div>
        <ol class="next"><li>Antwort innerhalb eines Werktags</li><li>Ein Analyse-Gespräch von etwa 30 Minuten, ohne Präsentation</li><li>Eine schriftliche Lösungsskizze mit Preis oder ein ehrliches Nein</li></ol>
        <div class="direct"><p class="label">Oder direkt</p><a class="big-mail" href="mailto:${MAIL}?subject=Problem-Check">${MAIL}</a></div>
      </div>
      <form class="cform" id="cform" novalidate>
        <div class="frow">
          <label class="fld"><span>Name</span><input name="name" autocomplete="name" required></label>
          <label class="fld"><span>Unternehmen</span><input name="company" autocomplete="organization" required></label>
        </div>
        <label class="fld"><span>Geschäftliche E-Mail</span><input name="email" type="email" autocomplete="email" required></label>
        <label class="fld"><span>Worum geht es?</span>
          <select name="thema" id="thema"><option value="">Noch offen, bitte beraten</option>${LEISTUNGEN.map(l => `<option>${esc(l.thema)}</option>`).join('')}</select>
        </label>
        <label class="fld"><span>Welches Problem soll gelöst werden?</span><textarea name="process" required placeholder="z. B. Tagsüber gehen Anrufe verloren, weil alle beim Kunden sind."></textarea></label>
        <label class="hp" aria-hidden="true">Fax<input name="_fax" tabindex="-1" autocomplete="off"></label>
        <label class="chk"><input type="checkbox" name="consent" required><span>Ich bin damit einverstanden, dass NextCore die obigen Angaben zur Beantwortung meiner Anfrage verwendet. Siehe <a href="/privacy/">Datenschutzerklärung</a>.</span></label>
        <div class="fsend"><button class="btn btn-primary" type="submit" id="fsubmit">Anfrage senden</button><p class="fnote" id="fnote" role="status" aria-live="polite"></p></div>
      </form>
    </div>
  </section>

${footer()}</div>
</main>
` + script({ form: true, ref: 'solutions' });
}

// ─────────────── /downloads/ ───────────────
function downloads() {
  const vids = LINKS.videos;
  return head({ title: 'Downloads | NextCore von M. De Luca', desc: 'Kataloge von NextCore als PDF zum Verschicken: Solutions-Gesamtkatalog, Acuvend, Voice Agents und KI-Automatisierung, NextCore auf einen Blick, Links und Medien.', canon: '/downloads/' })
    + header({ small: 'Downloads', links: [['#kataloge', 'Kataloge'], ['#links', 'Links'], ['#videos', 'Videos'], ['/solutions/', 'Solutions']], drawer: [['#kataloge', 'Kataloge'], ['#links', 'Links und Medien'], ['#videos', 'Videos'], ['/solutions/', 'NextCore Solutions'], ['/', 'Zur Startseite']], cta: ['/solutions/#anfrage', 'Problem schildern'] })
    + `<main id="main">
<div class="wrap">
  <section class="hero hero-s" aria-labelledby="h-hero">
    <p class="eyebrow label">Downloads · ${BRAND}</p>
    <h1 id="h-hero" class="h1s">Alles zum <em>Verschicken</em>.</h1>
    <p class="lede">Kataloge als PDF im A4-Format, mit Seitenzahlen und klickbaren Links. Dazu eine Linkliste und kurze Videos. Alle Dateien dürfen Sie frei weiterleiten.</p>
  </section>
  <section id="kataloge" aria-labelledby="h-k">
    <div class="sec-head"><p class="label"><b>01</b> Kataloge</p><h2 id="h-k">PDF-Kataloge</h2></div>
    <ul class="dlt mt">${DOWNLOADS.map(d => `<li><div><b>${esc(d.t)}</b><p>${esc(d.d)}</p><p class="for">${esc(d.fuer)}</p></div><a class="btn btn-quiet" href="/downloads/${d.file}" download aria-label="${esc(d.t)} herunterladen, PDF, ${exists('downloads/' + d.file) ? kb('downloads/' + d.file) : ''}">PDF · ${exists('downloads/' + d.file) ? kb('downloads/' + d.file) : '–'}</a></li>`).join('')}
      ${exists('katalog/nextcore-katalog.pdf') ? `<li><div><b>Leistungskatalog mit Bildern</b><p>Der ausführliche Katalog mit Bildern aus den echten Systemen.</p><p class="for">Für alle, die tief einsteigen wollen.</p></div><a class="btn btn-quiet" href="/katalog/nextcore-katalog.pdf" download aria-label="Leistungskatalog herunterladen, PDF">PDF · ${kb('katalog/nextcore-katalog.pdf')}</a></li>` : ''}</ul>
  </section>
  <section id="links" aria-labelledby="h-l">
    <div class="sec-head"><p class="label"><b>02</b> Links und Medien</p><h2 id="h-l">Websites, Videos, Interviews</h2><p class="sub">Eine Liste aller öffentlichen Seiten und Medien, als Seite, PDF oder Textdatei.</p></div>
    <div class="actions"><a class="btn btn-primary" href="/downloads/links/">Links ansehen${ARROW}</a><a class="btn btn-quiet" href="/downloads/nextcore-links-medien.pdf" download>Als PDF</a><a class="btn btn-quiet" href="/downloads/nextcore-links-medien.md" download>Als Textdatei (.md)</a></div>
  </section>
  <section id="videos" aria-labelledby="h-v">
    <div class="sec-head"><p class="label"><b>03</b> Videos</p><h2 id="h-v">Kurze Vorschauen</h2><p class="sub">Bildschirmaufnahmen aus Vorlagen mit Beispielinhalten, ohne Ton. MP4, H.264, frei zum Weiterleiten.</p></div>
    <ul class="vids mt">${vids.map(([t, u, d, s]) => `<li><div class="shot vid"><video src="/downloads/medien/${s}.mp4" poster="/solutions/img/demo-${s}-640.webp" muted loop playsinline preload="none" controls width="1280" height="720" aria-label="${esc(t)}"></video></div><b>${esc(t)}</b><p>${esc(d)}</p><a class="tlink" href="/downloads/medien/${s}.mp4" download>MP4 herunterladen (${kb('downloads/medien/' + s + '.mp4')})</a></li>`).join('')}</ul>
  </section>
${footer()}</div>
</main>
` + script();
}

// ─────────────── /downloads/links/ + .md ───────────────
function linksPage() {
  const row = ([t, u, d]) => `<li><a href="${u}"><b>${esc(t)}</b><span class="u">${esc(u.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</span></a><p>${esc(d)}</p></li>`;
  return head({ title: 'Links und Medien | NextCore von M. De Luca', desc: 'Öffentliche Seiten, Produkte, Kundenprojekte, Videos und Downloads von NextCore von M. De Luca.', canon: '/downloads/links/' })
    + header({ small: 'Links', links: [['#seiten', 'NextCore'], ['#web', 'Websites'], ['#videos', 'Videos'], ['#interviews', 'Interviews'], ['/downloads/', 'Downloads']], drawer: [['#seiten', 'NextCore'], ['#web', 'Websites'], ['#videos', 'Videos'], ['#interviews', 'Interviews'], ['/downloads/', 'Downloads'], ['/', 'Zur Startseite']], cta: ['/solutions/#anfrage', 'Problem schildern'] })
    + `<main id="main">
<div class="wrap">
  <section class="hero hero-s" aria-labelledby="h-hero">
    <p class="eyebrow label">Links und Medien · ${BRAND}</p>
    <h1 id="h-hero" class="h1s">Selbst <em>nachsehen</em>.</h1>
    <p class="lede">Alle öffentlichen Seiten, Produkte, Kundenprojekte und Videos an einem Ort. Auch als <a class="tlink" href="/downloads/nextcore-links-medien.pdf" download>PDF</a> oder <a class="tlink" href="/downloads/nextcore-links-medien.md" download>Textdatei</a>.</p>
  </section>
  <section id="seiten" aria-labelledby="h-s"><div class="sec-head"><p class="label"><b>01</b> NextCore</p><h2 id="h-s">Seiten von NextCore</h2></div><ul class="lk mt">${LINKS.nextcore.map(row).join('')}</ul></section>
  <section id="web" aria-labelledby="h-w"><div class="sec-head"><p class="label"><b>02</b> Websites</p><h2 id="h-w">Produkte und Kundenprojekte</h2></div><ul class="lk mt">${LINKS.web.map(row).join('')}</ul></section>
  <section id="videos" aria-labelledby="h-v"><div class="sec-head"><p class="label"><b>03</b> Videos</p><h2 id="h-v">Videos</h2><p class="sub">Kurze Bildschirmaufnahmen aus Vorlagen mit Beispielinhalten, ohne Ton.</p></div><ul class="lk mt">${LINKS.videos.map(row).join('')}</ul></section>
  <section id="interviews" aria-labelledby="h-i"><div class="sec-head"><p class="label"><b>04</b> Interviews</p><h2 id="h-i">Interviews folgen</h2><p class="sub">Öffentliche Interviews und Gespräche stellen wir hier ein, sobald sie erschienen sind.</p></div></section>
  <section id="dl" aria-labelledby="h-d"><div class="sec-head"><p class="label"><b>05</b> Downloads</p><h2 id="h-d">Kataloge als PDF</h2></div><ul class="lk mt">${DOWNLOADS.filter(d => !d.file.includes('links')).map(d => row([d.t, `${SITE}/downloads/${d.file}`, d.d])).join('')}</ul></section>
${footer()}</div>
</main>
` + script();
}

function linksMd() {
  const r = ([t, u, d]) => `- **${t}**: ${u}  \n  ${d}`;
  return `# Links und Medien · ${BRAND}

Stand: ${STAND}. Kontakt: ${MAIL}

## Seiten von NextCore

${LINKS.nextcore.map(r).join('\n')}

## Produkte und Kundenprojekte

${LINKS.web.map(r).join('\n')}

## Videos

${LINKS.videos.map(r).join('\n')}

## Interviews

Interviews folgen. Öffentliche Interviews und Gespräche stellen wir hier ein, sobald sie erschienen sind.

## Kataloge als PDF

${DOWNLOADS.filter(d => !d.file.includes('links')).map(d => r([d.t, `${SITE}/downloads/${d.file}`, d.d])).join('\n')}
`;
}

fs.mkdirSync(path.join(ROOT, 'downloads/links'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'solutions/index.html'), solutions());
fs.writeFileSync(path.join(ROOT, 'downloads/index.html'), downloads());
fs.writeFileSync(path.join(ROOT, 'downloads/links/index.html'), linksPage());
fs.writeFileSync(path.join(ROOT, 'downloads/nextcore-links-medien.md'), linksMd());
console.log('written: solutions/index.html, downloads/index.html, downloads/links/index.html, downloads/nextcore-links-medien.md');
