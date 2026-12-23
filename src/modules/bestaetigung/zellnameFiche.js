// ============================================================
//  M8.planung · nuit 21.11.2026 · CONF2-2 (n°138) — LA CELLULE AU maId DONT LE NOM N'EST PAS CELUI DE LA FICHE.
//
//  Le client confirme sous wKey(tag, nom de la CELLULE) (décision M3 du 06.11, logic.js « la clé de conf2 reste celle
//  de la cellule »). Le serveur compare le suffixe de la clé au NOM DU COMPTE (règle 'endet:_{name}') : pour une cellule
//  qui porte le maId du Mitarbeiter et un nom écrit autrement que sa fiche (« Arndt Anna » / « Anna Arndt »), sa réponse
//  est refusée (42501) et la Bestätigung posée pour lui par la Disposition ne lui est pas rendue.
//
//  Décision M6 (ez6r) et M3 (fv4k), 21.11 : keying ÉTROIT sous la clé neuve `bestaetigung:zellname_fiche_1121` (AUS =
//  la prod, octet pour octet) :
//   · SEULEMENT une cellule au maId dont le nom ≠ la fiche ;
//   · écriture sous wKey(tag, nom de la fiche) — l'entrée porte { maId, zelle, zelleFiche: true } ;
//   · lecture : l'entrée de la cellule, puis celle de la fiche ; Schicht par Schicht, la réponse la plus RÉCENTE vaut
//     (Wortlaut 18.07, « la dernière décision gagne » ; à égalité, la cellule) — sinon une ancienne entrée de cellule
//     masquerait la réponse donnée depuis sous la fiche ;
//   · aucune entrée déplacée ; aucun droit serveur changé.
//  Le nom de la fiche : pour le Mitarbeiter qui répond pour lui, le nom de son COMPTE (verlaufAkteur, celui que le serveur
//  compare) ; pour la Disposition, la fiche des Stammdaten (app:stammdaten) au maId.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { namensSchluessel } from "../../lib/format.js";

export const ZELLNAME_FICHE_SCHALTER = "bestaetigung:zellname_fiche_1121";
export function zellnameFicheAn() {
  try { return schalterAn(ZELLNAME_FICHE_SCHALTER) === true; } catch { return false; }
}
const id = (x) => (x === 0 || x ? String(x).trim() : "");

// VITESSE 23.12.2026 (Z4) — UNE LECTURE DE LA CARTE PAR SEMAINE DÉPLIÉE. `zellEintrag` et `mitFicheEintrag` parcouraient TOUTE la
//  carte conf2 pour chaque personne et chaque jour (mesuré au démarrage : 5 257 parcours). Les entrées `zelleFiche` d'une semaine
//  sont les mêmes pour toutes ses cellules : pendant `ficheLauf(fn)` — un calcul SYNCHRONE, où rien ne peut changer la carte —
//  elles ne sont cherchées qu'une fois, dans l'ordre des clés. Hors d'un `ficheLauf`, rien n'est gardé : chaque appel relit.
let LAUF = null;   // Map(carte → Map(tag → [[clé, entrée]])), le temps d'un seul calcul
export function ficheLauf(fn) {
  if (LAUF) return fn();
  LAUF = new Map();
  try { return fn(); } finally { LAUF = null; }
}
function fichenDerWoche(karte, tag) {
  const jeTag = LAUF && LAUF.get(karte), da = jeTag && jeTag.get(tag);
  if (da) return da;
  const praefix = `${tag}_`, aus = [];
  for (const kk of Object.keys(karte)) {
    if (!kk.startsWith(praefix)) continue;
    const e = karte[kk];
    if (e && typeof e === "object" && e.zelleFiche === true) aus.push([kk, e]);
  }
  if (LAUF) { if (jeTag) jeTag.set(tag, aus); else LAUF.set(karte, new Map([[tag, aus]])); }
  return aus;
}

/** La clé d'écriture sous la fiche, ou null (clé AUS, pas de maId, fiche inconnue, ou même nom : la clé d'aujourd'hui). */
export function ficheSchluessel(tag, zellName, maId, ficheName) {
  if (!zellnameFicheAn() || !id(maId) || !ficheName) return null;
  const f = namensSchluessel(ficheName);
  if (!f || f === namensSchluessel(zellName)) return null;
  return `${tag}_${f}`;
}

/** Le nom de la fiche du maId : le compte qui répond pour lui-même, sinon les Stammdaten. Ne lève jamais. */
export async function ficheNameVon(maId, { akteur = null, lesen = null } = {}) {
  try {
    const m = id(maId); if (!m || !zellnameFicheAn()) return null;
    if (akteur && id(akteur.maId) === m && akteur.name) return String(akteur.name);
    const sd = typeof lesen === "function" ? await lesen("app:stammdaten") : null;
    const f = ((sd && sd.mitarbeiter) || []).find((x) => x && id(x.id) === m);
    return f && f.name ? String(f.name) : null;
  } catch { return null; }
}

/** Les champs que porte une entrée écrite sous la fiche (lus par `zellEintrag`). */
export const ficheFelder = (maId, zellName) => ({ maId: id(maId), zelle: String(zellName || ""), zelleFiche: true });

/** L'entrée de semaine d'une cellule. AUS (ou sans maId) : conf2[wKey(tag, cellule)], exactement. AN : fusion, Schicht par
 *  Schicht, avec l'entrée écrite sous la fiche pour CETTE cellule (même maId, même nom de cellule). */
export function zellEintrag(conf2, tag, zellName, maId) {
  const karte = conf2 || {};
  const k = `${tag}_${namensSchluessel(zellName)}`;
  const zelle = karte[k];
  if (!zellnameFicheAn() || !id(maId)) return zelle;
  let fiche = null;
  try {
    const zn = namensSchluessel(zellName), m = id(maId);
    for (const [kk, e] of fichenDerWoche(karte, tag)) {
      if (kk === k) continue;
      if (id(e.maId) === m && namensSchluessel(e.zelle) === zn) { fiche = e; break; }
    }
  } catch { return zelle; }
  if (!fiche) return zelle;
  if (!zelle) return fiche;
  const schichten = { ...((fiche && fiche.schichten) || {}) };
  for (const [s, e] of Object.entries((zelle && zelle.schichten) || {})) {
    const f = schichten[s];
    if (!f || String((e && e.ts) || "") >= String((f && f.ts) || "")) schichten[s] = e;
  }
  return { ...fiche, ...zelle, schichten };
}

/** 1059-F (M8.r2, 23.11) — la règle de `zellEintrag` appliquée à une entrée DÉJÀ lue (`basis`, ex. la lecture A22) :
 *  sous `bestaetigung:zellname_fiche_1121` AN, l'entrée écrite sous la fiche pour CETTE cellule (même maId, même nom de
 *  cellule, `zelleFiche: true`) se fusionne Schicht par Schicht, la plus récente vaut, à égalité `basis`. AUS, ou sans
 *  maId, ou sans entrée de fiche : `basis` tel quel. Avant, la lecture A22 REMPLAÇAIT zellEintrag au lieu de s'y ajouter. */
export function mitFicheEintrag(basis, conf2, tag, zellName, maId) {
  if (!zellnameFicheAn() || !id(maId)) return basis;
  const karte = conf2 || {};
  let fiche = null;
  try {
    const zn = namensSchluessel(zellName), m = id(maId);
    for (const [, e] of fichenDerWoche(karte, tag)) {
      if (e !== basis && id(e.maId) === m && namensSchluessel(e.zelle) === zn) { fiche = e; break; }
    }
  } catch { return basis; }
  if (!fiche) return basis;
  if (!basis) return fiche;
  const schichten = { ...((fiche && fiche.schichten) || {}) };
  for (const [s, e] of Object.entries((basis && basis.schichten) || {})) {
    const f = schichten[s];
    if (!f || String((e && e.ts) || "") >= String((f && f.ts) || "")) schichten[s] = e;
  }
  return { ...fiche, ...basis, schichten };
}
