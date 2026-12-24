// ============================================================
//  03.11.2026 (Inhaber : « Attention à Safari : lorsqu'il y a un update c'est
//  difficile de neu laden l'app […] après l'update ça doit être possible
//  d'ouvrir l'app sur chaque browser »).
//
//  BEFUND. Nach einem Deploy fehlen die alten Chunks ; die Seite lädt neu.
//  Der Service Worker beantwortet die Navigation aber nach 1,5 s aus SEINEM
//  Cache (sw.js NETZ_FRIST_MS) — am Telefon, besonders Safari (der Worker
//  startet träge, das Netz ist langsam), kam so wieder die ALTE Seite, der
//  alte Chunk fehlte wieder, die Sperre gegen Schleifen griff, und der Knopf
//  « Neu laden » machte genau dasselbe noch einmal.
//
//  DAS HARTE NEULADEN : die Seiten der eigenen Caches (josan-cockpit-*) löschen, den
//  Worker nach seiner neuen Fassung fragen (registration.update()), dann neu
//  laden. Ohne Seite im Cache wartet der Worker auf das Netz : die Seite kommt
//  sicher neu, in jedem Browser ; die Offline-Schale füllt sich danach neu.
//  Der Worker wird NICHT abgemeldet : an seiner Registrierung hängt das
//  Push-Abonnement des Geräts (abmelden = keine Benachrichtigung mehr).
//  Daten (Supabase, localStorage, IndexedDB) werden NICHT berührt. Ohne
//  Worker / ohne Cache-API (Bänke, alte Browser) : sofort neu laden.
//
//  11.11.2026 · BLOQUANT P100-06 = P070-01 — LE CACHE NE PART QU'AVEC LA
//  PREUVE DU RÉSEAU. Hors ligne, ce cache est la SEULE copie de l'app sur
//  l'appareil (coquille + Vorrat du Mitarbeiter) : le vider puis recharger
//  donnait la page d'erreur du navigateur jusqu'au retour du réseau.
//   · `navigator.onLine === false` : rien n'est effacé. Un Worker tient la
//     page → UN rechargement (il sert la coquille du cache). Aucun Worker ne
//     la tient (premier passage, Maj+F5) → pas de rechargement dans le vide :
//     on attend `online`, puis le rechargement dur.
//   · `onLine` dit vrai dès qu'une interface est montée (WLAN sans internet,
//     portail d'hôtel, serveur muet) : il ne prouve rien. La preuve est la
//     question au Worker — `registration.update()` va chercher sw.js AU
//     SERVEUR, sans passer par le cache. Elle passe donc AVANT l'effacement ;
//     si aucun Worker n'obtient de réponse, le cache reste et on recharge
//     simplement. Aucun Worker inscrit : personne ne sert ce cache, il part.
//   · le navigateur qui pend (FRIST_MS) recharge sans avoir rien effacé.
// ============================================================
const PRAEFIX = "josan-cockpit-";
const FRIST_MS = 2500;   // hängt ein Browser in getRegistrations / caches, wird trotzdem neu geladen
const WARTET = typeof WeakSet === "function" ? new WeakSet() : null;   // Fenster, die schon auf `online` warten (ein Klick, eine Lauscherin)

// 24.12.2026 · START-DIFFERENZ — DIE DATEIEN MIT ABDRUCK BLEIBEN. Die Versionswache lädt nach JEDER Veröffentlichung hart neu ;
// mit dem ganzen Cache gingen auch alle /assets/-Dateien, und das Telefon holte 4 MB neu. Ihr Name trägt ihren Abdruck : sie können
// nicht veralten, und aus der alten Fassung baut der Worker die neue (public/sw.js, assetHolen). Weg müssen nur die Seiten.
async function ohneDateien(cs, name) {
  if (typeof cs.open !== "function") return cs.delete(name);
  const c = await cs.open(name);
  if (!c || typeof c.keys !== "function") return cs.delete(name);
  const alle = await c.keys(), weg = alle.filter((r) => !/^https?:\/\/[^/]+\/assets\/[^?#]+$/.test(String((r && r.url) || r)));
  if (weg.length === alle.length) return cs.delete(name);
  await Promise.all(weg.map((r) => c.delete(r)));
  return true;
}

export function hartNeuLaden({ fenster = (typeof window === "undefined" ? null : window) } = {}) {
  if (!fenster) return false;
  const los = () => { try { fenster.location.reload(); } catch { /* Fenster schon weg */ } };
  const nav = fenster.navigator || null;
  const sw = nav && nav.serviceWorker && typeof nav.serviceWorker.getRegistrations === "function" ? nav.serviceWorker : null;
  const cs = fenster.caches && typeof fenster.caches.keys === "function" ? fenster.caches : null;
  if (nav && nav.onLine === false) {
    if (sw && sw.controller) { los(); return true; }
    try {
      if (WARTET && WARTET.has(fenster)) return false;
      fenster.addEventListener("online", () => { if (WARTET) WARTET.delete(fenster); hartNeuLaden({ fenster }); }, { once: true });
      if (WARTET) WARTET.add(fenster);
    } catch { /* ohne Ereignisse : nichts zerstören, nichts laden */ }
    return false;
  }
  if (!sw && !cs) { los(); return true; }
  let fertig = false;
  const einmal = () => { if (fertig) return; fertig = true; los(); };
  try { fenster.setTimeout(einmal, FRIST_MS); } catch { /* ohne Uhr : unten */ }
  const leeren = () => (cs ? cs.keys().then((ks) => Promise.all(ks.filter((k) => String(k).startsWith(PRAEFIX)).map((k) => ohneDateien(cs, k)))) : null);
  // true = das Netz hat geantwortet (oder kein Worker bedient diesen Cache) ; false = keine Antwort vom Server
  const netzBewiesen = () => (sw
    ? sw.getRegistrations().then((rs) => (rs.length
      ? Promise.all(rs.map((r) => (typeof r.update === "function" ? Promise.resolve().then(() => r.update()).then(() => true, () => false) : true))).then((os) => os.some(Boolean))
      : true))
    : true);
  Promise.resolve()
    .then(netzBewiesen)
    .catch(() => false)
    .then((da) => (da && !fertig ? leeren() : null))
    .catch(() => null)
    .then(einmal, einmal);
  return true;
}
