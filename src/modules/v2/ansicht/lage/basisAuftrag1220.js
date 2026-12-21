// ============================================================
//  V2 · LAGE · basisAuftrag1220.js (C3, 20.12.2026) — concept 19.1 (l.1482, 19.1c) « Quelle source établit une commande
//  ferme ? » : référence client ou besoin explicitement confirmé, avec étiquette distincte pour tout ce qui est inféré du
//  planning. Arbitrage A1 (docs/v2-1216/arbitrages/ARBITRAGES-19-1.md) : option 2, lecteur en lecture seule du statut d'Auftrag.
//  Clé concept:v2_basis_auftrag_1220 (AUS : « Basis Plan » comme avant, à l'octet). Fiche : docs/schalter/concept-v2-basis-auftrag-1220.md.
//  LIMITE DITE : le statut confirmé d'un Auftrag n'existe que dans Projekte (zone interdite) ; aucun lecteur hors Projekte n'est
//  établi. Ce module NE LIT donc aucun Auftrag : il ne dit jamais « Auftrag » ni « ferme ». Clé AN : l'étiquette dit ce que
//  c'est, une quantité tirée du plan (abgeleitet), et que l'Auftrag n'est pas lu. Aucune référence client inventée.
//  PUR : aucune horloge, aucune écriture, aucune paie, aucun Projekte.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_BASIS_AUFTRAG = "concept:v2_basis_auftrag_1220";
export const basisAuftragAn = () => { try { return schalterAn(V2_BASIS_AUFTRAG) === true; } catch { return false; } };

export const BASIS_ABGELEITET = "Basis: Plan (abgeleitet) · Auftrag nicht gelesen";

/** L'étiquette de la base d'un chiffre : AUS → la valeur d'avant, la MÊME chaîne ; AN → « Basis Plan » devient l'étiquette « abgeleitet ». */
export function basisText(basis) {
  return basisAuftragAn() && basis === "Basis Plan" ? BASIS_ABGELEITET : basis;
}
