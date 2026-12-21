// ============================================================
//  K4-MA-SPINNER · NOTFALL-HOTFIX Nr. 15 (30.10.2026) — DER ERSTE SPINNER SPRICHT.
//  Der statische Boot-Schirm (#boot0, index.html) drehte OHNE ENDE, wenn das
//  Hauptbündel nie ankam oder beim Auswerten scheiterte (Chunk 404 nach dem
//  Deploy, alter Service-Worker mit veralteter Seite, Server stumm) : React
//  ersetzt #boot0 erst, wenn main.jsx läuft. Nach 12 s ohne App sagt der
//  Schirm jetzt, was los ist, und bietet „Neu laden“ — das fragt den Worker nach
//  seiner neuen Fassung und lädt frisch vom Server (Regel unten, 11.11.). Eigene Datei : die CSP erlaubt kein Inline-Skript.
// ============================================================
(function () {
  var FRIST = 12000;
  // 11.11.2026 · FAUTE A.l-horsligne (même bloquant que P100-06 = P070-01) :
  // « Neu laden » meldete hier ALLE Worker ab und leerte die Caches, ohne aufs
  // Netz zu schauen — genau dann, wenn dieser Schirm spricht (offline, Server
  // stumm), war die einzige Kopie der App weg, und mit `unregister` auch das
  // Push-Abonnement. Jetzt dieselbe Regel wie src/lib/hartNeuLaden.js :
  //  · offline : nichts zerstören ; hält ein Worker die Seite → einmal neu
  //    laden (er liefert die Schale), sonst auf `online` warten ;
  //  · sonst erst registration.update() (holt sw.js vom SERVER) ; der Cache
  //    geht nur, wenn mindestens ein update() geantwortet hat ;
  //  · der Worker wird NIE abgemeldet.
  var wartet = false;
  function neuLaden() {
    var fertig = false;
    var los = function () { if (fertig) return; fertig = true; try { location.reload(); } catch { /* nichts */ } };
    var sw = navigator.serviceWorker && navigator.serviceWorker.getRegistrations ? navigator.serviceWorker : null;
    var cs = window.caches && caches.keys ? caches : null;
    if (navigator.onLine === false) {
      if (sw && sw.controller) { los(); return; }
      if (wartet) return;
      wartet = true;
      try { window.addEventListener("online", function () { wartet = false; neuLaden(); }, { once: true }); } catch { /* nichts zerstören */ }
      return;
    }
    if (!sw && !cs) { los(); return; }
    setTimeout(los, 2500);
    try {
      Promise.resolve().then(function () {
        if (!sw) return true;
        return sw.getRegistrations().then(function (rs) {
          if (!rs.length) return true;   // kein Worker bedient diesen Cache
          return Promise.all(rs.map(function (r) {
            return typeof r.update === "function" ? Promise.resolve().then(function () { return r.update(); }).then(function () { return true; }, function () { return false; }) : true;
          })).then(function (os) { return os.some(Boolean); });
        });
      }).catch(function () { return false; }).then(function (da) {
        if (!da || fertig || !cs) return null;   // 03.11. : die eigenen Caches (josan-cockpit-*) — sonst kam in Safari die alte Seite zurück
        return caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return String(k).indexOf("josan-cockpit-") === 0; }).map(function (k) { return caches.delete(k); })); });
      }).catch(function () { return null; }).then(los, los);
    } catch { los(); }
  }
  // 17.11.2026 · DÉPLOIEMENT SANS COUPURE (M6.DIAG) — L'ÉCRAN SANS RECHARGEMENT.
  // Après le déploiement de 09:24Z, un onglet ouvert avant a reçu l'ancienne
  // coquille (le Worker la sert après 1,5 s, sw.js NETZ_FRIST_MS) ; son bundle
  // d'entrée, absent du serveur, est revenu en HTML : main.jsx n'a jamais
  // tourné, donc AUCUN des rechargements automatiques (src/lib/neuladung.js,
  // versionsWache, FaulerBildschirm) n'existait. Il ne restait que cet écran,
  // et son bouton. Clé boot_auto_neu_laden (« an », mémoire de l'appareil
  // v2:boot_auto_neu_laden, posée par src/data/backendFlag.js) : l'écran
  // recharge SEUL, une fois, avec la même marque que src/lib/neuladung.js —
  // jamais deux rechargements automatiques dans la même minute (même règle,
  // NEULADUNG_SPERRE_MS = 60 s, src/lib/neuLadenNachDeploy.js NEULADEN_MARKEN).
  // Sans clé, sans stockage : l'écran d'avant, à l'identique.
  var SPERRE = 60000, MARKEN = ["diag:neuladen", "josan-chunk-neuladung"];
  function autoErlaubt() {
    try { if (!window.localStorage || window.localStorage.getItem("v2:boot_auto_neu_laden") !== "an") return false; } catch { return false; }
    var lager;
    try { lager = window.sessionStorage; } catch { return false; }
    if (!lager) return false;
    var letzte = 0;
    for (var i = 0; i < MARKEN.length; i++) { try { letzte = Math.max(letzte, +lager.getItem(MARKEN[i]) || 0); } catch { return false; } }
    if (Date.now() - letzte < SPERRE) return false;
    try { lager.setItem("josan-chunk-neuladung", String(Date.now())); } catch { return false; }   // sans marque écrite, pas de rechargement : jamais de boucle
    return true;
  }
  setTimeout(function () {
    var b = document.getElementById("boot0");
    if (!b || !b.isConnected || b.querySelector("[data-anker='boot.wache']")) return;
    if (autoErlaubt()) neuLaden();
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
