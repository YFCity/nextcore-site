// Content for /solutions/, /downloads/ and the sendable PDFs. One source, several outputs.
// Rules: Sie-Form, brand "NextCore von M. De Luca" (never LLC), no invented numbers,
// testimonials or logos, prices on request. The only figures are the two project results in
// ERGEBNISSE (anonymous, 'keine Zusage'). Acuvend is never 'for solar'; solar is one case.
export const SITE = 'https://nextcore-technologies.com';
export const MAIL = 'support@nextcore-technologies.com';
export const BRAND = 'NextCore von M. De Luca';
export const STAND = 'Dezember 2026';

export const CASE = {
  quelle: 'Projektauswertung NextCore, Solar-Kampagne',
  vorher: '5 %', nachher: '37 %', umsatz: '+180 %',
  text: 'Im Solarprojekt hat sich das Anschreiben verändert: Statt eines Textes über Photovoltaik sah jeder angesprochene Betrieb sein eigenes Gebäude, mit Dachfläche, Belegung in 3D, Rechnung und Präsentation.',
  antwort: 'Anteil der angesprochenen Betriebe, die geantwortet haben, vor und nach dem Einsatz des visuellen Systems.',
  umsatzText: 'Veränderung des Umsatzes im Solarprojekt, vor und nach dem Einsatz des visuellen Systems.',
  grenze: 'Die Zahlen beschreiben dieses eine Projekt. Sie sind keine Zusage für andere Betriebe.',
};

// Results from projects: several proofs, none of them defines NextCore. Anonymous.
export const ERGEBNISSE = {
  titel: 'Ergebnisse aus Projekten',
  lead: 'Zwei Projekte, zwei sehr verschiedene Aufgaben. Sie zeigen, was möglich war, nicht, was wir sind.',
  grenze: 'Jede Zahl beschreibt ein einzelnes Projekt. Sie ist keine Zusage für andere Betriebe.',
  liste: [
    { id: 'visuell', label: 'Visuelle Systeme · Acuvend', titel: 'Anschreiben mit dem eigenen Gebäude statt mit Text',
      text: 'In einer Kampagne sah jeder angesprochene Betrieb sein eigenes Gebäude in 3D, mit Rechnung und Präsentation, statt eines allgemeinen Textes. Solar war dabei ein Anwendungsfall von vielen.',
      kz: [['Antwortquote', '5 %', '37 %'], ['Umsatz im Projekt', '', '+180 %']],
      quelle: 'Projektauswertung NextCore, Solar-Kampagne', link: '/katalog/berichte/solar/', linkT: 'Fallbericht ansehen' },
    { id: 'vertrieb', label: 'Vertriebsorganisation · Direktvertrieb', titel: 'Eine Vertriebsorganisation von null aufgebaut',
      text: 'Aufbau eines Direktvertriebs mit Abläufen, CRM und Auswertung der Gespräche. Gezählt ist Cash Collect: tatsächlich eingegangene Zahlungen.',
      kz: [['Cash Collect', '0', '3,4 Mio. €'], ['Zeitraum', '', '4 Monate']],
      quelle: 'Projektauswertung NextCore, Vertriebsaufbau', link: '/katalog/berichte/vertrieb/', linkT: 'Bericht ansehen' },
  ],
};

// Problem → service line (the promise: every problem first, then the tool)
export const PROBLEME = [
  ['„Das Telefon klingelt, während alle beim Kunden sind.“', 'Anrufe und Sprachnachrichten gehen verloren oder liegen tagelang.', 'voice', 'Voice Agent, pro Projekt aufgebaut: annehmen, verstehen, ablegen'],
  ['„Wir machen jeden Tag dieselben Handgriffe.“', 'Abtippen, Erinnern, Ablegen, Nachfassen.', 'automation', 'KI-Automatisierung in Ihren Konten'],
  ['„Kunden fragen immer wieder dasselbe.“', 'Antworten stehen in Unterlagen, aber niemand hat Zeit, sie herauszusuchen.', 'assistent', 'KI-Assistent mit Ihren Unterlagen'],
  ['„Kunden verstehen unser Angebot nicht.“', 'Text und Tabellen überzeugen nicht, Entscheidungen ziehen sich.', 'visuell', 'Visuelles System (Acuvend)'],
  ['„Was im Termin gesagt wurde, ist danach weg.“', 'Wünsche und Einwände hält niemand fest.', 'meeting', 'Meeting-KI mit Originalzitat (Plenro)'],
  ['„Neue Anfragen liegen zu lange.“', 'Niemand merkt, dass eine Anfrage eingegangen ist; Rückrufe werden vergessen.', 'crm', 'CRM mit Lead-Alarm (Coredex)'],
  ['„Wir haben zu wenig Anfragen.“', 'Keine oder veraltete Website, keine planbare Akquise.', 'web', 'Websites und Akquise-System'],
  ['„Uns fehlen Bilder und Videos.“', 'Produktfotos, Kurzvideos und Erklärfilme kosten Wochen.', 'content', 'Content-Pipelines für Bild und Video'],
  ['„Unser Problem steht hier nicht.“', 'Das ist der Normalfall. Fast jedes Projekt beginnt so.', 'check', 'Problem-Check, dann Individualentwicklung'],
];

export const LEISTUNGEN = [
  {
    id: 'voice', nr: '01', name: 'Voice Agents', pill: 'Telefon · WhatsApp',
    title: 'Voice Agents: Anrufe und Sprachnachrichten, die nicht liegen bleiben',
    lead: 'Ein Sprachassistent nimmt Anrufe oder Sprachnachrichten an, versteht das Anliegen und legt das Ergebnis dort ab, wo Ihr Team arbeitet: als Termin, Notiz oder Rückrufbitte. Was er nicht sicher beantworten kann, geht an einen Menschen.',
    loest: [
      'Anrufe gehen verloren, wenn alle auf der Baustelle, im Termin oder beim Kunden sind.',
      'Sprachnachrichten stapeln sich und müssen abgehört und abgetippt werden.',
      'Am Telefon kommen immer dieselben Fragen: Erreichbarkeit, Stand des Auftrags, Termin verschieben.',
    ],
    flow: { t: 'So arbeitet ein Voice Agent', d: 'Ein Anruf oder eine Sprachnachricht wird erkannt, die KI klärt das Anliegen anhand Ihrer Unterlagen, das Ergebnis landet als Termin, Notiz oder Übergabe in Ihrem System.',
      n: [['Anruf oder Sprachnachricht', 'Ihre Nummer, WhatsApp'], ['Spracherkennung', 'auch lokal möglich'], ['KI klärt das Anliegen', 'nach Ihrem Leitfaden', 1], ['Ergebnis im System', 'Termin, Notiz, Übergabe']] },
    flowCap: 'Orange: der Schritt, den die KI übernimmt. Wann sie an Ihr Team übergibt, steht vorher schriftlich fest.',
    bekommen: [
      ['Leitfaden mit Grenzen', 'Schriftlich: was der Assistent sagt, was nie, und wann er an einen Menschen übergibt.'],
      ['Anbindung', 'An Ihre Rufnummer oder an WhatsApp, über Ihren eigenen Anbieter.'],
      ['Ablage', 'Ergebnis direkt in Kalender, CRM, Tabelle oder Postfach.'],
      ['Protokoll', 'Jedes Gespräch als Text nachlesbar. Was gespeichert wird, legen wir vorher fest.'],
      ['Testphase', 'Erst mit Ihren echten Fällen geprobt, dann live.'],
    ],
    heute: {
      label: 'Was davon heute schon läuft',
      li: [
        'Sprach- und Videonachrichten aus WhatsApp werden in unserem eigenen Assistenten transkribiert, auf Wunsch auf einem Rechner im Büro.',
        'Spracherkennung läuft auch lokal, ohne Cloud. Im Meeting-Board ist sie im Einsatz.',
        'Eine eigene Sprachausgabe läuft auf eigener Hardware.',
        'Im CRM werden Gespräche mit erfasster Einwilligung aufgenommen, transkribiert und am Lead ausgewertet.',
      ],
      ehrlich: 'Einen Telefon-Assistenten, der eigenständig die Anrufe Ihrer Kunden annimmt, bauen wir pro Projekt auf. Eine öffentliche Hörprobe gibt es noch nicht.',
    },
    erster: 'Wir schauen gemeinsam, welche Anrufe bei Ihnen heute verloren gehen, und schreiben die häufigsten Anliegen mit der gewünschten Antwort auf. Daraus entsteht der erste Leitfaden.',
    thema: 'Voice Agent (Telefon, WhatsApp)',
  },
  {
    id: 'automation', nr: '02', name: 'KI-Automatisierungen', pill: 'n8n · Ihre Konten',
    title: 'KI-Automatisierungen: wiederkehrende Arbeit an ein System abgeben',
    lead: 'Wir bauen Abläufe mit n8n und Ihren vorhandenen Werkzeugen: Postfach, Tabellen, Kalender, Messenger, CRM. Ein KI-Schritt ordnet ein oder entwirft, ein Mensch entscheidet, bevor etwas nach außen geht.',
    loest: [
      'Anfragen werden von Hand abgetippt und weitergeleitet.',
      'Erinnerungen, Nachfassen und Belegablage hängen an einzelnen Personen.',
      'Berichte entstehen jede Woche neu aus Kopieren und Einfügen.',
    ],
    flow: { t: 'So läuft eine KI-Automatisierung', d: 'Ein Auslöser wie ein Formular startet den Ablauf, ein KI-Schritt ordnet ein und entwirft, Sie geben frei, dann wird abgelegt und gemeldet.',
      n: [['Auslöser', 'Formular, Mail, Termin'], ['KI-Schritt', 'einordnen, entwerfen', 1], ['Ihre Freigabe', 'vor jedem Versand'], ['Ablage und Meldung', 'Tabelle, CRM, WhatsApp']] },
    flowCap: 'Abläufe kommen ausgeschaltet und werden erst nach dem Testlauf mit Ihren Konten aktiviert.',
    beispiele: [
      ['Anfrage an WhatsApp', 'Neue Website-Anfrage, zusammengefasst und nach Dringlichkeit eingeordnet, auf Ihrem Handy.'],
      ['Anfrage einordnen', 'Jede Anfrage gegen Ihre Passungskriterien geprüft und ins Pipeline-Blatt geschrieben.'],
      ['Nachfassen', 'Erinnerungen und Antwortentwürfe zum Freigeben.'],
      ['Terminerinnerung', 'Kunden bekommen ihre Erinnerung nach einer Vorlage, die Sie einmal freigeben.'],
      ['Belegablage', 'Rechnungen aus dem Postfach landen benannt im richtigen Ordner.'],
      ['Wochenbericht', 'Markt und Wettbewerb, jede Aussage mit Quelle, jeden Montag im Postfach.'],
    ],
    bekommen: [
      ['Laufende Abläufe', 'In Ihren eigenen Konten, nicht in einer fremden Plattform.'],
      ['Freigaben', 'Schriftlich festgelegt, was das System allein darf.'],
      ['Fehlerverhalten', 'Wiederholung bei Fehlern, jeder Schritt nachvollziehbar, Zeitzone Europe/Berlin.'],
      ['Dokumentation', 'So betreiben Sie es selbst weiter.'],
    ],
    video: { src: 'automation-anfrage', t: 'Vorschau: eine Anfrage läuft durch einen Ablauf', cap: 'Bildschirmaufnahme aus einer Vorlage mit Beispielinhalten, ohne Ton, 8 Sekunden.' },
    erster: 'Sie nennen den Handgriff, der am häufigsten vorkommt. Wir bauen ihn als ersten Ablauf und testen ihn mit Ihren Konten.',
    thema: 'KI-Automatisierung',
  },
  {
    id: 'assistent', nr: '03', name: 'KI-Assistenten und Chat', pill: 'Kundenservice · Team',
    title: 'KI-Assistenten: Antworten aus Ihren eigenen Unterlagen',
    lead: 'Ein Assistent beantwortet wiederkehrende Fragen aus Ihren Unterlagen und zeigt, woher die Antwort kommt. Heikle Fälle, Beschwerden und alles, was nicht in den Unterlagen steht, gehen an einen Menschen.',
    loest: [
      'Kunden fragen immer wieder dasselbe, per Mail, Chat oder WhatsApp.',
      'Wissen steckt in Köpfen und Ordnern, neue Mitarbeiter fragen nach.',
      'Das Team erfährt zu spät von neuen Anfragen und offenen Freigaben.',
    ],
    flow: { t: 'So entsteht eine Antwort', d: 'Eine Frage kommt rein, der Assistent sucht in Ihren Unterlagen, entwirft eine Antwort mit Quelle, und ein Mensch gibt frei oder übernimmt.',
      n: [['Frage', 'Kunde oder Team'], ['Suche in Ihren Unterlagen', 'mit Quellenangabe'], ['Antwortentwurf', 'Ton und Regeln von Ihnen', 1], ['Freigabe oder Übergabe', 'Heikles an einen Menschen']] },
    flowCap: 'Was nicht in Ihren Unterlagen steht, beantwortet der Assistent nicht. Er gibt es weiter.',
    varianten: [
      ['Kundenservice-Assistent', 'Antwortentwürfe für Mail und Chat, mit Quelle aus Ihrer Wissensbasis.'],
      ['Team-Assistent über WhatsApp', 'Tagesbriefing, Lead-Alarm, Sprachnachrichten als Text, Freigaben mit „ja“ und Nummer.'],
      ['Wissens-Assistent', 'Fragen an Handbücher, Verträge oder Leitfäden, jede Antwort mit Fundstelle.'],
    ],
    bekommen: [
      ['Wissensbasis', 'Ihre Unterlagen aufbereitet, mit Regeln, was gilt und was nicht.'],
      ['Übergabe-Regeln', 'Wann der Assistent an wen übergibt.'],
      ['Test mit echten Fragen', 'Vor dem Start geprüft, welche Fragen er sicher beantwortet.'],
    ],
    video: { src: 'kundenservice-antwortentwurf', t: 'Vorschau: ein Antwortentwurf mit Quelle', cap: 'Bildschirmaufnahme aus einer Vorlage mit Beispielinhalten, ohne Ton, 8 Sekunden.' },
    erster: 'Sie geben uns eine Handvoll echter Kundenfragen und die Unterlagen dazu. Wir zeigen Ihnen, welche der Assistent sicher beantwortet und welche an Ihr Team gehen.',
    thema: 'KI-Assistent / Chat',
  },
  {
    id: 'visuell', nr: '04', name: 'Visuelle Systeme · Acuvend', pill: 'Acuvend',
    title: 'Visuelle Systeme: Ihr Kunde sieht sein Projekt, bevor er entscheidet',
    lead: 'Acuvend steht für KI-Lösungen mit visuellen Systemen, für jede Branche. Aus Adresse, Plan oder Foto entsteht ein Bild, das der Kunde versteht: Gebäude in 3D, Kamerafahrt, Erklärseite, Angebot als PDF und ein Kunden-Link, der nur zeigt, was Sie freigeben.',
    loest: [
      'Kunden können sich das Ergebnis nicht vorstellen und schieben die Entscheidung auf.',
      'Angebote entstehen von Hand aus Aufmaß, Mengen und Tabellen.',
      'Anschreiben über das Produkt werden überlesen.',
    ],
    flow: { t: 'Vom Gebäude zum Angebot, das der Kunde versteht', d: 'Aus Adresse oder Plan entstehen Gebäude und Mengen, die Planung rechnet mit Ihrem Katalog, am Ende stehen Angebot, 3D-Ansicht und Kunden-Link.',
      n: [['Adresse oder Plan', 'Luftbild, IFC, DXF, Foto'], ['Gebäude und Mengen', 'erkannt aus Bild und Plan', 1], ['Planung mit Ihrem Katalog', 'Ihre Preise, Ihre Regeln'], ['Angebot, 3D, Kunden-Link', 'als PDF und Film']] },
    flowCap: 'Ohne Kartenschlüssel arbeitet die Plattform mit freien Quellen; Werte sind dann als Schätzung markiert.',
    bekommen: [
      ['Plattform mit Ihrem Katalog', 'Ihre Module, Preise, Annahmen, Logo und Farbe.'],
      ['11 Gewerke', 'Solar, Wohnbau, Tiny Houses, Fliesen, Innenausbau, Garten- und Landschaftsbau, Pool, Architektur, Dach, Fenster, Elektro.'],
      ['Kamerafahrten', 'Anflug, Rundflug, Dach und Straße als Bild und kurzes Video.'],
      ['Erklärseiten und Kunden-Link', 'Wie ein Wert zustande kommt, mit Quellen. Link befristet und widerrufbar.'],
    ],
    erster: 'Sie nennen ein echtes Projekt oder eine Adresse. Wir zeigen Ihnen im Gespräch, wie Ihr Kunde es sehen würde.',
    thema: 'Visuelles System (Acuvend)',
  },
  {
    id: 'meeting', nr: '05', name: 'Meeting-KI · Plenro', pill: 'Plenro',
    title: 'Meeting-KI: ein Board, das mitschreibt, und ein Pult nur für Sie',
    lead: 'Während des Termins entstehen Notizen auf einem gemeinsamen Board: Wünsche, Fragen, Einwände, jeweils mit dem Satz, aus dem sie stammen. Am Pult sieht nur der Gesprächsführer Zahlen aus dem Angebot und Antworten auf Fragen.',
    loest: [
      'Was im Termin gesagt wurde, ist danach weg oder steht nur in einem Kopf.',
      'Einwände werden nicht festgehalten und kommen im nächsten Termin wieder.',
      'Wünsche aus dem Gespräch kommen nicht im Projekt an.',
    ],
    flow: { t: 'Vom Gespräch ins Projekt', d: 'Nach Einwilligung wird das Gespräch mitgeschrieben, das Board zeigt Notizen mit Originalzitat, freigegebene Wünsche gehen als Stichpunkte ins Projekt.',
      n: [['Gespräch', 'nach Einwilligung'], ['Mitschrift', 'Audio wird verworfen'], ['Board mit Originalzitat', 'Wunsch, Frage, Einwand', 1], ['Wünsche ins Projekt', 'nur nach Ihrer Freigabe']] },
    flowCap: 'Das Audio liegt nur im Arbeitsspeicher und wird nach der Mitschrift verworfen.',
    bekommen: [
      ['Board und Pult', 'Gemeinsame Ansicht für alle, Zahlen und Antworten nur für Sie.'],
      ['Pitch-Zahlen mit Warnung', 'Ändert sich das Angebot, meldet das Pult „Pitch veraltet“.'],
      ['Übergabe ins Projekt', 'Neutrale Stichpunkte ohne Zitat und Namen, nach Freigabe.'],
    ],
    erster: 'Eine Vorführung im Gespräch, mit einem Beispieltermin aus Ihrer Branche.',
    thema: 'Meeting-KI (Plenro)',
  },
  {
    id: 'crm', nr: '06', name: 'CRM und Vertrieb · Coredex', pill: 'Coredex',
    title: 'CRM für Teams, die telefonieren und abschließen',
    lead: 'Ein CRM für Vertriebsteams mit Settern und Closern: vom Lead über den Anruf bis zum Abschluss und zur Auswertung. Neue Anfragen gehen sofort mit Quelle an Ihr Team. Datenbank und Server laufen in der EU (Irland).',
    loest: [
      'Neue Anfragen liegen zu lange, weil niemand sie bemerkt.',
      'Rückrufe und Wiedervorlagen werden vergessen.',
      'Werbekosten, Anrufe und Abschlüsse liegen in verschiedenen Tabellen.',
    ],
    flow: { t: 'Vom Lead zum Abschluss', d: 'Eine neue Anfrage wird mit Quelle im CRM angelegt, das Team wird sofort informiert, dann folgen Anruf und Wiedervorlage, die KI wertet das Gespräch am Lead aus.',
      n: [['Neue Anfrage', 'Formular, Anzeige, Mail'], ['Lead mit Quelle', 'Kampagne und Kanal'], ['Meldung ans Team', 'sofort'], ['Anruf und Wiedervorlage', 'Powerdialer'], ['KI-Auswertung', 'Transkript am Lead', 1]] },
    flowCap: 'Gespräche werden nur mit erfasster Einwilligung aufgenommen.',
    bekommen: [
      ['Pipeline, Deals, Leads', 'Status, Aufgaben, Wiedervorlagen, Kundenportal mit getrennten Daten.'],
      ['Powerdialer', 'Anruflisten mit Pflicht-Ergebnis, Wiedervorlage und Sperrliste.'],
      ['Aufnahme und Analyse', 'Transkript und KI-Auswertung am Lead.'],
      ['Rollen und Rechte', 'Inhaber, Manager, Closer, Setter, Kunde. Jede Rolle sieht nur ihren Teil.'],
    ],
    ehrlich: 'Hier zeigen wir bewusst keine Bildschirmfotos: Das System läuft mit echten Kundendaten. Eine Vorführung mit Testdaten gibt es im Gespräch.',
    erster: 'Vorführung mit Testdaten, danach Übernahme Ihrer bestehenden Leads und Status.',
    thema: 'CRM und Vertrieb (Coredex)',
  },
  {
    id: 'web', nr: '07', name: 'Websites und Akquise', pill: 'Websites · Akquise-System',
    title: 'Websites und Akquise: damit Anfragen ankommen',
    lead: 'Websites vom One-Pager bis zur Firmenseite, mit Formular, das ankommt. Für Agenturen und Webdesigner zusätzlich ein Akquise-System, das lokale Betriebe ohne gute Website findet, für jeden eine Demo-Seite baut und bis zur Zahlung führt.',
    loest: [
      'Keine oder veraltete Website, Anfragen kommen nicht an.',
      'Akquise hängt an Zufall und Empfehlungen.',
      'Angebote für neue Websites kosten Zeit, bevor der Kunde überhaupt etwas sieht.',
    ],
    flow: { t: 'So arbeitet das Akquise-System', d: 'Betriebe werden gefunden und nach festen Regeln bewertet, für jeden entsteht eine Demo-Seite, dann folgt das Anschreiben und erst nach Ihrer Freigabe der Abschluss.',
      n: [['Betriebe finden', 'über Google Maps'], ['Bewerten', 'feste Regeln, Protokoll'], ['Demo-Seite bauen', 'pro Betrieb', 1], ['Anschreiben', 'Mail, Brief mit QR, Anruf'], ['Ihre Freigabe', 'dann Zahlung, dann live']] },
    flowCap: 'Mit Bremse: Notaus, Tageslimit, Versandfenster. Der E-Mail-Versand ist gesperrt, bis Sie ihn freigeben.',
    bekommen: [
      ['Website', 'Vorschau-Link vor live, eigene Schriften, Bilder im WebP-Format, keine Fremd-Skripte, wenn Sie keine wollen.'],
      ['Formular, das ankommt', 'Anfragen per Mail an Sie, mit Quelle.'],
      ['Akquise-System', 'Fünf Vorlagen (Beauty, Firma, Hotel, Praxis, Restaurant), drei Wege, regelbasierte Bewertung.'],
    ],
    ehrlich: 'Echte Demo-Seiten zeigen wir nicht öffentlich, weil sie für reale Betriebe gebaut wurden.',
    erster: 'Für eine Website: kurzes Gespräch über Ziel und Inhalte, danach ein Vorschau-Link. Für das Akquise-System: Vorführung mit Ihrer Region.',
    thema: 'Website / Akquise-System',
  },
  {
    id: 'content', nr: '08', name: 'Content, Video und Bild', pill: 'Bild · Video',
    title: 'Content: Bilder und Videos ohne wochenlange Agentur-Schleifen',
    lead: 'Fotorealistische Produktbilder aus Ihrem Logo, gerendert statt fotografiert. Aus langen Videos werden kurze Hochformat-Clips mit Untertiteln und Einblendungen. Dazu Erklärvideos aus Ihrem eigenen Material.',
    loest: [
      'Produktfotos brauchen Studio, Muster und Wochen.',
      'Lange Videos liegen ungenutzt, weil niemand Zeit zum Schneiden hat.',
      'Erklärungen für Kunden gibt es nur als Text.',
    ],
    flow: { t: 'So entsteht Content in der Pipeline', d: 'Logo oder Langvideo gehen in eine eigene Pipeline, die Ergebnisse werden geprüft und als fertige Dateien geliefert.',
      n: [['Logo oder Langvideo', 'Ihr Material'], ['Eigene Pipeline', 'Blender, Schnitt, Untertitel', 1], ['Prüfung', 'Logo-Treue, Vorschau'], ['Fertige Dateien', 'Bild, Clip, Schnitt-Entwurf']] },
    flowCap: 'Texturen und Licht für Produktbilder stammen aus CC0-Quellen.',
    bekommen: [
      ['Produktbilder', 'Hoodie, Shirt, Cap, Tasse, mit automatisch geprüfter Logo-Treue.'],
      ['Kurzvideos aus Langform', 'Automatischer Schnitt, Wort-für-Wort-Untertitel, Titelbild, Vorschau.'],
      ['Zum Nachbearbeiten', 'Auf Wunsch als offener Schnitt-Entwurf für CapCut.'],
    ],
    ehrlich: 'Unsere bisherigen Videos zeigen Personen und Marken Dritter. Beispiele zeigen wir deshalb im Gespräch.',
    erster: 'Sie schicken Ihr Logo oder ein Video. Sie bekommen ein erstes Muster zur Abnahme.',
    thema: 'Content, Video und Bild',
  },
  {
    id: 'individual', nr: '09', name: 'Individualentwicklung', pill: 'Software nach Maß',
    title: 'Individualentwicklung: wenn es das passende System noch nicht gibt',
    lead: 'Alles in diesem Katalog ist so entstanden: ein konkreter Ablauf, ein schriftlicher Umfang, ein System, das läuft. Dasselbe machen wir für Ihren Prozess, in Ihren Konten und auf Ihren Zugangsdaten.',
    loest: [
      'Standard-Software passt nicht zu Ihrem Ablauf.',
      'Werkzeuge sind nicht verbunden, Daten werden doppelt gepflegt.',
      'Ein Prozess ist so speziell, dass es kein fertiges Produkt gibt.',
    ],
    flow: { t: 'So entsteht ein System nach Maß', d: 'Sie beschreiben den Ablauf, wir legen Umfang und Preis schriftlich fest, bauen in Ihren Konten und übergeben mit Dokumentation.',
      n: [['Ablauf beschreiben', 'grob reicht'], ['Umfang mit Preis', 'schriftlich'], ['Bau in Ihren Konten', 'getestet mit echten Fällen', 1], ['Übergabe', 'mit Dokumentation']] },
    flowCap: 'Am Ende können Sie alles selbst übernehmen. Die Übergabe-Dokumentation gehört zur Lieferung.',
    felder: [
      ['Portale und interne Tools', 'Kundenportale, Freigabe-Strecken, Dashboards, Rechner für Angebote.'],
      ['KI-Agenten mit Grenzen', 'Schriftlich: was der Agent darf, was nie, und wo er einen Menschen fragt.'],
      ['Schnittstellen', 'CRM, Kalender, Zahlungen, Telefonie, Tabellen verbinden.'],
      ['3D und Rendering', 'Szenen in Three.js und Blender, Planblätter, Produktbilder.'],
      ['Sprache und Transkription', 'Spracherkennung auch lokal, Auswertung von Gesprächen mit Einwilligung.'],
      ['Dokumente als PDF', 'Angebote, Berichte, Exposés aus Ihren Daten und Vorlagen.'],
    ],
    bekommen: [
      ['Schriftlicher Umfang mit Preis', 'Was gebaut wird, was nicht, woran es gemessen wird. Oder ein ehrliches Nein.'],
      ['Laufendes System', 'In Ihren Konten, getestet mit echten Abläufen.'],
      ['Dokumentation', 'So betreiben Sie es selbst weiter.'],
    ],
    erster: 'Der Problem-Check: ein Gespräch, danach eine schriftliche Lösungsskizze.',
    thema: 'Individualentwicklung',
  },
];

export const CHECK = {
  title: 'Der Problem-Check: erst verstehen, dann bauen',
  lead: 'Jedes Projekt beginnt mit Ihrem Problem, nicht mit einem Produkt. Im Problem-Check schauen wir uns an, wo in Ihrem Betrieb Zeit, Anfragen oder Geld verloren gehen, und sagen Ihnen, welche Lösung passt, auch wenn das keine KI ist.',
  flow: { t: 'Der Weg vom Problem zur Lösung', d: 'Ein Analyse-Gespräch, eine schriftliche Lösungsskizze mit Preis, ein kleiner Pilot, danach Betrieb durch uns oder Übergabe an Sie.',
    leg: ['Entscheidungspunkt', 'Weitere Schritte'],
    n: [['Analyse-Gespräch', 'etwa 30 Minuten'], ['Lösungsskizze', 'schriftlich, mit Preis', 1], ['Pilot', 'kleiner erster Abschnitt'], ['Betrieb oder Übergabe', 'Ihre Wahl']] },
  schritte: [
    ['Analyse-Gespräch', 'Etwa 30 Minuten, ohne Präsentation. Sie schildern den Ablauf, der Sie am meisten Zeit kostet. Wir fragen nach, bis das Problem klar ist.'],
    ['Lösungsskizze', 'Schriftlich: was wir bauen würden, was nicht, woran wir uns messen lassen, mit Preis. Oder ein ehrliches Nein, wenn KI nicht die richtige Antwort ist.'],
    ['Pilot', 'Ein kleiner erster Abschnitt, der echte Fälle bearbeitet. Ein erstes System folgt typischerweise zwei bis vier Wochen nach der Analyse.'],
    ['Betrieb oder Übergabe', 'Wir betreiben weiter und berichten wöchentlich, oder Sie übernehmen mit Dokumentation.'],
  ],
};

export const FAQ = [
  ['Was kostet das?', 'Preise gibt es auf Anfrage, weil sie vom Umfang abhängen. Vor jedem Aufbau bekommen Sie einen schriftlichen Umfang mit Preis. Erst danach entscheiden Sie.'],
  ['Wo liegen unsere Daten?', 'Das hängt vom Baustein ab, und wir sagen es Ihnen vor dem Start schriftlich: welcher Anbieter, welche Region, zu welchen Bedingungen. Bei Individualentwicklungen laufen die Systeme in Ihren eigenen Konten.'],
  ['Wem gehört das System?', 'Was wir individuell für Sie bauen, läuft in Ihren Konten auf Ihren Zugangsdaten. Am Ende können Sie alles übernehmen. Bei fertigen Plattformen nutzen Sie ein bestehendes System; wie Sie Ihre Daten mitnehmen, steht vor dem Start im Umfang.'],
  ['Was, wenn die KI etwas Falsches sagt?', 'Deshalb gibt es Freigaben und Übergabe-Regeln. Nachrichten an Kunden, Einträge in Projektakten und Angebote aus KI-Texten warten auf einen Menschen, bis Sie etwas anderes festlegen. Wir vereinbaren vorher, woran wir gemessen werden.'],
  ['Wie schnell läuft etwas?', 'Nach dem Analyse-Gespräch (etwa 30 Minuten) bekommen Sie die Lösungsskizze in der Regel innerhalb einer Woche. Ein erster Pilot ist meist zwei bis vier Wochen danach möglich. Den ersten Abschnitt schneiden wir bewusst klein.'],
  ['Arbeiten Sie mit Privatpersonen?', 'Nein. Wir arbeiten ausschließlich für Unternehmen.'],
];

// Downloads (paths relative to the site root)
export const DOWNLOADS = [
  { file: 'nextcore-solutions-gesamtkatalog.pdf', t: 'NextCore Solutions · Gesamtkatalog', d: 'Alle neun Leistungen mit Problem, Ablauf, Lieferumfang und erstem Schritt. Dazu der Problem-Check.', fuer: 'Zum Verschicken an Interessenten, die alles sehen wollen.' },
  { file: 'acuvend-katalog-visuelle-ki-systeme.pdf', t: 'Acuvend · Visuelle KI-Systeme', d: 'Visuelle Systeme für jede Branche, die 11 Gewerke aus Handwerk und Bau, Ergebnisse aus Projekten.', fuer: 'Für Betriebe, deren Kunden sich das Ergebnis vorstellen müssen.' },
  { file: 'nextcore-voice-agents-ki-automatisierung.pdf', t: 'Voice Agents und KI-Automatisierung', d: 'Kurz-Deck: Telefon- und Sprachassistenten, Abläufe mit KI-Schritt, Freigaben, erster Schritt.', fuer: 'Für Betriebe mit vielen Anrufen und wiederkehrender Büroarbeit.' },
  { file: 'nextcore-auf-einen-blick.pdf', t: 'NextCore auf einen Blick', d: 'Eine Seite: Versprechen, Leistungen, Ablauf, Kontakt.', fuer: 'Als Anhang an die erste Mail oder als Ausdruck zum Termin.' },
  { file: 'nextcore-links-medien.pdf', t: 'Links und Medien', d: 'Websites, Videos und Downloads mit klickbaren Links.', fuer: 'Für alle, die selbst nachsehen wollen.' },
];

// Links: only URLs that answered 200 when built (see _build/solutions/links-check.txt)
export const LINKS = {
  nextcore: [
    ['NextCore · Startseite', SITE + '/', 'Unternehmensseite von NextCore von M. De Luca.'],
    ['NextCore Solutions', SITE + '/solutions/', 'Alle Leistungen, vom Problem aus gedacht, mit Anfrageformular.'],
    ['Leistungskatalog', SITE + '/katalog/', 'Katalog mit Bildern aus den echten Systemen.'],
    ['Downloads', SITE + '/downloads/', 'Alle Kataloge als PDF.'],
    ['Bericht: visuelle Systeme', SITE + '/katalog/berichte/solar/', 'Ergebnis aus einem Projekt mit Acuvend (Solar-Kampagne), mit Quelle.'],
    ['Bericht: Vertriebsaufbau', SITE + '/katalog/berichte/vertrieb/', 'Ergebnis aus dem Aufbau einer Vertriebsorganisation, mit Quelle.'],
  ],
  web: [
    ['IEL · Innovative Energy Labs GmbH', 'https://ie-labs.com/', 'Kundenprojekt: Website für einen Photovoltaik-Anbieter aus Mönchengladbach.'],
  ],
  gruender: [
    ['Gründer · Mario De Luca', SITE + '/founder/', 'Wer hinter NextCore steht: Werdegang, Projekte, Kontakt.'],
    ['YouTube · realsalesgenius', 'https://www.youtube.com/@realsalesgenius', 'Eigener Kanal von Mario De Luca: KI-Agenten, Vertrieb, Einblicke.'],
    ['Video: 116 KI-Mitarbeiter arbeiten 24 Stunden allein', 'https://www.youtube.com/watch?v=0QRlY8HU2_g', 'Einblick in ein eigenes System aus KI-Agenten, das einen Tag ohne Eingriff läuft.'],
    ['LinkedIn · Mario De Luca', 'https://www.linkedin.com/in/mariodeluca-realsalesgenius/', 'Beruflicher Werdegang und Neuigkeiten.'],
    ['Instagram · @realsalesgenius', 'https://www.instagram.com/realsalesgenius/', 'Kurzvideos zu KI-Agenten und Vertrieb.'],
    ['TikTok · @realsalesgenius', 'https://www.tiktok.com/@realsalesgenius', 'Kurzvideos.'],
    ['X · @realsalesgenius', 'https://x.com/realsalesgenius', 'Kurze Beiträge.'],
  ],
  videos: [
    ['Vorschau: KI-Automatisierung', SITE + '/downloads/medien/automation-anfrage.mp4', 'Eine Anfrage läuft durch einen Ablauf mit KI-Schritt. 8 Sekunden, ohne Ton.', 'automation-anfrage'],
    ['Vorschau: KI-Assistent im Kundenservice', SITE + '/downloads/medien/kundenservice-antwortentwurf.mp4', 'Ein Antwortentwurf mit Quelle aus der Wissensbasis. 8 Sekunden, ohne Ton.', 'kundenservice-antwortentwurf'],
    ['Vorschau: Anfrage-Pipeline mit KI-Einordnung', SITE + '/downloads/medien/vertrieb-pipeline.mp4', 'Eine Anfrage wird eingeordnet, der Antwortentwurf wartet auf Freigabe. 8 Sekunden, ohne Ton.', 'vertrieb-pipeline'],
  ],
};
