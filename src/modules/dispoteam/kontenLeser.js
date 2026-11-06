// ============================================================
//  06.11.2026 · DISPO-TEAM — WER IST NOCH DA ? (Relecture M3)
//  Eine Lesung je Öffnen des Fensters : die Dispo-Konten mit « aktiv »
//  (RPC dispo_team_konten, Migration 20261106140100). Nur lesen. Demo und
//  lokaler Modus : keine Lesung (null). Fehlt die Funktion oder scheitert
//  die Lesung : null mit Grund — das Fenster zeigt das Register wie bisher
//  und sagt es klein dazu.
// ============================================================
import { DEMO, istTeamModus } from "../../lib/storage.js";

export async function dispoKontenLesen() {
  if (DEMO || !istTeamModus()) return { konten: null, grund: "lokal" };
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc("dispo_team_konten");
    if (error) return { konten: null, grund: "fehler" };
    return { konten: Array.isArray(data) ? data : [], grund: null };
  } catch { return { konten: null, grund: "fehler" }; }
}
