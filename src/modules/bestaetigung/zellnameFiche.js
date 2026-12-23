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

// TEMPO 1223 — les entrées écrites sous une fiche (`zelleFiche`) sont rares ; pourtant chaque Einsatz de chaque semaine
// relisait TOUTES les clés de la carte (mesuré au téléphone ×4 : ≈ 1,6 s du démarrage). Pendant un passage (`ficheLauf`,
// posé par weekEinsaetze : du code d'un seul tenant, la carte ne peut pas y changer), elles sont relevées une seule fois,
// dans le même ordre. Hors passage : la lecture directe de la carte, comme avant.
let LAUF = null;
export function ficheLauf(fn) {
  if (LAUF) return fn();
  LAUF = new Map();
  try { return fn(); } finally { LAUF = null; }
}
/** Une valeur relevée une seule fois par passage : la même personne revient chaque jour de la semaine. Hors passage : calculée, comme avant. */
export function laufMerk(schluessel, fn) {
  if (!LAUF) return fn();
  let w = LAUF.get(schluessel); if (w === undefined) { w = fn(); LAUF.set(schluessel, w); }
  return w;
}
const EIGEN = Object.prototype.hasOwnProperty;
function ficheKeys(karte) {
  if (!LAUF) return Object.keys(karte);
  let l = LAUF.get(karte);
  if (!l) { l = []; for (const k in karte) { if (!EIGEN.call(karte, k)) continue; const e = karte[k]; if (e && typeof e === "object" && e.zelleFiche === true) l.push(k); } LAUF.set(karte, l); }
  return l;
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
    const praefix = `${tag}_`, zn = namensSchluessel(zellName), m = id(maId);
    for (const kk of ficheKeys(karte)) {
      if (kk === k || !kk.startsWith(praefix)) continue;
      const e = karte[kk];
      if (e && typeof e === "object" && e.zelleFiche === true && id(e.maId) === m && namensSchluessel(e.zelle) === zn) { fiche = e; break; }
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
//  23.12 : le Wochenplan posait cette question une fois par Schicht, en relisant à chaque fois TOUTES les réponses de
//  TOUTES les semaines (un sixième du changement de semaine). `merken` : la carte est celle de la porte (un objet neuf à
//  chaque lecture, jamais changé en place) — ses entrées de fiche sont relevées une fois.
const FICHEN = new WeakMap();
function fichenSchluessel(karte, merken) {
  if (!merken) return Object.keys(karte);
  let l = FICHEN.get(karte);
  if (!l) { l = Object.keys(karte).filter((k) => { const e = karte[k]; return e && typeof e === "object" && e.zelleFiche === true; }); FICHEN.set(karte, l); }
  return l;
}
export function mitFicheEintrag(basis, conf2, tag, zellName, maId, merken = false) {
  if (!zellnameFicheAn() || !id(maId)) return basis;
  const karte = conf2 || {};
  let fiche = null;
  try {
    const keys = ficheKeys(karte); if (!keys.length) return basis;
    const praefix = `${tag}_`, zn = namensSchluessel(zellName), m = id(maId);
    for (const kk of merken ? fichenSchluessel(karte, merken) : keys) {
      if (!kk.startsWith(praefix)) continue;
      const e = karte[kk];
      if (e && e !== basis && typeof e === "object" && e.zelleFiche === true && id(e.maId) === m && namensSchluessel(e.zelle) === zn) { fiche = e; break; }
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
