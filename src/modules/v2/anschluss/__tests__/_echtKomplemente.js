// ============================================================
//  C3 (19.12.2026, remarque K-VERIF) — la LISTE FERMÉE des compléments de ligne d'EchtAnsicht.jsx, partagée par les bancs
//  bestand-r48-r49-1219 ④ et dossier-warum-1219 ④. Format de l'outil K-R8 (`ueberwachung/__tests__/_komplemente.js`) :
//  [aujourd'hui, avant] ; « avant » = "" (lignes complétées, aucune ligne ajoutée). Aucun sha : le code d'avant est calculé
//  (vorher) et le diff vient du point de départ commun avec l'essai (essaiDiff), réf absente → NON PROUVÉ.
//  K-R48 (stock commun, concept:v2_bestand_gemeinsam_1219) et K-DOSSIER-WARUM (concept:v2_dossier_warum_1219) ; AUS : null.
// ============================================================
export const ECHT_DATEI = "src/modules/v2/anschluss/EchtAnsicht.jsx";
export const ECHT_KOMPLEMENTE = Object.freeze([
  // 19.12 train 5 (base essai 8246c9bf7d) : mz01/X1, K-R48 (bestand) et K-DOSSIER-WARUM sont DANS l'essai : leurs compléments ne sont plus des compléments.
  // K-EXPERTE (c3/experte-1219, concept:v2_experte_1219 ; AUS : rien de rendu, rien de calculé) — 2 lignes complétées, 0 ajoutée.
  [' import { v2ExperteAn } from "../ansicht/experte/schalter.js"; import { Experte } from "../ansicht/experte/Experte.jsx"; import { lauf } from "./echt.js";', ""],
  ["   // K-EXPERTE (concept:v2_experte_1219 ; AUS : rien de rendu, rien de calculé)", ""],
  ["{v2ExperteAn() ? <Experte l={lauf(stand, { heute: heuteIso() })} engagementId={z.id} zeiten={appStandZeiten()} jetzt={Math.floor(Date.now() / 60000)} L={L} funktion={funktionR2} /> : null}", ""],
  // K-TEAM-ECRAN (c3/team-ecran-1219, concept:v2_team_ecran_1219 ; AUS : null) — croisement c3/croisement-r48-team-v2-1219
  [' import NeueBaustelleKarte from "../ansicht/teamEcran1219/NeueBaustelleKarte.jsx";   // K-TEAM-ECRAN (C3 19.12) : concept:v2_team_ecran_1219 AUS → null, rien calculé ni rendu', ""],
  ["<NeueBaustelleKarte stand={stand} L={L} />{/* K-TEAM-ECRAN (C3 19.12) : AUS → null */}", ""],
].map((p) => Object.freeze(p)));
