/* Frische-Wächter (Mario 28.11.2026): Besucher sehen immer die neueste Fassung, auch in Tabs, die tagelang offen waren.
 *
 * Ablauf: Beim Laden merkt sich das Skript die Kennung der Seite (ETag bzw. Last-Modified, per HEAD ohne Cache).
 * Kommt jemand zum Tab zurück (sichtbar, Fokus, Zurück-Taste aus dem bfcache) oder ist die Seite 15 Minuten offen,
 * fragt es erneut. Hat sich die Kennung geändert, wird neu geladen. Hat die Person gerade etwas in ein Formular getippt,
 * wird NICHT neu geladen, sondern unten ein Hinweis „Neue Version · Neu laden“ gezeigt.
 *
 * Einbau: Datei neben die Seiten legen und in jeder Seite <script src="/frische.js" defer></script>.
 * Gleiche Herkunft, kein Inline-Code, keine style-Attribute (CSP script-src 'self' / connect-src 'self' reichen).
 * Speichert nichts auf dem Gerät, sendet nichts an Dritte. Quelle: ~/Claude/tools/frische/frische.js */
(function () {
  if (window.__frische || !window.fetch || location.protocol.indexOf("http") !== 0) return;
  window.__frische = 1;
  var PRUEF_MS = 60 * 1000;        // höchstens einmal pro Minute fragen
  var OFFEN_MS = 15 * 60 * 1000;   // bei sichtbarem Tab alle 15 Minuten
  var url = location.pathname + location.search;
  var start = null, zuletzt = 0, getippt = false, hinweis = null;

  function kennung() {
    return fetch(url, { method: "HEAD", cache: "no-store", credentials: "same-origin" }).then(function (r) {
      if (!r.ok) return null;
      return r.headers.get("etag") || r.headers.get("last-modified") || null;
    }).catch(function () { return null; });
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
    b.addEventListener("click", function () { location.reload(); });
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
    if (!sofort && jetzt - zuletzt < PRUEF_MS) return;
    zuletzt = jetzt;
    kennung().then(function (k) {
      if (!k) return;
      if (start === null) { start = k; return; }
      if (k === start) return;
      if (getippt) zeigeHinweis();
      else location.reload();
    });
  }

  // Ausgangskennung erst nach dem Laden holen, damit die Seite nicht gebremst wird.
  if (document.readyState === "complete") setTimeout(function () { pruefen(true); }, 1500);
  else window.addEventListener("load", function () { setTimeout(function () { pruefen(true); }, 1500); });

  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") pruefen(false); });
  window.addEventListener("focus", function () { pruefen(false); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) pruefen(true); });
  setInterval(function () { if (document.visibilityState === "visible") pruefen(true); }, OFFEN_MS);
})();
