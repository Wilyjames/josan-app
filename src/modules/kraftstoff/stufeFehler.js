// ============================================================
//  L'ÉTAPE ① DE LA KRAFTSTOFF-ANFRAGE JUGE AUSSI LE MOTIF : la même porte que le magasin.
//
//  WORTLAUT 473, LOT H2 (08.10.2026), mesuré au navigateur (recette kfa-r2) : la règle générale
//  de l'étape ① (« Besonderheit: Grund ist Pflicht ») passait AVANT celle du motif, si bien que
//  « Sonstiges » laissé vide ne disait jamais SA phrase (« Sonstiges: ein Wort zum Grund ist
//  Pflicht »). Le motif de la liste fermée parle d'abord ; la règle générale reste pour une
//  demande sans motif. Fichier à part : un composant React n'exporte que des composants.
// ============================================================
import { tt } from "../../i18n.js";
import { schrittFehler } from "./logic.js";
import { motivFehler } from "./verbrauchSchaetzung.js";
import { startAbweichungFehler } from "./startAbweichung.js";
import { motivPflichtFehler } from "./motivPflicht.js";   // gs0-d1 (12.11.2026) : l'écran dit le refus de la porte dès l'étape ①

export function stufeFehler(s, e, wohnadresse = "") {
  if (s === 1) {
    const m = motivFehler(e);
    if (m) return tt(m);
    const p = motivPflichtFehler(e);
    if (p) return tt(p);
  }
  const f = schrittFehler(s, e);
  if (f || s !== 2) return f;
  const a = startAbweichungFehler(e, wohnadresse);   // HOTFIX 10.12 : départ ≠ Wohnadresse → Unterkunft | Sonstiges + Grund
  return a ? tt(a) : null;
}
