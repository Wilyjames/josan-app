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
  tagVonEinsatz, sidVonZelle,
  antragInKraft, antragDecktTag, antragFuerTag } from "./adapter.js";

// ------------------------------------------------------------
//  Z4 — L'EMBRANCHEMENT DES VIEILLES PLUMES.
//
//  `setAnwesen`, `mutiereAnwesen` et `setIst` d'App.jsx tiennent une case par
//  la seule clé `e.id`. Les commandes de Z1 demandent une identité complète.
//  Ce module PUR fait la traduction, et nomme le motif quand il ne le peut
//  pas : App.jsx n'y garde qu'un appel, jamais une règle.
// ------------------------------------------------------------
export {
  einsatzFinden, ortAus, anwesenAuftrag, istAuftrag, anwesenWert,
  karteUnterschied, einzelneAenderung,
  FAHRT_STATUS,
  OHNE_SCHLUESSEL, OHNE_WOCHEN, OHNE_EINSATZ, OHNE_ZEITBEFUND_STATUS, OHNE_WERT,
} from "./einbindung.js";

// Z3 — la porte de LECTURE des consommateurs (paie, Nachweis, LNW, Klärung,
// clôture). Aucun d'eux n'indexe plus `state:ist` ni `state:anwesen` : ils
// posent la question à une carte.
export { befundKarte, karteOder, tagIsoVon, MAGAZINE } from "./leser.js";

export { zeitbefundRepository, ALTE_LESER, spiegelNoetig } from "./repository.js";

// ------------------------------------------------------------
//  Z2 — LA MOITIÉ CALCULABLE DE L'ÉCRAN ZEITERFASSUNG.
//
//  ELLE EST ICI, LE COMPOSANT NE L'EST PAS — et c'est une décision, pas un
//  oubli. Ce fichier est importé par les LECTEURS (Z3 : `lib/lohn.js`,
//  `modules/ln/klaerung.js`, la paie), qui vivent aussi hors du navigateur :
//  bancs, scripts, fabrication de PDF. Exporter ici un `.jsx` tirerait React
//  dans tout ce graphe pour rien, et c'est exactement ce que
//  [[chargement-95-morceaux-eager]] a fait payer en 5 405 ko au démarrage.
//
//  L'INTÉGRATEUR (Z4) importe donc l'écran par son chemin, comme App.jsx le
//  fait déjà pour `DurchfuehrungBoard.jsx` :
//      import Zeiterfassung from "../modules/zeitbefund/components/Zeiterfassung.jsx";
// ------------------------------------------------------------
export {
  SICHTEN, SICHT_REGEL, sichtRegel, sichtHindernis,
  zeilenAus, filtern, zaehler, filterWerte, gruppieren, flachAusGruppen,
  FILTER_MARKEN, FILTER_MARKE_IDS,
  SPALTEN, zellId, zellTeile, tastenZiel,
  kastenAnwesendAuftrag, kastenNachPlanAuftrag, kastenDurchfuehrungAuftrag,
  abschlussHindernis, abschlussSperrGrund, historieVon, baustelleVon,
  ABSCHLUSS_OHNE_ZIEL, ABSCHLUSS_OHNE_MONAT, ABSCHLUSS_UNGEMESSEN,
  ABSCHLUSS_NOCH_OFFEN, ABSCHLUSS_OHNE_RECHT,
  fuerNachweis, fuerLnwVorbereitung,
} from "./zeiterfassung.js";
