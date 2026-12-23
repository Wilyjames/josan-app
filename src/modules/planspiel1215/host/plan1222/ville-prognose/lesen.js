// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE — LES LECTURES : ce que la ville a déjà lu (app._q.leitstand), plus trois magasins existants
//  (state:conf2, state:wa, state:antraege : seulement les jours et l'heure de la demande). Refusé ou tombé → null, « nicht gelesen ».
//  Aucune écriture.
// ============================================================
async function magasin(k) {
  try { const [S, F] = await Promise.all([import("../../../../../lib/storage.js"), import("../../../../../lib/leseFehler.js")]), aus = { gefallen: null }, v = await S.sGet(k, null, aus);
    return (aus.gefallen && v == null) || F.leseFehlerFuer(k) ? null : v; } catch { return null; }
}
/** → { weeks, conf2, wa, durch, anwesen, ist, ln, antraege, historie, projekte } ; null par source non lue. */
export async function prognoseLesen(app, { lies = magasin } = {}) {
  const d = (app && app._q && app._q.leitstand) || null, w = (d && d.wahr) || {};
  const [conf2, wa, antraege] = await Promise.all(["state:conf2", "state:wa", "state:antraege"].map(lies));
  return { weeks: d && Array.isArray(d.weeks) ? d.weeks : null, conf2, wa, antraege: Array.isArray(antraege) ? antraege : null, durch: w.durch || null, anwesen: w.anwesen || null, ist: w.ist || null, ln: (d && d.lnState) || null,
    historie: d && d.historie && Array.isArray(d.historie.zeilen) ? d.historie.zeilen : null, projekte: d && Array.isArray(d.projekte) ? d.projekte : null };
}
