// FIX-TANK 08.11 (n°8) : les règles de la feuille palette du Beleg (TankBlattBeleg.jsx), sans composant (fast refresh).
import { tt } from "../../i18n.js";
import { belegEinreichbar } from "../kraftstoff/logic.js";
import { belegTeilannahmeAn, teilOffen } from "../kraftstoff/belegTeilannahme.js"; import { hatTeile, mehrereBelegeAn } from "../kraftstoff/mehrereBelege.js";   // M3 28.11 (AUS : rien)

/** Quelle porte la feuille ouvre-t-elle ? « einreichen » (Beleg manquant), « nachreichen » (n°249), sinon null. */
export function belegModus(a) {
  if (!a || !a.transaktion) return null;
  if (belegEinreichbar(a)) return "einreichen";   // HOTFIX 11.11 : aussi avant la Schicht (plein la veille), voir belegEinreichbar
  if (a.beleg && a.beleg.status === "eingereicht") return hatTeile(a.beleg) && !mehrereBelegeAn() ? null : "nachreichen";   // M9 (01.12) kraftstoff-mehrere-belege : Beleg à Teile, clé AUS → aucun Teil neuf
  if (a.beleg && belegTeilannahmeAn() && teilOffen(a.beleg)) return "nachreichen";   // M3 28.11 : le reste ouvert d'une Teilannahme (kraftstoff:beleg_teilannahme_1128)
  return null;
}

/** Les Schichten que la Tankfüllung a servies (même règle que BelegUpload). */
export function belegOptionen(a) {
  const mit = Array.isArray(a.baustellen) ? a.baustellen.filter((b) => b.schichtId) : [];
  if (mit.length) return mit;
  return a.schichtId ? [{ schichtId: a.schichtId, baustelle: (a.schichtInfo && a.schichtInfo.baustelle) || tt("Schicht") }] : [];
}

/** PARCOURS 003 F2 — une saisie refusée par ZahlFeld (Betrag ou km-Stand : « 🚗 », « -3 », « 25,555 ») ferme l'envoi : le champ
 *  garde chez le parent la dernière valeur VALIDE, qui partirait à la place de ce que la personne voit. "" = rien de refusé. */
export function belegZahlGrund(ungueltig) {
  const u = ungueltig || {};
  return u.betrag || u.km ? "Keine gültige Zahl (z. B. 7,5 oder 1.234,56)" : "";
}
