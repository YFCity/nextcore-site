# NextCore Technologies — Company Site

Static company site for **NextCore Technologies Limited Liability Company**
(Delaware, US), deployed via GitHub Pages on nextcore-technologies.com.

## Wording

The business description on this page mirrors, word for word, the description used
in every account application. Do not change one without the other — inconsistent
descriptions across providers are the most common cause of account review.

## Company details are published again

Legal name, registered state, business address, managing member and the EIN were
removed on 2026-09-02 and put back on 2026-09-03, on the home page (`#company`)
and in full on `/imprint/`.

**Know what this costs.** The business address on file is IFZA Properties, Dubai,
while the entity is registered in Delaware. A US registration with a UAE address is
exactly the mismatch that gets flagged in Google Business and Meta verification —
that is why the details came off the page in the first place. Publishing them again
makes the site usable as the "verifiable company presence" banks and PSPs ask for,
and re-exposes the verification problem. Both things are true; the trade-off was
made deliberately.

The **EIN is on `/imprint/` only** — deliberately not in the footer and not in the
JSON-LD, so it does not get syndicated into every search result and scraper feed.
Move it if you want it more visible.

## Pages

- `index.html` — the whole home page: markup, styles and behaviour in one file
- `imprint/index.html` — imprint / Impressum
- `privacy/index.html` — privacy policy / Datenschutzerklärung
- `og.png` — 1200×630 social preview, rendered from a template (see below)
- `robots.txt`, `sitemap.xml`, `favicon.svg`

The two legal pages are **generated**, not hand-edited. Their shared shell lives in
`/tmp/mkdoc.py` at build time — if you need to regenerate them, rebuild that shell
plus `imprint.py` / `privacy.py`, or just edit the produced HTML directly and accept
that the two pages can then drift apart.

### The legal pages are not legal advice

They were written to describe accurately what this site actually does. They have not
been reviewed by a lawyer. Before relying on them, get the imprint checked against
the disclosure rules of whichever jurisdiction you are actually addressing, and have
the privacy policy checked against your real processor list.

Two statements in `privacy/` are claims about the outside world that go stale:
GitHub's certification under the EU–U.S. Data Privacy Framework, and the retention
periods. Re-check both when you touch the file.

## Hosting and HTTPS

GitHub Pages off `main`, apex domain `nextcore-technologies.com` from the
`CNAME` file. GoDaddy nameservers, four A records to the Pages IPs, `www` as a
CNAME to `dllegacyventures.github.io`. No CAA record — do not add one without
including `letsencrypt.org`, or renewals will start failing.

HTTPS was dead for a long time without anyone noticing: the domain resolved and
the site served over plain HTTP, but GitHub had never issued a certificate
(`https_certificate: null`, "Enforce HTTPS" off), so every `https://` request
failed the hostname check outright. DNS was not the cause and never had been.
The fix is to make Pages re-run provisioning by clearing the custom domain and
setting it straight back:

    gh api -X PUT repos/dllegacyventures/nextcore-site/pages -f cname=""
    gh api -X PUT repos/dllegacyventures/nextcore-site/pages -f cname="nextcore-technologies.com"
    # wait for https_certificate.state to reach "approved" (~2 min), then:
    gh api -X PUT repos/dllegacyventures/nextcore-site/pages -F https_enforced=true

The site is **offline between those first two calls**, so do not start this
unless you intend to finish it. The certificate is Let's Encrypt, covers apex
and `www`, and renews itself as long as the domain stays attached and the DNS
keeps pointing at Pages. `https_enforced` is what turns plain HTTP into a 301;
without it both schemes serve and nothing redirects.

Verify with all three, not just the first — apex, `www` and plain HTTP each
have their own failure mode:

    curl -sI https://nextcore-technologies.com/ | head -1
    curl -s -o /dev/null -w '%{http_code} -> %{url_effective}\n' -L https://www.nextcore-technologies.com/
    curl -s -o /dev/null -w '%{http_code} -> %{url_effective}\n' -L http://nextcore-technologies.com/

## No third-party requests

Opening a page on this site contacts **no** server other than the host:

- **Fonts** (Archivo, variable) are in `fonts/`, latin and latin-ext subsets only,
  not loaded from Google Fonts.
- **Scripts**: none from third parties. The page script is inline.

This is what `privacy/` asserts, so **if you add a CDN link, an embedded video, a
map or an analytics tag, the privacy policy becomes false.** Update it in the same
commit.

To refresh the fonts: fetch the Google Fonts CSS with a modern browser user-agent,
keep the `latin` and `latin-ext` `@font-face` blocks, download each unique woff2
once, and rewrite the `src` URLs to `/fonts/…`. Watch out for variable fonts — several
weights share one file, so name files by URL, not by weight, or you will emit
`@font-face` rules pointing at files that do not exist.

## Languages

English and German. The visitor's language comes from `navigator.languages`; an
unsupported locale falls back to English. A manual choice via the EN/DE switch wins
and is remembered in `localStorage` under `nc-lang` — the same key on all three
pages, so the choice carries across.

- **Home page:** every translatable node carries a `data-i18n` key resolved against
  the `I18N` object. Edit texts in `_build/i18n.json`, the markup in
  `_build/index.tpl.html`, then run `node _build/build.mjs`. `data-i18n-html` marks the five
  values that contain markup (`hero.h1`, `hero.lede`, `faq.4a`, `f.consent`, `ent.addrv`). If you
  add markup to a value, you must add that attribute too, or it will render as
  visible tags.
- **Legal pages:** a different mechanism — parallel `<span data-en>` / `<span data-de>`
  pairs, switched by CSS on `html[lang]`. Both spans are always in the DOM.

The FAQ JSON-LD is generated from the English `faq.*` values by `_build/build.mjs`,
so the structured data cannot drift from the visible text.

## Enquiry form

`FORM_ENDPOINT` in the inline script is empty. While it is empty, submitting the form
composes a pre-filled `mailto:` draft — the form works today and is never a dead end.
Paste a Formspree/Basin/worker URL there to switch it to a real POST; the code sends
JSON and already handles the failure path.

**When you set an endpoint, update `privacy/` section 5** — it currently states that
no form service is configured and promises to name one before that changes.

Spam handling is a hidden honeypot field (`_fax`). No captcha, no IP evaluation.

## Design (redesign 2026-11-15)

The dark "aurora + starfield + point-cloud head" look was replaced by a light,
calmer system. The reasoning: the people who decide on this site are a managing
director reading in daylight and a bank or PSP compliance reviewer checking the
entity. Both are served by legibility and visible company facts, not atmosphere.

- **Tokens** live at the top of the `<style>` block in `index.html` and again in
  `sub.css` (the three reading pages). Warm paper `#F7F4EF`, ink `#1D1A17`, one
  accent: clay `#D97757` as a surface (buttons, active states), `#A44A2B` when it
  has to be text on paper (4.5:1). The contact block is the only dark surface.
- **Type** is one self-hosted variable family, Archivo (weight 100–900, width
  62–125%). Width replaces a second typeface: ~114% for display, 100% for text,
  ~78% uppercase for labels. One woff2 (latin) + one (latin-ext), ~90 KB each.
- **Motion**: see Round 2 below. No GSAP, no Lenis, no loader.
  `prefers-reduced-motion` turns all of it off.
- **The page is visible without JavaScript.** The EN text is baked into the
  markup at build time; the script only switches language and adds motion.
- **Company record** (legal name, form, state, address, managing member) is back
  on the home page in `#company`. The EIN stays on `/imprint/` only.
- `vendor/` and the old font files are no longer referenced by any page.

### Round 2 (2026-11-16): the Core, motion, effects

- **The Core** (hero object) is a Cycles render, not a 3D library: `_build/blender/core.py`
  (Blender 5.2, rendered on the Mac Studio, 1600x1600, 60 frames, transparent film with
  a shadow catcher) and `_build/blender/frames.py` (keeps only the contact shadow, crops
  to the object, writes `core/d/NNN.webp` 920x1220 for desktop and `core/m/NNN.webp`
  720 wide, 48 of the frames, for phones). Frame 0 is the poster and is preloaded; the other frames load
  after `load`, coarse to fine, and are drawn into a canvas by scroll position.
- While the core opens, the hero pins (`.hero.pinned`, height set by the script). No
  JS or `prefers-reduced-motion`: no pin, the closed core as a still image.
- Effects rebuilt in plain CSS/JS after aceternity and magicui originals (21st.dev needs
  a login): spotlight cards (systems, panels), border beam (run log), animated grid
  cells (hero), marquee of the real service names, magnetic primary buttons, headline
  word reveal, blur-in reveals, process line that draws itself, scroll hairline.
- Still no third-party requests. Everything above is self-hosted.

### Round 3 (2026-11-16): every section gets its moment

- **Objects:** each service and each system has its own small rendered object in the
  same studio as the Core (`_build/blender/objects.py`, 9 objects, 24 frames each, a
  110-degree sweep so the face never turns edge-on). `_build/blender/objframes.py` lays the frames side by side into one strip
  per object: `obj/d/<name>.webp` (392 px frames) and `obj/m/<name>.webp` (240 px). The
  page loads a strip when it comes near and turns it with scroll (background-position).
- **How we work** plays as one pinned sequence: a ceramic dial with a terracotta arc
  that fills, one step at a time. Without JS or with reduced motion it is the plain
  four-step timeline as before.
- **Founder:** portrait in an arch with a bead on an orbit.
- **Contact:** the Core from the hero closes again above the contact panel. It reuses
  the frames already loaded for the hero, so it costs nothing extra.
- Section headlines rise word by word; FAQ answers open with height where supported.
- Glow lines of the Core re-rendered in a deeper terracotta (`--glow`, `--g0`, `--g1`).

### Round 4 (2026-11-16): hero fix, dark theme

- **Hero fix.** In round 3 the hero core stayed at "Open 0 %". The frame painter was
  called `paint`, and the run-log code further down declares `function paint()` inside an
  `if` block. In sloppy mode that block-level declaration overwrites the outer `var
  paint` when the block runs, so every scroll repainted the run log instead of the core.
  Now `paintCore` / `paintTrace`. Keep names unique inside the main IIFE.
- **Dark theme.** Toggle in the header (`#themeBtn`), choice in `localStorage` under
  `nc-theme` (try/catch), otherwise `prefers-color-scheme`. Set by an inline script in
  `<head>` before the first paint, so there is no flash. Dark tokens are defined twice:
  `:root[data-theme="dark"]` and, for visitors without JS, under the media query. The
  renders stay as they are: their contact shadow is black with alpha and reads as a soft
  shadow on anthracite. The dial stays a light ceramic disc. Legal pages are light only.

### Building index.html

`node _build/build.mjs` generates `index.html` from `_build/index.tpl.html` plus
`_build/i18n.json` (and `org.jsonld`), so the default
markup, the JSON-LD FAQ and both languages cannot drift apart. The build script
also refuses to run if the business description (`hero.lede`, EN and DE) differs
from the previous version by a single character.

## Regenerating og.png

`og.png` (1200×630) and `logo.png` (512×512, used in the Organization JSON-LD and
as apple-touch-icon) are rendered with Playwright from the new tokens; the script is
`~/Claude/playwright/_nextcore-assets.mjs`.

## Testing before you push

- Load at 1440px and at 390px, scroll the whole page, check the console is clean.
- Submit the empty form: it must block and mark five fields.
- Switch EN/DE and reload — the choice must survive, on all three pages.
- Cmd-P: the print stylesheet renders a clean white document with every FAQ answer
  open and the form hidden.
