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

export function stufeFehler(s, e) {
  if (s === 1) {
    const m = motivFehler(e);
    if (m) return tt(m);
  }
  return schrittFehler(s, e);
}
