// ============================================================
//  T20 (12.11.2026) — LES TRANCHES DE JOUR DE L'ARCHIVE DU JOURNAL, LUES
//  PAR LA TABLE D'ARCHIVE.
//
//  Migration 20261112402120 : `verlauf_archiv_tage_lesen` rend les tranches
//  `state:eventlog_archiv_tag_*` COMME app_state les rendrait (mêmes clés, même
//  ordre, même valeur) ; une tranche dont la valeur a été remplacée par un
//  renvoi (geste `eventlog_kv_tage_auslagern`, posé par A) est lue dans
//  `archiv.eventlog_kv_tage`. Même droit que le KV (`app_state_lesbar`).
//
//  INTERRUPTEUR : `read_from["verlauf:archiv_tabelle"] = "an"`. Absent, ou toute
//  autre valeur : AUS — verlauf.js lit app_state par préfixe, octet pour octet
//  comme avant. Démo et poste seul : AUS (pas de serveur).
//  Retour : retirer la valeur (le cache se relit toutes les 5 minutes) — mais
//  seulement APRÈS avoir remis les valeurs (ROLLBACK ① de la migration) si le
//  geste a été posé.
// ============================================================
import { readFromKarte } from "../data/backendFlag.js"; import { verlaufGanzAus } from "./verlaufGanzAus.js";   // HOTFIX 15.11 (propriétaire)
import { DEMO, istTeamModus, sGetPraefixMit } from "./storage.js";

export const ARCHIV_TABELLE_SCHALTER = "verlauf:archiv_tabelle";
const TAG_PRAEFIX = "state:eventlog_archiv_tag_";

export function archivTabelleAn() {
  try { return !DEMO && istTeamModus() && readFromKarte()[ARCHIV_TABELLE_SCHALTER] === "an"; }
  catch { return false; }
}

/** Les tranches de jour, `{ zeilen: [{key, wert}], abgeschnitten }`, comme
 *  `sGetPraefix` / `sGetBereich` / `sGetPraefixMit` (jetons = sur-ensemble).
 *  LÈVE si la lecture échoue : l'appelant le dit (jamais un vide muet). */
export async function archivTageLesen({ von = null, bis = null, jetons = null } = {}) { if (verlaufGanzAus()) return { zeilen: [], abgeschnitten: false };
  const { supabase } = await import("../supabase.js");
  const arg = {};
  if (von != null) arg.p_von = String(von);
  if (bis != null) arg.p_bis = String(bis);
  if (Array.isArray(jetons)) arg.p_jetons = jetons.map(String);
  const { data, error } = await supabase.rpc("verlauf_archiv_tage_lesen", arg);
  if (error) throw error;
  const zeilen = [];
  for (const z of Array.isArray(data) ? data : []) {
    if (!z || typeof z.key !== "string" || z.value == null) continue;
    try { zeilen.push({ key: z.key, wert: typeof z.value === "string" ? JSON.parse(z.value) : z.value }); }
    catch { /* comme sGetPraefix : une tranche abîmée n'emporte pas la lecture */ }
  }
  return { zeilen, abgeschnitten: false };
}

/** `sGetPraefixMit(EVENTLOG_ARCHIV_KEY, jetons)` sous l'interrupteur : l'ancienne
 *  clef unique reste lue dans app_state, les tranches de jour par la table. */
export async function archivGezieltLesen(archivKey, jetons) { if (verlaufGanzAus()) return { zeilen: [], abgeschnitten: false };
  const [kv, tage] = await Promise.all([sGetPraefixMit(archivKey, jetons), archivTageLesen({ jetons })]);
  const zeilen = [...kv.zeilen.filter((z) => z && !String(z.key).startsWith(TAG_PRAEFIX)), ...tage.zeilen]
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  return { zeilen, abgeschnitten: !!(kv.abgeschnitten || tage.abgeschnitten) };
}
