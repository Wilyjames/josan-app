// ============================================================
//  VERNETZUNG · jaVeraltet1220.js (n°105, lot 15, compte 3, 20.12.2026) — concept §14.6 l. 1074, niveau 3 : « attendre un « Ja »
//  valable pour CETTE version et ce périmètre ». Clé fix:v2_ja_veraltet_1220, livrée AUS (aucune ligne dans pilot/plan.js : clé fix:).
//  Le Ja porte la version du brouillon que la personne a vue (son `entwurf`) ; si le même ordre est redemandé avec un brouillon
//  DIFFÉRENT (le projet a changé), le Ja en attente tombe : « Der Entwurf hat sich geändert … ». Le serveur le garde aussi
//  (migration écrite : docs/plan-1217/compte3/besoins/fix-v2-ja-veraltet-1220.sql, BESOIN COORD2). Migration absente : le Ja
//  d'hier (aucune garde de plus, rien de cassé). PUR : la carte des clés seulement.
// ============================================================
import { schalterAn } from "../schalterKarte.js";

export const JA_VERALTET_SCHALTER = "fix:v2_ja_veraltet_1220";
export function jaVeraltetAn(an = schalterAn) {
  try { return an(JA_VERALTET_SCHALTER) === true; } catch { return false; }
}
export const JA_VERALTET_TEXT = "Der Entwurf hat sich geändert: dieses Ja gilt nicht mehr. Bitte den neuen Entwurf prüfen.";
/** Codes d'une RPC absente (migration non posée) : on retombe sur le chemin d'hier. */
export const OHNE_MIGRATION = Object.freeze(["42883", "PGRST202"]);

/** Deux brouillons plats (valeurs primitives) sont-ils la même version ? Ordre des clés indifférent. */
export function entwurfGleich(a, b) {
  const x = a && typeof a === "object" && !Array.isArray(a) ? a : {};
  const y = b && typeof b === "object" && !Array.isArray(b) ? b : {};
  const kx = Object.keys(x), ky = new Set(Object.keys(y));
  if (kx.length !== ky.size) return false;
  for (const k of kx) { if (!ky.has(k) || !Object.is(x[k], y[k])) return false; }
  return true;
}
