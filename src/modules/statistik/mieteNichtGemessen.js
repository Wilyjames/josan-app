// ============================================================
//  Audit 05.12 (M11, D4, décision M3) — « Mietmaterial nicht gemessen », AFFICHAGE SEULEMENT.
//  Sous geld_sicht.material = "ein", le serveur ne livre plus Preis / Nebenkosten / Endkosten du Mietmaterial aux
//  profils sans `material.miete_geld` (migration 20261111109100). La Rentabilität (sammler.js#kostenAusMietmaterial)
//  ne trouve alors aucun prix : la location sort des coûts EN SILENCE, la marge paraît meilleure.
//  Ici, on ne calcule AUCUN montant et on ne lit AUCUN montant : on regarde seulement s'il existe des lignes de
//  location (la part réduite les garde, sans leurs prix) et si ce profil a le droit de les chiffrer — puis l'écran
//  le dit, comme l'avertissement Lohn (« Ohne Lohnkosten — die Marge ist unvollständig. »).
// ============================================================
import { geldSichtAn } from "../../lib/geldSicht.js";
import { mieteGeldSicht } from "../material/miete.js"; import { mietpreiseDa } from "./mietpreise1224.js";

export const MIETE_NICHT_GEMESSEN_TITEL = "Mietmaterial nicht gemessen — die Marge ist unvollständig.";
export const MIETE_NICHT_GEMESSEN_TEXT = "Die Mietpreise stehen diesem Profil nicht zur Verfügung: die Kosten für gemietetes Material fehlen in Kosten, Gewinn und Marge. Für die vollständige Rechnung die Materialwirtschaft oder die Geschäftsführung fragen.";

/** Vrai quand l'écran doit avertir : interrupteur EIN, profil SANS le droit, et au moins une ligne de location. */
export function mieteNichtGemessen(drole, material) {
  try {
    if (!geldSichtAn("material")) return false;
    if (mieteGeldSicht(drole) || mietpreiseDa()) return false;
    return Array.isArray(material && material.miete) && material.miete.length > 0;
  } catch { return false; }
}

/** La part de Material DÉJÀ en cache (aucune requête lancée, aucun montant lu). Lecture protégée, comme
 *  ProjektLnModus.jsx:27 et DispoTeamPanel.jsx:604 : un client sans `getQueryData` (banc de rendu hors ligne,
 *  audit-schirm-rendu) ne fait plus tomber la Rentabilität — il n'avertit pas, c'est tout. */
export function materialAusCache(qc) {
  try { return qc.getQueryData(["material", "inventar"]); } catch { return undefined; }
}
