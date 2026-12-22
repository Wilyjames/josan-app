// ============================================================
//  PLANSPIEL · C2-KONZEPT (22.12.2026) — clé fix:planspiel_werte_echt_1222, livrée AUS (fiche docs/schalter/fix-planspiel-werte-echt-1222.md).
//  Trois valeurs de la ville que la recette des 60 cas du 22.12 a prouvées fausses :
//   · D10 (8.3)  « Einzelpunkte » calculent aussi quand la semaine d'avant est chargée (host/konzeptInverseModell1221.js) ;
//   · D14 (R05)  un poste ouvert compte ses heures comme un poste pourvu : règle du Wochenplan, Pause déduite (host/engagement1221.js) ;
//   · D15 (R57)  un échange accepté mais pas encore au plan le dit (lesen/innen/antraege.js).
//  AUS : les trois lectures d'hier, à l'octet.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const WERTE_ECHT_SCHALTER = "fix:planspiel_werte_echt_1222";
export const werteEchtAn = () => { try { return schalterAn(WERTE_ECHT_SCHALTER) === true; } catch { return false; } };
export const TAUSCH_OFFEN_TEXT = "genehmigt, noch im Plan einzutragen";
