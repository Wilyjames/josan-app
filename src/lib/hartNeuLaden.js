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
//  DAS HARTE NEULADEN : die eigenen Caches (josan-cockpit-*) löschen, den
//  Worker nach seiner neuen Fassung fragen (registration.update()), dann neu
//  laden. Ohne Kopie im Cache wartet der Worker auf das Netz : die Seite kommt
//  sicher neu, in jedem Browser ; die Offline-Schale füllt sich danach neu.
//  Der Worker wird NICHT abgemeldet : an seiner Registrierung hängt das
//  Push-Abonnement des Geräts (abmelden = keine Benachrichtigung mehr).
//  Daten (Supabase, localStorage, IndexedDB) werden NICHT berührt. Ohne
//  Worker / ohne Cache-API (Bänke, alte Browser) : sofort neu laden.
// ============================================================
const PRAEFIX = "josan-cockpit-";
const FRIST_MS = 2500;   // hängt ein Browser in getRegistrations / caches, wird trotzdem neu geladen

export function hartNeuLaden({ fenster = (typeof window === "undefined" ? null : window) } = {}) {
  if (!fenster) return false;
  const los = () => { try { fenster.location.reload(); } catch { /* Fenster schon weg */ } };
  const nav = fenster.navigator || null;
  const sw = nav && nav.serviceWorker && typeof nav.serviceWorker.getRegistrations === "function" ? nav.serviceWorker : null;
  const cs = fenster.caches && typeof fenster.caches.keys === "function" ? fenster.caches : null;
  // P070-01 : hors ligne, le cache est la seule copie de l app sur l appareil : on ne le vide pas.
  if ((!sw && !cs) || (nav && nav.onLine === false)) { los(); return true; }
  let fertig = false;
  const einmal = () => { if (fertig) return; fertig = true; los(); };
  try { fenster.setTimeout(einmal, FRIST_MS); } catch { /* ohne Uhr : unten */ }
  Promise.resolve()
    .then(() => (cs ? cs.keys().then((ks) => Promise.all(ks.filter((k) => String(k).startsWith(PRAEFIX)).map((k) => cs.delete(k)))) : null))
    .catch(() => null)
    .then(() => (sw ? sw.getRegistrations().then((rs) => Promise.all(rs.map((r) => (typeof r.update === "function" ? r.update().catch(() => null) : null)))) : null))
    .catch(() => null)
    .then(einmal, einmal);
  return true;
}
