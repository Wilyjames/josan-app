// ============================================================
//  Module lohn (PLAN-V2 §7-P7 : profil Lohn — calcul automatique
//  paramétrable, conditions einstellbar, base d'export Tag/Woche/Monat
//  aux normes Steuerberater). Wortlaut §24/§11.
//  Surface publique : écran à trois onglets (Lohn-Monat automatisch /
//  Mitarbeiter-Verlauf / Konditionen), hook, repository, logic, seed.
// ============================================================
// 26.10.2026 · P20 : LohnBereich non re-exporté — écran chargé À LA DEMANDE (App.jsx, faul(import())).
// 30.09.2026 · MISSION E2 — L'ÉCRAN NEUF N'EST PAS RÉEXPORTÉ ICI, ET C'EST
// VOULU. `App.jsx:302` importe ce fichier EN DUR (pour `seedeDemoLohn`) :
// tout composant réexporté d'ici entre donc dans le morceau de démarrage,
// et son `faul(() => import(…))` devient sans effet. Le build le dit déjà
// pour `LohnBereich` — « INEFFECTIVE_DYNAMIC_IMPORT … dynamic import will
// not move module into another chunk » — et c'est un défaut ouvert (les 95
// morceaux au démarrage, les 94 modulepreload). On ne l'aggrave pas d'un
// second écran : `KonditionenGueltigAb` s'importe par son chemin.
export { useLohnKonfig } from "./hooks.js";
export { lohnRepository, lohnBackend, seedeDemoLohn, LOHN_KONFIG_KEY,
  LOHN_KONDITIONEN_KEY, LOHN_KONDITIONEN_QK, konditionRechtText, konditionZeile } from "./repository.js";
// 30.09.2026 · MISSION E2 — la couche datée du barème (pure) et l'adaptateur
// qui donne aux quatre entrées la sortie de l'UNIQUE agrégateur.
export {
  KONDITION_ARTEN, KONDITION_ART_LABEL, konditionSchluessel, konditionFehler,
  normKondition, konditionenBefund, konditionenNorm, konditionTag, konditionAm,
  konditionHistorie, konditionSerien, konditionMonat, istEchterTag, tagDavor,
  loehneAm, sdAm, satzAm, konditionText,
} from "./konditionen.js";
export {
  LOHN_EINGAENGE, doppelteZustaendigkeiten,
  lohnMonatKarte, lohnMonatSumme, lohnMonatEinheitlich, lohnDivergenz,
} from "./einheit.js";
export {
  LOHN_KONFIG_DEF, normLohnKonfig,
  PERIODEN, periodeLabel, periodenKey, periodenTitel, monateVerfuegbar,
  statusMapAlle, istAusfallBezahlt, zaehltMit, lohnEinsatz,
  berechneLohnMonat, maVerlauf, maMonatDetail, zuschlagNamen,
  csvMonat, csvDatev, csvVerlauf, datevZeilen, rund2,
} from "./logic.js";
