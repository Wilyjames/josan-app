// ============================================================
//  PLANSPIEL · C2-PS-KONZEPT-KRISE P1 (compte 2, 21.12.2026 ; ordre du Chef : « le Planspiel est LA fenêtre où se trouve TOUT
//  le concept ; on doit pouvoir tout y FAIRE ») — concept V2 ch. 9 « une crise complète » : état de départ (9.1), ce que doit
//  comprendre le moteur (9.2), TROIS plans à comparer (9.3), épreuve de résistance (9.4), lancés depuis la ville.
//  Le geste : Karte › clic sur « Störungen » (rk.stoerung) › l'intérieur d'hier, et dessous la section « Krise durchspielen »
//  (pied, registre host/innenPied1221.js) ; le bouton calcule sur une COPIE de la semaine réelle déjà lue par l'app (appStand)
//  avec les moteurs existants (v2/ansicht/inverse/reelWelt.js#zielEcht : la nuit la plus tendue, référence / sparsam / robust) ;
//  le résultat s'affiche dans le tiroir ET sur la ville (Störungen et les Baustellen de la nuit marquées, « nur durchgespielt »).
//  Clé planspiel:konzept_krise_1221, livrée AUS (lecteur pur de la carte : exactement « an ») : AUS = aucun pied, rien chargé,
//  la ville à l'octet. Rien n'est écrit en base ; ce qui n'est pas lu : « nicht gelesen » ; aucun montant inventé.
//  PUR : aucune lecture, aucune écriture.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const KONZEPT_KRISE_SCHALTER = "planspiel:konzept_krise_1221";
export function konzeptKriseAn(an = schalterAn) {
  try { return an(KONZEPT_KRISE_SCHALTER) === true; } catch { return false; }
}
/** Le lieu « Störungen » de la ville (rk.stoerung : « Krankheit, Planänderung, neuer Auftrag, Panne »). */
export const KRISE_ORT = "rk.stoerung";
