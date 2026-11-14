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
 *  S068-4 / S068-5, puis SIM5 (22.10.2026) — UN SIGNE DE TETE MANGEAIT LE
 *  « + ». La garde `/(?!^)\+/g` ne garde le plus QUE s'il est au tout premier
 *  caractere : un blanc recopie d'un courriel, une parenthese de carte de
 *  visite (« (+49) 171 … ») ou un « Tel. » suffisait, et le lien devenait
 *  `tel:49171123` — un numero que le telephone compose comme un numero LOCAL,
 *  sans un mot. On retire les separateurs AVANT de juger la place du plus. */
export function telHref(tel) {
  const d = String(tel || "").replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
  return d ? "tel:" + d : "";
}

/** 06.11.2026 · lot « anrufen » — LE LIEN D'APPEL DES BOUTONS 📞 (règle M2
 *  de la coordination, relecture de 64eecaaca). Pas de bouton (→ "") dès que :
 *   · un caractère autre que chiffres, espaces, + ( ) / - . apparaît (lettres,
 *     « ; », « , », « ext », « tel: », « javascript: »…) ;
 *   · un « + » ailleurs qu'en tête ;
 *   · le numéro ne commence ni par « + », ni par « 00 », ni par « 0 » — sauf la
 *     forme RANGÉE des Stammdaten, chiffres seuls « 49[1-9]… » (sortie de
 *     `normTel`) ; « 1234567 » ne devient donc jamais « +1… » ;
 *   · il reste moins de 7 ou plus de 15 chiffres (E.164) — pour l'Allemagne
 *     (+49), plus de 13 chiffres « 49 » compris (n1, coordination 06.11 :
 *     « 0171 1234567-12 » collait l'extension au numéro).
 *  « 0 » → « +49 », « 00 » → « + », « +49 (0)… » perd l'interurbain. Le « - »
 *  reste un séparateur (« 0171-1234567 »). L'indicatif entre parenthèses en
 *  tête est admis (n2) : « (0171) 1234567 », « (0049 171) … ». Ailleurs, les
 *  parenthèses vont par paires, jamais vides (m5) : « 0171) 1234567 »,
 *  « (0171))) … », « 0171 () … » n'ont pas de bouton. */
export const ANRUF_MIN_ZIFFERN = 7;
export const ANRUF_MAX_ZIFFERN = 15;
export const ANRUF_MAX_ZIFFERN_DE = 13;   // n1 : « 49 » compris
/** m5 : chaque « ) » ferme une « ( » ouverte, aucune ne reste ouverte, et
 *  une paire contient au moins un chiffre. */
function klammernPaarig(s) {
  let tiefe = 0;
  let ziffer = true;
  for (const c of s) {
    if (c === "(") { if (tiefe) return false; tiefe = 1; ziffer = false; }
    else if (c === ")") { if (!tiefe || !ziffer) return false; tiefe = 0; }
    else if (c >= "0" && c <= "9") ziffer = true;
  }
  return tiefe === 0;
}
export function anrufHref(tel) {
  // n2 : « (0171) … » — la parenthèse d'ouverture en tête ne cache que l'indicatif
  const s = String(tel == null ? "" : tel).trim().replace(/^\(\s*(\d[\d\s/.-]*)\)/, "$1");   // n4 (tour 3) : la paire de tête n'est jamais vide
  if (!s || /[^0-9\s+()/.-]/.test(s) || s.indexOf("+", 1) !== -1 || !klammernPaarig(s)) return "";
  const z = s.replace(/\D/g, "");
  let d;
  if (s[0] === "+") d = z;
  else if (/^00/.test(z) && s[0] === "0") d = z.slice(2);
  else if (s[0] === "0") d = "49" + z.slice(1);
  else if (/^49[1-9]\d{6,12}$/.test(s)) d = z;
  else return "";
  d = d.replace(/^490+/, "49");
  if (!/^[1-9]/.test(d) || d.length < ANRUF_MIN_ZIFFERN || d.length > ANRUF_MAX_ZIFFERN) return "";
  if (d.startsWith("49") && d.length > ANRUF_MAX_ZIFFERN_DE) return "";   // n1
  return "tel:+" + d;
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
