// ============================================================
//  Z3 26.12.2026 (netz:nicht_warten_1226) — ÉCRIRE DANS LE SAKRA-KANAL SANS RÉSEAU. La porte (sakraTuer1226.js) répondait « Senden fehlgeschlagen » au bout de
//  30 s dans un tunnel, champ bloqué ; l'app fermée pendant ce temps, le message n'était nulle part. Ici la liste d'attente des autres fils de Team
//  (lib/warteliste.js) : gardé d'abord, puis envoyé ; le serveur reconnaît la clé (`ruf`) et n'écrit jamais deux fois.
//  Une pièce a déjà sa propre file (lib/files.js) : on ne garde que son id. AUS : l'envoi d'hier.
// ============================================================
import { warteliste } from "../../lib/warteliste.js";
import { schalterWertGemerkt } from "../../lib/schalterKarte.js";

export const sakraWartenAn = () => { try { return schalterWertGemerkt("netz:nicht_warten_1226") === "an"; } catch { return false; } };
export const sakraWarten = warteliste({
  vor: "josan:ln:sakra:warten:", takt: true,
  senden: async (e) => { const { sakraSchreiben } = await import("./sakraTuer1226.js"); return sakraSchreiben({ text: e.text, dateien: e.dateien || [], ruf: e.id }); },
});
