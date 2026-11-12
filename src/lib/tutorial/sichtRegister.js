// ============================================================
//  TUTORIAL · LE REGISTRE DÉRIVÉ PAR VUE ET PAR MODULE, ET LE DRAPEAU.
//  (LAUF 4, lot K16, phase 1 ; ordre de le propriétaire du 12.10.2026 : « Ces pages
//  de tutoriel doit etre totalement supprimé de chaque profil et doit etre
//  remplacer par un tutoriel interactif integrer a chaque ecrant.. » ;
//  concept docs/KONZEPT-TUTORIAL-INTEGRIERT-2026-10-12.md, sections 2 et 7.)
//
//  CE FICHIER N'ÉCRIT AUCUNE LISTE NOUVELLE. La règle de la maison tient :
//  un chapitre vit sur UNE seule vue (champ `sicht` du registre), et la
//  carte vue → chapitres comme la carte module → chapitres se DÉRIVENT du
//  registre à la course. Une seconde liste écrite à la main aurait divergé
//  au premier chapitre déplacé.
//
//  LE DRAPEAU, fermé pendant la phase 1, est OUVERT depuis la phase 2
//  (05.11.2026) : voir `integriertAktiv`. Il vit sous le préfixe béni
//  « josan:tutorial: » du schéma des clés, et seul un « 0 » le ferme.
//
//  Ce fichier ne touche ni l'écran ni le stockage de lui-même : le stockage
//  lui est INJECTÉ, comme partout dans lib/tutorial.
// ============================================================
import { alleKapitel, kapitelFuer } from "./kapitel/index.js";

const txt = (v) => String(v == null ? "" : v).trim();

export const INTEGRIERT_KEY = "josan:tutorial:integriert";

/** Le drapeau du tutoriel intégré, sur CET appareil.
 *
 *  05.11.2026 · PHASE 2, ordre de le propriétaire : « ça ne doit pas être un module
 *  séparé mais un tutoriel qui vit sur chaque écran ». LE DRAPEAU EST OUVERT :
 *  l'amorce se montre sur chaque écran de chaque profil. Il ne se FERME que
 *  par un « 0 » écrit exprès sur cet appareil (les joueurs de recette qui
 *  mesurent l'harmonie le posent). Un stockage absent ou illisible vaut
 *  désormais OUVERT : l'aide ne doit pas disparaître parce qu'un navigateur
 *  est en mode privé. */
export function integriertAktiv(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return true;
  try { return speicher.getItem(INTEGRIERT_KEY) !== "0"; } catch { return true; }
}

/** L'identifiant de la visite d'UN écran pour UN profil, dans le progrès de
 *  lauf.js (`fortschrittMerken`) : la progression se compte par profil ET par
 *  écran, avec le même mécanisme que les chapitres. */
export function seiteId(profil, sicht) {
  const p = txt(profil), s = txt(sicht);
  return p && s ? "seite:" + p + ":" + s : null;
}

/** Les chapitres d'UN profil sur UNE vue, dans l'ordre du registre. C'est
 *  ce que l'amorce d'un écran montre. Jamais `null` : une vue sans chapitre
 *  rend une liste vide, et l'amorce ne se montre pas. */
export function sichtKapitel(profil, sicht) {
  const s = txt(sicht);
  if (!s) return [];
  return kapitelFuer(profil).filter((k) => k.sicht === s);
}

/** La carte vue → identifiants de chapitres, tous profils confondus :
 *  c'est elle que les bancs relisent (aucun chapitre orphelin, aucune vue
 *  inventée). */
export function sichtRegister() {
  const out = {};
  for (const k of alleKapitel()) (out[k.sicht] = out[k.sicht] || []).push(k.id);
  return out;
}

/** La carte module → identifiants de chapitres (précision de le propriétaire du
 *  12.10 : l'unité d'organisation est le module). Un chapitre sans module
 *  se range sous `(ohne Modul)` au lieu de disparaître. */
export function modulRegister() {
  const out = {};
  for (const k of alleKapitel()) {
    const m = txt(k.modul) || "(ohne Modul)";
    (out[m] = out[m] || []).push(k.id);
  }
  return out;
}
