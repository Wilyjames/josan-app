// ============================================================
//  MA-1 · 23.12.2026 — « VOR ORT » À PARTIR DE 3 HEURES AVANT LE DÉBUT (décision COORD4, sur délégation du Chef).
//  Avant : offert dès le matin pour une nuit de 22:00. Plus tôt, la carte dit l'heure de début. Rien ne change au serveur ni une fois arrivé.
//  Sans heure lisible : jamais « trop tôt ». Pur. Banc : src/__tests__/ma1-arbeit-1223/ma1-lot2-1223.test.jsx
// ============================================================
export const VOR_ORT_STUNDEN = 3;
const uhr = (ms) => new Date(ms).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });

/** `startIso` : le début (antraege/logic.js#schichtStartIso, heure de Berlin). → null, ou { beginn, ab, text }. */
export function vorOrtZuFrueh(startIso, jetzt = new Date()) {
  const t = startIso ? new Date(startIso).getTime() : NaN;
  const ab = t - VOR_ORT_STUNDEN * 36e5;
  if (!Number.isFinite(t) || jetzt.getTime() >= ab) return null;
  return { beginn: uhr(t), ab: uhr(ab), text: `Beginn ${uhr(t)} · „Vor Ort“ ab ${uhr(ab)}` };
}
