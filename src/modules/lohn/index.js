// ============================================================
//  Module lohn (PLAN-V2 §7-P7 : profil Lohn — calcul automatique
//  paramétrable, conditions einstellbar, base d'export Tag/Woche/Monat
//  aux normes Steuerberater). Wortlaut §24/§11.
//  Surface publique : écran à trois onglets (Lohn-Monat automatisch /
//  Mitarbeiter-Verlauf / Konditionen), hook, repository, logic, seed.
// ============================================================
export { default as LohnBereich } from "./components/LohnBereich.jsx";
export { useLohnKonfig } from "./hooks.js";
export { lohnRepository, lohnBackend, seedeDemoLohn, LOHN_KONFIG_KEY } from "./repository.js";
export {
  LOHN_KONFIG_DEF, normLohnKonfig,
  PERIODEN, periodeLabel, periodenKey, periodenTitel, monateVerfuegbar,
  statusMapAlle, istAusfallBezahlt, zaehltMit, lohnEinsatz,
  berechneLohnMonat, maVerlauf, maMonatDetail, zuschlagNamen,
  csvMonat, csvDatev, csvVerlauf, datevZeilen, rund2,
} from "./logic.js";
