// ============================================================
//  K1-UMZUG-U2 (31.10.2026) — state:dokumente : JEDE FICHE IHRE ZEILE.
//  Der Plan einer Schreibung : aus der Basis (die Liste, die DIESES Gerät bei
//  der erwarteten Version gelesen hat) und der neuen Liste die geänderten
//  Fiches, je { id, alt, neu } — `alt` die Fiche der Basis (null = neu
//  geboren), `neu` ihr neuer TEXT (JSON.stringify, wie die Liste geschrieben
//  wird). Die Tür `dokumente_zeilen_schreiben` (Migration 20261031171200)
//  prüft jede gegen IHRE Zeile.
//  null = kein Plan, der heutige Weg schreibt : Basis oder Liste unlesbar,
//  eine Fiche ohne id, eine id doppelt, eine Fiche ENTFERNT (der Rückzug hat
//  seine eigene Geste), oder nichts geändert.
// ============================================================
const istFiche = (d) => !!d && typeof d === "object" && !Array.isArray(d) && typeof d.id === "string" && d.id !== "";

export function dokZeilenPlan(basisText, neuText) {
  let alt, neu;
  try { alt = JSON.parse(basisText); neu = JSON.parse(neuText); } catch { return null; }
  if (!Array.isArray(alt) || !Array.isArray(neu)) return null;
  const basis = new Map();
  for (const d of alt) {
    if (!istFiche(d) || basis.has(d.id)) return null;
    basis.set(d.id, d);
  }
  const gesehen = new Set();
  const aenderungen = [];
  for (const d of neu) {
    if (!istFiche(d) || gesehen.has(d.id)) return null;
    gesehen.add(d.id);
    const a = basis.get(d.id);
    const text = JSON.stringify(d);
    if (a && JSON.stringify(a) === text) continue;
    aenderungen.push({ id: d.id, alt: a || null, neu: text });
  }
  for (const id of basis.keys()) if (!gesehen.has(id)) return null;
  return aenderungen.length ? { aenderungen } : null;
}
