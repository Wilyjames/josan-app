// ============================================================
//  Kontakt-Helfer — liens d'appel & de messagerie normalisés, source UNIQUE
//  pour toute l'app (PLAN-V2 §2.8 / Wortlaut §16 : « on doit pouvoir lancer
//  les appels dans l'app … donc il faut bien préciser les destinataires »).
//
//  Ces fonctions sont pures et testables (aucun React) :
//    telHref  → tel:  (appel direct)
//    mailHref → mailto:
//    waHref   → https://wa.me/…  (WhatsApp, appel/chat)
// ============================================================
import { normTel, waLink } from "./format.js";

/** Lien tel: normalisé (garde le + international, retire les séparateurs). */
export function telHref(tel) {
  const d = String(tel || "").replace(/(?!^)\+/g, "").replace(/[^\d+]/g, "");
  return d ? "tel:" + d : "";
}

/** Lien mailto: (vide si pas d'adresse). */
export function mailHref(mail) {
  const m = String(mail || "").trim();
  return m ? "mailto:" + m : "";
}

/** Lien WhatsApp (wa.me) vers un numéro E.164-sans-plus, message optionnel.
 *  Vide si aucun numéro (WhatsApp exige un destinataire pour un lien ciblé). */
export function waHref(tel, msg = "") {
  const d = normTel(tel);
  return d ? waLink(d, msg || "") : "";
}
