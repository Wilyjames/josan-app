// ============================================================
//  fix:sget_ehrlich_1219 (ROUGES, 19.12.2026) — lecteur PUR de la clé (lib/schalterKarte.js). Clé absente ou ≠ « an » :
//  AUS, l'app d'hier à l'octet. Fiche : docs/schalter/fix-sget-ehrlich-1219.md.
//  Cause commune (DOSSIER, 19.12) : `sGet` rend son REPLI quand la lecture tombe, jamais une erreur — un correctif écrit sur
//  `q.isError` / `!q.isSuccess` ne se déclenche donc jamais. Ici : le registre des Lesefehler (lib/leseFehler.js), que
//  `sGet` remplit déjà à chaque chute — aucune lecture réseau en plus.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { leseFehlerFuer } from "./leseFehler.js";

export const SGET_EHRLICH_SCHALTER = "fix:sget_ehrlich_1219";
export const sgetEhrlichAn = (f = schalterAn) => { try { return f(SGET_EHRLICH_SCHALTER) === true; } catch { return false; } };

/** Sous AN : la dernière lecture de `key` (ou d'une des clés) est-elle tombée ? AUS : toujours false. */
export function sgetGefallen(key, { schalter = schalterAn, fehlerFuer = leseFehlerFuer } = {}) {
  if (!sgetEhrlichAn(schalter)) return false;
  try { return !!fehlerFuer(key); } catch { return false; }
}
