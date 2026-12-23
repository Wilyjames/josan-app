// ============================================================
//  MA-TELEFON 23.12.2026 — ÉCRIRE À « ALLE MITARBEITER » OU À UN GROUPE SANS RÉSEAU. Ces deux fils passent par une RPC : le
//  message était refusé (« Die Nachricht konnte nicht gesendet werden. ») quand tous les autres fils de Team l'attendent.
//  Le serveur est idempotent par id (`on conflict do nothing`) : le rejeu ne poste jamais deux fois.
//  Un message = { id, art: "alle" | "gruppe", gruppe?, text, zitat?, am }.
// ============================================================
import { warteliste } from "../../lib/warteliste.js";

export const kanalWarten = warteliste({
  vor: "josan:chat:kanal:warten:",
  senden: async (e) => {
    if (e.art === "gruppe") { const { gruppenServer } = await import("./gruppen.js"); return gruppenServer.senden(e.gruppe, e.id, e.text, false, e.zitat || null); }
    const { teamServer } = await import("./teamRechte.js");
    return e.zitat ? teamServer.alleZitatSenden(e.id, e.text, e.zitat) : teamServer.alleSenden(e.id, e.text);
  },
});
