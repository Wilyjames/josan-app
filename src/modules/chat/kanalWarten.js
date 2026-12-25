// ============================================================
//  MA-TELEFON 23.12.2026 — ÉCRIRE À « ALLE MITARBEITER » OU À UN GROUPE SANS RÉSEAU. Ces deux fils passent par une RPC : le
//  message était refusé (« Die Nachricht konnte nicht gesendet werden. ») quand tous les autres fils de Team l'attendent.
//  Le serveur est idempotent par id (`on conflict do nothing`) : le rejeu ne poste jamais deux fois.
//  Un message = { id, art: "alle" | "gruppe" | "team", gruppe?, text, zitat?, inhalt?, am } ; depuis le 25.12 le bureau aussi (netz:letzter_stand_1225).
// ============================================================
import { warteliste } from "../../lib/warteliste.js";

export const kanalWarten = warteliste({
  vor: "josan:chat:kanal:warten:", takt: true,
  senden: async (e) => {
    if (e.art === "gruppe") { const { gruppenServer } = await import("./gruppen.js"); return gruppenServer.senden(e.gruppe, e.id, e.text, !!e.bestaetigung, e.zitat || null, !!e.dringend); }
    if (e.art === "team") { const { dispoGruppeRepository } = await import("../dispoteam/gruppe.js"); return dispoGruppeRepository.sendenRoh(e.id, e.inhalt); }   // 25.12 : « Ganzes Team » im Büro
    if (e.inhalt) { const { kommServer } = await import("../dispoteam/kommServer.js"); return kommServer.alleSenden(e.id, e.inhalt); }   // 25.12 : « Alle Mitarbeiter » im Büro (Art, Frist, dringend)
    const { teamServer } = await import("./teamRechte.js");
    return e.zitat ? teamServer.alleZitatSenden(e.id, e.text, e.zitat) : teamServer.alleSenden(e.id, e.text);
  },
});
