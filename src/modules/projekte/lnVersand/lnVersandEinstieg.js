// ============================================================
//  OF-2 (M12, 03.12) — l'entrée « LN-Versand (E-Mail) » dans les Bereiche de Projekte & Nachträge.
//  Clé ln:mail_ms_1203 AUS (défaut) : rend les listes REÇUES, mêmes références → l'écran d'hier à l'octet.
//  AN : + un Bereich « lnversand », visible pour sonder.ln_mail_senden (lnb, chefin, master).
// ============================================================
import LnVersandSchirmDirekt from "./LnVersandSchirm.jsx";   // train M3 04.12 : import direct (plus de chunk à part) — le build passait à 141 fichiers > MAX_ASSETS 140 ; la borne ne bouge pas.
import { hatRecht } from "../../../lib/rechte.js";
import { lnMailAn } from "./lnVersandDaten.js";

export const LN_VERSAND_BEREICH = Object.freeze({ id: "lnversand", icon: "doc", titel: "LN-Versand (E-Mail)",
  unter: "Absender, Empfänger, Nachricht und Zeitplan des LN-Versands.", segs: ["lnversand"] });
export const LnVersandSchirm = LnVersandSchirmDirekt;   // rendu seulement si sichtbar (clé AN + droit) ; AUS : jamais monté

/** { sichtbar, bereiche, reiter } — sous AUS ou sans droit : les objets reçus, inchangés. */
export function lnVersandEinstieg(bereiche, reiter, drole) {
  let sichtbar;
  try { sichtbar = lnMailAn() && hatRecht("sonder.ln_mail_senden", drole) === true; } catch { sichtbar = false; }
  if (!sichtbar) return { sichtbar, bereiche, reiter };
  return { sichtbar, bereiche: [...bereiche, LN_VERSAND_BEREICH], reiter: { ...reiter, lnversand: LN_VERSAND_BEREICH.titel } };
}
