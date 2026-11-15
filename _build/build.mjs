// Builds /index.html from _build/index.tpl.html + _build/i18n.json.
//   node _build/build.mjs
// - {{key}} in the template becomes the English text (so the page reads fine without JS)
// - {{I18N}} becomes both languages for the switcher
// - {{LD_ORG}} / {{LD_FAQ}}: JSON-LD; the FAQ is generated from the English faq.* texts
// - refuses to build if the business description (hero.lede) is not word for word
//   the one in geschaeftsbeschreibung.json (it must match every account application)
// _build/ starts with an underscore, so GitHub Pages (Jekyll) does not publish it.
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const I = JSON.parse(fs.readFileSync(dir + 'i18n.json', 'utf8'));
const lede = JSON.parse(fs.readFileSync(dir + 'geschaeftsbeschreibung.json', 'utf8'));
if (I.en['hero.lede'] !== lede.en || I.de['hero.lede'] !== lede.de) throw new Error('hero.lede differs from the business description on file. Do not change it.');
const ke = Object.keys(I.en), kd = Object.keys(I.de);
const miss = ke.filter(k => !(k in I.de)).concat(kd.filter(k => !(k in I.en)));
if (miss.length) throw new Error('missing in one language: ' + miss.join(', '));

const HTMLKEYS = new Set(['hero.h1', 'hero.lede', 'faq.4a', 'f.consent', 'ent.addrv']);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = s => s.replace(/<[^>]+>/g, '');
const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [1, 2, 3, 4, 5, 6, 7, 8].map(n => ({ '@type': 'Question', name: I.en[`faq.${n}q`], acceptedAnswer: { '@type': 'Answer', text: strip(I.en[`faq.${n}a`]) } })) };

let html = fs.readFileSync(dir + 'index.tpl.html', 'utf8')
  .replace('{{LD_ORG}}', fs.readFileSync(dir + 'org.jsonld', 'utf8').trim())
  .replace('{{LD_FAQ}}', JSON.stringify(faq, null, 2))
  .replace('{{I18N}}', JSON.stringify(I).replace(/<\//g, '<\\/'));
html = html.replace(/\{\{([a-zA-Z0-9.]+)\}\}/g, (_, k) => {
  const v = I.en[k]; if (typeof v !== 'string') throw new Error('no text for ' + k);
  return HTMLKEYS.has(k) ? v : esc(v);
});
fs.writeFileSync(dir + '../index.html', html);
console.log('index.html written,', html.length, 'bytes,', ke.length, 'keys per language');
