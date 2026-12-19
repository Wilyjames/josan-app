// ============================================================
//  V2 · KANAL · zweiTabs.js (C2-ZWEI-TABS-C2, lot F44, 19.12.2026) — DEUX ONGLETS, UNE SEULE ÉCRITURE QUI GAGNE.
//  Constat (recette scripts/recette-c2-zwei-tabs-1219, méthode « deux onglets » de scripts/recette-r7-1218) :
//  la porte zwilling_ereignis_melden fait `frist = excluded.frist` et rouvre le fait si la frist change. Un onglet B
//  qui regarde une AUTRE semaine (ou qui revient en ligne) envoie, sans relire, la frist plus ANCIENNE de la même
//  Baustelle : la frist recule et un fait déjà fermé se rouvre — l'écriture de l'onglet A est perdue sans message.
//  Correctif (clé concept:v2_zwei_tabs_c2_1219, AUS par défaut) : dans CE navigateur, les onglets passent l'un après
//  l'autre (Web Locks, nom par fait) et relisent, juste avant d'écrire, la dernière frist envoyée avec succès
//  (localStorage, une entrée par fait) ; une frist qui n'est pas plus récente n'est pas envoyée (null, comme
//  « rien à faire »). Entre deux APPAREILS, le recul reste possible : il faut la porte serveur (BESOIN COMPTE 1).
//  AUS : jamais appelé (chatEreignis.js garde son appel d'hier). PUR : importe lib/schalterKarte.js seulement.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const ZWEI_TABS_SCHALTER = "concept:v2_zwei_tabs_c2_1219";
export const zweiTabsAn = () => { try { return schalterAn(ZWEI_TABS_SCHALTER) === true; } catch { return false; } };

/** Préfixe des entrées localStorage (une par fait) ; la valeur = la dernière frist envoyée avec succès, OHNE = sans frist. */
export const MERK_PREFIX = "v2:zwei_tabs_c2_1219:";
export const OHNE = "-";
const TAG = /^\d{4}-\d{2}-\d{2}$/;

export const merkSchluessel = (e) => MERK_PREFIX + `${e.art}|${e.objektArt}|${e.objektRef}`;   /* I155 : le préfixe en tête, lisible par le banc praefixliste (même clé) */

/** Vrai si `neu` (frist envoyée maintenant) doit partir alors que `alt` a déjà été écrit. alt absent → oui. */
export function istNeuer(neu, alt) {
  if (alt === null || alt === undefined) return true;
  const n = TAG.test(String(neu || "")) ? String(neu) : OHNE;
  if (n === OHNE) return false;                  // sans frist après une écriture : rien de plus récent
  if (alt === OHNE || !TAG.test(String(alt))) return true;
  return n > String(alt);                         // AAAA-MM-JJ : l'ordre des chaînes = l'ordre des jours
}

const standardSpeicher = () => { try { return typeof window !== "undefined" && window.localStorage ? window.localStorage : null; } catch { return null; } };
const standardLocks = () => { try { return typeof navigator !== "undefined" && navigator.locks && typeof navigator.locks.request === "function" ? navigator.locks : null; } catch { return null; } };

/**
 * Enveloppe une porte RPC : (name, args) → promesse. Pour zwilling_ereignis_melden seulement ; tout autre appel passe tel quel.
 * @param {Function} rpc  la porte d'origine
 * @param {{ speicher?: Storage|null, locks?: LockManager|null }} [opt]
 */
export function gesichertesRpc(rpc, { speicher = standardSpeicher(), locks = standardLocks() } = {}) {
  return async (name, a) => {
    if (name !== "zwilling_ereignis_melden" || !a || !a.p_objekt_ref) return rpc(name, a);
    const k = merkSchluessel({ art: a.p_art, objektArt: a.p_objekt_art, objektRef: a.p_objekt_ref });
    const lesen = () => { try { return speicher ? speicher.getItem(k) : null; } catch { return null; } };
    const merken = (v) => { try { if (speicher) speicher.setItem(k, v); } catch { /* stockage indisponible : rien */ } };
    const schritt = async () => {
      if (!istNeuer(a.p_frist, lesen())) return null;         // relu juste avant : un autre onglet a écrit aussi récent ou plus récent
      const r = await rpc(name, a);
      if (r && !r.fehler) merken(TAG.test(String(a.p_frist || "")) ? String(a.p_frist) : OHNE);
      return r;
    };
    return locks ? locks.request(k, schritt) : schritt();
  };
}
