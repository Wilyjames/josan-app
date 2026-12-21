// ============================================================
//  VERNETZUNG V6.netz.3 (17.12.2026, LOT 32) — « ROW.leitstand.autonomieMelden » et « autonomie.verlauf ».
//  Le clic sur une option d'exception du Leitstand (Leitstand.jsx, LeitstandPremium.jsx) NAVIGUE seulement ; il était
//  déclaré « ausgefuehrt » / « korrigiert » à zwilling_autonomie_melden, ce qui fait grandir le verlauf qui débloque les
//  niveaux > 2 sans qu'aucune exécution ait eu lieu.
//  Clé vernetzung:autonomie_beleg_1217 (AUS : comme avant, le clic est déclaré sauf sous hotfix:lesbar_1215) :
//  AN → le clic n'est plus déclaré. Le verlauf ne grandit plus que par une exécution réelle (déclarée là où elle a lieu) ;
//  tant qu'aucune ne l'est, les niveaux > 2 restent fermés : le sens prudent.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { lesbarAn } from "../../../lib/hotfixLesbar1215.js";

export const AUTONOMIE_BELEG_SCHALTER = "vernetzung:autonomie_beleg_1217";
export const autonomieBelegAn = () => { try { return schalterAn(AUTONOMIE_BELEG_SCHALTER) === true; } catch { return false; } };
/** Vrai si le clic de navigation est encore déclaré à zwilling_autonomie_melden (clé AUS : la règle d'avant). */
export function autonomieKlickMelden() { return !lesbarAn() && !autonomieBelegAn(); }
