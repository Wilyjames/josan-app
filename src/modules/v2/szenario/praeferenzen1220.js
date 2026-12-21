// ============================================================
//  V2 · SZENARIO · praeferenzen1220.js (compte 3, K-CONCEPT-FIN-C, lot 22, 20.12.2026) — LA PORTE des préférences saisies
//  (concept 7.3 : véhicule, matériel, projet, bureau). Clé concept:v2_praeferenzen_1220 (AUS par défaut).
//  Décision du Chef (20.12, 21:22Z) : critère de départage SEULEMENT, jamais une contrainte dure ; sans saisie, aucun effet.
//  · clé AUS : rien n'est lu, rien n'est posé, le mandat est rendu tel quel (même objet) ;
//  · clé AN : la saisie du bureau est lue par la RPC v2_praeferenzen_lesen (BESOIN COORD2, migration écrite seulement :
//    docs/plan-1217/compte3/besoins/concept_v2_praeferenzen_1220.sql) — lecteur dans ansicht/inverse/praeferenzenTor1220.js,
//    PASSÉ ici : szenario/ reste pur (banc szenario/__tests__/reinheit.test.js). Sans elle, en erreur ou vide : rien n'est posé.
//  Lecture : au calcul de l'écran (zielEcht, ansicht/inverse/reelWelt.js) seulement, au plus une fois par 5 min ; jamais au
//  démarrage de l'app ni dans le relais appStand. Le moteur est ziel/praeferenzenSaisie1220.js (pur).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { praeferenzenNormal } from "../ziel/praeferenzenSaisie1220.js";

export const V2_PRAEFERENZEN = "concept:v2_praeferenzen_1220";
export const PRAEF_RPC = "v2_praeferenzen_lesen";
export const NEU_LESEN_MS = 5 * 60 * 1000;

/** Vrai seulement si la clé dit « an » (carte passée, sinon la carte read_from déjà lue). Ne lève jamais. */
export function praeferenzenAn(karte) {
  try {
    if (karte && typeof karte === "object") return karte[V2_PRAEFERENZEN] === "an";
    return schalterAn(V2_PRAEFERENZEN) === true;
  } catch { return false; }
}

/** Le mandat avec ses préférences saisies : clé AUS, liste absente ou sans ligne lisible → LE MÊME objet. */
export function mandatMitPraeferenzen(mandat, liste, { an = praeferenzenAn } = {}) {
  try {
    if (an() !== true || !mandat || typeof mandat !== "object") return mandat;
    const l = praeferenzenNormal(liste);
    return l.length ? { ...mandat, praeferenzenSaisie: l } : mandat;
  } catch { return mandat; }
}

/** Les critères 8.2 d'une sortie de zielSuche (tout sauf le choix des ressources à égalité). */
const kriterien = (r) => JSON.stringify([r && r.satz, (r && Array.isArray(r.varianten) ? r.varianten : []).map((v) => v && [v.key, v.abgedeckt,
  v.volumen && v.volumen.minuten, v.kosten && [v.kosten.summe, v.kosten.bekannt, v.kosten.vollstaendig, (v.kosten.fehlt || []).length],
  (v.reserve || []).length, v.aenderungen, (v.abhaengigkeiten || []).length, v.zustand])]);

/**
 * La recherche avec les préférences saisies, GARDÉE : le solveur départage composante par composante, et une égalité locale peut
 * coûter une unité de réserve une fois les composantes réunies (banc, mondes 2529 et 3178). On calcule donc aussi sans préférences
 * et on ne garde le résultat « avec » que si TOUS les critères 8.2 sont identiques ; sinon le résultat d'hier, tel quel.
 * Clé AUS, saisie absente ou illisible : UN seul appel, celui d'hier (même mandat, même objet rendu).
 */
export function sucheMitPraeferenzen(suche, mandat, zustand, opt, liste, { an = praeferenzenAn } = {}) {
  const ohne = suche(mandat, zustand, opt);
  const m = mandatMitPraeferenzen(mandat, liste, { an });
  if (m === mandat) return ohne;
  try {
    const mit = suche(m, zustand, opt);
    return kriterien(mit) === kriterien(ohne) ? mit : ohne;
  } catch { return ohne; }
}

let STAND = null;          // la dernière saisie lue (liste) ; null = non lue
let ZULETZT = -Infinity;
let LAEUFT = null;

/** Lit la saisie par le lecteur passé. Erreur, lecteur absent, réponse illisible → null (« nicht gelesen »), jamais une liste inventée. */
export async function praeferenzenLesen({ leser = null } = {}) {
  try {
    const l = typeof leser === "function" ? await leser() : null;
    return Array.isArray(l) ? l : null;
  } catch { return null; }
}

/** Lance la lecture (au plus une par NEU_LESEN_MS). */
export function praeferenzenAnstossen({ jetzt = Date.now(), lesen = praeferenzenLesen } = {}) {
  if (LAEUFT || jetzt - ZULETZT < NEU_LESEN_MS) return LAEUFT || null;
  ZULETZT = jetzt;
  LAEUFT = Promise.resolve().then(() => lesen()).then((l) => { STAND = l; return l; }, () => null).finally(() => { LAEUFT = null; });
  return LAEUFT;
}

/** Pour l'écran : clé AUS → null sans rien lire ; AN → lance la lecture et rend la dernière saisie lue (null avant). */
export function praeferenzenFuer({ an = praeferenzenAn, jetzt = Date.now(), leser = null, anstossen = praeferenzenAnstossen } = {}) {
  try {
    if (an() !== true) return null;
    anstossen({ jetzt, lesen: () => praeferenzenLesen({ leser }) });
    return STAND;
  } catch { return null; }
}

/** Bancs seulement. */
export function _praeferenzenLeeren() { STAND = null; ZULETZT = -Infinity; LAEUFT = null; }
