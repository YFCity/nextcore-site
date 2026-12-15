#!/usr/bin/env python3
"""Builds the static subpages of the B2B catalog:
   /katalog/berichte/            (overview)
   /katalog/berichte/solar/      Fallbericht Solar
   /katalog/berichte/vertrieb/   Fallbericht Vertriebsaufbau
   /katalog/berichte/wirkung/    Wirkungsbericht
   /katalog/berichte/branchen/   Branchen-Übertrag
   /katalog/skalierung/          Skalierungspläne + Szenario-Rechner
Shared look: /katalog/bericht.css + /katalog/bericht.js (copied tokens of /katalog/).
Run:  python3 _build/katalog/berichte.py   (from the repo root)
PDFs: ~/Claude/playwright/run.sh _kat-pdf.mjs <out.pdf> <path> "<title>"
"""
import os, html
from urllib.parse import quote

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE = 'https://nextcore-technologies.com'

MARK = '<svg class="mark" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6" fill="#1D1A17" class="mark-bg"/><circle cx="12" cy="12" r="6.6" stroke="#D97757" stroke-opacity=".55" stroke-width="1.2"/><circle cx="12" cy="12" r="2.7" fill="#D97757"/></svg>'
THEME_BTN = '<button class="theme" id="themeBtn" type="button" aria-pressed="false" aria-label="Dunkelmodus" title="Dunkelmodus"><svg viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="moonCut"><rect width="24" height="24" fill="#fff"/><circle class="cut" cx="24" cy="4" r="7" fill="#000"/></mask></defs><circle class="orb" cx="12" cy="12" r="5" mask="url(#moonCut)"/><g class="rays"><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g></svg></button>'
ARROW = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M1 7h11M8 3l4 4-4 4" stroke="currentColor" stroke-width="1.6"/></svg>'

# Site-wide navigation, identical on /katalog/, /solutions/, /downloads/ and these reports.
NAV = [('/katalog/', 'Katalog', 'katalog'), ('/solutions/', 'Solutions', 'solutions'),
       ('/katalog/berichte/', 'Ergebnisse', 'berichte'), ('/downloads/', 'Downloads', 'downloads')]
DRAWER = [('/katalog/berichte/', 'Berichte aus Projekten'), ('/katalog/berichte/solar/', 'Fallbericht Solar'),
          ('/katalog/berichte/vertrieb/', 'Fallbericht Vertriebsaufbau'), ('/katalog/berichte/wirkung/', 'Wirkungsbericht'),
          ('/katalog/berichte/branchen/', 'Branchen-Übertrag'), ('/katalog/skalierung/', 'Skalierungspläne'), ('/', 'Zur Startseite')]


def page(path, title, desc, active, body, pdf=None, crumbs=(), extra_js=''):
    cur = ' aria-current="page"'
    links = ''.join(f'<a href="{h}"{cur if k == active else ""}>{t}</a>' for h, t, k in NAV)
    drawer = ''.join(f'<a href="{h}">{t}</a>' for h, t in DRAWER)
    pdf_btn = f'<a class="btn btn-quiet btn-pdf" href="{pdf}" download>PDF</a>' if pdf else ''
    cr = ''
    if crumbs:
        parts = []
        for i, (h, t) in enumerate(crumbs):
            parts.append(f'<a href="{h}">{t}</a>' if h else f'<span aria-current="page">{t}</span>')
        cr = '<nav class="crumbs" aria-label="Pfad">' + '<span aria-hidden="true">/</span>'.join(parts) + '</nav>'
    pdf_foot = f'<a class="no-print" href="{pdf}" download>Diesen Bericht als PDF</a>' if pdf else ''
    return f'''<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{html.escape(title)} | NextCore von M. De Luca</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{SITE}{path}">
<meta name="theme-color" content="#F7F4EF" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#151311" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
<meta name="robots" content="index,follow">
<meta property="og:type" content="article">
<meta property="og:site_name" content="NextCore">
<meta property="og:title" content="{html.escape(title)} | NextCore von M. De Luca">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:image" content="{SITE}/og.png">
<meta property="og:locale" content="de_DE">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/logo.png">
<link rel="preload" href="/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin>
<script>
/* theme before first paint: same key as the rest of the site ('nc-theme') */
(function(){{var d=document.documentElement,t;try{{t=localStorage.getItem('nc-theme')}}catch(e){{}}
if(t!=='light'&&t!=='dark')t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
d.setAttribute('data-theme',t);d.className+=" js";}})();
</script>
<link rel="stylesheet" href="/katalog/bericht.css">
</head>
<body>
<a class="skip" href="#main">Zum Inhalt springen</a>
<header id="hdr">
  <div class="wrap">
    <nav class="nav sub-nav" aria-label="Katalog">
      <a class="brand" href="/katalog/" aria-label="NextCore, Katalog">{MARK}<b>Next<span>Core</span></b><small>Katalog</small></a>
      <div class="navlinks">{links}</div>
      <div class="nav-right">
        {THEME_BTN}
        {pdf_btn}
        <a class="btn btn-primary" href="/katalog/#anfrage">Anfrage</a>
        <button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="drawer" aria-label="Menü"><span></span></button>
      </div>
    </nav>
  </div>
</header>
<div class="drawer" id="drawer" hidden>
  <nav class="dr-pages" aria-label="Seiten">{links}</nav>
  <nav aria-label="Berichte">{drawer}</nav>
  <a class="btn btn-primary" href="/katalog/#anfrage">Anfrage</a>
</div>
<main id="main">
<div class="wrap">
{body.replace('{{CRUMBS}}', cr)}
  <footer>
    <div class="foot-top">
      <a class="brand" href="/" aria-label="NextCore, Startseite">{MARK}<b>Next<span>Core</span></b></a>
      <a class="tlink" href="mailto:support@nextcore-technologies.com">support@nextcore-technologies.com</a>
    </div>
    <nav class="footnav" aria-label="Weitere Seiten">
      <a href="/katalog/">Leistungskatalog</a>
      <a href="/solutions/">Solutions</a>
      <a href="/downloads/">Downloads</a>
      <a href="/katalog/berichte/">Berichte</a>
      <a href="/katalog/skalierung/">Skalierung</a>
      <a href="/imprint/">Impressum</a>
      <a href="/privacy/">Datenschutz</a>
      {pdf_foot}
    </nav>
    <p>NextCore von M. De Luca. Leistungen ausschließlich für Unternehmen. Stand: Dezember 2026.</p>
    <p class="print-only">Online: nextcore-technologies.com{path}</p>
  </footer>
</div>
</main>
<script src="/katalog/bericht.js" defer></script>
{extra_js}
<script src="/frische.js" defer></script>
</body>
</html>
'''


def write(path, content):
    f = os.path.join(ROOT, path.lstrip('/'), 'index.html')
    os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, 'w').write(content)
    print('wrote', f)


def endcta(title, text, thema='Acuvend: visuelle Systeme (jede Branche)'):
    return f'''
  <section class="endcta" aria-labelledby="h-end">
    <h2 id="h-end">{title}</h2>
    <p>{text}</p>
    <div class="actions">
      <a class="btn btn-primary" href="/katalog/{"?thema=" + html.escape(quote(thema)) if thema else ""}#anfrage">Projekt anfragen {ARROW}</a>
      <a class="btn btn-quiet" href="/katalog/berichte/">Alle Berichte</a>
    </div>
    <p class="print-only">Anfrage: nextcore-technologies.com/katalog/#anfrage · support@nextcore-technologies.com</p>
  </section>'''


SOURCE = 'Projektauswertung NextCore, Solar-Kampagne'

# ───────────────────────── 1 · Fallbericht Solar ─────────────────────────
X0, X1, MAXP = 92, 404, 40


def bar(y, pct, cls, label, tip):
    w = (X1 - X0) * pct / MAXP
    x = X0
    r = 4
    d = f'M{x} {y} H{x + w - r:.2f} Q{x + w:.2f} {y} {x + w:.2f} {y + r} V{y + 24 - r} Q{x + w:.2f} {y + 24} {x + w - r:.2f} {y + 24} H{x} Z'
    return (f'<g class="hit" data-tip="{tip}">'
            f'<rect class="hl" x="0" y="{y - 6}" width="440" height="36" fill="transparent"/>'
            f'<text class="rowl" x="0" y="{y + 17}">{label}</text>'
            f'<path class="bar {cls}" d="{d}"/>'
            f'<text class="val" x="{x + w + 8:.2f}" y="{y + 17}">{pct} %</text></g>')


grid = ''.join(f'<line x1="{X0 + (X1 - X0) * p / MAXP:.2f}" x2="{X0 + (X1 - X0) * p / MAXP:.2f}" y1="14" y2="112"/>' for p in (0, 10, 20, 30, 40))
ticks = ''.join(f'<text class="ax" x="{X0 + (X1 - X0) * p / MAXP:.2f}" y="132" text-anchor="middle">{p} %</text>' for p in (0, 10, 20, 30, 40))
CHART = f'''<figure class="chart" data-reveal>
      <p class="ctitle">Antwortquote vor und nach dem visuellen System</p>
      <p class="cap">Anteil der angesprochenen Betriebe, die geantwortet haben. Ein Wert je Zeitraum.</p>
      <svg viewBox="0 0 440 140" role="img" aria-labelledby="ch-t ch-d">
        <title id="ch-t">Antwortquote vorher 5 Prozent, nachher 37 Prozent</title>
        <desc id="ch-d">Zwei waagerechte Balken auf einer Achse von 0 bis 40 Prozent. Vorher: 5 Prozent. Nachher, mit visuellem System: 37 Prozent.</desc>
        <g class="grid">{grid}</g>
        <g>{bar(24, 5, 'pre', 'Vorher', 'Vorher: 5 % Antwortquote')}{bar(72, 37, '', 'Nachher', 'Nachher, mit visuellem System: 37 % Antwortquote')}</g>
        {ticks}
      </svg>
      <span class="tip" aria-hidden="true"></span>
      <div class="tblwrap"><table class="tbl"><caption class="vh">Antwortquote als Tabelle</caption>
        <thead><tr><th scope="col">Zeitraum</th><th scope="col" class="n">Antwortquote</th><th scope="col">Quelle</th></tr></thead>
        <tbody><tr><th scope="row">Vorher</th><td class="n">5 %</td><td>{SOURCE}</td></tr>
        <tr><th scope="row">Nachher (mit visuellem System)</th><td class="n">37 %</td><td>{SOURCE}</td></tr></tbody></table></div>
    </figure>'''

solar = f'''
  <section class="rep-hero" aria-labelledby="h1">
    {{{{CRUMBS}}}}
    <div class="doc">
      <p class="eyebrow label">Fallbericht · Acuvend · Solar</p>
      <h1 id="h1">Solar: Antwortquote von 5 % auf <em>37 %</em>.</h1>
      <p class="lede">Im Solarprojekt hat Acuvend das Anschreiben verändert: Statt eines Textes über Photovoltaik zeigte Acuvend den angesprochenen Betrieben <strong>ihr eigenes Gebäude</strong>, mit Dachfläche, Belegung in 3D, Rechnung und Präsentation. Dieser Bericht zeigt die Zahlen, den Ablauf und was die Zahlen nicht sagen.</p>
      <div class="meta"><span class="pill c">Fallbeispiel</span><span class="pill">Branche: Solar / Photovoltaik</span><span class="pill">Kunden: Gewerbebetriebe</span></div>
    </div>
    <div class="stats" data-reveal>
      <div class="stat"><span class="label">Antwortquote</span><span class="v">5&nbsp;% <small>&rarr;</small> <em>37&nbsp;%</em></span><p>Anteil der angesprochenen Betriebe, die geantwortet haben, vor und nach dem Einsatz des visuellen Systems.</p><p class="src"><b>Quelle:</b> {SOURCE}</p></div>
      <div class="stat"><span class="label">Umsatz im Projekt</span><span class="v"><em>+180&nbsp;%</em></span><p>Veränderung des Umsatzes im Solarprojekt im Vergleich vor und nach dem Einsatz des visuellen Systems.</p><p class="src"><b>Quelle:</b> {SOURCE}</p></div>
    </div>
    {CHART}
  </section>

  <section aria-labelledby="h-a">
    <div class="sec-head"><p class="label"><b>01</b> Was sich verändert hat</p><h2 id="h-a">Vom Text über Solar zum Bild vom eigenen Dach.</h2></div>
    <div class="ba">
      <div><h3>Typischer Ablauf ohne visuelles System</h3><ol>
        <li>Betriebe aus Listen oder Verzeichnissen anschreiben</li>
        <li>Allgemeiner Text über Photovoltaik, Vorteile in Worten</li>
        <li>Ob das Dach passt, zeigt sich erst im Gespräch</li>
        <li>Rechnung und Angebot entstehen nach dem Termin</li>
      </ol></div>
      <div class="after"><h3>Mit Acuvend</h3><ol>
        <li>Dächer vorab prüfen: bestehende Anlagen und ungeeignete Dächer fallen raus</li>
        <li>Für jeden Betrieb: eigenes Gebäude, Dachfläche, Belegung in 3D</li>
        <li>Rechnung und Präsentation als PDF, mit Hinweis, was Schätzung ist</li>
        <li>Das Gespräch beginnt beim Bild, nicht bei der Erklärung</li>
      </ol></div>
    </div>
    <p class="src">„Ohne visuelles System“ beschreibt den üblichen Ablauf in der Branche, nicht einen gemessenen Prozess. „Mit Acuvend“ beschreibt, was die Plattform in der Kampagne getan hat.</p>
  </section>

  <section aria-labelledby="h-b">
    <div class="sec-head"><p class="label"><b>02</b> Kampagnendaten</p><h2 id="h-b">Was in einer Kampagne des Projekts belegt ist.</h2>
      <p class="sub">Auszug aus einer Kampagne des Solarprojekts (Region Stuttgart und Tübingen, Herbst 2026). Jede Zahl stammt aus einer Datei des Projekts. Firmennamen nennen wir nicht.</p></div>
    <div class="tblwrap"><table class="tbl">
      <caption class="vh">Kampagnendaten mit Quelle</caption>
      <thead><tr><th scope="col">Was</th><th scope="col" class="n">Wert</th><th scope="col">Quelle im Projekt</th></tr></thead>
      <tbody>
        <tr><th scope="row">Dächer im Ausgangspool<small>Gewerbedächer ab 1.000 m², aus OpenStreetMap</small></th><td class="n">1.230</td><td>Vorfilter-Lauf, 29.09.2026<small>vorfilter-stuttgart.json</small></td></tr>
        <tr><th scope="row">Nach Dubletten, Ketten und Sperrliste</th><td class="n">338</td><td>ebenda</td></tr>
        <tr><th scope="row">Raus wegen bestehender Anlage<small>20 laut OpenStreetMap, 89 laut Marktstammdatenregister</small></th><td class="n">109</td><td>ebenda</td></tr>
        <tr><th scope="row">Dächer mit Sichtbefund am Luftbild<small>15 gut geeignet, 77 mit Vorbehalt, 77 ungeeignet, 71 kein Zielkunde</small></th><td class="n">240</td><td>Sichtprüfung<small>sicht-stuttgart.json</small></td></tr>
        <tr><th scope="row">Nach Prüfung freigegeben</th><td class="n">92</td><td>Freigabe, 29.09.2026<small>freigabe-stuttgart.json</small></td></tr>
        <tr><th scope="row">Betriebe in der Kampagne<small>207 Mittelstand, 25 Konzerne</small></th><td class="n">232</td><td>Kampagnendatei, Stand 29.09.2026<small>stuttgart-0210.json</small></td></tr>
        <tr><th scope="row">Davon erreichbar per Telefon / Website / E-Mail</th><td class="n">143 / 172 / 94</td><td>ebenda</td></tr>
        <tr><th scope="row">Zeitraum Aufbau bis Gesprächstermin vor Ort</th><td class="n">21.09. – 02.10.2026</td><td>ebenda (angelegt, Zieltermin)</td></tr>
      </tbody></table></div>
    <p class="src">Diese Tabelle zeigt, wie die Plattform in einer Kampagne gearbeitet hat. Sie ist nicht die Rechengrundlage der beiden Ergebniszahlen oben; die stammen aus der {SOURCE}.</p>
  </section>

  <section aria-labelledby="h-c">
    <div class="sec-head"><p class="label"><b>03</b> Was visuell anders war</p><h2 id="h-c">Vier Dinge, die der Betrieb sehen konnte.</h2></div>
    <ul class="feat mt">
      <li><h3>Sein Gebäude, nicht ein Beispielhaus</h3><p>Grundriss und Dachfläche kommen aus der Adresse. Der Empfänger erkennt sein eigenes Dach.</p></li>
      <li><h3>Belegung in 3D</h3><p>Module auf dem Dach als Modell, mit Umgebung aus Kartendaten. Gerendert, nicht vermessen, und so beschriftet.</p></li>
      <li><h3>Zahlen mit Herkunft</h3><p>Fläche, Leistung und Annahmen stehen in der Präsentation, dazu der Hinweis, dass es eine Schätzung ist.</p></li>
      <li><h3>Ein PDF zum Weitergeben</h3><p>Wer nicht allein entscheidet, kann das Bild der Geschäftsführung oder dem Partner zeigen.</p></li>
    </ul>
  </section>

  <section aria-labelledby="h-d">
    <div class="sec-head"><p class="label"><b>04</b> Methode und Grenzen</p><h2 id="h-d">Was diese Zahlen sagen und was nicht.</h2></div>
    <div class="prose mt doc">
      <ul class="dash">
        <li><strong>Herkunft:</strong> Beide Ergebniszahlen stammen aus der {SOURCE}. Sie vergleichen den Zeitraum vor dem Einsatz des visuellen Systems mit dem Zeitraum danach.</li>
        <li><strong>Antwortquote</strong> heißt hier: Anteil der angesprochenen Betriebe, die geantwortet haben. Eine Antwort ist noch kein Auftrag.</li>
        <li><strong>Umsatz +180 %</strong> beschreibt die Veränderung im Solarprojekt selbst, nicht eine Prognose für andere Betriebe.</li>
        <li><strong>Mehr als ein Faktor:</strong> Mit dem Bild kamen auch die Vorprüfung der Dächer und eine schärfere Zielgruppe. Die Auswertung trennt diese Einflüsse nicht. Eine Kontrollgruppe gab es nicht.</li>
        <li><strong>Ein Projekt, eine Branche:</strong> Ob sich die Werte in Ihrer Branche wiederholen, lässt sich erst messen. Dafür ist der Pilot da (siehe <a class="tlink" href="/katalog/skalierung/">Skalierungsplan</a>).</li>
        <li><strong>Einsicht:</strong> Die Rohdaten gehören zum Projekt. Wie gerechnet wurde, zeigen wir Ihnen im Gespräch.</li>
      </ul>
    </div>
    <div class="warnbox mt" role="note"><span><b>Keine Zusage.</b> Die Zahlen beschreiben ein abgeschlossenes Projekt. Sie sind kein Versprechen für Ihr Ergebnis.</span></div>
  </section>
  {endcta('Wollen Sie wissen, wie das in Ihrer Branche aussieht?', 'Schreiben Sie uns, was Ihr Kunde heute verstehen muss, bevor er unterschreibt. Wir sagen Ihnen, welches Bild Acuvend daraus machen kann, oder dass es nicht passt.')}
'''

# ───────────────────────── 2 · Wirkungsbericht ─────────────────────────
wirkung = f'''
  <section class="rep-hero" aria-labelledby="h1">
    {{{{CRUMBS}}}}
    <div class="doc">
      <p class="eyebrow label">Wirkungsbericht · Acuvend</p>
      <h1 id="h1">Warum visuelle Systeme <em>verkaufen</em>.</h1>
      <p class="lede">Ein Angebot, das der Kunde sieht, muss er nicht erst übersetzen. Dieser Bericht beschreibt, wie Kunden auf ein Bild ihres eigenen Projekts reagieren, was öffentliche Forschung dazu sagt und wo Bilder nichts bringen. Ohne erfundene Statistik.</p>
      <div class="meta"><span class="pill c">Mechanismus</span><span class="pill">Mit Quellen</span><span class="pill">Grenzen offen</span></div>
    </div>
  </section>

  <section aria-labelledby="h-a">
    <div class="sec-head"><p class="label"><b>01</b> Was beim Kunden passiert</p><h2 id="h-a">Fünf Reaktionen, die wir in Gesprächen sehen.</h2>
      <p class="sub">Beobachtungen aus unseren Projekten, beschrieben als Verhalten. Keine Messung, keine Aussage über das Gehirn.</p></div>
    <ol class="phases">
      <li><div class="ph"><span class="label">1 · Erkennen</span><b>„Das ist ja unser Gebäude.“</b></div><div class="prose"><p>Der Kunde erkennt sein eigenes Objekt. Er muss sich nichts vorstellen, er prüft, ob es stimmt. Das Gespräch beginnt mit seinem Fall statt mit einer Produktbeschreibung.</p></div></li>
      <li><div class="ph"><span class="label">2 · Verstehen</span><b>Weniger Rückfragen zu Zahlen</b></div><div class="prose"><p>Wenn eine Menge im Angebot auf einem Plan zu sehen ist und eine Erklärseite zeigt, woher sie kommt, wird über den Wert gesprochen, nicht über die Rechnung.</p></div></li>
      <li><div class="ph"><span class="label">3 · Gemeinsam ansehen</span><b>Ein Bildschirm statt zwei Sichtweisen</b></div><div class="prose"><p>Verkäufer und Kunde schauen auf dasselbe Bild. Änderungswünsche zeigen sich direkt daran: „Hier lieber nicht“, „Die Treppe weiter nach links“.</p></div></li>
      <li><div class="ph"><span class="label">4 · Weitergeben</span><b>Das Bild reist mit</b></div><div class="prose"><p>Wer nicht allein entscheidet, zeigt das Bild oder PDF dem Partner, der Geschäftsführung oder der Bank. Ein Text wird dabei gekürzt, ein Bild bleibt gleich.</p></div></li>
      <li><div class="ph"><span class="label">5 · Vertrauen</span><b>Offen markiert, was Schätzung ist</b></div><div class="prose"><p>Jede Darstellung sagt, was vermessen und was illustriert ist, und wo Beispieldaten stehen. Das kostet etwas Glanz und bringt Glaubwürdigkeit.</p></div></li>
    </ol>
  </section>

  <section aria-labelledby="h-b">
    <div class="sec-head"><p class="label"><b>02</b> Was Forschung sagt</p><h2 id="h-b">Zwei öffentliche Quellen, vorsichtig gelesen.</h2></div>
    <div class="rcards">
      <div class="rcard"><span class="label">Lernforschung</span><b>Mit Wort und Bild lernen Menschen besser als mit Wort allein.</b><span class="d">Das „Multimedia-Prinzip“: Menschen lernen besser aus Worten und Bildern als aus Worten allein. Die Forschung dazu kommt aus dem Lernen, nicht aus dem Verkauf. Wir lesen sie so: Ein Angebot mit Plan und Bild ist leichter zu verstehen als eines nur aus Positionen.</span><span class="src">Fletcher, J. D. &amp; Tobias, S. (2005): The Multimedia Principle. In R. E. Mayer (Hrsg.), The Cambridge Handbook of Multimedia Learning. Cambridge University Press. <a class="tlink" href="https://www.cambridge.org/core/books/cambridge-handbook-of-multimedia-learning/multimedia-principle/140D9725B15655A62E0F7861AE1BA991" rel="noopener" target="_blank">cambridge.org</a></span></div>
      <div class="rcard"><span class="label">Nutzerforschung</span><b>Bilder mit Inhalt werden angesehen, Schmuckbilder übersprungen.</b><span class="d">Blickverlaufsstudien der Nielsen Norman Group zeigen: Nutzer beachten Bilder, die Informationen zur Aufgabe tragen, und ignorieren rein dekorative Bilder. Für uns heißt das: Das Bild muss das Projekt des Kunden zeigen, nicht ein schönes Symbolfoto.</span><span class="src">Nielsen, J. (2010): Photos as Web Content. Nielsen Norman Group. <a class="tlink" href="https://www.nngroup.com/articles/photos-as-web-content/" rel="noopener" target="_blank">nngroup.com</a></span></div>
    </div>
    <p class="src">Keine der beiden Quellen untersucht Angebote im Handwerk oder Vertrieb. Sie stützen die Richtung, nicht eine bestimmte Zahl. Unsere eigene Zahl steht im <a class="tlink" href="/katalog/berichte/solar/">Fallbericht Solar</a>, mit Quelle und Grenzen.</p>
  </section>

  <section aria-labelledby="h-c">
    <div class="sec-head"><p class="label"><b>03</b> Wo Bilder nichts bringen</p><h2 id="h-c">Ein visuelles System ersetzt kein gutes Angebot.</h2></div>
    <ul class="feat t3 mt">
      <li><h3>Falsche Zielgruppe</h3><p>Wer kein passendes Dach, keinen Bedarf oder kein Budget hat, wird durch ein Bild nicht zum Kunden. Deshalb prüfen wir vorher.</p></li>
      <li><h3>Schmuck statt Inhalt</h3><p>Ein schönes Rendering ohne Bezug zum Projekt wird übersehen. Es muss das Objekt des Kunden zeigen.</p></li>
      <li><h3>Unklare Preise</h3><p>Wenn das Bild begeistert, die Zahl darunter aber nicht stimmt, kippt das Vertrauen. Preise kommen nur aus Ihrem Katalog.</p></li>
      <li><h3>Zu viel Glanz</h3><p>Ausstattung, die niemand bestellt hat, weckt falsche Erwartungen. Beispielhafte Ausstattung wird markiert.</p></li>
      <li><h3>Kein Nachfassen</h3><p>Das Bild öffnet das Gespräch. Führen muss es weiterhin ein Mensch.</p></li>
      <li><h3>Kein Messpunkt</h3><p>Ohne vorher festgelegte Zahl weiß niemand, ob es gewirkt hat. Darum messen wir ab Tag 1.</p></li>
    </ul>
  </section>

  <section aria-labelledby="h-d">
    <div class="sec-head"><p class="label"><b>04</b> Was wir messen</p><h2 id="h-d">Vier Zahlen, vorher festgelegt.</h2>
      <p class="sub">Jede Zahl wird dort gezählt, wo sie passiert, und getrennt nach Quelle, Team und Zeitraum ausgewertet. Laufende Tage zählen erst, wenn sie vorbei sind.</p></div>
    <div class="tblwrap"><table class="tbl">
      <thead><tr><th scope="col">Messpunkt</th><th scope="col">Wie gezählt</th><th scope="col">Wo</th></tr></thead>
      <tbody>
        <tr><th scope="row">Antwortquote</th><td>Antworten geteilt durch angesprochene Betriebe</td><td>CRM bzw. Postfach</td></tr>
        <tr><th scope="row">Termine</th><td>Gebuchte Gespräche je angesprochenem Betrieb</td><td>Kalender bzw. CRM</td></tr>
        <tr><th scope="row">Abschlussquote</th><td>Aufträge geteilt durch Termine</td><td>CRM</td></tr>
        <tr><th scope="row">Zeit bis Angebot</th><td>Tage von Anfrage bis versendetem Angebot</td><td>Plattform</td></tr>
      </tbody></table></div>
  </section>
  {endcta('Welches Bild braucht Ihr Kunde?', 'Beschreiben Sie, was Ihr Kunde heute verstehen muss, bevor er unterschreibt. Wir antworten innerhalb eines Werktags.')}
'''

# ───────────────────────── 3 · Branchen-Übertrag ─────────────────────────
HAVE = [
    ('Solar', 'Dach aus der Adresse, Modulbelegung in 3D, Kamerafahrt', 'Adresse, Ihr Modulkatalog und Preise', 'Vorhanden'),
    ('Wohnbau', 'Vom Grundriss ins Exposé, Gebäude als Modell, Kamerafahrt', 'Grundriss (IFC, DXF oder Foto), Ausstattungsliste', 'Vorhanden'),
    ('Tiny Houses', 'Haustyp, Anzahl und Abstände auf dem Grundstück, Investition', 'Haustypen, Preise, Grundstück', 'Vorhanden'),
    ('Fliesen', 'Flächen je Raum, Mengen, Kundenansicht', 'Grundriss, Fliesenkatalog', 'Vorhanden'),
    ('Innenausbau', 'Treppe, Galerie, Einbauten im Grundriss, Prüfung nach DIN 18065', 'Grundriss, Ihr Katalog', 'Vorhanden'),
    ('Garten- und Landschaftsbau', 'Flächen, Unterbau und Ausstattung mit Mengen aus dem Lageplan', 'Lageplan, Ihr Katalog', 'Vorhanden'),
    ('Pool', 'Umriss, Tiefenprofil, Wasserinhalt mit Erklärseite', 'Maße oder Skizze, Katalog', 'Vorhanden'),
    ('Architektur', 'Flächen nach DIN 277 und WoFlV, Planliste, Angebot', 'Pläne (IFC, DXF, PDF)', 'Vorhanden'),
    ('Dach, Fenster, Elektro', 'Dachflächen und Längen aus dem Gebäude-Scan, Fensterliste aus dem Grundriss, Elektro-Punkte je Raum nach Ihren Regeln', 'Gebäude-Scan oder Grundriss, Ihre Regeln und Ihr Katalog', 'Vorhanden'),
]
MAYBE = [
    ('Immobilienvermarktung', 'Objekt als Kamerafahrt, Grundriss, Exposé je Einheit, Kunden-Link', 'Grundrisse, Lage, Ausstattung, Freigabe des Eigentümers', 'Klein: Wohnbau-Modul und Exposé gibt es, Vorlagen und Texte anpassen'),
    ('Möbel und Interior', 'Raum mit Ihren Möbeln, Varianten, Stückliste mit Preisen', 'Raummaße oder Grundriss, 3D-Modelle Ihrer Produkte', 'Mittel: Produktmodelle einbinden, Platzierungsregeln'),
    ('Messebau', 'Stand im Hallenplan, Kamerafahrt, Mengen und Angebot', 'Standmaße, Hallenplan, Baukasten-Katalog', 'Mittel: neuer Katalog, Mengenlogik für Systembau'),
    ('Event und Veranstaltungsflächen', 'Bestuhlung, Bühne, Wege im Lageplan, Varianten', 'Lageplan, Inventar, Personenzahl', 'Mittel: Anordnungsregeln, Flächenprüfung'),
    ('Industrieanlagen und Hallen', 'Halle mit Anlagen, Wege, Ausbaustufen als Film', 'Hallenpläne, Anlagenmaße, Sicherheitsabstände', 'Groß: neue Geometrie und Prüfregeln, enge Abstimmung mit Fachplanern'),
    ('Landschaftsplanung im großen Maßstab', 'Gelände, Flächen, Bauabschnitte als Kamerafahrt', 'Lageplan, Höhen, Pflanzlisten', 'Mittel: baut auf Garten- und Landschaftsbau auf'),
]


def rows(items):
    return ''.join(f'<tr><th scope="row">{a}</th><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in items)


branchen = f'''
  <section class="rep-hero" aria-labelledby="h1">
    {{{{CRUMBS}}}}
    <div class="doc">
      <p class="eyebrow label">Branchen-Übertrag · Acuvend</p>
      <h1 id="h1">Dieselbe Maschine, <em>andere Branche</em>.</h1>
      <p class="lede">Acuvend macht aus Adresse, Plan oder Foto ein Bild, das der Kunde versteht. Was das Bild zeigt, hängt von der Branche ab. Der Aufbau bleibt gleich: Daten rein, Ihr Katalog, Prüfregeln, Bild und Angebot raus.</p>
      <div class="meta"><span class="pill c">Übertrag</span><span class="pill">11 Gewerke vorhanden</span><span class="pill">Weitere als Möglichkeit</span></div>
    </div>
  </section>

  <section aria-labelledby="h-a">
    <div class="sec-head"><p class="label"><b>01</b> Der gleiche Aufbau</p><h2 id="h-a">Fünf Bausteine je Branche.</h2></div>
    <ol class="track t5 mt">
      <li><b>Daten rein</b><small>Adresse, Plan, Foto oder Maße</small></li>
      <li><b>Ihr Katalog</b><small>Produkte, Preise, Annahmen</small></li>
      <li><b>Mengen und Prüfregeln</b><small>je Branche eigene Logik und Normen</small></li>
      <li class="you"><b>Bild</b><small>3D, Plan, Kamerafahrt, Erklärseite</small></li>
      <li><b>Angebot</b><small>PDF und Kunden-Link nach Freigabe</small></li>
    </ol>
  </section>

  <section aria-labelledby="h-b">
    <div class="sec-head"><p class="label"><b>02</b> Heute vorhanden</p><h2 id="h-b">Elf Gewerke laufen auf der Plattform.</h2>
      <p class="sub">Diese Module gibt es. Die Bilder im <a class="tlink" href="/katalog/#acuvend">Katalog</a> stammen daraus, mit Vorschau-Firmen und markierten Beispieldaten.</p></div>
    <div class="tblwrap"><table class="tbl"><thead><tr><th scope="col">Gewerk</th><th scope="col">Was das System zeigt</th><th scope="col">Welche Daten nötig sind</th><th scope="col">Stand</th></tr></thead>
      <tbody>{rows(HAVE)}</tbody></table></div>
  </section>

  <section aria-labelledby="h-c">
    <div class="sec-head"><p class="label"><b>03</b> Weitere Branchen</p><h2 id="h-c">Wohin die Maschine passt.</h2>
      <p class="sub">Das sind Möglichkeiten, keine Referenzen. In diesen Branchen haben wir noch kein Projekt umgesetzt. Der Aufwand ist eine Einschätzung aus dem Aufbau der vorhandenen Module.</p></div>
    <div class="tblwrap"><table class="tbl"><thead><tr><th scope="col">Branche</th><th scope="col">Was das System zeigen könnte</th><th scope="col">Welche Daten nötig wären</th><th scope="col">Aufwand</th></tr></thead>
      <tbody>{rows(MAYBE)}</tbody></table></div>
    <div class="honest mt"><p class="label">So lesen Sie den Aufwand</p><ul>
      <li><b>Klein:</b> vorhandenes Modul, neue Vorlagen, Texte und Katalog.</li>
      <li><b>Mittel:</b> neue Mengenlogik, eigene Erklärseite, neue Render-Vorlagen.</li>
      <li><b>Groß:</b> neue Geometrie oder Datenquelle und eigene Prüfregeln. Hier steht vor dem Aufbau immer ein schriftlicher Umfang mit Preis.</li>
    </ul></div>
  </section>

  <section aria-labelledby="h-d">
    <div class="sec-head"><p class="label"><b>04</b> Ihre Branche fehlt?</p><h2 id="h-d">Vier Fragen klären, ob es passt.</h2></div>
    <ul class="feat mt">
      <li><h3>Muss Ihr Kunde sich etwas vorstellen?</h3><p>Ein Raum, ein Gebäude, eine Fläche, eine Anlage. Wenn ja, kann ein Bild helfen.</p></li>
      <li><h3>Gibt es Daten zum Objekt?</h3><p>Adresse, Plan, Maße oder Fotos. Ohne Ausgangsdaten bleibt nur Illustration.</p></li>
      <li><h3>Rechnen Sie nach Mengen?</h3><p>Flächen, Stückzahlen, Längen. Dann kann das Angebot aus dem Bild kommen.</p></li>
      <li><h3>Gibt es Regeln oder Normen?</h3><p>Die prüft das System mit und meldet, was nicht passt.</p></li>
    </ul>
  </section>
  {endcta('Wir prüfen Ihre Branche, bevor Sie etwas zahlen.', 'Die Analyse klärt, welche Daten es gibt, welches Bild sinnvoll ist und was der Aufbau kostet. Oder dass es sich nicht lohnt.')}
'''

# ───────────────────────── 4 · Skalierung ─────────────────────────
skalierung = f'''
  <section class="rep-hero" aria-labelledby="h1">
    {{{{CRUMBS}}}}
    <div class="doc">
      <p class="eyebrow label">Skalierungspläne · Acuvend</p>
      <h1 id="h1">Klein anfangen, <em>messen</em>, dann ausrollen.</h1>
      <p class="lede">Zwei Pläne auf einer Seite: wie Acuvend in Ihrem Betrieb vom Pilot zu mehreren Standorten wächst, und wie wir Acuvend selbst in weitere Branchen bringen. Dazu ein Rechner für Ihr eigenes Szenario.</p>
      <div class="meta"><span class="pill c">Für Ihren Betrieb</span><span class="pill">Szenario-Rechner</span><span class="pill">Unser Plan für Acuvend</span></div>
    </div>
  </section>

  <section id="rollout" aria-labelledby="h-a">
    <div class="sec-head"><p class="label"><b>01</b> Rollout in Ihrem Betrieb</p><h2 id="h-a">Drei Stufen. Jede endet mit Ihrer Entscheidung.</h2></div>
    <ol class="phases">
      <li><div class="ph"><span class="label">Stufe 1</span><b>Pilot, 30 Tage</b><small>ein Gewerk, ein Team, ein Ziel</small></div>
        <dl><div><dt>Ziel</dt><dd>Zeigen, ob das Bild in Ihrem Markt mehr Antworten oder Termine bringt.</dd></div>
        <div><dt>Was wir bauen</dt><dd>Ihren Katalog mit Preisen, Ihr Logo, die passende Erklärseite, Messpunkte vor dem Start.</dd></div>
        <div><dt>Was Sie beitragen</dt><dd>Katalogdaten, eine Ansprechperson, eine Liste von Kunden oder Interessenten.</dd></div>
        <div><dt>Entscheidung an Tag 30</dt><dd>Zahlen gegen den Wert vorher. Weiter, anpassen oder aufhören.</dd></div></dl></li>
      <li><div class="ph"><span class="label">Stufe 2</span><b>Team</b><small>alle im Vertrieb, feste Abläufe</small></div>
        <dl><div><dt>Ziel</dt><dd>Jeder im Team erstellt Bild und Angebot selbst, in gleicher Qualität.</dd></div>
        <div><dt>Was wir bauen</dt><dd>Rollen und Rechte, Vorlagen, Kunden-Link, auf Wunsch Meeting-KI und CRM-Anbindung.</dd></div>
        <div><dt>Was Sie beitragen</dt><dd>Zeit für eine Einweisung, Rückmeldung aus den ersten Gesprächen.</dd></div>
        <div><dt>Entscheidung</dt><dd>Wöchentlicher Bericht je Person und Quelle. Ausbau nur, wenn die Zahlen halten.</dd></div></dl></li>
      <li><div class="ph"><span class="label">Stufe 3</span><b>Standorte und Branchen</b><small>mehrere Firmen, Gewerke, Regionen</small></div>
        <dl><div><dt>Ziel</dt><dd>Ein System für mehrere Standorte oder weitere Gewerke, vergleichbar ausgewertet.</dd></div>
        <div><dt>Was wir bauen</dt><dd>Kataloge je Standort, weitere Gewerk-Module, Auswertung je Standort.</dd></div>
        <div><dt>Was Sie beitragen</dt><dd>Verantwortliche je Standort, Freigaben für Preise und Texte.</dd></div>
        <div><dt>Entscheidung</dt><dd>Je Standort einzeln. Was nicht trägt, wird nicht ausgerollt.</dd></div></dl></li>
    </ol>
  </section>

  <section id="rechner" aria-labelledby="h-b">
    <div class="sec-head"><p class="label"><b>02</b> Szenario-Rechner</p><h2 id="h-b">Rechnen Sie mit Ihren eigenen Zahlen.</h2>
      <p class="sub">Voreingestellt sind die Antwortquoten aus dem <a class="tlink" href="/katalog/berichte/solar/">Fallbericht Solar</a> (5 % und 37 %). Leads, Abschlussquote und Auftragswert tragen Sie selbst ein; erst dann rechnet der Rechner.</p></div>
    <div class="warnbox" role="note"><span><b>Szenario, keine Zusage.</b> Der Rechner multipliziert nur Ihre Eingaben. Er sagt nicht voraus, welche Antwortquote Sie erreichen.</span></div>
    <form class="calc" id="calc" novalidate onsubmit="return false">
      <div>
        <div class="fields">
          <label class="fld"><span>Leads pro Monat</span><input type="text" inputmode="decimal" name="leads" placeholder="z. B. 100" aria-describedby="h-leads"><small id="h-leads">Ihre Zahl</small></label>
          <label class="fld"><span>Auftragswert in €</span><input type="text" inputmode="decimal" name="wert" placeholder="z. B. 8000" aria-describedby="h-wert"><small id="h-wert">Ihre Zahl</small></label>
          <label class="fld"><span>Antwortquote vorher in %</span><input type="text" inputmode="decimal" name="vor" value="5" aria-describedby="h-vor"><small id="h-vor">Fallbericht Solar, 0 bis 100</small></label>
          <label class="fld"><span>Antwortquote nachher in %</span><input type="text" inputmode="decimal" name="nach" value="37" aria-describedby="h-nach"><small id="h-nach">Fallbericht Solar, 0 bis 100</small></label>
          <label class="fld"><span>Abschlussquote je Antwort in %</span><input type="text" inputmode="decimal" name="abschluss" placeholder="z. B. 20" aria-describedby="h-ab"><small id="h-ab">Ihre Zahl, 0 bis 100</small></label>
        </div>
        <button class="btn btn-quiet reset" type="button" id="calcReset" style="margin-top:16px">Eingaben zurücksetzen</button>
      </div>
      <div class="out">
        <p class="calc-hint" id="calcHint">Tragen Sie Leads, Abschlussquote und Auftragswert ein.</p>
        <p class="label">Ergebnis pro Monat (Szenario)</p>
        <div class="row"><span>Antworten vorher</span><b data-o="av">–</b></div>
        <div class="row"><span>Antworten nachher</span><b data-o="an">–</b></div>
        <div class="row"><span>Aufträge vorher</span><b data-o="kv">–</b></div>
        <div class="row"><span>Aufträge nachher</span><b data-o="kn">–</b></div>
        <div class="row"><span>Auftragsvolumen vorher</span><b data-o="uv">–</b></div>
        <div class="row"><span>Auftragsvolumen nachher</span><b data-o="un">–</b></div>
        <div class="row big" aria-live="polite"><span>Unterschied im Szenario</span><b data-o="diff">–</b></div>
        <p class="src">Rechenweg: Leads × Antwortquote = Antworten. Antworten × Abschlussquote = Aufträge. Aufträge × Auftragswert = Auftragsvolumen. Ohne Kosten, Saison und Kapazität Ihres Teams. Szenario, keine Zusage.</p>
      </div>
    </form>
  </section>

  <section id="acuvend-plan" aria-labelledby="h-c">
    <div class="sec-head"><p class="label"><b>03</b> Unser Plan für Acuvend</p><h2 id="h-c">Wie wir Acuvend in weitere Branchen bringen.</h2>
      <p class="sub">Das ist unser interner Fahrplan, offen gezeigt. Er beschreibt Schritte, keine Termine und keine Umsatzziele.</p></div>
    <ol class="phases">
      <li><div class="ph"><span class="label">Phase 0 · heute</span><b>Fundament</b><small>Plattform läuft</small></div>
        <dl><div><dt>Stand</dt><dd>Elf Gewerke mit Katalog, Erklärseiten, Kunden-Link, Kamerafahrten. Ein ausgewertetes Fallbeispiel (Solar).</dd></div>
        <div><dt>Zugang</dt><dd>Pilotzugang: Wir schalten jede Firma selbst frei, Abrechnung per Rechnung.</dd></div></dl></li>
      <li><div class="ph"><span class="label">Phase 1</span><b>Piloten je Gewerk</b><small>Belege sammeln</small></div>
        <dl><div><dt>Ziel</dt><dd>Für jedes vorhandene Gewerk mindestens einen ausgewerteten Piloten, mit denselben Messpunkten wie im Solarfall.</dd></div>
        <div><dt>Was gebaut werden muss</dt><dd>Messpunkte und Wochenbericht als fester Teil jedes Zugangs.</dd></div></dl></li>
      <li><div class="ph"><span class="label">Phase 2</span><b>Neue Branchen</b><small>eine nach der anderen</small></div>
        <dl><div><dt>Je Branche zu bauen</dt><dd>Datenquelle und Geometrie, Katalog-Schema, Mengen- und Prüfregeln, Erklärseite, Render-Vorlagen, eine Vorschau-Firma mit markierten Beispieldaten.</dd></div>
        <div><dt>Reihenfolge</dt><dd>Zuerst Branchen mit kleinem Aufwand (siehe <a class="tlink" href="/katalog/berichte/branchen/">Branchen-Übertrag</a>), dann mittlere, große nur mit einem Pilotkunden.</dd></div></dl></li>
      <li><div class="ph"><span class="label">Phase 3</span><b>Selbst starten</b><small>ohne Freischaltung von Hand</small></div>
        <dl><div><dt>Ziel</dt><dd>Firmen melden sich selbst an, hinterlegen ihren Katalog und starten mit einer geführten Einrichtung.</dd></div>
        <div><dt>Voraussetzung</dt><dd>Einrichtung ohne unsere Hilfe in Tests mit echten Betrieben, Support-Abläufe, Abrechnung.</dd></div></dl></li>
    </ol>

    <h3 class="mt">Team und Betrieb</h3>
    <ul class="feat t3" style="margin-top:16px">
      <li><h4>Render-Kapazität</h4><p>Kamerafahrten rendern auf eigener Hardware. Mehr Kunden brauchen weitere Render-Rechner und eine Warteschlange, die schon gebaut ist.</p></li>
      <li><h4>Einrichtung</h4><p>Jeder Katalog braucht anfangs Begleitung. Pro Branche eine Einrichtungs-Anleitung und Vorlagen.</p></li>
      <li><h4>Qualitätsprüfung</h4><p>Jedes Bild wird vor der Freigabe geprüft: nichts schwebt, nichts steckt ineinander, Beispieldaten sind markiert.</p></li>
      <li><h4>Fachwissen je Branche</h4><p>Normen und Rechenregeln kommen von Fachleuten der Branche, nicht aus einem Sprachmodell.</p></li>
      <li><h4>Support</h4><p>Ein fester Ansprechpartner je Kunde. Kein Ticket-System für Pilotkunden.</p></li>
      <li><h4>Datenschutz</h4><p>Je Branche schriftlich: welche Daten, welcher Anbieter, welche Region.</p></li>
    </ul>

    <h3 class="mt">Risiken und was wir dagegen tun</h3>
    <div class="tblwrap"><table class="tbl"><thead><tr><th scope="col">Risiko</th><th scope="col">Was wir dagegen tun</th></tr></thead><tbody>
      <tr><th scope="row">Die Solar-Werte wiederholen sich in anderen Branchen nicht</th><td>Jede Branche startet als Pilot mit Messpunkten. Erst Belege, dann Ausbau.</td></tr>
      <tr><th scope="row">Kartendienste fallen aus oder werden teurer</th><td>Ein freier Ersatzweg über offene Kartendaten ist eingebaut und wird als Schätzung markiert.</td></tr>
      <tr><th scope="row">Daten sind ungenau</th><td>Was nicht vermessen ist, steht als Darstellung oder Schätzung im Bild und im PDF.</td></tr>
      <tr><th scope="row">Renderzeit wächst mit der Zahl der Kunden</th><td>Warteschlange und weitere Render-Rechner; Standbilder zuerst, Video auf Freigabe.</td></tr>
      <tr><th scope="row">Normen und Regeln je Branche</th><td>Prüfregeln nur mit Quelle; wo sie fehlen, prüft ein Mensch.</td></tr>
      <tr><th scope="row">Zu viele Branchen gleichzeitig</th><td>Eine neue Branche nach der anderen, jeweils mit Pilotkunde.</td></tr>
    </tbody></table></div>
  </section>
  {endcta('Starten Sie mit einem Pilot.', 'Dreißig Tage, ein Gewerk, vorher festgelegte Zahlen. Danach entscheiden Sie.')}
'''

CALC_JS = '''<script>
/* scenario calculator: multiplies the visitor's own inputs; no prediction, no preset money figures */
(function(){
  var f = document.getElementById('calc'); if (!f) return;
  var D = { leads: '', wert: '', vor: '5', nach: '37', abschluss: '' };
  var PCT = { vor: 1, nach: 1, abschluss: 1 };
  var nf = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });
  var cf = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  var hint = document.getElementById('calcHint');
  /* German input: "1.000,5" -> 1000.5 ; also accepts "1000.5" */
  function num(raw){
    var t = String(raw).trim().replace(/\\s|€|%/g, '');
    if (t === '') return null;
    if (t.indexOf(',') > -1) t = t.replace(/\\./g, '').replace(',', '.');
    else if (/^\\d{1,3}(\\.\\d{3})+$/.test(t)) t = t.replace(/\\./g, '');
    var x = Number(t); return isFinite(x) ? x : NaN;
  }
  function out(k, t){ f.querySelector('[data-o="' + k + '"]').textContent = t; }
  function run(){
    var v = {}, missing = false, bad = false;
    for (var k in D){
      var el = f.elements[k], x = num(el.value), wrong = false;
      if (x === null) missing = true;
      else if (isNaN(x) || x < 0 || (PCT[k] && x > 100)) { wrong = true; bad = true; }
      el.setAttribute('aria-invalid', wrong ? 'true' : 'false');
      v[k] = x;
    }
    if (missing || bad){
      ['av','an','kv','kn','uv','un','diff'].forEach(function(k){ out(k, '–'); });
      hint.textContent = bad ? 'Bitte prüfen Sie die markierten Felder: keine negativen Werte, Quoten zwischen 0 und 100.' : 'Tragen Sie Leads, Abschlussquote und Auftragswert ein.';
      hint.hidden = false; return;
    }
    hint.hidden = true;
    var av = v.leads * v.vor / 100, an = v.leads * v.nach / 100, kv = av * v.abschluss / 100, kn = an * v.abschluss / 100;
    out('av', nf.format(av)); out('an', nf.format(an)); out('kv', nf.format(kv)); out('kn', nf.format(kn));
    out('uv', cf.format(kv * v.wert)); out('un', cf.format(kn * v.wert));
    var d = (kn - kv) * v.wert; out('diff', (d >= 0 ? '+' : '\\u2212') + cf.format(Math.abs(d)));
  }
  f.addEventListener('input', run);
  document.getElementById('calcReset').addEventListener('click', function(){ for (var k in D) f.elements[k].value = D[k]; run(); });
  run();
})();
</script>'''

# ───────────────────────── Fallbericht Vertriebsaufbau ─────────────────────────
SOURCE_V = 'Projektauswertung NextCore, Vertriebsaufbau'

vertrieb = f'''
  <section class="rep-hero" aria-labelledby="h1">
    {{{{CRUMBS}}}}
    <div class="doc">
      <p class="eyebrow label">Fallbericht · Vertriebsorganisation (Direktvertrieb)</p>
      <h1 id="h1">Vertriebsaufbau: von 0 auf <em>3,4&nbsp;Mio.&nbsp;€</em> Cash Collect in 4 Monaten.</h1>
      <p class="lede">Für eine Vertriebsorganisation im Direktvertrieb haben wir die Systeme gebaut, mit denen Termin- und Abschluss-Team täglich arbeiten: einen <strong>KI-Assistenten in den Team-Gruppen</strong>, automatische Tagesberichte, eine Wochenauswertung nach Herkunft der Anfragen und ein passwortgeschütztes Kennzahlen-Cockpit. Dieser Bericht zeigt die Zahl, was gebaut wurde und was die Zahl nicht sagt.</p>
      <div class="meta"><span class="pill c">Fallbeispiel</span><span class="pill">Bereich: Vertrieb</span><span class="pill">Kunde: anonym</span></div>
    </div>
    <div class="stats" data-reveal>
      <div class="stat"><span class="label">Cash Collect</span><span class="v">0 <small>&rarr;</small> <em>3,4&nbsp;Mio.&nbsp;€</em></span><p>Zahlungseingänge der Vertriebsorganisation laut Projektauswertung, von 0 auf 3,4&nbsp;Mio.&nbsp;€.</p><p class="src"><b>Quelle:</b> {SOURCE_V}</p></div>
      <div class="stat"><span class="label">Zeitraum</span><span class="v"><em>4&nbsp;Monate</em></span><p>Zeitraum, in dem der Wert von 0 auf 3,4&nbsp;Mio.&nbsp;€ stieg.</p><p class="src"><b>Quelle:</b> {SOURCE_V}</p></div>
    </div>
  </section>

  <section aria-labelledby="h-a">
    <div class="sec-head"><p class="label"><b>01</b> Ausgangslage</p><h2 id="h-a">Ein Vertrieb im Aufbau.</h2></div>
    <div class="ba">
      <div><h3>Typisch ohne Systeme</h3><ol>
        <li>Termin- und Abschluss-Team melden ihren Tag als Nachricht in eine Gruppe</li>
        <li>Die Zahlen stehen verstreut im Chat, niemand sieht die Summe</li>
        <li>Welcher Kanal Termine bringt, bleibt ein Gefühl</li>
        <li>Fehlende oder doppelte Meldungen fallen nicht auf</li>
      </ol></div>
      <div class="after"><h3>Mit den Systemen von NextCore</h3><ol>
        <li>Die Tagesmeldungen werden automatisch gelesen und gezählt</li>
        <li>Abends steht die Kennzahlen-Tabelle in der Gruppe, für heute und die letzten 7 Tage</li>
        <li>Termine werden nach Herkunft der Anfrage getrennt ausgewertet</li>
        <li>Das Cockpit zeigt Lücken und doppelte Meldungen offen an</li>
      </ol></div>
    </div>
    <p class="src">„Typisch ohne Systeme“ beschreibt den üblichen Ablauf in jungen Vertriebsteams, nicht einen gemessenen Zustand beim Kunden.</p>
  </section>

  <section aria-labelledby="h-b">
    <div class="sec-head"><p class="label"><b>02</b> Was wir gebaut haben</p><h2 id="h-b">Fünf Bausteine, die im Alltag des Teams laufen.</h2>
      <p class="sub">Ähnliche Bausteine finden Sie im Katalog unter <a class="tlink" href="/katalog/#betrieb">Betrieb</a> und <a class="tlink" href="/katalog/#individual">Individualentwicklung</a>. Namen von Personen, Kunden und Werkzeugen nennen wir nicht.</p></div>
    <ul class="feat mt">
      <li><h3>KI-Assistent in den Team-Gruppen</h3><p>Antwortet, wenn ihn jemand im Team anspricht. Er kennt nur das Wissen dieses Projekts, einen eigenen, abgegrenzten Bereich, und schreibt nur in Gruppen, die freigegeben sind.</p></li>
      <li><h3>Tagesberichte ohne Abtippen</h3><p>Liest die Tagesmeldungen von Termin- und Abschluss-Team: Termine, stattgefunden, nicht erschienen, Abschlüsse, Zahlungen. Abends kommt eine Kennzahlen-Tabelle in die Gruppe.</p></li>
      <li><h3>Wochenauswertung nach Herkunft</h3><p>Verbindet Buchungskalender und Tagesmeldungen und trennt die Termine nach dem Kanal, über den die Anfrage kam. Handeinträge überschreibt sie nicht, sie füllt nur leere Felder.</p></li>
      <li><h3>Kennzahlen-Cockpit im Web</h3><p>Passwortgeschützt; jede Organisation sieht nur ihre eigenen Zahlen, gefiltert wird auf dem Server, nicht im Browser. Dazu der Weg eines Interessenten vom ersten Termin bis zum Abschluss.</p></li>
      <li><h3>Terminlage am Morgen</h3><p>Um 8 Uhr steht in der Gruppe, welche Termine heute im Buchungskalender anstehen.</p></li>
    </ul>
  </section>

  <section aria-labelledby="h-d">
    <div class="sec-head"><p class="label"><b>03</b> Methode und Grenzen</p><h2 id="h-d">Was diese Zahl sagt und was nicht.</h2></div>
    <div class="prose mt doc">
      <ul class="dash">
        <li><strong>Herkunft:</strong> Die Zahl stammt aus der {SOURCE_V}. Das ist unsere eigene Auswertung, nicht extern geprüft.</li>
        <li><strong>Cash Collect</strong> heißt hier: Zahlungseingänge, wie das Team sie gemeldet hat. Nicht Vertragswert, nicht Gewinn. Ein Abgleich mit Kontoauszügen gehört nicht zur Auswertung.</li>
        <li><strong>Viele Faktoren:</strong> Angebot, Team, Führung und Reichweite des Kunden haben das Ergebnis getragen. Wir haben die Systeme gebaut, mit denen das Team gearbeitet hat. Welcher Anteil auf die Systeme entfällt, lässt sich nicht trennen. Eine Kontrollgruppe gab es nicht.</li>
        <li><strong>Datengrundlage der Systeme:</strong> Die Tagesmeldungen sind Angaben des Teams. Wo sie fehlen oder doppelt sind, weist das Cockpit es aus; abgeleitete Werte sind als solche markiert.</li>
        <li><strong>Ein Projekt, ein Zeitraum:</strong> Die Zahl beschreibt diesen Vertrieb in diesen vier Monaten. Sie lässt sich nicht auf andere Betriebe hochrechnen.</li>
        <li><strong>Anonym:</strong> Name und Branche des Kunden nennen wir nicht. Wie gerechnet wurde, erklären wir Ihnen im Gespräch.</li>
      </ul>
    </div>
    <div class="warnbox mt" role="note"><span><b>Keine Zusage.</b> Die Zahl beschreibt ein Projekt. Sie ist kein Versprechen für Ihr Ergebnis.</span></div>
  </section>
  {endcta('Wo gehen in Ihrem Vertrieb heute Zahlen verloren?', 'Schreiben Sie uns, wie Ihr Team heute meldet und auswertet. Wir sagen Ihnen, welcher Baustein zuerst hilft, oder dass es nicht passt.', thema='Betrieb & Automation')}
'''

# ───────────────────────── overview ─────────────────────────
hub = f'''
  <section class="rep-hero" aria-labelledby="h1">
    {{{{CRUMBS}}}}
    <div class="doc">
      <p class="eyebrow label">Berichte · NextCore</p>
      <h1 id="h1">Berichte aus <em>Projekten</em>.</h1>
      <p class="lede">Wir lösen Aufgaben in Unternehmen mit KI und visuellen Systemen, in jeder Branche. Die Fallberichte zeigen, was das in zwei Projekten bewirkt hat. Sie belegen, sie grenzen nicht ein. Jede Zahl mit Quelle, Methode und Grenzen.</p>
    </div>
  </section>
  <section aria-labelledby="h-erg">
    <div class="sec-head"><p class="label"><b>01</b> Ergebnisse aus Projekten</p><h2 id="h-erg">Zwei Fälle, zwei Bereiche.</h2></div>
    <div class="rcards">
      <a class="rcard" href="/katalog/berichte/solar/"><span class="label">Fallbericht · Acuvend · Projekt Solar</span><b>Visuelle Systeme: Antwortquote von 5 % auf 37 %</b><span class="d">Die Zahlen, der Ablauf, Kampagnendaten mit Quelle, Methode und Grenzen. Keine Zusage.</span><i>Lesen &rarr;</i><small class="print-only">nextcore-technologies.com/katalog/berichte/solar/</small></a>
      <a class="rcard" href="/katalog/berichte/vertrieb/"><span class="label">Fallbericht · Vertriebsorganisation</span><b>Vertriebsaufbau: von 0 auf 3,4&nbsp;Mio.&nbsp;€ Cash Collect in 4 Monaten</b><span class="d">Die Zahl mit Quelle, die fünf gebauten Bausteine, Methode und Grenzen. Keine Zusage.</span><i>Lesen &rarr;</i><small class="print-only">nextcore-technologies.com/katalog/berichte/vertrieb/</small></a>
    </div>
  </section>
  <section aria-labelledby="h-acu">
    <div class="sec-head"><p class="label"><b>02</b> Acuvend · visuelle Systeme</p><h2 id="h-acu">Wie Bilder wirken, wohin sie passen, wie es wächst.</h2></div>
    <div class="rcards c3">
      <a class="rcard" href="/katalog/berichte/wirkung/"><span class="label">Wirkungsbericht</span><b>Warum visuelle Systeme verkaufen</b><span class="d">Wie Kunden reagieren, was öffentliche Forschung sagt, wo Bilder nichts bringen.</span><i>Lesen &rarr;</i><small class="print-only">nextcore-technologies.com/katalog/berichte/wirkung/</small></a>
      <a class="rcard" href="/katalog/berichte/branchen/"><span class="label">Branchen-Übertrag</span><b>Dieselbe Maschine, andere Branche</b><span class="d">Elf Gewerke heute, weitere Branchen als Möglichkeit, mit Daten und Aufwand.</span><i>Lesen &rarr;</i><small class="print-only">nextcore-technologies.com/katalog/berichte/branchen/</small></a>
      <a class="rcard" href="/katalog/skalierung/"><span class="label">Skalierungspläne</span><b>Pilot, Team, Standorte</b><span class="d">Rollout in Ihrem Betrieb, Szenario-Rechner und unser Plan für Acuvend.</span><i>Lesen &rarr;</i><small class="print-only">nextcore-technologies.com/katalog/skalierung/</small></a>
    </div>
  </section>
  {endcta('Fragen zu einem Bericht?', 'Schreiben Sie uns. Wir zeigen Ihnen im Gespräch, wie gerechnet wurde.', thema='')}
'''

C0 = ('/katalog/', 'Katalog')
C1 = ('/katalog/berichte/', 'Berichte')
write('/katalog/berichte/', page('/katalog/berichte/', 'Berichte aus Projekten',
      'Fallberichte von NextCore (visuelle Systeme: Antwortquote 5 % auf 37 %; Vertriebsaufbau: 0 auf 3,4 Mio. € Cash Collect in 4 Monaten) sowie Wirkungsbericht, Branchen-Übertrag und Skalierungspläne zu Acuvend.',
      'berichte', hub, crumbs=(C0, (None, 'Berichte'))))
write('/katalog/berichte/solar/', page('/katalog/berichte/solar/', 'Fallbericht Solar: Antwortquote von 5 % auf 37 %',
      'Fallbericht Acuvend im Solarprojekt: Antwortquote 5 % auf 37 %, Umsatz +180 % (Projektauswertung NextCore), Kampagnendaten mit Quelle, Methode und Grenzen.',
      'berichte', solar, pdf='/katalog/berichte/nextcore-fallbericht-solar.pdf', crumbs=(C0, C1, (None, 'Fallbericht Solar'))))
write('/katalog/berichte/vertrieb/', page('/katalog/berichte/vertrieb/', 'Fallbericht Vertriebsaufbau: von 0 auf 3,4 Mio. € Cash Collect in 4 Monaten',
      'Fallbericht NextCore: Vertriebsorganisation im Direktvertrieb, von 0 auf 3,4 Mio. € Cash Collect in 4 Monaten (Projektauswertung NextCore). Was gebaut wurde, Methode und Grenzen.',
      'berichte', vertrieb, pdf='/katalog/berichte/nextcore-fallbericht-vertrieb.pdf', crumbs=(C0, C1, (None, 'Fallbericht Vertriebsaufbau'))))
write('/katalog/berichte/wirkung/', page('/katalog/berichte/wirkung/', 'Wirkungsbericht: Warum visuelle Systeme verkaufen',
      'Wie Kunden auf ein Bild ihres eigenen Projekts reagieren, was öffentliche Forschung dazu sagt und wo Bilder nichts bringen.',
      'berichte', wirkung, pdf='/katalog/berichte/nextcore-wirkungsbericht.pdf', crumbs=(C0, C1, (None, 'Wirkungsbericht'))))
write('/katalog/berichte/branchen/', page('/katalog/berichte/branchen/', 'Branchen-Übertrag: Acuvend in weiteren Branchen',
      'Was das visuelle System von Acuvend je Branche zeigt, welche Daten nötig sind und wie groß der Aufwand ist. Elf Gewerke vorhanden, weitere als Möglichkeit.',
      'berichte', branchen, pdf='/katalog/berichte/nextcore-branchen-uebertrag.pdf', crumbs=(C0, C1, (None, 'Branchen-Übertrag'))))
write('/katalog/skalierung/', page('/katalog/skalierung/', 'Skalierungspläne für Acuvend',
      'Rollout von Acuvend im Betrieb (Pilot 30 Tage, Team, Standorte), Szenario-Rechner und der Plan von NextCore für weitere Branchen.',
      'katalog', skalierung, pdf='/katalog/skalierung/nextcore-skalierungsplan.pdf', crumbs=(C0, (None, 'Skalierung')), extra_js=CALC_JS))
