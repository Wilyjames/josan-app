// ============================================================
//  13.11.2026 · train 39 · E7 · K3 04-1 « MEINE DOKUMENTE » (M1.a3-sql).
//
//  La Verwaltung dépose pour un homme son contrat, ses attestations, ses
//  Belehrungen… Le fichier et son nom dorment dans la Personalakte, fermée au
//  compte mitarbeiter : « Meine Nachweise » ne montrait que les pièces nées
//  d'un Nachweis, sans fichier. La RPC `meine_dokumente()` (migration
//  20261113433050, SOUS read_from["ma:meine_dokumente"] AUS) rend à l'appelant
//  SES pièces actives avec `datei_id` / `fname`, rien d'autre.
//
//  Même règle que `meineLohnabrechnungen` : `null` = je ne sais pas (pas de
//  serveur, démonstration, migration pas posée, refus) ; `[]` = rien à montrer
//  (interrupteur AUS compris). L'écran ne montre la section que pour une liste
//  NON VIDE : sous AUS, rien ne change à l'écran.
// ============================================================
import { DEMO, istGlobalDemo, istTeamModus } from "../../lib/storage.js";

/** Une ligne du serveur, dans la forme de l'écran. */
export const dokAusReihe = (r) => ({
  id: String((r && r.id) || ""),
  name: String((r && r.name) || "Dokument"),
  ausgestellt: String((r && r.ausgestellt) || ""),
  ablauf: String((r && r.ablauf) || ""),
  fileId: String((r && r.datei_id) || ""),
  fname: String((r && r.fname) || ""),
});

/** MA-3 (23.12) : ce que l'écran reçoit quand la lecture est tombée (jamais le silence, qui se lit « rien »). */
export const DOK_UNLESBAR = "unlesbar";
const TUER_FEHLT = new Set(["42883", "PGRST202"]);   // fonction pas posée : la section n'existe pas ici

/** Les pièces du compte connecté, ou `null` si la porte n'est pas disponible. */
export async function meineDokumente({ fehlerZeigen = false } = {}) {
  if (DEMO || istGlobalDemo() || !istTeamModus()) return null;   // démonstration : jamais le monde réel
  try {
    const { supabase } = await import("../../supabase.js");
    if (!supabase) return null;
    const { data, error } = await supabase.rpc("meine_dokumente");
    if (error && fehlerZeigen && !TUER_FEHLT.has(String(error.code || ""))) return DOK_UNLESBAR;
    if (error || !Array.isArray(data)) return null;              // 42883 (pas posée), refus : on ne sait pas
    return data.map(dokAusReihe).filter((x) => x.id);
  } catch {
    if (fehlerZeigen) return DOK_UNLESBAR;
    return null;
  }
}
