// ============================================================
//  fzteam (12.11.2026, PROPRIÉTAIRE 14:18Z ; voie (b) de M2) — la lecture du
//  Teamleiter passe par la RPC serveur `team_fahrzeuge_lesen` (migration
//  20261113432730) : elle ne rend que son équipe de la semaine, sans numéro de
//  permis. Le Teamleiter n'a AUCUN droit de lecture du Fuhrpark entier : en
//  équipe, on n'appelle donc jamais `useFuhrpark`. Hors serveur (démo, poste
//  seul) : `null`, et l'écran calcule sur place comme avant.
// ============================================================
import { DEMO, istTeamModus } from "../../lib/storage.js";

/** Le serveur d'équipe est-il le magasin ? (même test que fuhrpark/repository.js#fuehrerscheinInsZiel) */
export async function serverLeser() {
  if (DEMO || !istTeamModus()) return null;
  const sb = await import("../../supabase.js");
  return window.storage === sb.supabaseSpeicher ? sb.supabase : null;
}

/** `{ woche, grund, team:[{id,name}], fp:{fahrzeuge, protokolle:[], fuehrerscheine} }`, ou `null` hors serveur.
 *  `grund` (hotfix 19.11, ui:fzteam_leer_klartext_1119) : 'aus' | 'keine_akte' tel que la RPC le rend, sinon null. */
export async function teamFahrzeugeLesen(leser = serverLeser) {
  const sb = await leser();
  if (!sb) return null;
  const { data, error } = await sb.rpc("team_fahrzeuge_lesen");
  if (error) throw new Error("Fahrzeuge meines Teams: " + (error.message || error));
  const d = data && typeof data === "object" ? data : {};
  return {
    woche: d.woche || null,
    grund: typeof d.grund === "string" && d.grund ? d.grund : null,
    team: Array.isArray(d.team) ? d.team : [],
    fp: { fahrzeuge: Array.isArray(d.fahrzeuge) ? d.fahrzeuge : [], protokolle: [], fuehrerscheine: d.fuehrerscheine && typeof d.fuehrerscheine === "object" ? d.fuehrerscheine : {} },
  };
}
