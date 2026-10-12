// ============================================================
//  TUTORIAL · LE REGISTRE DÉRIVÉ PAR VUE ET PAR MODULE, ET LE DRAPEAU.
//  (LAUF 4, lot K16, phase 1 ; ordre de Wilfrid du 12.10.2026 : « Ces pages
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
//  LE DRAPEAU est FERMÉ par défaut, et il ne s'ouvre que sur cet appareil
//  (localStorage, sous le préfixe béni « josan:tutorial: » du schéma des
//  clés). Fermé, l'amorce rend null et le rendu de chaque écran est
//  inchangé : l'audit d'harmonie (lot M3) ne voit rien bouger. Un stockage
//  illisible vaut FERMÉ : c'est le seul endroit de la maison où trois états
//  se replient sur deux, parce que le métier du drapeau est précisément de
//  ne rien montrer tant qu'on ne l'a pas ouvert.
//
//  Ce fichier ne touche ni l'écran ni le stockage de lui-même : le stockage
//  lui est INJECTÉ, comme partout dans lib/tutorial.
// ============================================================
import { alleKapitel, kapitelFuer } from "./kapitel/index.js";

const txt = (v) => String(v == null ? "" : v).trim();

export const INTEGRIERT_KEY = "josan:tutorial:integriert";

/** Le drapeau du tutoriel intégré, sur CET appareil. Fermé par défaut,
 *  fermé quand le stockage ne se lit pas. */
export function integriertAktiv(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return false;
  try { return speicher.getItem(INTEGRIERT_KEY) === "1"; } catch { return false; }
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

/** La carte module → identifiants de chapitres (précision de Wilfrid du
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
