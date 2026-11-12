// ============================================================
//  Décision de le propriétaire du 10.11.2026 (audit métier, écrans M6) — LES MONTANTS DU BAUSTELLEN-POSTFACH.
//  « Les montants en € ne s'affichent qu'aux profils argent (Kraftstoff/Fuhrpark, GF, Lohn), avec la même règle que la
//  Wochenbilanz. Les autres profils voient les messages, mais pas les montants. »
//  La règle de la Wochenbilanz : le bloc 04, le seul en euros, va à qui le lit (`bilanzAbschnitte`, roles.js — master,
//  chefin, statistiker, kraftstoff, fuhrpark, et les surcharges `lesen.bilanz.04` de la table). le propriétaire y ajoute le Lohn.
//  Un profil inconnu ou absent ne lit AUCUN montant (même repli que la Wochenbilanz : rien plutôt que tout).
// ============================================================
import { bilanzAbschnitte, istProfil } from "../../lib/roles.js";

export const POSTFACH_GELD_ZUSATZ = Object.freeze(["lohn"]);
export const BETRAG_VERDECKT = "•••";

export function postfachBetraegeSichtbar(drole) {
  const d = String(drole || "").trim();
  if (!d) return false;
  return bilanzAbschnitte(d).includes("04") || (istProfil(d) && POSTFACH_GELD_ZUSATZ.includes(d));
}

/** Le formateur d'un profil : le montant, ou « ••• ». */
export function betragFormat(drole, fmt) {
  return postfachBetraegeSichtbar(drole) ? fmt : () => BETRAG_VERDECKT;
}
