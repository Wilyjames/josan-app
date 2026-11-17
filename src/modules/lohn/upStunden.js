// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG — DER UP-TAG EINES TEILZEIT-MITARBEITERS IST EINSTELLBAR.
//  Entscheid des Inhabers (QCM 17.11.2026) : die Nachweise 2026 führen für Teilzeit 6 h je unproduktivem
//  Tag, « mais ça doit être réglable ». Lohn-Einstellung « up.teilzeit.stunden » (datiert, state:lohneinstellungen,
//  Schalter lohn:einstellungen). Ohne gespeicherte Version : der Standard des Rufers, wie bisher (8 h auf der
//  Baustelle). Eine am Eintrag selbst getippte Stundenzahl geht immer vor (nachweis.js). Rein.
// ============================================================
import { lohnEinstellungWert } from "../../lib/lohnEinstellungenWirkung.js";
import { istTeilzeit } from "../../lib/vertrag.js";

export const UP_TEILZEIT_SCHLUESSEL = "up.teilzeit.stunden";
export const UP_TEILZEIT_STANDARD = 8;

/** Die Stunden eines UP-Tags ohne eigene Angabe : Teilzeit → die Einstellung des Tages, sonst `standard`. */
export function upStundenStandard(ma, datum, standard) {
  if (!istTeilzeit(ma)) return standard;
  const w = lohnEinstellungWert(UP_TEILZEIT_SCHLUESSEL, datum, standard);
  return Number.isFinite(+w) && +w >= 0 && +w <= 24 ? +w : standard;
}
