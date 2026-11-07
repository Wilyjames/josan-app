// ============================================================
//  R3.5.5 · EXT-52 (28.10.2026) — die reinen Teile des schlanken
//  MA-Einstiegs (src/ma/MaSchlank.jsx). KEINE Importe : nur MaSchlank.jsx
//  importiert diese Datei, sie bleibt in dessen Chunk.
// ============================================================

// App.jsx l.19915 (Reihenfolge, IDs, Wörter) ; adresse.js MA_ADRESS_TABS
// r363.8 · MA-START-HEUTE (Auftrag Inhaber 02.11.) : der Start-Reiter ohne Adresse
// (wie lib/maStartPlan.js MA_START_REITER ; keine Importe hier) — der Mitarbeiter
// öffnet seine App auf dem Empfang « heute ».
export const MA_START_REITER = "plan";   // 03.11.2026 (Inhaber) : die App öffnet auf dem Plan der aktuellen Woche (wie lib/maStartPlan.js)
export const MA_REITER = Object.freeze([["heute", "Heute"], ["plan", "Plan"], ["stunden", "Stunden"], ["chat", "Team"], ["material", "Material"], ["antr", "Anträge"], ["profil", "Profil"]]);

// K3-MA (28.10.2026) : die Schale kennt nur /, /ma und /ma/<reiter> (wie adresse.js
// maAdresseLesen) ; jede andere Route, Suche oder Anker ist ein Deep-Link → volle App.
const IDS = MA_REITER.map(([id]) => id);
export function ortFuerSchale(ort) {
  if (!ort) return true;
  if (ort.search || ort.hash) return false;
  const p = String(ort.pathname || "/");
  if (/^\/?$|^\/ma\/?$/.test(p)) return true;
  const m = /^\/ma\/([a-z]+)\/?$/.exec(p);
  return !!m && IDS.includes(m[1]);
}

/** Nimmt der Einstieg die Schale, oder gleich die volle App ? */
export function schaleFuer(account, ort = null) {
  if (!account || account.role !== "mitarbeiter") return false;
  if (!ortFuerSchale(ort)) return false;
  if (Array.isArray(account.droles) && account.droles.some((r) => r && r !== "mitarbeiter")) return false;
  return true;
}
