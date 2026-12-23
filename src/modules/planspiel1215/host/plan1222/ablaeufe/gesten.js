// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LE GESTE QUI FAIT AVANCER (concept §13.3 : aucun point rouge sans bouton). PUR.
//  Weitergeben und eine Aufgabe zuweisen geschehen HIER, durch die eine Hand (hand/HandGesten.jsx) ; pour le reste, le bouton ouvre
//  l'écran de l'app où ce geste existe, avec ses droits et sa trace.
//   /tagesberichte_team  Digitaler Zwilling › Entscheidungen & Abläufe (Weitergabe, Vertretung, Vorgang)
//   /lage                la Kette du Kompass (clé AUS seulement : sinon son Ja, sa reprise et son abandon sont ici)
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

/** Le même Vorgang pour la main : l'étape qui attend (la Leitung la passe, `leitung`) ou la mienne (faite et passée). Une Kette du code : son pas actuel, à qui il manque un Ja. La paie : null. */
export function handVorgang(p, leitung = false) {
  if (!p || p.lohn) return null;
  if (p.kettenCode) {
    const z = p.schritte[p.schritt.position - 1] || {}, begonnen = p.schritte.some((x) => x.freigegeben || ["erledigt", "fehlgeschlagen", "blockiert"].includes(x.stand));
    return { typ: "kette", id: p.id, name: p.name, schritt: z.code || "", status: p.schritt.stand, begonnen };
  }
  const s = p.schritt.stand, dran = (s === "wartet" && leitung) || (s === "offen" && p.duBistDran);
  return { typ: "ablauf", id: p.id, name: p.name, nr: p.schritt.nr, status: dran ? s : "" };
}

/** La porte de navigation de l'app (la même que docs/planspiel-1215/plan/p3-karte.js#appOeffnen). */
export function schirmOeffnen(schirm) {
  try { history.pushState(history.state, "", `/${schirm}`); window.dispatchEvent(new PopStateEvent("popstate", { state: history.state })); } catch { /* hors de l'app */ }
}
