// ============================================================
//  V2 · ANSCHLUSS · werkzeugTor.js (V2-RACCORD LOT 4f) — LES OUTILS DES MÉTIERS, INJECTÉS (jamais importés ici).
//  Les lecteurs de R-C attendent les règles des modules (ressourcen/lesen/werkzeuge.js `WERKZEUGE` : Fuhrpark, Fahrgemeinschaft,
//  Material, Unterkunft) ; la réponse V1 « Machbarkeit » est `wochePruefen` (einsatzsteuerung/wochePruefen.js). Ces modules
//  tirent la paie par leur graphe : la V2 ne les importe pas (keine-paie). Un appelant qui les a déjà chargés les dépose ici :
//    · les écrans V2 : anschluss/QuellenBand.jsx `zusatzAnstossen` (import à la demande, clé concept:v2_echte_daten_1217 AN) ;
//    · tout autre appelant (Planspiel E5…) : `v2WerkzeugeSetzen({ … })`, mêmes noms.
//  Un outil absent : la donnée correspondante reste « nicht gelesen » / « nicht gemessen », jamais un faux oui.
//  PUR : aucun import, aucune horloge.
// ============================================================

/** Les noms admis : ceux de ressourcen/lesen/werkzeuge.js + la réponse V1. */
export const WERKZEUG_NAMEN = Object.freeze(["fahrzeugNutzungssperre", "fuehrerscheinStatus", "sitzplaetze", "artikelStand", "materialVerlauf",
  "suchLinks", "suchFiche", "planProjizieren", "wochePruefen"]);

let W = Object.freeze({});
let version = 0;

/** Dépose des outils (fonctions seulement, noms connus seulement ; les autres déjà posés restent). → la version. */
export function v2WerkzeugeSetzen(w = {}) {
  const neu = { ...W };
  let geaendert = false;
  for (const k of WERKZEUG_NAMEN) if (w && typeof w[k] === "function" && neu[k] !== w[k]) { neu[k] = w[k]; geaendert = true; }
  if (geaendert) { W = Object.freeze(neu); version += 1; }
  return version;
}
/** Les outils posés (objet gelé) et leur version (entre dans la clé du calcul). */
export const v2Werkzeuge = () => W;
export const v2WerkzeugVersion = () => version;
/** Bancs seulement. */
export function _werkzeugeLeeren() { W = Object.freeze({}); version += 1; }
