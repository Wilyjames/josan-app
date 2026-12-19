// ============================================================
//  V2 · C2-AUDIT-04-05 (compte 2, 19.12.2026) · arbeitsstand.js — L'ÉTAT DE TRAVAIL TOUJOURS AFFICHÉ (concept 5.5).
//  « Toute vue affiche en permanence son état de travail » : réel constaté · hypothèse sur copie · décision à appliquer.
//  Les trois mots viennent du contrat déjà livré `zeit/vertraege.js` ARBEITSSTAENDE (aktiviert, lu, jamais modifié).
//  Clé concept:v2_audit_04_05_1219, livrée AUS : AUS (absente, ou autre chose que « an ») → arbeitsstandVon rend null
//  et la marque ne rend rien : app identique à l'octet. Fiche : docs/schalter/concept-v2-audit-04-05-1219.md.
//  PUR (hors la lecture de la clé).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { ARBEITSSTAENDE } from "../zeit/vertraege.js";

export const V2_AUDIT_04_05 = "concept:v2_audit_04_05_1219";
export const v2Audit0405An = () => { try { return schalterAn(V2_AUDIT_04_05) === true; } catch { return false; } };

/**
 * L'état de travail d'une vue.
 * @param stand  "real" | "kopie" | "entscheidung" | "auto" ; « auto » = réel si la vue lit les données réelles, sinon copie.
 * @param o.echt la vue lit-elle les données réelles (clé concept:v2_echte_daten_1217) ?
 * @returns null (clé AUS ou stand inconnu) | { stand, wort, schreibt, text }
 */
export function arbeitsstandVon(stand, { echt = false, an = v2Audit0405An } = {}) {
  if (!an()) return null;
  const s = stand === "auto" ? (echt ? "real" : "kopie") : stand;
  const a = ARBEITSSTAENDE[s];
  if (!a) return null;
  return Object.freeze({ stand: s, wort: a.wort, schreibt: a.schreibt, text: `Arbeitsstand: ${a.wort}` });
}
