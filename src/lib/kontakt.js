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

/** Lien tel: normalisé (garde le + international, retire les séparateurs).
 *
 *  S068-4 / S068-5 — UN ESPACE DE TETE MANGEAIT LE « + ». La garde
 *  `/(?!^)\+/g` ne garde le plus QUE s'il est au tout premier caractere ;
 *  « +49 171 123 » recopie d'un courriel arrive souvent precede d'un blanc, et
 *  le lien devenait alors `tel:49171123` — un numero que le telephone compose
 *  comme un numero LOCAL, sans un mot. On coupe donc les blancs avant de
 *  juger la place du plus. */
export function telHref(tel) {
  const d = String(tel || "").trim().replace(/(?!^)\+/g, "").replace(/[^\d+]/g, "");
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
