// ============================================================
//  K4-MA-SPINNER · NOTFALL-HOTFIX Nr. 15 (30.10.2026) — DER ERSTE SPINNER SPRICHT.
//  Der statische Boot-Schirm (#boot0, index.html) drehte OHNE ENDE, wenn das
//  Hauptbündel nie ankam oder beim Auswerten scheiterte (Chunk 404 nach dem
//  Deploy, alter Service-Worker mit veralteter Seite, Server stumm) : React
//  ersetzt #boot0 erst, wenn main.jsx läuft. Nach 12 s ohne App sagt der
//  Schirm jetzt, was los ist, und bietet „Neu laden“ — das meldet den alten
//  Service-Worker ab (er wird beim nächsten Start neu eingerichtet) und lädt
//  frisch vom Server. Eigene Datei : die CSP erlaubt kein Inline-Skript.
// ============================================================
(function () {
  var FRIST = 12000;
  function neuLaden() {
    var los = function () { try { location.reload(); } catch { /* nichts */ } };
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        navigator.serviceWorker.getRegistrations().then(function (rs) {
          return Promise.all(rs.map(function (r) { return r.unregister(); }));
        }).then(function () {   // 03.11. : auch die eigenen Caches (josan-cockpit-*) — sonst kam in Safari die alte Seite zurück
          if (!window.caches) return null;
          return caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("josan-cockpit-") === 0; }).map(function (k) { return caches.delete(k); })); });
        }).then(los, los);
        setTimeout(los, 2500);
        return;
      }
    } catch { /* ohne Service-Worker */ }
    los();
  }
  setTimeout(function () {
    var b = document.getElementById("boot0");
    if (!b || !b.isConnected || b.querySelector("[data-anker='boot.wache']")) return;
    var box = document.createElement("div");
    box.setAttribute("role", "alert");
    box.setAttribute("data-anker", "boot.wache");
    box.setAttribute("style", "margin-top:22px;text-align:center;color:#D8DFE9;font:600 15px/1.55 system-ui,sans-serif;max-width:340px;padding:0 12px");
    var t = document.createElement("div");
    t.setAttribute("style", "font-weight:800;font-size:17px;margin-bottom:6px");
    t.textContent = "Die App startet nicht: Server nicht erreichbar oder veraltete Version";
    var u = document.createElement("div");
    u.setAttribute("style", "color:#9AA6B5;margin-bottom:14px");
    u.textContent = "Bitte neu laden. Bleibt der Fehler, bitte die Disposition informieren.";
    var k = document.createElement("button");
    k.type = "button";
    k.textContent = "Neu laden";
    k.setAttribute("style", "padding:11px 22px;min-height:44px;border:1px solid rgba(212,188,133,.5);border-radius:12px;background:linear-gradient(135deg,#D4BC85,#B99A56);color:#12253D;font-weight:800;cursor:pointer;font-family:inherit");
    k.addEventListener("click", neuLaden);
    box.appendChild(t); box.appendChild(u); box.appendChild(k);
    (b.querySelector(".b0c") || b).appendChild(box);
  }, FRIST);
})();
