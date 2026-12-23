// ============================================================
//  MA-TELEFON 23.12.2026 — SIGNER UNE REMISE DE PSA SANS RÉSEAU. La porte répondait « Keine Verbindung — nicht gespeichert » ; la
//  signature attend maintenant sur l'appareil (lib/warteliste.js) et part seule. Le serveur pose toujours l'heure et le compte :
//  la signature compte à son arrivée, et l'écran le dit. « schon unterschrieben » au rejeu = la première est arrivée.
//  Un essai = { id, titel, ausgegebenText } ; titre et date ne servent qu'à l'écran.
// ============================================================
import { warteliste } from "../../lib/warteliste.js";
import { ausgabeUnterschreiben } from "./psaAusgabe.js";

export const PSA_WARTET_TEXT = "Kein Netz — deine Unterschrift liegt auf dem Telefon und geht von allein raus. Sie zählt, sobald sie angekommen ist.";
export const psaWarten = warteliste({
  vor: "josan:psa:unterschrift:warten:",
  senden: async (e) => {
    try { return await ausgabeUnterschreiben(e.id); }
    catch (f) { if (/schon unterschrieben/.test(String((f && f.message) || ""))) return { id: e.id }; throw f; }
  },
});
/** La porte de l'écran : `z` = la ligne affichée ; sans réseau → { wartet: true }. */
export const psaUnterschreibenOderWarten = (id, z = {}) => psaWarten.sendenOderWarten({ id, titel: z.titel, ausgegebenText: z.ausgegebenText });
