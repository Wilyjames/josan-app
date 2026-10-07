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
  ERLEDIGEN: "josan-erledigen",
  SPAETER: "josan-spaeter",
  ANDERSWO: "josan-anderswo",
  NICHT_GELESEN: "josan-nicht-gelesen",
  KNOPF: "josan-knopf",
  KNOPF_ZAHL: "josan-knopf-zahl",
});

export const SMART_ANKER_LISTE = Object.freeze(Object.values(SMART_ANKER));
