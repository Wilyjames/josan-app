// =============================================================================
// T21 (12.11.2026) — ARCHIVER UNE SEMAINE DE PLANNING : le client de la RPC
// plan_woche_archivieren (20261112402100_t21_plan_woche_archivieren.sql).
//
// Interrupteur : app_config.read_from["planung:woche_archivieren"] = "an" → EIN.
//   absent / toute autre valeur / carte illisible → AUS (Standard, Prod).
// AUS = l'app d'aujourd'hui à l'identique : aucun appel réseau, rien n'est écrit,
//   la réponse est { ok:false, grund:"schalter_aus" } (la RPC répond de même).
// Le serveur juge le droit (sonder.vollzugriff, 42501) ; ce client ne donne
//   aucun droit. La restauration passe par la corbeille existante
//   (papierkorbWiederherstellen, src/modules/papierkorb/repository.js) :
//   l'entrée porte domaene "plan", teil "woche".
// Jamais de DELETE : la semaine reçoit deleted_at et sort de plan:index ;
//   ses lignes et sa copie plan:week:<tag> restent.
// =============================================================================
import { schalterAn } from "../data/backendFlag.js";

export const WOCHE_ARCHIV_SCHALTER = "planung:woche_archivieren";

/** L'interrupteur, lu sans jamais jeter (illisible = AUS). */
export function wocheArchivSchalterAn() {
  try { return schalterAn(WOCHE_ARCHIV_SCHALTER) === true; } catch { return false; }
}

/** Archive la semaine `tag`. `rpc` et `an` peuvent être donnés (bancs). */
export async function wocheArchivieren(tag, { grund = null, an = wocheArchivSchalterAn(), rpc = null } = {}) {
  if (an !== true) return { ok: false, grund: "schalter_aus" };
  const t = String(tag == null ? "" : tag).trim();
  if (!t) return { ok: false, grund: "ohne_tag" };
  const ruf = rpc || (async (name, args) => (await import("../supabase.js")).supabase.rpc(name, args));
  const { data, error } = await ruf("plan_woche_archivieren", { p_tag: t, p_grund: grund == null ? null : String(grund) });
  if (error) throw error;
  return data && typeof data === "object" ? data : { ok: false, grund: "leer" };
}
