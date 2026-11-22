// 18.11.2026 · LENTEUR (M3.lent) — la clé et la marque « d'emblée » de StammMaZeile.jsx (voir là-bas).
import { perfSchalterAn } from "../../lib/imLeerlauf.js";

export const STAMM_MA_ZEILEN_SCHALTER = "perf:stamm_ma_zeilen";
export const STAMM_MA_SOFORT = 20;

export function stammMaZeilenAn() {
  try { return !!perfSchalterAn(STAMM_MA_ZEILEN_SCHALTER); } catch { return false; }
}

const sofortIds = new Set();
/** Cette fiche doit se poser d'emblée à son premier rendu (fiche neuve qu'on amène sous les yeux). */
export function stammMaZeileSofort(id) { if (id != null && id !== "") sofortIds.add(String(id)); }
/** Banc. */
export function _stammMaZeileVergessen() { sofortIds.clear(); }
/** La fiche annoncée est-elle à poser d'emblée ? (consommé : une fois) */
export function stammMaZeileNimmSofort(id) { return id != null && sofortIds.delete(String(id)); }
