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
const schluessel = (email) => FA_TELEFON_PRAEFIX + (sauber(email).toLowerCase() || "geraet");

/**
 * Le numéro retenu pour ce compte sur cet appareil, ou "".
 * @param {string} email  l'adresse du compte connecté ("" : l'appareil)
 */
export function telefonGemerkt(email, { speicher = lager() } = {}) {
  try {
    const t = sauber(speicher && speicher.getItem(schluessel(email)));
    return telefonOk(t) ? t : "";
  } catch { return ""; }
}

/**
 * Retient le numéro ; "" l'oublie. Un texte qui n'est pas un numéro n'est pas retenu.
 * @returns {boolean} vrai si le stockage a changé
 */
export function telefonMerken(email, nummer, { speicher = lager() } = {}) {
  try {
    if (!speicher) return false;
    const t = sauber(nummer);
    if (!t) { speicher.removeItem(schluessel(email)); return true; }
    if (!telefonOk(t)) return false;
    speicher.setItem(schluessel(email), t);
    return true;
  } catch { return false; }
}
