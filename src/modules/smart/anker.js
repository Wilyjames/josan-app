// ============================================================
//  SMART v2 · LOT A — LES ANCRES DE LA COUCHE VISIBLE (clause 232 : tout
//  écran livré porte des ancres stables ; concept V2 §2).
//
//  À part du composant, comme `modules/schale/anker.js` : une ancre est un
//  NOM, et un nom se partage entre l'écran, le banc et le registre.
// ============================================================
export const SMART_ANKER = Object.freeze({
  BAND: "josan-band",
  BAND_KOPF: "josan-band-kopf",
  SATZ: "josan-satz",
  DIMENSION: "josan-dimension",
  WARUM: "josan-warum",
  WARUM_TEXT: "josan-warum-text",
  ERLEDIGEN: "josan-erledigen",
  SPAETER: "josan-spaeter",
  ANDERSWO: "josan-anderswo",
  NICHT_GELESEN: "josan-nicht-gelesen",
  KNOPF: "josan-knopf",
  KNOPF_ZAHL: "josan-knopf-zahl",
  // LOT B — l'écran « Lage » (clause 384, réponse 1 : l'écran d'arrivée).
  LAGE: "lage.schirm",
  LAGE_KOPF: "lage.kopf",
  LAGE_KOMPASS: "lage.kompass",
  LAGE_HORIZONTE: "lage.horizonte",
  LAGE_HORIZONT: "lage.horizont",
  LAGE_HORIZONT_LEER: "lage.horizont.leer",
  LAGE_NICHT_GELESEN: "lage.nicht-gelesen",
  LAGE_DIMENSIONEN: "lage.dimensionen",
  LAGE_DIMENSION: "lage.dimension",
  LAGE_DIMENSION_ZAHL: "lage.dimension.zahl",
  LAGE_DIMENSION_STUMM: "lage.dimension.stumm",
  LAGE_DIMENSION_OEFFNEN: "lage.dimension.oeffnen",
  LAGE_AUFTRAEGE: "lage.auftraege",
});

export const SMART_ANKER_LISTE = Object.freeze(Object.values(SMART_ANKER));
