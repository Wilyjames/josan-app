// ============================================================
//  MA-TELEFON 23.12.2026 — « SCHADEN / UNFALL MELDEN » SANS RÉSEAU. La porte (RPC fuhrpark_schaden_melden) refusait
//  « Keine Verbindung zum Server » : quitter la page perdait le texte, l'heure et la photo. La déclaration attend maintenant
//  sur l'appareil (lib/warteliste.js). La photo n'entre pas ici : elle a déjà sa file (lib/files.js), on ne garde que son id.
//  Le `clientRequestId` gardé rend un double envoi sans effet (contrôle du serveur). `kennzeichen` : pour l'écran seul.
// ============================================================
import { warteliste } from "../../lib/warteliste.js";

export const SCHADEN_WARTET_TEXT = "Kein Netz — deine Meldung liegt auf dem Telefon und geht von allein raus. Der Fuhrpark weiß noch nichts.";
export const schadenWarten = warteliste({
  vor: "josan:fuhrpark:schaden:warten:", karte: true, id: "clientRequestId",
  senden: async (e, wie = {}) => { const args = { ...e, ...(wie.nachgeholt ? { nachgeholt: true } : {}) }; delete args.kennzeichen; const { fuhrparkRepository } = await import("./repository.js"); return fuhrparkRepository.schadenMelden(args); },
});
