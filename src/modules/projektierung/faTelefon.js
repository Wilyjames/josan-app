// ============================================================
//  PROJEKTIERUNG · LE TÉLÉPHONE DE L'ABSCHNITT 1, RETENU SUR L'APPAREIL
//
//  Le propriétaire, 17.11.2026 : « c'est le système qui remplit l'Abschnitt 1 »,
//  « automatiquement ». La ligne « Telefon-Nr. » est la seule que ni le
//  Sicherungsplan ni le compte ne savent remplir. Règle : la personne la tape
//  UNE fois ; l'appareil la retient pour son compte, et le système la propose
//  ensuite dans chaque Abschnitt 1.
//
//  Où : le stockage local de l'appareil, une clef par compte. Rien ne part au
//  serveur d'ici — le numéro n'y va que dans le dossier où il est imprimé,
//  comme avant. Vider la ligne oublie le numéro.
//
//  Un numéro de téléphone est une donnée de personne. Sur un appareil partagé,
//  le compte B ne reçoit jamais le numéro du compte A : la clef porte l'adresse
//  du compte, et SANS adresse de compte rien n'est retenu ni proposé — il n'y a
//  pas de clef « de l'appareil ».
//
//  Derrière la clé `projektierung:fa_telefon_merken` (schalter.js), ÉTEINTE
//  par défaut : éteinte, rien n'est lu et rien n'est retenu.
// ============================================================

export const FA_TELEFON_PRAEFIX = "pj:fa1:telefon:";
/** Un numéro : chiffres, espaces, « + », « / », « - », « . », parenthèses ; de 5 à 20 chiffres. */
const FORM = /^[+(]?\d[\d\s()/.-]{3,28}$/;
const sauber = (x) => String(x ?? "").replace(/\s+/g, " ").trim();

export function telefonOk(nummer) {
  const t = sauber(nummer);
  const ziffern = t.replace(/\D/g, "").length;
  return FORM.test(t) && ziffern >= 5 && ziffern <= 20;
}

const lager = () => { try { return globalThis.localStorage || null; } catch { return null; } };
const KONTO_FORM = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** La clef du compte, ou null : sans adresse de compte, pas de clef. */
const schluessel = (email) => { const k = sauber(email).toLowerCase(); return KONTO_FORM.test(k) ? FA_TELEFON_PRAEFIX + k : null; };

/**
 * Le numéro retenu pour ce compte sur cet appareil, ou "". Sans adresse de compte : "".
 * @param {string} email  l'adresse du compte connecté
 */
export function telefonGemerkt(email, { speicher = lager() } = {}) {
  try {
    const k = schluessel(email);
    if (!k || !speicher) return "";
    const t = sauber(speicher.getItem(k));
    return telefonOk(t) ? t : "";
  } catch { return ""; }
}

/**
 * Retient le numéro ; "" l'oublie. Un texte qui n'est pas un numéro n'est pas retenu ; sans adresse de compte, rien.
 * @returns {boolean} vrai si le stockage a changé
 */
export function telefonMerken(email, nummer, { speicher = lager() } = {}) {
  try {
    const k = schluessel(email);
    if (!k || !speicher) return false;
    const t = sauber(nummer);
    if (!t) { speicher.removeItem(k); return true; }
    if (!telefonOk(t)) return false;
    speicher.setItem(k, t);
    return true;
  } catch { return false; }
}
