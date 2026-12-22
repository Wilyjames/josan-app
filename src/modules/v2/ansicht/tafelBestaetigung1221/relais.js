// ============================================================
//  V2 · ÉCRANS · tafelBestaetigung1221/relais.js (compte 2, C2-NICHT-GELESEN P2, 22.12.2026) — le résultat de la Lage
//  (hôte Leitstand → V2LageKopf → V2LageVoll, prop `lage`) passé à la Tafel montée juste en dessous (tafelHost.jsx).
//  Les hôtes V2LageKopf.jsx, V2Tafel.jsx et tafelWelt.js sont épinglés (lignes COMPLÉTÉES seulement, aucun argument de plus) :
//  V2LageVoll dépose le résultat qu'il reçoit déjà, la Tafel le lit. Clé fix:v2_tafel_bestaetigung_lage_1221 AUS (ou
//  echte_daten AUS) : rien n'est gardé, la Tafel lit null → écran identique. Aucune I/O, rien d'écrit.
// ============================================================
import { useSyncExternalStore } from "react";
import { tafelBestaetigungAn } from "./bestaetigungLage1221.js";

let LAGE = null;
const HOERER = new Set();
const melden = () => { for (const f of [...HOERER]) { try { f(); } catch { /* auditeur parti */ } } };

/** Appelé par V2LageVoll à chaque rendu : garde le résultat (même objet → rien). Les auditeurs sont prévenus après le rendu. */
export function lageFuerTafelMelden(lage, { aktiv = tafelBestaetigungAn } = {}) {
  let an = false; try { an = aktiv() === true; } catch { an = false; }
  const neu = an && lage && typeof lage === "object" ? lage : null;
  if (neu === LAGE) return;
  LAGE = neu;
  Promise.resolve().then(melden);   // jamais pendant le rendu d'un autre composant
}

const abonnieren = (f) => { HOERER.add(f); return () => HOERER.delete(f); };
const lesen = () => LAGE;
/** La Tafel : le dernier résultat de la Lage (null si clé AUS ou rien déposé). */
export const useLageFuerTafel = () => useSyncExternalStore(abonnieren, lesen, lesen);
/** Bancs seulement. */
export const _lageFuerTafel = () => LAGE;
export function _relaisLeeren() { LAGE = null; HOERER.clear(); }
