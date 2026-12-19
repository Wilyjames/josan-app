// ============================================================
//  V2 · K-BESTAND-NULL (compte 3, 19.12.2026) · ungelesen.js — HOTFIX PROD : UN STOCK INCONNU RESTE INCONNU (concept §6.2 l.394 « Inconnue :
//  tiret, motif » ; §7.3 l.498 « une donnée obligatoire absente empêche prêt » ; R48). Clé fix:bestand_ungelesen_1219 (AUS).
//  Fiche : docs/schalter/fix-bestand-ungelesen-1219.md. Base : prod eaab7a5d4b (ordre n°14 COORD2).
//   · AUS (absente, illisible, ≠ « an ») : `lagerZahl(v)` = `Number(v) || 0` (le défaut d'avant, à l'octet) ;
//   · AN : une quantité absente ou illisible rend `null` → « Bestand nicht gelesen », jamais 0 ; la ligne n'est jamais « bereit ».
//  Lu par ressourcen/lesen/materialLesen.js et ressourcen/material.js (lignes complétées ; bestandGemeinsam.js n'est pas en prod).
//  PUR (le lecteur de clé de schalterKarte.js est pur).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_BESTAND_UNGELESEN_1219 = "fix:bestand_ungelesen_1219";
export const ungelesenAn = () => { try { return schalterAn(V2_BESTAND_UNGELESEN_1219) === true; } catch { return false; } };
export const BESTAND_NICHT_GELESEN = "Bestand nicht gelesen";

/** Une quantité lue : un nombre fini (0 compris, s'il est LU), sinon null. */
export function gelesenZahl(v) {
  if (v == null || v === "" || typeof v === "boolean") return null;
  const n = Number(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** Le stock d'un lieu. AUS : `Number(v) || 0` (comme avant). AN : la quantité lue, ou null (inconnue). */
export function lagerZahl(v, an = ungelesenAn()) {
  return an ? gelesenZahl(v) : Number(v) || 0;
}
