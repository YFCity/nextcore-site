// Prints _build/solutions/druck/*.html to /downloads/*.pdf with page numbers in the footer.
//   node _build/solutions/druck.mjs && ~/Claude/playwright/run.sh "$PWD/_build/solutions/pdf.mjs"
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
const require = createRequire(path.join(process.env.HOME, 'Claude/playwright/'));
const { chromium } = require('playwright');

const HERE = path.dirname(new URL(import.meta.url).pathname);
const ROOT = path.resolve(HERE, '../..');
const JOBS = [
  ['gesamt.html', 'nextcore-solutions-gesamtkatalog.pdf', 'NextCore Solutions · Gesamtkatalog', false],
  ['acuvend.html', 'acuvend-katalog-visuelle-ki-systeme.pdf', 'Acuvend · Visuelle KI-Systeme', false],
  ['voice.html', 'nextcore-voice-agents-ki-automatisierung.pdf', 'Voice Agents und KI-Automatisierung', true],
  ['blick.html', 'nextcore-auf-einen-blick.pdf', 'NextCore auf einen Blick', false],
  ['links.html', 'nextcore-links-medien.pdf', 'Links und Medien', false],
];
const only = process.argv[2];
const foot = t => `<div style="font-family:Helvetica,Arial,sans-serif;font-size:7.5pt;color:#6B635B;width:100%;padding:0 15mm;display:flex;justify-content:space-between;-webkit-print-color-adjust:exact"><span>NextCore von M. De Luca · ${t}</span><span>Seite <span class="pageNumber"></span> von <span class="totalPages"></span></span></div>`;

const b = await chromium.launch();
const p = await b.newPage();
for (const [src, out, title, land] of JOBS) {
  if (only && !src.startsWith(only)) continue;
  await p.goto('file://' + path.join(HERE, 'druck', src), { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({
    path: path.join(ROOT, 'downloads', out), format: 'A4', landscape: land, printBackground: true,
    displayHeaderFooter: true, headerTemplate: '<div></div>', footerTemplate: foot(title),
    margin: land ? { top: '13mm', bottom: '15mm', left: '15mm', right: '15mm' } : { top: '16mm', bottom: '18mm', left: '15mm', right: '15mm' },
    tagged: true, outline: true,
  });
  console.log(out, Math.round(fs.statSync(path.join(ROOT, 'downloads', out)).size / 1024) + ' KB');
}
await b.close();
