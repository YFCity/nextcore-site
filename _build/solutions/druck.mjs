// Builds the print documents (HTML) for the sendable PDFs into _build/solutions/druck/.
//   node _build/solutions/druck.mjs && ~/Claude/playwright/run.sh <abs>/_build/solutions/pdf.mjs
// Every link is absolute (https://nextcore-technologies.com/...), so it works in the PDF.
import fs from 'node:fs';
import path from 'node:path';
import { SITE, MAIL, BRAND, STAND, CASE, ERGEBNISSE, PROBLEME, LEISTUNGEN, CHECK, FAQ, DOWNLOADS, LINKS } from './inhalt.mjs';
import { flow } from './diagramm.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(HERE, 'druck');
fs.mkdirSync(OUT, { recursive: true });
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const IMG = '../../../solutions/img/';
const short = u => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
const L = (u, t) => `<a href="${u}">${esc(t || short(u))}</a>`;
const MARK = '<svg class="mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6" fill="#1D1A17"/><circle cx="12" cy="12" r="6.6" stroke="#D97757" stroke-opacity=".55" stroke-width="1.2"/><circle cx="12" cy="12" r="2.7" fill="#D97757"/></svg>';
const ACU_LOGO = fs.readFileSync(path.join(HERE, 'assets/acuvend-logo.svg'), 'utf8').replace('<svg ', '<svg class="acu-logo" role="img" aria-label="Acuvend" ');

// ───────── shared print CSS (NextCore skin) ─────────
const BASE = `
@font-face{font-family:'Archivo';font-weight:100 900;font-stretch:62% 125%;src:url(../../../fonts/archivo-latin.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Archivo';font-weight:100 900;font-stretch:62% 125%;src:url(../../../fonts/archivo-latin-ext.woff2) format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+20A0-20AB,U+20AD-20C4,U+2C60-2C7F,U+A720-A7FF}
:root{--paper:#fff;--paper-2:#F6F3EE;--ink:#1D1A17;--ink-2:#3F3934;--ink-3:#5E574F;--line:#DDD5CA;--line-2:#C9BFB2;--clay:#D97757;--clay-ink:#A44A2B;--clay-tint:#F7E9E1;--warn-bg:#FBF1DC;--warn-ink:#6E4B12;--font:"Archivo","Helvetica Neue",Helvetica,Arial,sans-serif;--head:var(--font)}
*{box-sizing:border-box}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font:400 9.6pt/1.45 var(--font);color:var(--ink);background:#fff;font-kerning:normal;hyphens:auto}
h1,h2,h3,h4,p,ul,ol,figure{margin:0;padding:0}
ul,ol{list-style:none}
a{hyphens:none;-webkit-hyphens:none;overflow-wrap:anywhere;color:var(--clay-ink);text-decoration:none;border-bottom:.6pt solid color-mix(in srgb,var(--clay-ink) 45%,transparent)}
img{display:block;max-width:100%}
.page{break-after:page;position:relative;min-height:0}
.page:last-child{break-after:auto}
.label{font-size:7.5pt;font-weight:680;font-stretch:80%;letter-spacing:.09em;text-transform:uppercase;color:var(--ink-3)}
.label b{color:var(--clay-ink);font-weight:750;margin-right:6pt}
h1{font-family:var(--head);font-size:34pt;font-weight:660;font-stretch:110%;line-height:1.02;letter-spacing:-.03em;hyphens:manual}
h1 em,h2 em{font-style:normal;color:var(--clay-ink)}
h2{font-family:var(--head);font-size:21pt;font-weight:650;font-stretch:108%;line-height:1.08;letter-spacing:-.025em;margin-top:6pt;hyphens:manual}
h3{font-family:var(--head);font-size:12pt;font-weight:640;font-stretch:104%;line-height:1.25;letter-spacing:-.01em}
.lede{font-size:10.6pt;line-height:1.45;color:var(--ink-2);margin-top:7pt;max-width:160mm}
.lede strong{color:var(--ink);font-weight:620}
.mt{margin-top:10pt}.mt2{margin-top:15pt}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:14pt}
.cols.c73{grid-template-columns:7fr 5fr}
.does li{position:relative;padding:3.5pt 0 3.5pt 13pt;border-bottom:.6pt solid var(--line);color:var(--ink-2)}
.does li:first-child{border-top:.8pt solid var(--ink)}
.does li::before{content:"";position:absolute;left:0;top:8pt;width:6pt;height:6pt;border-radius:1.5pt;background:var(--clay)}
.box{border:.8pt solid var(--line-2);border-radius:8pt;padding:10pt 12pt;background:var(--paper-2)}
.box .label{margin-bottom:4pt}
.box.acc{background:var(--clay-tint);border-color:var(--clay)}
.tbl{width:100%;border-collapse:collapse}
.tbl th,.tbl td{text-align:left;vertical-align:top;padding:3.5pt 8pt 3.5pt 0;border-bottom:.6pt solid var(--line)}
.tbl thead th{font-size:7.5pt;font-weight:680;font-stretch:80%;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3);border-bottom:.8pt solid var(--ink)}
.tbl tbody th{font-weight:620;color:var(--ink);width:34%}
.tbl td{color:var(--ink-2)}
.dia{border:.6pt solid var(--line);border-radius:8pt;padding:6pt 10pt 4pt}
.dia svg{display:block;width:100%;height:auto}
.dia .d-m{display:none}
.dia figcaption{font-size:8pt;color:var(--ink-3);margin-top:4pt}
.dia text{font-family:var(--font)}
.dn{fill:#fff;stroke:var(--ink);stroke-width:1}
.dn-f{fill:var(--clay-tint);stroke:var(--clay);stroke-width:1.2}
.dmask{fill:#fff}
.dt{fill:var(--ink);font-size:15px;font-weight:620;font-stretch:100%}
.ds{fill:var(--ink-3);font-size:13px}
.dk{fill:var(--clay-ink);font-size:12px;font-weight:700;letter-spacing:.08em}
.dl{stroke:var(--ink-3);stroke-width:1.2;fill:none}
.dl-a{stroke:var(--clay);stroke-width:1.6;fill:none}
.ah{fill:var(--ink-3)}.ah-a{fill:var(--clay)}
.dleg{stroke:var(--line);stroke-width:.8}
.shot{border:.6pt solid var(--line-2);border-radius:6pt;overflow:hidden;background:#fff}
.cap{font-size:7.8pt;color:var(--ink-3);margin-top:4pt;line-height:1.4}
.ex{display:inline-block;background:var(--warn-bg);color:var(--warn-ink);border-radius:3pt;padding:0 4pt;font-weight:650;font-size:7.5pt;margin-right:4pt}
.honest{border-left:2.4pt solid var(--clay);background:var(--paper-2);border-radius:0 6pt 6pt 0;padding:8pt 12pt}
.honest .label{margin-bottom:3pt}
.honest li{position:relative;padding:2pt 0 2pt 10pt;color:var(--ink-2);font-size:9pt}
.honest li::before{content:"";position:absolute;left:0;top:8.5pt;width:5pt;height:.9pt;background:var(--ink-3)}
.honest p{color:var(--ink-2);font-size:9pt}
.deliv{border-top:.8pt solid var(--ink)}
.deliv li{display:grid;grid-template-columns:38mm 1fr;gap:8pt;padding:3pt 0;border-bottom:.6pt solid var(--line)}
.deliv b{font-weight:620}
.deliv span{color:var(--ink-2);font-size:9.2pt}
.more{font-size:8.5pt;color:var(--ink-3);margin-top:10pt}
.stats{display:grid;grid-template-columns:1fr 1fr;gap:10pt}
.stat{background:#fff;border:.8pt solid var(--line-2);border-radius:6pt;padding:9pt 11pt}
.stat .v{display:block;font-family:var(--head);font-size:26pt;font-weight:680;font-stretch:108%;letter-spacing:-.03em;line-height:1.05;margin-top:3pt}
.stat .v em{font-style:normal;color:var(--clay-ink)}
.stat .v small{font-size:.5em;color:var(--ink-3)}
.stat p{font-size:8.6pt;color:var(--ink-2);margin-top:4pt}
.src{font-size:8.5pt;color:var(--ink-2);margin-top:8pt}
.brand{display:flex;align-items:center;gap:7pt;font-weight:720;font-stretch:112%;font-size:13pt;letter-spacing:-.02em}
.brand .mark{width:18pt;height:18pt}
.brand span{color:var(--clay-ink)}
.brand small{font-size:9pt;font-weight:500;color:var(--ink-3);font-stretch:100%;letter-spacing:0;margin-left:3pt}
.cover{display:flex;flex-direction:column;height:258mm;overflow:hidden}
.cover .grow{flex:1}
.kf{display:grid;grid-template-columns:repeat(4,1fr);border-top:.8pt solid var(--ink);margin-top:16pt}
.kf div{padding:8pt 8pt 0 0}
.kf div+div{padding-left:8pt;border-left:.6pt solid var(--line)}
.kf dd{margin:4pt 0 0;font-weight:600;font-size:10pt}
.kf dt{margin:0}
.mos{display:grid;grid-template-columns:1fr 1fr;gap:6pt}
.mos div{position:relative;border-radius:6pt;overflow:hidden;border:.6pt solid var(--line-2);aspect-ratio:16/9;background:#111}
.mos img{width:100%;height:100%;object-fit:cover}
.mos span{position:absolute;left:6pt;bottom:6pt;background:rgba(255,255,255,.92);border-radius:99pt;padding:2pt 7pt;font-size:7.5pt;font-weight:650;color:var(--ink)}
.foot-c{display:flex;justify-content:space-between;align-items:flex-end;border-top:.6pt solid var(--line);padding-top:8pt;font-size:8.5pt;color:var(--ink-3)}
.track{display:grid;grid-template-columns:repeat(4,1fr);border:.8pt solid var(--line-2);border-radius:8pt;overflow:hidden}
.track li{padding:9pt 10pt;border-right:.6pt solid var(--line);counter-increment:t}
.track li:last-child{border-right:0}
.track{counter-reset:t}
.track li::before{content:counter(t);display:grid;place-items:center;width:15pt;height:15pt;border-radius:50%;border:.8pt solid var(--ink);font-size:7.5pt;font-weight:700;margin-bottom:5pt}
.track li.you{background:var(--clay-tint)}
.track li.you::before{background:var(--clay);border-color:var(--clay);color:#1D1A17}
.track b{display:block;font-weight:630}
.track small{display:block;color:var(--ink-2);font-size:8.6pt;margin-top:3pt;line-height:1.4}
.faq dt{font-weight:630;padding-top:7pt;border-top:.6pt solid var(--line);margin-top:7pt}
.faq dd{margin:3pt 0 0;color:var(--ink-2);font-size:9.3pt}
.cta{background:#1B1815;color:#F3EEE8;border-radius:10pt;padding:16pt 18pt}
.cta .label{color:#B9AFA4}
.cta h2{color:#F3EEE8;margin-top:4pt}
.cta p{color:#D9D0C6;margin-top:6pt}
.cta a{color:#F3EEE8;border-bottom-color:var(--clay)}
.cta ol{margin-top:10pt;counter-reset:n}
.cta ol li{counter-increment:n;display:grid;grid-template-columns:18pt 1fr;gap:6pt;padding:4pt 0;border-top:.6pt solid #3A342E;color:#F3EEE8}
.cta ol li::before{content:counter(n);display:grid;place-items:center;width:14pt;height:14pt;border-radius:50%;border:.8pt solid var(--clay);color:var(--clay);font-size:7.5pt;font-weight:700}
.biglink{font-size:13pt;font-weight:620}
.toc li{display:grid;grid-template-columns:16pt 1fr auto;gap:6pt;padding:4pt 0;border-bottom:.6pt solid var(--line)}
.toc li .n{color:var(--clay-ink);font-weight:700;font-size:8.5pt;padding-top:1pt}
.toc li .p{color:var(--ink-3);font-size:9pt}
.erg2{border:.6pt solid var(--line-2);border-radius:8pt;padding:8pt 10pt;break-inside:avoid}
.erg2 .g{display:grid;grid-template-columns:1fr 1fr;gap:10pt;margin-top:5pt}
.erg2 .g>div{border-top:.6pt solid var(--line);padding-top:5pt}
.erg2 .k{font-size:7pt;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3)}
.erg2 .v{font-size:12.5pt;font-weight:680;letter-spacing:-.01em;line-height:1.2;margin-top:2pt}
.erg2 .v em{font-style:normal;color:var(--clay-ink)}
.erg2 .s{font-size:7.8pt;color:var(--ink-3);margin-top:2pt;line-height:1.35}
`;

function doc({ title, css = '', body, size = 'A4' }) {
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>@page{size:${size}}${BASE}${css}</style></head><body>${body}</body></html>`;
}

function dia(id, f, cap) {
  const { d } = flow(id, f);
  return `<figure class="dia">${d}${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
}

// ───────── service page (Gesamtkatalog) ─────────
function servicePrintMedia(l) {
  const vid = l.video ? `<figure><div class="shot"><img src="${IMG}demo-${l.video.src}-1200.webp" alt=""></div><p class="cap"><span class="ex">Beispieldaten</span>Standbild aus der Vorschau. Video: ${L(`${SITE}/downloads/medien/${l.video.src}.mp4`, 'als MP4 ansehen')}</p></figure>` : '';
  switch (l.id) {
    case 'voice': return `<div class="honest mt"><p class="label">${esc(l.heute.label)}</p><ul>${l.heute.li.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p style="margin-top:4pt;color:var(--ink)"><b>Ehrlich gesagt:</b> ${esc(l.heute.ehrlich)}</p></div>`;
    case 'automation': return `<div class="cols mt">${vid}<table class="tbl"><thead><tr><th>Beispiel</th><th>Was passiert</th></tr></thead><tbody>${l.beispiele.slice(0, 4).map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div>`;
    case 'assistent': return `<div class="cols mt">${vid}<table class="tbl"><thead><tr><th>Variante</th><th>Wofür</th></tr></thead><tbody>${l.varianten.map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div>`;
    case 'visuell': return `<div class="box acc mt"><p class="label">Ergebnis aus einem Projekt · Solar-Kampagne</p><p style="font-weight:560">${esc(CASE.text)}</p><div class="stats mt"><div class="stat"><span class="label">Antwortquote</span><span class="v">${CASE.vorher} <small>→</small> <em>${CASE.nachher}</em></span><p>${esc(CASE.antwort)}</p></div><div class="stat"><span class="label">Umsatz im Projekt</span><span class="v"><em>${CASE.umsatz}</em></span><p>${esc(CASE.umsatzText)}</p></div></div><p class="src"><b>Quelle:</b> ${esc(CASE.quelle)}. ${esc(CASE.grenze)}</p></div>`;
    case 'meeting': return `<figure class="mt"><div class="shot"><img src="${IMG}plenro-board-1400.webp" alt="" style="max-height:56mm;width:100%;object-fit:cover;object-position:top"></div><p class="cap"><span class="ex">Beispieldaten</span>Board links, Pitch-Zahlen am Pult rechts. Werte aus einer Vorschau-Firma. Vorführung im Gespräch.</p></figure>`;
    case 'content': return `<div class="mt" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6pt">${['hoodie', 'shirt', 'cap', 'tasse'].map(n => `<div class="shot"><img src="${IMG}merch-${n}-640.webp" alt="" style="aspect-ratio:4/4.4;object-fit:cover"></div>`).join('')}</div><p class="cap">Renderings mit dem Logo des erfundenen Beispielbetriebs „Tischlerei Brandt“. ${esc(l.ehrlich)}</p>`;
    case 'individual': return `<table class="tbl mt"><thead><tr><th>Feld</th><th>Beispiele</th></tr></thead><tbody>${l.felder.map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`;
    default: return l.ehrlich ? `<div class="honest mt"><p class="label">Hinweis</p><p>${esc(l.ehrlich)}</p></div>` : '';
  }
}

function servicePage(l, pfx) {
  return `<section class="page">
  <p class="label"><b>${l.nr}</b>${esc(l.name)}</p>
  <h2>${esc(l.title)}</h2>
  <p class="lede">${esc(l.lead)}</p>
  <div class="cols c73 mt"><div><p class="label" style="margin-bottom:4pt">Was es löst</p><ul class="does">${l.loest.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
  <div class="box"><p class="label">Typischer erster Schritt</p><p>${esc(l.erster)}</p></div></div>
  <div class="mt">${dia(pfx + l.id, l.flow, l.flowCap)}</div>
  ${servicePrintMedia(l)}
  <div class="mt"><p class="label" style="margin-bottom:4pt">Was Sie bekommen</p><ul class="deliv">${l.bekommen.map(([b, t]) => `<li><b>${esc(b)}</b><span>${esc(t)}</span></li>`).join('')}</ul></div>
  <p class="more">Online: ${L(`${SITE}/solutions/#${l.id}`)} · Anfrage: ${L(`mailto:${MAIL}?subject=${encodeURIComponent('Anfrage: ' + l.name)}`, MAIL)}</p>
</section>`;
}

// Ergebnisse aus Projekten: compact block for every sendable PDF
function ergBlock(note = ERGEBNISSE.grenze) {
  const kz = e => e.kz.map(([l, a, b]) => `${esc(l)} ${a ? `${esc(a)} → ` : ''}<em>${esc(b)}</em>`).join(' · ');
  return `<div class="erg2"><p class="label">${esc(ERGEBNISSE.titel)}</p><div class="g">${ERGEBNISSE.liste.map(e => `<div><p class="k">${esc(e.label)}</p><p class="v">${kz(e)}</p><p class="s">Quelle: ${esc(e.quelle)}. Keine Zusage. ${L(SITE + e.link, e.linkT)}</p></div>`).join('')}</div><p class="s" style="margin-top:5pt">${esc(note)}</p></div>`;
}
function ctaBlock(h = 'Schildern Sie uns Ihr Problem.') {
  return `<div class="cta"><p class="label">Problem-Check</p><h2>${esc(h)}</h2><p>Eine grobe Beschreibung reicht. Wir sagen Ihnen, welche Lösung passt oder ob keine passt.</p>
  <ol><li>Antwort innerhalb eines Werktags</li><li>Ein Analyse-Gespräch von etwa 30 Minuten, ohne Präsentation</li><li>Eine schriftliche Lösungsskizze mit Preis oder ein ehrliches Nein</li></ol>
  <p style="margin-top:12pt" class="biglink">${L(`mailto:${MAIL}?subject=Problem-Check`, MAIL)}</p>
  <p>Online-Formular: ${L(`${SITE}/solutions/#anfrage`)}</p></div>`;
}

// ───────── (a) Gesamtkatalog ─────────
function gesamt() {
  const first = 3; // services start on page 3, one page each
  const pageOf = id => { const i = LEISTUNGEN.findIndex(l => l.id === id); return i >= 0 ? first + i : first + LEISTUNGEN.length; };
  const cover = `<section class="page cover">
  <div class="brand">${MARK}<b>Next<span>Core</span></b><small>Solutions · Gesamtkatalog</small></div>
  <div style="margin-top:22mm"><p class="label">NextCore Solutions · ${BRAND}</p>
  <h1 style="margin-top:8pt;max-width:165mm">Wir schauen uns jedes Problem in Ihrem Betrieb an und <em>lösen es mit KI</em>.</h1>
  <p class="lede">Sie schildern, wo Zeit, Anfragen oder Geld verloren gehen. Wir sagen Ihnen, welche Lösung passt, und bauen sie: <strong>Voice Agents, KI-Automatisierungen, KI-Assistenten, visuelle Systeme, Meeting-KI, CRM, Websites und Software nach Maß.</strong> Wenn KI nicht die richtige Antwort ist, sagen wir auch das.</p>
  <dl class="kf"><div><dt class="label">Für wen</dt><dd>Unternehmen jeder Branche</dd></div><div><dt class="label">Start</dt><dd>Problem-Check im Gespräch</dd></div><div><dt class="label">Preis</dt><dd>Auf Anfrage, nach festem Umfang</dd></div><div><dt class="label">Ansprechpartner</dt><dd>Mario De Luca, direkt</dd></div></dl></div>
  <div class="mos mt2"><div><img src="${IMG}kino-efh-strasse-960.webp" alt=""><span>Visuelle Systeme</span></div><div><img src="${IMG}demo-automation-anfrage-1200.webp" alt=""><span>KI-Automatisierung</span></div><div><img src="${IMG}plenro-board-1400.webp" alt="" style="object-position:top left"><span>Meeting-KI</span></div><div><img src="${IMG}demo-kundenservice-antwortentwurf-1200.webp" alt=""><span>KI-Assistent</span></div></div>
  <p class="cap">Bilder aus vier der neun Systeme. Alle Firmen und Werte sind Beispieldaten.</p>
  <div class="grow"></div>
  <div class="foot-c"><span>${L(SITE + '/solutions/', 'nextcore-technologies.com/solutions')} · ${L('mailto:' + MAIL, MAIL)}</span><span>Stand: ${STAND}</span></div>
</section>`;
  const toc = `<section class="page">
  <p class="label"><b>00</b>Übersicht</p><h2>Womit Betriebe zu uns kommen.</h2>
  <p class="lede">Die meisten Gespräche beginnen mit einem dieser Sätze. Rechts steht, was wir dagegen bauen, und auf welcher Seite es beschrieben ist.</p>
  <table class="tbl mt"><thead><tr><th>Das Problem</th><th>Die Lösung</th><th style="text-align:right">Seite</th></tr></thead><tbody>
  ${PROBLEME.map(([q, k, id, a]) => `<tr><th style="width:52%">${esc(q)}<br><span style="font-weight:400;color:var(--ink-3);font-size:8.4pt">${esc(k)}</span></th><td style="color:var(--ink);font-weight:560">${esc(a)}</td><td style="text-align:right">${pageOf(id === 'check' ? 'individual' : id)}</td></tr>`).join('')}
  </tbody></table>
  <div class="cols mt2"><div><p class="label" style="margin-bottom:4pt">Inhalt</p><ul class="toc">${LEISTUNGEN.map(l => `<li><span class="n">${l.nr}</span><span>${esc(l.name)}</span><span class="p">${pageOf(l.id)}</span></li>`).join('')}<li><span class="n">+</span><span>Problem-Check</span><span class="p">${first + LEISTUNGEN.length}</span></li><li><span class="n">?</span><span>Fragen und Kontakt</span><span class="p">${first + LEISTUNGEN.length + 1}</span></li></ul></div>
  <div class="box"><p class="label">So lesen Sie diesen Katalog</p><p>Jede Leistung hat eine Seite: was sie löst, wie sie arbeitet (als Ablauf), was Sie bekommen und womit man anfängt. Orange markiert im Ablauf den Schritt, den das System übernimmt.</p><p style="margin-top:6pt">Alle Bilder stammen aus Systemen, die es gibt. Wo Beispieldaten zu sehen sind, steht es daneben. Preise gibt es auf Anfrage, nach festem Umfang.</p></div></div>
</section>`;
  const check = `<section class="page"><p class="label"><b>+</b>Problem-Check</p><h2>${esc(CHECK.title)}</h2><p class="lede">${esc(CHECK.lead)}</p>
  <div class="mt">${dia('pg-check', CHECK.flow, 'Die Lösungsskizze ist der Entscheidungspunkt: Erst danach entscheiden Sie, ob gebaut wird.')}</div>
  <ol class="track mt">${CHECK.schritte.map(([b, t], i) => `<li${i === 1 ? ' class="you"' : ''}><b>${esc(b)}</b><small>${esc(t)}</small></li>`).join('')}</ol>
  <div class="cols mt2"><div><p class="label" style="margin-bottom:4pt">Was Sie in jedem Fall bekommen</p><ul class="deliv"><li><b>Vor dem Start</b><span>Schriftlicher Umfang mit Preis. Was gebaut wird, was nicht, woran es gemessen wird.</span></li><li><b>Grenzen</b><span>Schriftlich: was das System allein darf und wo es Sie fragt.</span></li><li><b>Übergabe</b><span>Dokumentation, damit Sie es selbst weiterbetreiben können.</span></li><li><b>Ansprechpartner</b><span>Mario De Luca. Kein Ticket-System, keine wechselnden Projektleiter.</span></li></ul></div>
  <div class="box acc"><p class="label">Typische Dauer</p><p>Nach dem Analyse-Gespräch (etwa 30 Minuten) bekommen Sie die Lösungsskizze in der Regel innerhalb einer Woche. Ein erster Pilot ist meist zwei bis vier Wochen danach möglich. Den ersten Abschnitt schneiden wir bewusst klein.</p></div></div>
  <div class="mt2">${ergBlock()}</div>
</section>`;
  const last = `<section class="page"><p class="label"><b>?</b>Fragen</p><h2>Bevor Sie fragen.</h2>
  <dl class="faq mt">${FAQ.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join('')}</dl>
  <div class="mt2">${ctaBlock()}</div>
  <p class="more">Weitere Kataloge, Links und Videos: ${L(SITE + '/downloads/')} · ${BRAND}. Leistungen ausschließlich für Unternehmen. Alle Firmen in Screenshots und Renderings sind erfunden.</p>
</section>`;
  return doc({ title: 'NextCore Solutions · Gesamtkatalog', body: cover + toc + LEISTUNGEN.map(l => servicePage(l, 'pg-')).join('') + check + last });
}

// ───────── (b) Acuvend ─────────
const ACU_CSS = `
@font-face{font-family:'Space Grotesk';font-weight:300 700;src:url(../assets/fonts/space-grotesk-latin-wght-normal.woff2) format('woff2')}
@font-face{font-family:'Geist';font-weight:100 900;src:url(../assets/fonts/geist-latin-wght-normal.woff2) format('woff2')}
:root{--clay:#2f6bff;--clay-ink:#1f4fd1;--clay-tint:#EAF0FF;--ink:#16233a;--ink-2:#3A4760;--ink-3:#5C6880;--line:#DCE2EE;--line-2:#C3CCDD;--paper-2:#F4F7FC;--font:"Geist","Helvetica Neue",Helvetica,Arial,sans-serif;--head:"Space Grotesk","Geist",Helvetica,Arial,sans-serif}
h1,h2{letter-spacing:-.02em;font-stretch:100%}
.acu-logo{height:22pt;width:auto;align-self:flex-start}
.acu-cover h1{font-size:34pt}
.hero-img{border-radius:8pt;overflow:hidden;border:.6pt solid var(--line-2)}
.hero-img img{width:100%;aspect-ratio:16/8.4;object-fit:cover}
.blocks{display:grid;grid-template-columns:1fr 1fr;gap:10pt}
.blocks li{border:.8pt solid var(--line-2);border-radius:8pt;padding:10pt 12pt}
.blocks b{display:block;font-family:var(--head);font-size:11.5pt;font-weight:620}
.blocks span{display:block;color:var(--ink-2);font-size:9.2pt;margin-top:3pt}
.steps li{display:grid;grid-template-columns:62mm 1fr;gap:12pt;padding:9pt 0;border-bottom:.6pt solid var(--line);align-items:center}
.steps li:first-child{border-top:.8pt solid var(--ink)}
.steps .sn{font-size:7.5pt;font-weight:700;letter-spacing:.08em;color:var(--clay-ink)}
.steps h3{margin-top:2pt}
.steps p{color:var(--ink-2);font-size:9.2pt;margin-top:3pt}
.steps img{width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top}
.g4{display:grid;grid-template-columns:1fr 1fr;gap:6pt}
.g4 img{width:100%;aspect-ratio:952/531;object-fit:cover;border-radius:5pt;border:.6pt solid var(--line)}
.pill{display:inline-block;border:.8pt solid var(--line-2);border-radius:99pt;padding:1pt 7pt;font-size:7.5pt;font-weight:650;color:var(--ink-2)}
.pill.ok{border-color:var(--clay);color:var(--clay-ink)}
`;
const GEWERKE = [
  ['Solar', 'Dach aus der Adresse, Modulbelegung in 3D, Kamerafahrt', 'Adresse, Ihr Modulkatalog und Preise'],
  ['Wohnbau', 'Vom Grundriss ins Exposé, Gebäude als Modell, Kamerafahrt', 'Grundriss (IFC, DXF oder Foto), Ausstattungsliste'],
  ['Tiny Houses', 'Haustyp, Anzahl und Abstände auf dem Grundstück', 'Haustypen, Preise, Grundstück'],
  ['Fliesen', 'Flächen je Raum, Mengen, Kundenansicht', 'Grundriss, Fliesenkatalog'],
  ['Innenausbau', 'Treppe, Galerie, Einbauten im Grundriss, Prüfung nach DIN 18065', 'Grundriss, Ihr Katalog'],
  ['Garten- und Landschaftsbau', 'Flächen, Unterbau und Ausstattung mit Mengen aus dem Lageplan', 'Lageplan, Ihr Katalog'],
  ['Pool', 'Umriss, Tiefenprofil, Wasserinhalt mit Erklärseite', 'Maße oder Skizze, Katalog'],
  ['Architektur', 'Flächen nach DIN 277 und WoFlV, Planliste, Angebot', 'Pläne (IFC, DXF, PDF)'],
  ['Dach', 'Dachflächen und Längen aus dem Gebäude-Scan', 'Gebäude-Scan, Ihr Katalog'],
  ['Fenster', 'Fensterliste aus dem Grundriss', 'Grundriss, Ihr Katalog'],
  ['Elektro', 'Elektro-Punkte je Raum nach Ihren Regeln', 'Grundriss, Ihre Regeln und Ihr Katalog'],
];
const BRANCHEN = [
  ['Immobilienvermarktung', 'Objekt als Kamerafahrt, Grundriss, Exposé je Einheit, Kunden-Link', 'Klein: Wohnbau-Modul und Exposé gibt es'],
  ['Möbel und Interior', 'Raum mit Ihren Möbeln, Varianten, Stückliste mit Preisen', 'Mittel: Ihre Produktmodelle einbinden'],
  ['Messebau', 'Stand im Hallenplan, Kamerafahrt, Mengen und Angebot', 'Mittel: neuer Katalog, Mengenlogik'],
  ['Event und Veranstaltungsflächen', 'Bestuhlung, Bühne, Wege im Lageplan, Varianten', 'Mittel: Anordnungsregeln, Flächenprüfung'],
  ['Industrieanlagen und Hallen', 'Halle mit Anlagen, Wege, Ausbaustufen als Film', 'Groß: neue Geometrie und Prüfregeln'],
  ['Produkte mit Logo', 'Fotorealistische Produktbilder aus dem Logo', 'Klein: Merch-Renderings gibt es'],
];

function acuvend() {
  const v = LEISTUNGEN.find(l => l.id === 'visuell');
  const p = (cls, inner) => `<section class="page ${cls}">${inner}</section>`;
  const cover = p('cover acu-cover', `${ACU_LOGO}
  <div style="margin-top:24mm"><p class="label">Acuvend · Visuelle KI-Systeme</p>
  <h1 style="margin-top:8pt;max-width:160mm">Ihr Kunde sieht sein Projekt, <em>bevor er entscheidet</em>.</h1>
  <p class="lede">KI-Lösungen durch visuelle Systeme, für jede Branche. Aus Adresse, Plan oder Foto entsteht ein Bild, das der Kunde versteht: Gebäude in 3D, Kamerafahrt, Erklärseite, Angebot als PDF und ein Kunden-Link, der nur zeigt, was Sie freigeben.</p></div>
  <div class="hero-img mt2"><img src="${IMG}kino-efh-strasse-960.webp" alt=""></div>
  <p class="cap">Standbild aus einer Kamerafahrt. Fiktive Beispielfirma „Musterbau“, Gebäude und Umgebung als Darstellung, nicht vermessen.</p>
  <div class="grow"></div>
  <div class="foot-c"><span>Ein System von ${BRAND} · ${L(SITE + '/solutions/#visuell', 'nextcore-technologies.com/solutions')}</span><span>Stand: ${STAND}</span></div>`);
  const warum = p('', `<p class="label"><b>01</b>Warum visuell</p><h2>Kunden kaufen, was sie sich vorstellen können.</h2>
  <p class="lede">Ein Angebot aus Text und Tabellen verlangt vom Kunden, sich das Ergebnis selbst vorzustellen. Acuvend nimmt ihm diese Arbeit ab: Er sieht sein Gebäude, seine Fläche, seine Variante, mit den Zahlen aus Ihrem Katalog.</p>
  <div class="cols mt"><div><p class="label" style="margin-bottom:4pt">Was es löst</p><ul class="does">${v.loest.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
  <div class="box"><p class="label">Ehrlich gesagt</p><p>Gebäude und Umgebung sind eine Darstellung, nicht vermessen. Aus der Adresse kommen Grundfläche und Dachflächen, der Rest ist illustrativ. Ohne Kartenschlüssel arbeitet die Plattform mit freien Quellen; Werte sind dann als Schätzung markiert.</p></div></div>
  <div class="mt2">${dia('acu-fl', v.flow, 'Blau: der Schritt, den die KI übernimmt. Gerechnet wird nur mit Ihren Katalogwerten.')}</div>
  <p class="label mt2" style="margin-bottom:6pt">Die vier Bausteine</p>
  <ul class="blocks"><li><b>Projekt aus Adresse oder Plan</b><span>Luftbild, Dachflächen und Ausrichtung aus der Adresse. IFC und DXF direkt, Foto oder PDF als Entwurf.</span></li><li><b>Ihr Katalog, Ihre Preise</b><span>Jedes Gewerk hat einen eigenen Katalog mit Ihren Modulen, Preisen und Annahmen.</span></li><li><b>Kamerafahrten</b><span>Anflug, Rundflug, Dach und Straße als Bild und kurzes Video mit Ihrem Logo.</span></li><li><b>Erklärseiten und Kunden-Link</b><span>Wie ein Wert zustande kommt, mit Quellen. Der Link zeigt nur Freigegebenes, befristet und widerrufbar.</span></li></ul>`);
  const fall = p('', `<p class="label"><b>02</b>Ergebnis aus einem Projekt · Solar-Kampagne</p><h2>Antwortquote von ${CASE.vorher} auf <em>${CASE.nachher}</em>.</h2>
  <p class="lede">${esc(CASE.text)}</p>
  <div class="stats mt2"><div class="stat"><span class="label">Antwortquote</span><span class="v">${CASE.vorher} <small>→</small> <em>${CASE.nachher}</em></span><p>${esc(CASE.antwort)}</p></div><div class="stat"><span class="label">Umsatz im Projekt</span><span class="v"><em>${CASE.umsatz}</em></span><p>${esc(CASE.umsatzText)}</p></div></div>
  <p class="src"><b>Quelle:</b> ${esc(CASE.quelle)}.</p>
  <div class="cols mt2"><figure><div class="shot"><img src="${IMG}kino-dach-1200.webp" alt=""></div><p class="cap">Dach-Nahaufnahme aus einer Kamerafahrt. Fiktive Testfirma.</p></figure>
  <div><p class="label" style="margin-bottom:4pt">Was sich geändert hat</p><ul class="does"><li>Vorher: ein Anschreiben, das Photovoltaik allgemein erklärt.</li><li>Nachher: das eigene Gebäude des Betriebs, mit Dachfläche und Belegung in 3D.</li><li>Dazu Rechnung und Präsentation, mit den Werten aus dem Katalog.</li></ul></div></div>
  <div class="honest mt2"><p class="label">Wie diese Zahlen zu lesen sind</p><ul><li>Antwortquote: Antworten geteilt durch angesprochene Betriebe, je Zeitraum.</li><li>Umsatz ${CASE.umsatz} beschreibt die Veränderung im Solarprojekt selbst, nicht eine Prognose für andere Betriebe.</li><li>${esc(CASE.grenze)}</li></ul></div>
  <div class="mt2">${ergBlock('Solar ist einer von vielen Anwendungsfällen für visuelle Systeme. Jede Zahl beschreibt ein einzelnes Projekt und ist keine Zusage für andere Betriebe.')}</div>`);
  const steps = [
    ['acuvend-scan-1200', 'Adresse eingeben, Gebäude antippen', 'Die Suche findet Adresse oder Firma, das Luftbild zeigt das Grundstück. Sie tippen die Gebäude an, die ins Angebot sollen.', 'Luftbild © Esri, Maxar, Earthstar Geographics; Gebäude © OpenStreetMap-Mitwirkende.'],
    ['acuvend-katalog-1200', 'Einmal Ihren Katalog hinterlegen', 'Module, Preise, Annahmen, Logo und Farbe. Die Plattform rechnet nur mit diesen Werten und zeigt, ob ein Katalog vollständig ist.', 'Beispieldaten: Vorschau-Firma mit erfundenen Werten.'],
    ['acuvend-treppe-1200', 'Gewerk planen und prüfen lassen', 'Beispiel Innenausbau: Treppe, Galerie und Einbauschrank in den Grundriss setzen. Die Treppe wird gegen DIN 18065 geprüft, Zusammenstöße werden gemeldet.', 'Beispieldaten.'],
    ['acuvend-angebot-1200', 'Angebot und Planliste als PDF', 'Positionen mit Mengen aus dem Plan, Planblätter im Maßstab, Ihr Logo. Für Vorschau-Firmen steht auf jedem Angebot, dass es Beispielwerte sind.', 'Beispieldaten: Preise erfunden.'],
    ['acuvend-kunde-960', 'Zeigen statt erklären', 'Kamerafahrt, eine Erklärseite pro Gewerk und ein Kunden-Link, der nur Freigegebenes zeigt: 7, 14, 30 oder 90 Tage gültig, jederzeit widerrufbar.', 'Beispieldaten: fiktive „Muster Fliesen GmbH“.'],
  ];
  const ablauf = p('', `<p class="label"><b>03</b>Ablauf</p><h2>In fünf Schritten zum Angebot, das der Kunde versteht.</h2>
  <ol class="steps mt">${steps.map(([im, h, t, c], i) => `<li><div class="shot"><img src="${IMG}${im}.webp" alt=""></div><div><p class="sn">SCHRITT ${i + 1} VON 5</p><h3>${esc(h)}</h3><p>${esc(t)}</p><p class="cap">${esc(c)}</p></div></li>`).join('')}</ol>`);
  const gewerke = p('', `<p class="label"><b>04</b>Fallgruppe Handwerk und Bau</p><h2>11 Gewerke, ein Aufbau.</h2>
  <p class="lede">Jedes Gewerk ist ein eigenes Modul mit eigenem Katalog, eigener Mengenlogik und eigener Erklärseite. Ein Projekt kann mehrere Gewerke tragen. Zusammen bilden sie eine Fallgruppe: dieselbe Plattform, angepasst an die Regeln des Gewerks.</p>
  <table class="tbl mt"><thead><tr><th>Gewerk</th><th>Was das System macht</th><th>Was Sie liefern</th></tr></thead><tbody>${GEWERKE.map(([a, b, c]) => `<tr><th style="width:26%">${esc(a)}</th><td>${esc(b)}</td><td style="width:30%">${esc(c)}</td></tr>`).join('')}</tbody></table>
  <div class="box mt"><p class="label">Ihr Gewerk fehlt?</p><p>Ein neues Modul folgt demselben Aufbau: Katalog, Mengen, Prüfregeln, Erklärseite. Zwölf Erklärseiten gibt es heute: elf zu den Gewerken und eine für Penthouse-Aufbauten, jeweils mit „Quellen und Belege“.</p></div>`);
  const bilder = p('', `<p class="label"><b>05</b>Was Ihr Kunde sieht</p><h2>Kamerafahrten, Erklärseiten, Kunden-Link.</h2>
  <p class="lede">Vier Einstellungen pro Projekt: Anflug, Rundflug, Dach und Straße. Als Bild im Quer- und Hochformat und als kurzes Video mit Ihrem Logo. Gerendert wird auf eigener Hardware; das Video schalten wir pro Kunde frei.</p>
  <div class="g4 mt">${['kino-efh-anflug-960', 'kino-wohnbau-anflug-960', 'kino-tiny-strasse-960', 'kino-halle-anflug-960'].map(n => `<img src="${IMG}${n}.webp" alt="">`).join('')}</div>
  <p class="cap">Standbilder aus Kamerafahrten: Einfamilienhaus, Wohnbau, Tiny Houses, Halle. Fiktive Beispielfirma „Musterbau“.</p>
  <div class="cols mt2"><figure><div class="shot"><img src="${IMG}acuvend-erklaer-1200.webp" alt=""></div><p class="cap"><span class="ex">Beispieldaten</span>Erklärseite Pool: woher der Wasserinhalt im Angebot kommt.</p></figure>
  <div><p class="label" style="margin-bottom:4pt">Kunden-Link</p><ul class="does"><li>Nur lesen: Firmenname, Projektname und freigegebene PDFs.</li><li>Keine Notizen, keine Kontaktdaten, keine Adresse, kein Luftbild.</li><li>Befristet auf 7, 14, 30 oder 90 Tage, jederzeit widerrufbar.</li><li>Mit Zähler, wie oft er geöffnet wurde.</li></ul></div></div>`);
  const branchen = p('', `<p class="label"><b>06</b>Für jede Branche</p><h2>Dieselbe Maschine, <em>andere Branche</em>.</h2>
  <p class="lede">Überall, wo Kunden sich etwas schwer vorstellen können, hilft ein Bild. Der Aufbau bleibt gleich: Daten rein, Ihr Katalog, Prüfregeln, Bild und Angebot raus. Außerhalb von Handwerk und Bau gibt es noch kein fertiges Modul; wir bauen es im Projekt und sagen Ihnen vorher, wie groß der Schritt ist.</p>
  <table class="tbl mt"><thead><tr><th>Branche</th><th>Was der Kunde sehen würde</th><th>Aufwand bis zum Modul</th></tr></thead><tbody>${BRANCHEN.map(([a, b, c]) => `<tr><th style="width:28%">${esc(a)}</th><td>${esc(b)}</td><td style="width:32%">${esc(c)}</td></tr>`).join('')}</tbody></table>
  <p class="cap">Aufwand ist eine erste Einschätzung, keine Zusage. Den genauen Umfang legen wir nach dem Problem-Check schriftlich fest.</p>
  <div class="mt2">${ctaBlock('Welches Bild braucht Ihr Kunde?')}</div>
  <p class="more">Acuvend ist ein System von ${BRAND}. Leistungen ausschließlich für Unternehmen. Alle Firmen in Screenshots und Renderings sind erfunden.</p>`);
  return doc({ title: 'Acuvend · Visuelle KI-Systeme', css: ACU_CSS + `.cta{background:#16233a}.cta ol li::before{border-color:#6f97ff;color:#9fb9ff}.cta a{border-bottom-color:#6f97ff}`, body: cover + warum + fall + ablauf + gewerke + bilder + branchen });
}

// ───────── (c) Voice Agents + KI-Automatisierung (short deck, A4 landscape) ─────────
const DECK_CSS = `
.page{height:auto}
.slide{display:flex;flex-direction:column;min-height:170mm}
.slide .grow{flex:1}
.big3{display:grid;grid-template-columns:repeat(3,1fr);gap:10pt}
.big3 li{border:.8pt solid var(--line-2);border-radius:8pt;padding:12pt}
.big3 q{display:block;font-family:var(--head);font-size:13pt;font-weight:620;line-height:1.25;quotes:"„" "“"}
.big3 p{margin-top:6pt;color:var(--ink-2);font-size:9.2pt}
.big3 b{display:block;margin-top:8pt;color:var(--clay-ink);font-weight:650;font-size:9.4pt}
h1{font-size:36pt}
body{font-size:10.6pt}
h2{font-size:24pt}
.lede{font-size:12.5pt;max-width:none}
.slide .deliv span,.slide .tbl td{font-size:10pt}
.slide .honest li,.slide .honest p{font-size:9.8pt}
.slide .dia figcaption{font-size:9pt}
.big3 q{font-size:15pt}.big3 p{font-size:10.4pt}.big3 b{font-size:10.4pt}
.slide .track small{font-size:9.6pt}.slide .does li{font-size:10.4pt}
`;
function deck() {
  const voice = LEISTUNGEN.find(l => l.id === 'voice'), auto = LEISTUNGEN.find(l => l.id === 'automation');
  const s1 = `<section class="page slide"><div class="brand">${MARK}<b>Next<span>Core</span></b><small>Voice Agents und KI-Automatisierung</small></div>
  <div style="margin-top:22mm" class="cols c73"><div><p class="label">Kurz-Deck · ${BRAND}</p><h1 style="margin-top:8pt">Anrufe, Nachrichten und Routinearbeit <em>an ein System abgeben</em>.</h1>
  <p class="lede">Voice Agents können Anrufe und Sprachnachrichten annehmen; wir bauen sie pro Projekt auf. KI-Automatisierungen erledigen die Handgriffe dazwischen. Beides läuft in Ihren Konten und mit Ihrer Freigabe, bevor etwas nach außen geht.</p></div>
  <div><div class="shot"><img src="${IMG}demo-automation-anfrage-1200.webp" alt=""></div><p class="cap"><span class="ex">Beispieldaten</span>Standbild aus der Vorschau einer Automation. ${L(SITE + '/downloads/medien/automation-anfrage.mp4', 'Video ansehen')}</p></div></div>
  <div class="grow"></div><div class="foot-c"><span>${L(SITE + '/solutions/#voice', 'nextcore-technologies.com/solutions')} · ${L('mailto:' + MAIL, MAIL)}</span><span>Stand: ${STAND}</span></div></section>`;
  const s2 = `<section class="page slide"><p class="label"><b>01</b>Das Problem</p><h2>Drei Sätze, die wir oft hören.</h2>
  <ul class="big3 mt2">
    <li><q>Das Telefon klingelt, während alle beim Kunden sind.</q><p>Anrufe gehen verloren, Sprachnachrichten liegen tagelang.</p><b>Voice Agent</b></li>
    <li><q>Wir machen jeden Tag dieselben Handgriffe.</q><p>Abtippen, Erinnern, Ablegen, Nachfassen.</p><b>KI-Automatisierung</b></li>
    <li><q>Neue Anfragen liegen zu lange.</q><p>Niemand merkt, dass etwas eingegangen ist.</p><b>Beides zusammen: annehmen, einordnen, melden</b></li>
  </ul>
  <div class="mt2">${dia('dk-auto', { t: 'Annehmen, einordnen, melden', d: 'Ein Anruf oder eine Anfrage wird angenommen, die KI ordnet ein, Sie geben frei, das Ergebnis landet im System und beim Team.', n: [['Anruf oder Anfrage', 'Telefon, WhatsApp, Formular'], ['KI ordnet ein', 'nach Ihrem Leitfaden', 1], ['Ihre Freigabe', 'vor jedem Versand'], ['Im System und beim Team', 'Kalender, CRM, Gruppe']] }, 'Orange: der Schritt, den die KI übernimmt. Wann sie an Ihr Team übergibt, steht vorher schriftlich fest.')}</div></section>`;
  const s3 = `<section class="page slide"><p class="label"><b>02</b>Voice Agents</p><h2>${esc(voice.title)}</h2>
  <div class="mt">${dia('dk-voice', voice.flow, voice.flowCap)}</div><div class="cols mt"><div><div class="honest"><p class="label">${esc(voice.heute.label)}</p><ul>${voice.heute.li.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p style="margin-top:4pt;color:var(--ink)"><b>Ehrlich gesagt:</b> ${esc(voice.heute.ehrlich)}</p></div></div>
  <div><p class="label" style="margin-bottom:4pt">Was Sie bekommen</p><ul class="deliv">${voice.bekommen.map(([b, t]) => `<li><b>${esc(b)}</b><span>${esc(t)}</span></li>`).join('')}</ul><div class="box mt"><p class="label">Erster Schritt</p><p>${esc(voice.erster)}</p></div></div></div></section>`;
  const s4 = `<section class="page slide"><p class="label"><b>03</b>KI-Automatisierung</p><h2>${esc(auto.title)}</h2>
  <div class="mt">${dia('dk-auto2', auto.flow, auto.flowCap)}</div><div class="cols mt"><div><figure><div class="shot"><img src="${IMG}demo-vertrieb-pipeline-1200.webp" alt=""></div><p class="cap"><span class="ex">Beispieldaten</span>Anfrage-Pipeline mit KI-Einordnung, Antwortentwurf wartet auf Freigabe. ${L(SITE + '/downloads/medien/vertrieb-pipeline.mp4', 'Video ansehen')}</p></figure></div>
  <div><table class="tbl"><thead><tr><th>Beispiel</th><th>Was passiert</th></tr></thead><tbody>${auto.beispiele.map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table><p class="cap" style="margin-top:6pt">Steht Ihr Ablauf nicht hier, ist das der Normalfall.</p></div></div></section>`;
  const s5 = `<section class="page slide"><p class="label"><b>04</b>So starten wir</p><h2>Erst verstehen, dann bauen.</h2>
  <ol class="track mt">${CHECK.schritte.map(([b, t], i) => `<li${i === 1 ? ' class="you"' : ''}><b>${esc(b)}</b><small>${esc(t)}</small></li>`).join('')}</ol>
  <div class="mt">${ergBlock()}</div>
  <div class="cols mt"><div><p class="label" style="margin-bottom:4pt">Grenzen, schriftlich</p><ul class="does"><li>Was das System allein darf, was nie, und wann es einen Menschen fragt.</li><li>Nachrichten an Kunden warten auf Ihre Freigabe, bis Sie etwas anderes festlegen.</li><li>Was gespeichert wird und wo, steht vor dem Start im Umfang.</li><li>Preise auf Anfrage, nach festem Umfang.</li></ul></div>
  <div class="cta" style="padding:12pt 14pt"><p class="label">Kontakt</p><p style="color:#F3EEE8;font-size:12pt;font-weight:600;margin-top:4pt">Schildern Sie uns Ihr Problem.</p><p class="biglink" style="margin-top:8pt">${L(`mailto:${MAIL}?subject=Voice%20Agent%20%2F%20Automatisierung`, MAIL)}</p><p>Formular: ${L(SITE + '/solutions/#anfrage')}</p></div></div></section>`;
  return doc({ title: 'Voice Agents und KI-Automatisierung · NextCore', size: 'A4 landscape', css: DECK_CSS, body: s1 + s2 + s3 + s4 + s5 });
}

// ───────── (d) Auf einen Blick (one page) ─────────
function blick() {
  return doc({ title: 'NextCore auf einen Blick', css: `.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:6pt}.g3 li{border:.6pt solid var(--line-2);border-radius:6pt;padding:6pt 8pt}.g3 .n{font-size:7pt;font-weight:750;color:var(--clay-ink);letter-spacing:.06em}.g3 b{display:block;font-weight:630;font-size:9.4pt;line-height:1.25;margin-top:1pt}.g3 span{display:block;color:var(--ink-2);font-size:8pt;line-height:1.35;margin-top:2pt}h1{font-size:25pt}.lede{font-size:10.2pt}.track li{padding:7pt 8pt}.track small{font-size:7.8pt}`, body: `<section class="page">
  <div class="brand">${MARK}<b>Next<span>Core</span></b><small>auf einen Blick</small></div>
  <h1 style="margin-top:14pt">Wir schauen uns jedes Problem in Ihrem Betrieb an und <em>lösen es mit KI</em>.</h1>
  <p class="lede">${BRAND} baut Systeme für Unternehmen: von Voice Agents über KI-Automatisierungen bis zur Software nach Maß. Am Anfang steht immer Ihr Problem, nicht ein Produkt.</p>
  <p class="label mt" style="margin-bottom:5pt">Neun Leistungen</p>
  <ul class="g3">${LEISTUNGEN.map(l => `<li><span class="n">${l.nr}</span><b>${esc(l.name)}</b><span>${esc(l.loest[0])}</span></li>`).join('')}</ul>
  <div class="cols mt" style="grid-template-columns:3fr 2fr"><div><p class="label" style="margin-bottom:5pt">So arbeiten wir</p><ol class="track">${CHECK.schritte.map(([b], i) => `<li${i === 1 ? ' class="you"' : ''}><b>${esc(b)}</b><small>${esc(['etwa 30 Minuten, ohne Präsentation', 'schriftlich, mit Preis, oder ein ehrliches Nein', 'kleiner erster Abschnitt mit echten Fällen', 'wir betreiben weiter oder Sie übernehmen'][i])}</small></li>`).join('')}</ol></div>
  <div class="box acc"><p class="label">${esc(ERGEBNISSE.titel)}</p>${ERGEBNISSE.liste.map(e => `<p style="font-size:8.6pt;margin-top:4pt"><b>${esc(e.label.split(' · ')[0])}:</b> ${e.kz.map(([l, a, b]) => `${esc(l)} ${a ? esc(a) + ' → ' : ''}<b>${esc(b)}</b>`).join(', ')}.</p><p style="font-size:7.4pt;color:var(--ink-3)">Quelle: ${esc(e.quelle)}. Keine Zusage.</p>`).join('')}</div></div>
  <div class="cols mt" style="grid-template-columns:1fr 1fr"><div><p class="label" style="margin-bottom:4pt">Gut zu wissen</p><ul class="does" style="font-size:9pt"><li>Nur für Unternehmen. Preise auf Anfrage, nach festem Umfang.</li><li>Individuelle Systeme laufen in Ihren Konten; Übergabe mit Dokumentation.</li><li>Nachrichten nach außen warten auf Ihre Freigabe.</li></ul></div>
  <div class="cta" style="padding:11pt 13pt"><p class="label">Kontakt · Mario De Luca</p><p class="biglink" style="margin-top:5pt;font-size:10.5pt;white-space:nowrap">${L(`mailto:${MAIL}?subject=Problem-Check`, MAIL)}</p><p style="font-size:9pt">${L(SITE + '/solutions/', 'nextcore-technologies.com/solutions')}</p><p style="font-size:9pt">Kataloge: ${L(SITE + '/downloads/', 'nextcore-technologies.com/downloads')}</p></div></div>
</section>` });
}

// ───────── (e) Links und Medien ─────────
function links() {
  const rows = arr => `<table class="tbl"><tbody>${arr.map(([t, u, d]) => `<tr><th style="width:36%">${esc(t)}</th><td>${L(u)}<br><span style="color:var(--ink-3);font-size:8.8pt">${esc(d)}</span></td></tr>`).join('')}</tbody></table>`;
  return doc({ title: 'Links und Medien · NextCore', css: `.tbl th,.tbl td{padding:2.6pt 8pt 2.6pt 0}.tbl tr{break-inside:avoid}.lede{font-size:10pt}`, body: `<section class="page">
  <div class="brand">${MARK}<b>Next<span>Core</span></b><small>Links und Medien</small></div>
  <h1 style="margin-top:10pt;font-size:24pt">Selbst <em>nachsehen</em>.</h1>
  <p class="lede">Alle öffentlichen Seiten, Produkte, Kundenprojekte und Videos von ${BRAND}. Jeder Link ist klickbar. Stand: ${STAND}.</p>
  <p class="label mt" style="margin-bottom:3pt"><b>01</b>Seiten von NextCore</p>${rows(LINKS.nextcore)}
  <p class="label mt" style="margin-bottom:3pt"><b>02</b>Produkte und Kundenprojekte</p>${rows(LINKS.web)}
  <p class="label mt" style="margin-bottom:3pt"><b>03</b>Videos</p>${rows(LINKS.videos)}
  <p class="label mt" style="margin-bottom:3pt"><b>04</b>Interviews</p><div class="honest"><p><b>Interviews folgen.</b> Öffentliche Interviews und Gespräche stellen wir hier ein, sobald sie erschienen sind.</p></div>
  <p class="label mt" style="margin-bottom:3pt"><b>05</b>Kataloge als PDF</p>${rows(DOWNLOADS.filter(d => !d.file.includes('links')).map(d => [d.t, `${SITE}/downloads/${d.file}`, d.d]))}
  <div class="mt">${ergBlock()}</div>
  <p class="more">Kontakt: ${L('mailto:' + MAIL, MAIL)} · Auch als Seite: ${L(SITE + '/downloads/links/')}</p>
</section>` });
}

const files = {
  'gesamt.html': gesamt(), 'acuvend.html': acuvend(), 'voice.html': deck(), 'blick.html': blick(), 'links.html': links(),
};
for (const [n, h] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n), h);
console.log('druck/:', Object.keys(files).join(', '));
