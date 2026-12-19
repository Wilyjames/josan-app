// ============================================================
//  C3 (19.12.2026, remarque K-VERIF) — la LISTE FERMÉE des compléments de ligne d'EchtAnsicht.jsx, partagée par les bancs
//  bestand-r48-r49-1219 ④ et dossier-warum-1219 ④. Format de l'outil K-R8 (`ueberwachung/__tests__/_komplemente.js`) :
//  [aujourd'hui, avant] ; « avant » = "" (lignes complétées, aucune ligne ajoutée). Aucun sha : le code d'avant est calculé
//  (vorher) et le diff vient du point de départ commun avec l'essai (essaiDiff), réf absente → NON PROUVÉ.
//  K-R48 (stock commun, concept:v2_bestand_gemeinsam_1219) et K-DOSSIER-WARUM (concept:v2_dossier_warum_1219) ; AUS : null.
// ============================================================
export const ECHT_DATEI = "src/modules/v2/anschluss/EchtAnsicht.jsx";
export const ECHT_KOMPLEMENTE = Object.freeze([
  // c3 mz01 (c3/mz01-hors-epingle-1219, fix:v2_mz_rechte_ungelesen_1219 ; AUS : mitRechten rend son entrée) — croisement X1 c3/croisement-r48-mz01-1219.
  // La 2e paire n'est PAS un ajout : la ligne d'avant est rendue (« voll ? w2 : w2.daten »).
  [' import { mitRechten } from "../ansicht/mzRechte/rechteUngelesen.js";   // c3 mz01 (fix:v2_mz_rechte_ungelesen_1219, AUS : même objet) : droits non lus → « nicht gelesen », hors V2MeinZwilling (épinglé)', ""],
  ["voll ? (w2 && w2.daten != null ? mitRechten(w2, L) : w2) : w2.daten", "voll ? w2 : w2.daten"],
  [' import { bestandDazu } from "./bestandHost.jsx";   /* K-R48 : stock commun (concept:v2_bestand_gemeinsam_1219, AUS : null) */', ""],
  ["{bestandDazu()}", ""],
  [' import { useDossierWarum } from "../ansicht/dossierwarum/useDossierWarum.jsx";   // K-DOSSIER-WARUM (concept:v2_dossier_warum_1219 ; AUS : null, le Wochenplan d\'avant)', ""],
  [" const D = useDossierWarum({ zeilen: d.zeilen || [], auf, setAuf, von: d.von, bis: d.bis });", ""],
  [" ; K-DOSSIER-WARUM (concept:v2_dossier_warum_1219 ; AUS : null)", ""],
  ["{D ? D.knopf(z) : null}", ""],
  ["{D ? D.ansicht : null}", ""],
  // K-EXPERTE (c3/experte-1219, concept:v2_experte_1219 ; AUS : rien de rendu, rien de calculé) — 2 lignes complétées, 0 ajoutée.
  [' import { v2ExperteAn } from "../ansicht/experte/schalter.js"; import { Experte } from "../ansicht/experte/Experte.jsx"; import { lauf } from "./echt.js";', ""],
  ["   // K-EXPERTE (concept:v2_experte_1219 ; AUS : rien de rendu, rien de calculé)", ""],
  ["{v2ExperteAn() ? <Experte l={lauf(stand, { heute: heuteIso() })} engagementId={z.id} zeiten={appStandZeiten()} jetzt={Math.floor(Date.now() / 60000)} L={L} funktion={funktionR2} /> : null}", ""],
  // K-TEAM-ECRAN (c3/team-ecran-1219, concept:v2_team_ecran_1219 ; AUS : null) — croisement c3/croisement-r48-team-v2-1219
  [' import NeueBaustelleKarte from "../ansicht/teamEcran1219/NeueBaustelleKarte.jsx";   // K-TEAM-ECRAN (C3 19.12) : concept:v2_team_ecran_1219 AUS → null, rien calculé ni rendu', ""],
  ["<NeueBaustelleKarte stand={stand} L={L} />{/* K-TEAM-ECRAN (C3 19.12) : AUS → null */}", ""],
].map((p) => Object.freeze(p)));
