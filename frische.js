/* Frische-Wächter (Mario 28.11.2026): Besucher sehen immer die neueste Fassung, auch in Tabs, die tagelang offen waren.
 *
 * Ablauf (v2, 30.11.2026 nach Rins Befund): Ausgang ist die GEZEIGTE Seite – ihr Stempel (document.lastModified)
 * und ihr Text (einmal aus dem Browser-Speicher gelesen). Kommt jemand zum Tab zurück (sichtbar, Fokus, Zurück-Taste
 * aus dem bfcache) oder ist die Seite 15 Minuten offen, fragt es per HEAD ohne Cache. Neuer Stempel allein reicht nicht
 * (GitHub Pages stempelt bei jedem Deploy alle Dateien neu): dann wird der Text frisch geholt und nur bei echtem
 * Unterschied neu geladen. Nach einem Neuladen nie gleich noch einmal (Schleifenschutz, falls ein CDN-Knoten alt ist).
 * v1 merkte sich die Kennung der Server-Fassung beim Laden – kam die Seite veraltet aus dem Speicher, blieb der
 * Besucher für immer auf der alten Fassung. Hat die Person gerade etwas in ein Formular getippt,
 * wird NICHT neu geladen, sondern unten ein Hinweis „Neue Version · Neu laden“ gezeigt.
 *
 * Einbau: Datei neben die Seiten legen und in jeder Seite <script src="/frische.js" defer></script>.
 * Gleiche Herkunft, kein Inline-Code, keine style-Attribute (CSP script-src 'self' / connect-src 'self' reichen).
 * Speichert nur eine Zeitmarke in sessionStorage (Schleifenschutz, nur dieser Tab), sendet nichts an Dritte. Quelle: ~/Claude/tools/frische/frische.js */
(function () {
  if (window.__frische || !window.fetch || location.protocol.indexOf("http") !== 0) return;
  window.__frische = 1;
  var PRUEF_MS = 60 * 1000;        // höchstens einmal pro Minute fragen
  var OFFEN_MS = 15 * 60 * 1000;   // bei sichtbarem Tab alle 15 Minuten
  var SPERRE_MS = 2 * 60 * 1000;   // nach einem Neuladen 2 Minuten nicht erneut neu laden
  var url = location.pathname + location.search;
  var zuletzt = 0, getippt = false, hinweis = null, laeuft = false;
  // Ausgang = gezeigte Seite. lastModified fehlt der Header, liefert der Browser "jetzt" → dann nur Textvergleich.
  var gezeigt = Date.parse(document.lastModified) || 0;
  var basisText = null;            // Hash des gezeigten Textes (aus dem Browser-Speicher)
  var bekannt = {};                // Kennungen, deren Text schon geprüft und gleich war

  function hash(t) {
    var h = 2166136261;
    for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36) + ":" + t.length;
  }
  function text(modus) {
    return fetch(url, { cache: modus, credentials: "same-origin" }).then(function (r) {
      return r.ok ? r.text().then(hash) : null;
    }).catch(function () { return null; });
  }
  // Text der gezeigten Fassung aus dem Browser-Speicher. Liegt sie dort nicht mehr, liefert der Speicher schon eine
  // neuere Fassung (Last-Modified juenger als die gezeigte Seite): dann ist der gezeigte Text unbekannt ("?"), und jeder
  // frische Text zaehlt als Unterschied. Sonst vergliche das Skript neu mit neu und der Besucher bliebe auf der alten Seite.
  function basis() {
    return fetch(url, { cache: "force-cache", credentials: "same-origin" }).then(function (r) {
      if (!r.ok) return null;
      var lm = Date.parse(r.headers.get("last-modified") || "") || 0;
      if (gezeigt && lm && lm - gezeigt > 2000) return "?";
      return r.text().then(hash);
    }).catch(function () { return null; });
  }
  function kennung() {
    return fetch(url, { method: "HEAD", cache: "no-store", credentials: "same-origin" }).then(function (r) {
      if (!r.ok) return null;
      var lm = r.headers.get("last-modified");
      return { lm: lm ? Date.parse(lm) : 0, k: r.headers.get("etag") || lm || null };
    }).catch(function () { return null; });
  }
  function gesperrt() {
    try { return Date.now() - Number(sessionStorage.getItem("frische-neu") || 0) < SPERRE_MS; } catch (e) { return false; }
  }
  function neuLaden() {
    try { sessionStorage.setItem("frische-neu", String(Date.now())); } catch (e) {}
    location.reload();
  }

  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && t.type !== "hidden") getippt = true;
  }, true);

  function zeigeHinweis() {
    if (hinweis) return;
    hinweis = document.createElement("div");
    hinweis.className = "frische-hinweis";
    hinweis.setAttribute("role", "status");
    var t = document.createElement("span");
    t.textContent = (document.documentElement.lang || "de").indexOf("en") === 0 ? "A newer version of this page is available." : "Es gibt eine neuere Fassung dieser Seite.";
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = (document.documentElement.lang || "de").indexOf("en") === 0 ? "Reload" : "Neu laden";
    b.addEventListener("click", function () { neuLaden(); });
    hinweis.appendChild(t);
    hinweis.appendChild(b);
    // Aussehen ohne style-Attribut (CSP): eigenes <style>-Element nur, wenn die Seite es erlaubt; sonst Grundaussehen.
    try {
      var s = document.createElement("style");
      s.textContent = ".frische-hinweis{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483646;display:flex;gap:12px;align-items:center;max-width:calc(100% - 32px);padding:10px 14px;border-radius:12px;background:#1b1b1d;color:#f4f1ea;font:14px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)}.frische-hinweis button{border:0;border-radius:8px;padding:8px 12px;background:#D97757;color:#fff;font:600 14px system-ui,-apple-system,sans-serif;cursor:pointer}";
      document.head.appendChild(s);
    } catch (e) {}
    document.body.appendChild(hinweis);
  }

  function pruefen(sofort) {
    var jetzt = Date.now();
    if (laeuft || (!sofort && jetzt - zuletzt < PRUEF_MS)) return;
    zuletzt = jetzt; laeuft = true;
    kennung().then(function (k) {
      if (!k || !k.k || bekannt[k.k]) return;
      // Gleicher Stempel wie die gezeigte Seite (auf die Sekunde) → nichts zu tun.
      if (gezeigt && k.lm && Math.abs(k.lm - gezeigt) < 1000) { bekannt[k.k] = 1; return; }
      return text("no-store").then(function (neu) {
        if (!neu) return;
        if (basisText === null) basisText = neu;
        if (neu === basisText) { bekannt[k.k] = 1; return; }
        if (gesperrt()) return;
        if (getippt) zeigeHinweis();
        else neuLaden();
      });
    }).then(function () { laeuft = false; }, function () { laeuft = false; });
  }

  // Ausgang erst nach dem Laden holen, damit die Seite nicht gebremst wird: Text der gezeigten Fassung aus dem Speicher.
  function los() {
    setTimeout(function () {
      basis().then(function (h) { basisText = h; pruefen(true); });
    }, 1500);
  }
  if (document.readyState === "complete") los();
  else window.addEventListener("load", los);

  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") pruefen(false); });
  window.addEventListener("focus", function () { pruefen(false); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) pruefen(true); });
  setInterval(function () { if (document.visibilityState === "visible") pruefen(true); }, OFFEN_MS);
})();
