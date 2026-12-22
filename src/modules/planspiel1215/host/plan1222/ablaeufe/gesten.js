// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LE GESTE QUI FAIT AVANCER (concept §13.3 : aucun point rouge sans bouton). PUR.
//  Rien n'est exécuté ici : le bouton ouvre l'écran de l'app où ce geste existe, avec ses droits et sa trace.
//   /tagesberichte_team  Digitaler Zwilling › Entscheidungen & Abläufe (Weitergabe, Vertretung, Vorgang)
//   /lage                la Kette du Kompass (son Ja, sa reprise)
// ============================================================
const TEAM = "tagesberichte_team", LAGE = "lage";
export function gesteFuer(p) {
  if (!p) return null;
  if (p.kettenCode) return { text: p.schritt.stand === "zu_genehmigen" ? "Ja geben oder ablehnen" : p.schritt.stand === "fehlgeschlagen" ? "Schritt wiederholen" : "Kette öffnen", schirm: LAGE };
  const m = p.motive[0] ? p.motive[0].key : null;
  if (m === "kein_traeger") return { text: "Vertretung festlegen", schirm: TEAM };
  if (p.schritt.stand === "wartet") return { text: `An ${p.traeger.name} weitergeben`, schirm: TEAM };
  return { text: "Vorgang öffnen", schirm: TEAM };
}

/** La porte de navigation de l'app (la même que docs/planspiel-1215/plan/p3-karte.js#appOeffnen). */
export function schirmOeffnen(schirm) {
  try { history.pushState(history.state, "", `/${schirm}`); window.dispatchEvent(new PopStateEvent("popstate", { state: history.state })); } catch { /* hors de l'app */ }
}
