// B3 · Zeile « Inspektion FZ-07 nach Schichtende » aus dem Feld werkstattTermin (B.k5, Migration 250700).
// Ohne Feld → null; der Aufrufer fällt auf die bisherige Anzeige (besonderheitGrund) zurück.
const WANN = { vor_schichtbeginn: "vor Schichtbeginn", waehrend_schicht: "während der Schicht", nach_schichtende: "nach Schichtende" };
export function werkstattText(a) {
  const t = a && a.werkstattTermin;
  if (!t || t.art !== "inspektion" || !WANN[t.zeitpunkt]) return null;
  return ["Inspektion", t.fahrzeugId, WANN[t.zeitpunkt]].filter(Boolean).join(" ");
}
