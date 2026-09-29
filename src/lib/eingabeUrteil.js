// ============================================================
//  eingabeUrteil — LES PORTES QUI JUGENT UNE VALEUR COMPLÈTE.
//
//  Wortlaut 249 (29.09.2026) : « au lieu d attendre que l on finisse d
//  ecrirele nom ». Une porte de saisie ne change pas de sévérité ; elle change
//  d'INSTANT. Ces fonctions sont faites pour être appelées à la sortie du
//  champ, à la touche Entrée ou au choix dans la liste — jamais à la frappe.
//
//  Elles rendent une CHAÎNE : vide quand la valeur passe, le MOTIF du refus
//  sinon. Jamais un booléen nu : un refus sans motif est un mur, et la maison
//  a décidé le 09.08 qu'un refus dit toujours pourquoi.
//
//  Logique pure, sans DOM et sans i18n : le motif remonte en allemand, clé de
//  `tt()` comme partout ailleurs. Celui qui affiche traduit.
// ============================================================

const text = (v) => String(v == null ? "" : v).trim();

/** Un nombre ATTENDU, jugé une fois la frappe finie.
 *
 *  `leerErlaubt` (par défaut vrai) : un champ vidé reste VIDE. Il ne devient
 *  pas zéro — `+""` vaut 0 en JavaScript, et poser ce 0 serait inventer une
 *  valeur que personne n'a tapée (F2 : aucune valeur inventée ; n°450 :
 *  l'absence n'est pas un fait).
 *
 *  @returns {string} "" si la valeur passe, sinon le motif du refus.
 */
export function zahlUrteil(wert, opt = {}) {
  const { min, max, ganz = false, leerErlaubt = true, motiv = "Bitte eine Zahl eingeben" } = opt;
  const t = text(wert);
  if (!t) return leerErlaubt ? "" : motiv;
  const n = Number(t.replace(",", "."));
  if (!Number.isFinite(n)) return motiv;
  if (ganz && !Number.isInteger(n)) return motiv;
  if (min != null && n < min) return motiv;
  if (max != null && n > max) return motiv;
  return "";
}

/** Le nombre tel qu'il sera POSÉ — ou la chaîne vide quand rien n'a été tapé.
 *  Le pendant de `zahlUrteil` : il ne rend un nombre que pour une valeur que
 *  la porte a déjà acceptée, et il rend "" pour un champ vide au lieu de 0. */
export function zahlWert(wert) {
  const t = text(wert);
  if (!t) return "";
  const n = Number(t.replace(",", "."));
  return Number.isFinite(n) ? n : "";
}

/** Une valeur qui doit figurer dans un catalogue, jugée une fois entière.
 *
 *  LA PORTE NE S'AFFAIBLIT PAS : ce qui n'est pas au catalogue est refusé,
 *  exactement comme avant. Ce qui change, c'est qu'un PRÉFIXE d'une valeur
 *  connue — un mot en train de naître — n'est plus jugé du tout : il n'a pas
 *  fini d'exister. C'est la garde `istNamensPraefix` du plan (n°423), rendue
 *  utilisable par n'importe quel champ à liste.
 */
export function katalogUrteil(wert, katalog, opt = {}) {
  const { leerErlaubt = true, motiv = "Nicht im Katalog" } = opt;
  const t = text(wert);
  if (!t) return leerErlaubt ? "" : motiv;
  const liste = (katalog || []).map(text).filter(Boolean);
  if (liste.some((v) => v.toLowerCase() === t.toLowerCase())) return "";
  return motiv;
}

/** Ce texte est-il le DÉBUT d'une valeur connue, sans en être une encore ?
 *  Alors la frappe n'est pas finie, et aucune porte n'a à se prononcer. */
export function istPraefix(wert, katalog) {
  const t = text(wert).toLowerCase();
  if (!t) return false;
  return (katalog || []).some((v) => {
    const k = text(v).toLowerCase();
    return k.length > t.length && k.startsWith(t);
  });
}
