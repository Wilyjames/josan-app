// ============================================================
//  K4-MA-SPINNER · NOTFALL-HOTFIX Nr. 15 (30.10.2026) — DER ERSTE SPINNER SPRICHT.
//  Der statische Boot-Schirm (#boot0, index.html) drehte OHNE ENDE, wenn das
//  Hauptbündel nie ankam oder beim Auswerten scheiterte (Chunk 404 nach dem
//  Deploy, alter Service-Worker mit veralteter Seite, Server stumm) : React
//  ersetzt #boot0 erst, wenn main.jsx läuft. Nach 12 s ohne App fragt der
//  Schirm den Worker nach seiner neuen Fassung und lädt frisch vom Server
//  (Regel unten, 11.11.) ; der Knopf „Erneut versuchen“ nur ohne Netz (25.12.). Eigene Datei : die CSP erlaubt kein Inline-Skript.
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
  // 25.12.2026 (Ordre du Chef) : pendant le démarrage, seulement le logo et « wird geladen ». Un réseau lent ne montre rien.
  // Réseau vraiment coupé (hors ligne depuis 4 s, ou le serveur ne répond pas du tout après 12 s), ou une minute d'attente :
  // un seul bouton calme en bas, le logo ne bouge pas. Même règle que src/lib/netzWeg1225.js.
  var OFFLINE_RUHE = 4000, ENDE = 60000, box = null;
  function steht() { var b = document.getElementById("boot0"); return b && b.isConnected && !b.querySelector("[data-anker='boot.wache']:not([data-nochmal])") ? b : null; }
  function knopf(an) {
    var b = steht();
    if (!an || !b) { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; return; }
    if (box) return;
    box = document.createElement("div");
    box.setAttribute("data-anker", "boot.wache");
    box.setAttribute("data-nochmal", "");
    box.setAttribute("style", "position:fixed;left:0;right:0;bottom:max(40px,calc(env(safe-area-inset-bottom) + 24px));text-align:center;padding:0 24px");
    var k = document.createElement("button");
    k.type = "button";
    k.textContent = "Erneut versuchen";
    k.setAttribute("style", "min-height:44px;padding:0 22px;border:1px solid rgba(212,188,133,.45);border-radius:12px;background:transparent;color:#EFE6CE;font:600 15px/1.2 var(--jf,system-ui,sans-serif);cursor:pointer");
    k.addEventListener("click", neuLaden);
    box.appendChild(k);
    b.appendChild(box);
  }
  var t0 = Date.now(), weg = null, antwort = null, naechste = FRIST, fragt = false, versucht = 0;
  function fragen() {
    if (typeof fetch !== "function") return;
    fragt = true;
    var fertig = function (a) { if (!fragt) return; fragt = false; antwort = a; naechste = Date.now() - t0 + 10000; };
    setTimeout(function () { fertig(false); }, 8000);
    fetch("/version.json?netz=" + Date.now(), { method: "HEAD", cache: "no-store" }).then(function () { fertig(true); }, function () { fertig(false); });
  }
  var uhr = setInterval(function () {
    if (!steht()) { knopf(false); clearInterval(uhr); return; }
    var seit = Date.now() - t0, offline = navigator.onLine === false;
    if (offline) { if (weg === null) weg = Date.now(); } else { if (weg !== null) antwort = null; weg = null; }
    if (seit >= FRIST && Date.now() - versucht >= 20000) { versucht = Date.now(); if (autoErlaubt()) neuLaden(); }
    if (!offline && !fragt && seit >= naechste) fragen();
    knopf(offline ? Date.now() - weg >= OFFLINE_RUHE : antwort === false || seit >= ENDE);
  }, 500);
})();
