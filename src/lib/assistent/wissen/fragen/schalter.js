// JOSAN · DIE FRAGEN DES KATALOGS (S1-FRAGEN, 23.12.2026) — clé `josan:zwilling_eins_1223` (fiche : fenêtre S7-EINS).
// Un seul endroit la lit pour ce dossier. AUS : aucune ligne d'ici n'est jouée, Josan répond comme hier.
import { schalterAn } from "../../../schalterKarte.js";

export const FRAGEN_SCHALTER = "josan:zwilling_eins_1223";
export const fragenAn = () => { try { return schalterAn(FRAGEN_SCHALTER) === true; } catch { return false; } };
