// ============================================================
//  Temps réel v2 — abonnements postgres_changes sur les TABLES
//  (bascule 24.07, publication P9b). Complète le canal app_state :
//  quand un navigateur lit les tables (v2:read_from=tables ou flip
//  d'un module), il doit voir les changements DES TABLES — RPC d'un
//  autre navigateur, trigger serveur, backfill, pg_cron.
//  postgres_changes respecte la RLS : chaque abonné ne reçoit que
//  les lignes qu'il a le droit de lire.
//  Chaque événement invalide les caches TanStack du domaine — en
//  lecture KV ces invalidations sont inoffensives (refetch local).
// ============================================================
import { queryClient } from "./queryClient.js";
// n°342 (balayage de famille) — le `catch` ci-dessous n'attrape qu'un jet
// SYNCHRONE ; le refus du canal arrive après, et seul le statut le porte.
import { kanalStatusLeser } from "../lib/kanalstatus.js";

const KARTE = {
  notifications: ["notifications"],
  konversationen: ["chat", "chat-unread"],
  konversation_teilnehmer: ["chat", "chat-unread"],
  nachrichten: ["chat", "chat-unread"],
  schichten: ["bestaetigung", "unbestaetigt"],
  zuweisungen: ["bestaetigung", "unbestaetigt"],
  kraftstoff_anfragen: ["kraftstoff"],
  kraftstoff_transaktionen: ["kraftstoff"],
  tankbelege: ["kraftstoff"],
  fahrzeuge: ["fuhrpark", "kraftstoff"],
  fahrzeug_zuordnungen: ["fuhrpark"],
};

let gestartet = false;
export function starteTabellenRealtime(supabase) {
  if (gestartet || !supabase) return;
  gestartet = true;
  try {
    const kanal = supabase.channel("tabellen_rt");
    for (const tabelle of Object.keys(KARTE)) {
      kanal.on("postgres_changes", { event: "*", schema: "public", table: tabelle }, () => {
        try {
          for (const qk of KARTE[tabelle]) queryClient.invalidateQueries({ queryKey: [qk] });
        } catch { /* un abonné ne doit jamais interrompre le canal */ }
      });
    }
    kanal.subscribe(kanalStatusLeser("tabellen_rt"));
  } catch (e) {
    console.warn("[realtime v2] Abo fehlgeschlagen", e);
  }
}
