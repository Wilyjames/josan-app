// ============================================================
//  V2 · ANSCHLUSS · appStand.js (plan 1217, V2-RACCORD LOT 4) — L'ÉTAT DÉJÀ CHARGÉ PAR L'APP, POUR LES ÉCRANS V2.
//  Le relais du Wochenplan (ansicht/planHost.jsx) reçoit de l'app ce qu'elle a déjà lu : weeks, sd (Stammdaten), verf,
//  antraege, qualis, et la semaine affichée. Clé concept:v2_echte_daten_1217 AN, il les dépose ici ; les écrans V2
//  (Lage, Wochenplan, Dossier, Vergleich, Krise) les lisent. Clé AUS : `appStandMelden` ne fait RIEN (aucun dépôt,
//  aucun abonné réveillé) — l'app est identique. Aucune lecture réseau, aucune écriture, aucune copie : des références.
//  Jamais d'avis pendant le rendu d'un autre composant : les abonnés sont réveillés en microtâche.
//  Les juges de la maison (qualifikationFuer, abwesenheitAm…) ne passent PAS : leurs modules tirent la paie ; sans eux,
//  Qualifikationen et Abwesenheiten restent « nicht gelesen » et aucun verdict réel n'est « bereit » (CONTRAT §2 règle 1).
//  PUR (aucun import hors du lot).
// ============================================================
import { v2EchteDatenAn } from "./schalter.js";

const FELDER = ["weeks", "sd", "verf", "antraege", "qualis", "week"];
let STAND = null;
let VERSION = 0;
const HOERER = new Set();
let geplant = false;

const wecken = () => {
  if (geplant) return;
  geplant = true;
  const f = () => { geplant = false; HOERER.forEach((h) => { try { h(); } catch { /* rien */ } }); };
  if (typeof queueMicrotask === "function") queueMicrotask(f); else Promise.resolve().then(f);
};

/** Dépose l'état reçu par le relais (clé AUS : rien). Mêmes références qu'avant : rien ne change, personne n'est réveillé. */
export function appStandMelden(p, { an = v2EchteDatenAn } = {}) {
  if (!an() || !p || typeof p !== "object") return false;
  if (STAND && FELDER.every((k) => STAND[k] === (p[k] ?? null))) return false;
  STAND = Object.freeze(Object.fromEntries(FELDER.map((k) => [k, p[k] ?? null])));
  VERSION += 1;
  wecken();
  return true;
}

export const appStand = () => STAND;
export const appStandVersion = () => VERSION;
export function appStandAbonnieren(f) { HOERER.add(f); return () => HOERER.delete(f); }
/** Bancs seulement. */
export function _appStandLeeren() { STAND = null; VERSION += 1; }
