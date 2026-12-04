// ============================================================
//  M9 · LOT (9) 03.12.2026 — « GSMR AUTO POUR SAKRA ».
//
//  Décision du propriétaire (relayée par M3) : « 1 Sakra a toujours 1 GSMR ».
//
//  INTERRUPTEUR `plan:sakra_gsmr_auto_1203`, AUS. AUS (défaut, clé absente,
//  toute autre valeur que "an", erreur de lecture) = rien, à l'octet près :
//  le plan et le Leistungsnachweis restent ceux d'hier.
//
//  Deux règles, PURES, ici seulement :
//
//  ① LE PLAN (`gsmrAutoAbgleich`) — pour chaque Sakra (code 150/175/300,
//     `istSakra`) planifiée un jour dans un Kasten, une ligne de matériel
//     automatique `{ tag, artikelId, name: "GSM-R", menge: 1, auto: <maId> }`.
//     Seulement le TYPE : aucun numéro d'appareil, la Dispo choisit l'appareil.
//     · la ligne auto part quand SA Sakra quitte le jour (retirée, ou passée à
//       une fonction qui n'est pas Sakra) ;
//     · une ligne MANUELLE (sans `auto`) n'est JAMAIS retirée ni réduite ;
//     · aucun doublon : la quantité GSM-R du jour (manuelle + auto, reconnue
//       par la règle de nom du catalogue, `artikelAusName` = "gsmr") doit
//       couvrir le nombre de Sakra ; on n'ajoute que ce qui manque, et une
//       ligne auto devenue de trop (une manuelle couvre déjà) repart.
//     Idempotent : appliquée deux fois, la même liste (la MÊME référence quand
//     rien ne change — l'appelant n'écrit alors rien).
//
//  ② LE LEISTUNGSNACHWEIS (`gsmrJeSakraZeile`) — InfraGO (et tout gabarit à
//     colonne `gsmr`, pas le FWD) : CHAQUE ligne Sakra du jour porte GSM-R = 1,
//     pas seulement celle que `sakraDesTages` retient. EG, Sh2 et la remarque
//     restent sur la ligne de la Sakra du jour, comme hier (on n'y touche pas).
//     Une ligne d'Ausfall (la Sakra n'a pas travaillé) ne reçoit pas d'appareil.
//
//  Le câblage : `src/lib/lnw.js` (une ligne d'import, la ligne des tableaux de
//  `lnwEntwurf`) ; `src/hooks/useSakraGsmrAbgleich.js`, appelé par PlanEdit
//  (`src/legacy/App.jsx`, deux appels ajoutés en fin de lignes existantes).
//  Fiche : docs/schalter/plan-sakra-gsmr-auto-1203.md.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";
import { funktionsCode } from "./funktionen.js";
import { artikelAusName } from "./nachweis.js";
import { zahlSchreiben } from "./lnwMaterial.js";

export const SAKRA_GSMR_AUTO = "plan:sakra_gsmr_auto_1203";
export const GSMR_AUTO_NAME = "GSM-R";

/** Décision M3 (04.12, « 1 Sakra a toujours 1 GSMR », à la lettre) : seul le SAKRA — la lettre « C » du Vordruck
 *  InfraGO — déclenche le GSMR. Le SAS (300, « O ») et le Sakra Weiche (175, sans lettre InfraGO) ne le font PAS
 *  (question posée à la propriétaire). `istSakra` (funktionen.js) n'est pas touché : il sert ailleurs.
 *  `buchstabe` : la lettre réellement portée (surcharge `perDay.lnwBuchstabe`, ou la Tätigkeit de la ligne LN,
 *  « C » ou « C/… ») ; elle prime. Sans lettre : la fonction 150 (Sakra), celle qui donne « C » sur InfraGO. */
export function gsmrPflichtig(funktion, buchstabe = "") {
  const b = String(buchstabe == null ? "" : buchstabe).trim().toUpperCase();
  if (b) return b.split("/").map((x) => x.trim()).includes("C");
  return funktionsCode(funktion) === "150";
}

/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function sakraGsmrAutoAn() {
  try { return schalterAn(SAKRA_GSMR_AUTO) === true; } catch { return false; }
}

const txt = (v) => String(v == null ? "" : v).trim();
const tagVon = (m) => Number(m && m.tag != null ? m.tag : 0);

/** La quantité d'une ligne GSM-R. Une ligne qui NOMME l'appareil sans
 *  quantité encore tapée en compte un ; « 0 » compte zéro. */
function mengeVon(m) {
  const s = txt(m && m.menge);
  if (!s) return 1;
  const n = Number(s.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Les articles d'inventaire qui SONT un GSM-R (règle de nom du catalogue). */
function gsmrArtikel(artikel) {
  return (Array.isArray(artikel) ? artikel : []).filter((a) => a && a.id && artikelAusName(a.name) === "gsmr");
}

/** Une ligne de matériel est-elle un GSM-R ? Son article d'inventaire, ou son nom. */
export function istGsmrZeile(m, artikel = []) {
  if (!m || typeof m !== "object") return false;
  const id = txt(m.artikelId);
  if (id && gsmrArtikel(artikel).some((a) => a.id === id)) return true;
  return artikelAusName(txt(m.name), id) === "gsmr";
}

/** L'article d'inventaire de la ligne auto : le SEUL GSM-R de l'inventaire, sinon "". */
export function gsmrArtikelId(artikel = []) {
  const l = gsmrArtikel(artikel);
  return l.length === 1 ? l[0].id : "";
}

/** La clé d'une Sakra dans la cellule : son maId, à défaut son nom. "" = cellule vide. */
function sakraSchluessel(pd) {
  const id = txt(pd && (pd.abgerechnet ? pd.abMaId : pd.maId)) || txt(pd && pd.maId);
  if (id) return id;
  const n = txt(pd && (pd.abgerechnet || pd.gemeldet)).toLowerCase();
  return n ? "name:" + n : "";
}

/** Les Sakra d'un jour d'un Kasten, dans l'ordre des lignes, sans doublon. */
export function sakrenAmTag(block, tag, { istSakra = gsmrPflichtig } = {}) {
  const aus = [];
  for (const p of (block && Array.isArray(block.pers) ? block.pers : [])) {
    const pd = p && Array.isArray(p.perDay) ? p.perDay[tag] : null;
    if (!pd || !istSakra(pd.funktion, pd.lnwBuchstabe)) continue;
    const k = sakraSchluessel(pd);
    if (k && !aus.includes(k)) aus.push(k);
  }
  return aus;
}

/**
 *  ① LA LISTE `mat` DU KASTEN APRÈS LE RAPPROCHEMENT D'UN JOUR.
 *  Rend `block.mat` LUI-MÊME (même référence) quand rien ne change.
 */
export function gsmrAutoAbgleich(block, tag, { artikel = [], istSakra = gsmrPflichtig } = {}) {
  const mat = block && Array.isArray(block.mat) ? block.mat : [];
  const d = Number(tag);
  const sakren = sakrenAmTag(block, d, { istSakra });
  const amTag = (m) => tagVon(m) === d;
  // Une ligne auto que la main a renommée en autre chose qu'un GSM-R n'est plus la nôtre : on n'y touche pas.
  const istAuto = (m) => amTag(m) && m && txt(m.auto) !== "" && istGsmrZeile(m, artikel);

  // 1. Les lignes auto dont la Sakra a quitté le jour, et les doublons d'une même Sakra.
  const gesehen = new Set();
  const raus = new Set();
  mat.forEach((m, i) => {
    if (!istAuto(m)) return;
    const k = txt(m.auto);
    if (!sakren.includes(k) || gesehen.has(k)) raus.add(i);
    else gesehen.add(k);
  });

  // 2. La couverture : manuelles + auto restantes, GSM-R seulement.
  const gsmr = (m, i) => amTag(m) && !raus.has(i) && istGsmrZeile(m, artikel);
  let summe = 0;
  mat.forEach((m, i) => { if (gsmr(m, i)) summe += mengeVon(m); });
  const soll = sakren.length;

  // 3. De trop : une ligne auto repart (la dernière d'abord) tant que le reste couvre encore.
  for (let i = mat.length - 1; i >= 0 && summe > soll; i -= 1) {
    const m = mat[i];
    if (raus.has(i) || !istAuto(m)) continue;
    const n = mengeVon(m);
    if (summe - n < soll) continue;
    raus.add(i);
    gesehen.delete(txt(m.auto));
    summe -= n;
  }

  // 4. Ce qui manque : une ligne auto par Sakra sans ligne, jusqu'à couverture.
  const neu = [];
  const artikelId = gsmrArtikelId(artikel);
  for (const k of sakren) {
    if (summe >= soll) break;
    if (gesehen.has(k)) continue;
    neu.push({ tag: d, artikelId, name: GSMR_AUTO_NAME, menge: 1, auto: k });
    gesehen.add(k);
    summe += 1;
  }

  if (!raus.size && !neu.length) return mat;
  return [...mat.filter((_, i) => !raus.has(i)), ...neu];
}

/** Les jours d'un Kasten : ceux des cellules et ceux des lignes de matériel. */
function tageVon(block) {
  const n = Math.max(7, ...((block && block.pers) || []).map((p) => (p && Array.isArray(p.perDay) ? p.perDay.length : 0)));
  return Array.from({ length: n }, (_, i) => i);
}

/** Les Sakra de chaque jour de chaque Kasten : `{ "bi:d": "k1|k2" }`. */
export function sakraBild(woche, opt = {}) {
  const bild = {};
  ((woche && woche.blocks) || []).forEach((b, bi) => {
    if (!b) return;
    for (const d of tageVon(b)) bild[`${bi}:${d}`] = sakrenAmTag(b, d, opt).join("|");
  });
  return bild;
}

/**
 *  ② LA LIGNE DU TABLEAU LN, APRÈS `zeileFuerTabelle`. Rend `zeile` telle
 *  quelle quand la clé est AUS, pour le FWD (pas de colonne GSM-R), pour une
 *  ligne vide, une ligne qui n'est pas d'une Sakra, ou une Ausfall.
 */
export function gsmrJeSakraZeile(z, zeile, an = sakraGsmrAutoAn()) {
  if (an !== true || !z || z.leer || !zeile || typeof zeile !== "object") return zeile;
  if (!("gsmr" in zeile)) return zeile;
  if (z.ausfall || !gsmrPflichtig(z.funktionJosan, z.taetigkeit)) return zeile;
  const frei = Array.isArray(zeile.frei) ? zeile.frei.filter((id) => id !== "gsmr") : zeile.frei;
  return { ...zeile, gsmr: zahlSchreiben(1), frei };
}
