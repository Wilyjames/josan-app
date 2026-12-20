// ============================================================
//  V2 · ANSCHLUSS · appStand.js (plan 1217, V2-RACCORD LOT 4) — L'ÉTAT DÉJÀ CHARGÉ PAR L'APP, POUR LES ÉCRANS V2.
//  Le relais du Wochenplan (ansicht/planHost.jsx) reçoit de l'app ce qu'elle a déjà lu : weeks, sd (Stammdaten), verf,
//  antraege, qualis, et la semaine affichée. Clé concept:v2_echte_daten_1217 AN, il les dépose ici ; les écrans V2
//  (Lage, Wochenplan, Dossier, Vergleich, Krise) les lisent. Clé AUS : `appStandMelden` ne fait RIEN (aucun dépôt,
//  aucun abonné réveillé) — l'app est identique. Aucune lecture réseau, aucune écriture, aucune copie : des références.
//  Jamais d'avis pendant le rendu d'un autre composant : les abonnés sont réveillés en microtâche.
//  Les juges de la maison (qualifikationFuer, abwesenheitAm…) ne passent PAS : leurs modules tirent la paie ; la lecture
//  réelle utilise les juges SANS PAIE de anschluss/juges (LOT 4b).
//  LOT 4b · relais PARTIEL (`appStandTeilMelden`) : d'autres hôtes déposent ce qu'ils ont lu (fuhrpark, material,
//  unterkuenfte, katalog — zusatz.js) ; `appStand()` rend le plan complété de ces parts (rien sans plan déposé).
//  PUR (aucun import hors du lot).
// ============================================================
import { v2EchteDatenAn, appStandRelaisAn } from "./schalter.js";   // + fix:app_stand_relais_1220 (AUS : rien ne change)

const FELDER = ["weeks", "sd", "verf", "antraege", "qualis", "week"];
let STAND = null;
let VERSION = 0;
const HOERER = new Set();
let geplant = false;
// R3 : l'heure (minute epoch) à laquelle le relais a reçu chaque référence — l'heure de LECTURE d'une source à l'écran.
let ZEITEN = Object.freeze({});
const uhr = () => Math.floor(Date.now() / 60000);
const zeitenSetzen = (alt, neu, felder, jetzt) => {
  const z = { ...ZEITEN };
  let geaendert = false;
  for (const k of felder) if (neu[k] != null && (!alt || alt[k] !== neu[k])) { z[k] = jetzt; geaendert = true; }
  if (geaendert) ZEITEN = Object.freeze(z);
};

const wecken = () => {
  if (geplant) return;
  geplant = true;
  const f = () => { geplant = false; HOERER.forEach((h) => { try { h(); } catch { /* rien */ } }); };
  if (typeof queueMicrotask === "function") queueMicrotask(f); else Promise.resolve().then(f);
};

/** Dépose l'état reçu par le relais (clé AUS : rien). Mêmes références qu'avant : rien ne change, personne n'est réveillé. */
export function appStandMelden(p, { an = v2EchteDatenAn, jetzt = uhr } = {}) {
  if (!an() || !p || typeof p !== "object") return false; if (appStandRelaisAn()) return meldenFlach(p, jetzt);   /* fix:app_stand_relais_1220 */
  if (STAND && FELDER.every((k) => STAND[k] === (p[k] ?? null))) return false;
  const alt = STAND;
  STAND = Object.freeze(Object.fromEntries(FELDER.map((k) => [k, p[k] ?? null])));
  zeitenSetzen(alt, STAND, FELDER, jetzt());
  VERSION += 1;
  wecken();
  return true;
}

const TEIL_FELDER = ["fuhrpark", "material", "unterkuenfte", "katalog", "schulungen", "maDokumente", "dokumentTypen", "vertretungsplan", "vertretungsplanServer", "fristenWoche", "fuehrerscheine", "fgVorschlaege"];   // LOT 4f : + le Vertretungsplan projeté (déposé par un appelant qui l'a, ex. Planspiel)
let TEIL = null;
let MIT = null;
/** Une part déposée par un autre hôte (clé AUS : rien). Mêmes références → rien. */
export function appStandTeilMelden(t, { an = v2EchteDatenAn, jetzt = uhr } = {}) {
  if (!an() || !t || typeof t !== "object") return false;
  const neu = { ...(TEIL || {}) };
  for (const k of TEIL_FELDER) if (t[k] !== undefined) neu[k] = t[k];
  if (TEIL && TEIL_FELDER.every((k) => TEIL[k] === neu[k])) return false;
  zeitenSetzen(TEIL, neu, TEIL_FELDER, jetzt());
  TEIL = Object.freeze(neu);
  MIT = null;
  VERSION += 1;
  wecken();
  return true;
}
export const appStand = () => {
  if (!STAND || !TEIL) return STAND;
  if (!MIT || MIT.plan !== STAND) MIT = { plan: STAND, wert: Object.freeze({ ...STAND, ...TEIL }) };
  return MIT.wert;
};
// fix:v2_selbst_lesen_1219 (AUS : jamais rempli → `appStandSelbst()` rend null, `appStand()` inchangé) — ce que la V2 a lu
// ELLE-MÊME (selbstLesen.js : Stammdaten, Verfügbarkeit, Abwesenheiten, Qualifikationen, par sGet, lecture seule) quand
// aucun Wochenplan n'a été ouvert. JAMAIS mêlé au plan : `appStand()` reste null tant que le relais du plan n'a rien
// déposé (les écrans qui calculent des verdicts disent donc toujours « nicht gelesen ») ; seules les bandes des sources
// le lisent. `weeks` reste null : le Wochenplan ne se lit que par la planification de l'app (le fichier de la semaine, interdit ici).
const SELBST_FELDER = ["sd", "verf", "antraege", "qualis"];
let SELBST = null;
let SELBST_MIT = null;
export function appStandSelbstMelden(t, { an = v2EchteDatenAn, jetzt = uhr } = {}) {
  if (!an() || !t || typeof t !== "object") return false;
  const neu = Object.fromEntries(SELBST_FELDER.map((k) => [k, t[k] ?? null]));
  if (SELBST && SELBST_FELDER.every((k) => SELBST[k] === neu[k])) return false;
  zeitenSetzen(SELBST, neu, SELBST_FELDER, jetzt());
  SELBST = Object.freeze(neu);
  SELBST_MIT = null;
  VERSION += 1;
  wecken();
  return true;
}
/** L'état lu par la V2 elle-même (+ les parts des autres hôtes), sans plan : `weeks` et `week` null, `selbst: true`. */
export const appStandSelbst = () => {
  if (!SELBST) return null;
  if (!SELBST_MIT || SELBST_MIT.teil !== TEIL) SELBST_MIT = { teil: TEIL, wert: Object.freeze({ weeks: null, week: null, ...SELBST, ...(TEIL || {}), selbst: true }) };
  return SELBST_MIT.wert;
};
export const appStandVersion = () => VERSION;
/** R3 : { [feld]: minute } — quand le relais a reçu la référence actuelle de chaque champ (même objet tant que rien ne change). */
export const appStandZeiten = () => ZEITEN;
export function appStandAbonnieren(f) { HOERER.add(f); return () => HOERER.delete(f); }
/** Bancs seulement. */
export function _appStandLeeren() { ZULETZT = null; STAND = null; TEIL = null; MIT = null; SELBST = null; SELBST_MIT = null; ZEITEN = Object.freeze({}); VERSION += 1; }
// fix:app_stand_relais_1220 (20.12.2026, n°124 « l'app est devenue lente ») — l'app redonne au relais du Wochenplan de NOUVELLES
// références au CONTENU identique (même tableau élément par élément, même objet champ par champ) : chaque dépôt réveillait les ~30
// abonnés useAppStand de l'app. AN : un champ égal en surface garde l'ANCIENNE référence ; personne n'est réveillé tant qu'aucune
// valeur lue ne change. L'heure de lecture (appStandZeiten) reçoit les MÊMES valeurs que sous AUS (la référence reçue est suivie à
// part, dans ZULETZT) ; on ne réveille que si l'une de ces valeurs change. AUS (défaut) : rien ne change.
// Fiche : docs/schalter/fix-app-stand-relais-1220.md ; banc : src/__tests__/c3-app-stand-relais-1220/relais-gleich-1220.test.js.
let ZULETZT = null;
function flachGleich(a, b) {
  if (a === b) return true;
  if (a == null || b == null || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) || Array.isArray(b)) { if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
  const pa = Object.getPrototypeOf(a), pb = Object.getPrototypeOf(b);
  if (pa !== pb || (pa !== Object.prototype && pa !== null)) return false;
  const ka = Object.keys(a), kb = Object.keys(b); if (ka.length !== kb.length) return false;
  for (const k of ka) if (!Object.prototype.hasOwnProperty.call(b, k) || a[k] !== b[k]) return false;
  return true;
}
function meldenFlach(p, jetzt) {
  const ein = Object.fromEntries(FELDER.map((k) => [k, p[k] ?? null]));
  const vorher = STAND && ZULETZT && ZULETZT.stand === STAND ? ZULETZT.ein : STAND;   // les références que AUS aurait gardées (ZULETZT vaut pour CE STAND seulement)
  if (vorher && FELDER.every((k) => vorher[k] === ein[k])) return false;
  const t = jetzt();
  const z = { ...ZEITEN }; let zeitNeu = false;
  for (const k of FELDER) if (ein[k] != null && (!vorher || vorher[k] !== ein[k]) && z[k] !== t) { z[k] = t; zeitNeu = true; }
  const neu = Object.fromEntries(FELDER.map((k) => [k, STAND && flachGleich(STAND[k], ein[k]) ? STAND[k] : ein[k]]));
  const standNeu = !STAND || FELDER.some((k) => STAND[k] !== neu[k]);
  if (zeitNeu) ZEITEN = Object.freeze(z);
  if (standNeu) STAND = Object.freeze(neu);
  ZULETZT = { stand: STAND, ein };
  if (standNeu || zeitNeu) { VERSION += 1; wecken(); }
  return true;
}
