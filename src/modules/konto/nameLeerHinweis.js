// ============================================================
//  T44 · « MEIN KONTO » — NAME VIDE : UN MESSAGE QUI RESTE SOUS LES YEUX.
//
//  Défaut vu par NAV37, tranché par M6 (`wsyh`) : dans Mein Konto, « Speichern »
//  avec le champ Name vide n'enregistre rien, et l'utilisateur ne comprend pas
//  pourquoi sa saisie n'est pas là au rechargement.
//
//  CE QUE J'AI MESURÉ SUR LA BASE `8b2c35a640`, et il faut le dire avant de
//  livrer : un message EXISTE déjà — `saveInfo` appelle
//  `toast(tt("Name fehlt"), "warn")`. Ce n'est donc pas « aucun message », mais
//  un message qui **passe** : une cloche qui s'efface, loin du bouton, et qui
//  ne nomme pas la conséquence (« rien n'a été enregistré »).
//
//  CE QUE CE LOT AJOUTE, sous clé AUS : à côté du bouton, un message qui RESTE
//  tant que le champ est vide, et le focus sur le champ Name. Rien n'est
//  enregistré, ni avant ni après — ce lot ne change AUCUNE écriture.
//
//  ÉTEINT : la cloche d'hier, à l'octet, et pas une ligne de plus.
//
//  Fiche : docs/schalter/konto-name-leer-hinweis.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const KONTO_NAME_LEER_SCHALTER = "konto:name_leer_hinweis";

/** Le texte décidé par M6 (`wsyh`), mot pour mot. Il dit les DEUX choses : ce
 *  qui manque, et que rien n'a été enregistré. */
export const KONTO_NAME_LEER_TEXT = "Name darf nicht leer sein — nichts gespeichert";

let KONTO_NAME_LEER = null;   // forçage de banc seulement ; `null` = on lit la carte
export function kontoNameLeerSetzen(an) { KONTO_NAME_LEER = an == null ? null : !!an; }

export function kontoNameLeerHinweisAn() {
  if (KONTO_NAME_LEER !== null) return KONTO_NAME_LEER;
  try { return schalterAn(KONTO_NAME_LEER_SCHALTER) === true; } catch { return false; }
}

/** Le champ est-il vide ? Un nom fait d'espaces est vide — c'est déjà ce que
 *  `saveInfo` juge, et on ne change pas ce jugement. */
export const nameIstLeer = (name) => String(name == null ? "" : name).trim() === "";

/** LE MESSAGE À AFFICHER à côté du bouton. Chaîne vide = rien à montrer.
 *  Éteint, il n'y a jamais rien à montrer : l'écran d'hier, à l'octet. */
export function kontoNameLeerHinweis(name) {
  if (!kontoNameLeerHinweisAn()) return "";
  return nameIstLeer(name) ? KONTO_NAME_LEER_TEXT : "";
}

/** CE QUE « Speichern » DOIT FAIRE d'un nom vide. Rendu en objet pour que
 *  l'écran n'ait aucune décision à prendre, et le banc aucun écran à monter.
 *  `schreiben` est **toujours** `false` ici : ce lot ne change aucune écriture,
 *  il ne change que ce que la personne voit. */
export function nameLeerUrteil(name) {
  if (!nameIstLeer(name)) return { leer: false, schreiben: true, hinweis: "", fokus: false, glocke: "" };
  if (!kontoNameLeerHinweisAn()) return { leer: true, schreiben: false, hinweis: "", fokus: false, glocke: "Name fehlt" };
  return { leer: true, schreiben: false, hinweis: KONTO_NAME_LEER_TEXT, fokus: true, glocke: "" };
}
