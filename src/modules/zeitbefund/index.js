// ============================================================
//  Module zeitbefund (PLAN-V2 §4.1 : un module par domaine).
//  Update 17, clause 226 — la saisie des heures, centralisée.
//
//  SURFACE PUBLIQUE, et elle est NOMMÉE : l'intégrateur n'importe jamais un
//  chemin interne. C'est par ce fichier que l'écran (Z2), les lecteurs (Z3) et
//  App.jsx (Z4) entrent — trois missions, une seule porte.
// ============================================================
export {
  // l'objet et ses règles
  ZEITBEFUND_KEY, ZEITBEFUND_QK, ZEITBEFUND_BEREICH,
  KANAELE, PRAESENZ_STATUS, DURCH_STATUS,
  zeitbefundId, idTeile, leererZeitbefund,
  quelleVon, quelleFehler,
  praesenzStatusFehler, praesenzGrundFehler, praesenzMeta, PRAESENZ_META,
  sakraFehler,
  KORREKTUR_KATEGORIEN, korrekturKategorieLabel, korrekturFehler,
  GESEHEN_ROLLEN, gesehenFehler,
  nachPlanFehler,
  wasFehlt, offeneNamen,
} from "./logic.js";

export { zeitbefundAus, zeitbefundFuerEinsatz, istBrancheVon,
  zurueckInAlteSchluessel, zeitbefundFinden, eKey,
  antragInKraft, antragDecktTag, antragFuerTag } from "./adapter.js";

// Z3 — la porte de LECTURE des consommateurs (paie, Nachweis, LNW, Klärung,
// clôture). Aucun d'eux n'indexe plus `state:ist` ni `state:anwesen` : ils
// posent la question à une carte.
export { befundKarte, karteOder, tagIsoVon, MAGAZINE } from "./leser.js";

export { zeitbefundRepository, ALTE_LESER, spiegelNoetig } from "./repository.js";
