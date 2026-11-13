// ============================================================
//  37 (13.11.2026) · M1.ba-21 — UN SEUL JUGE DE LA PIÈCE (bus …tid4, verdict A …2zfy).
//  Mesure sur la prod ee18deeb2c : deux juges vivent encore côte à côte.
//   · `stueckGanzFehlerEinheit` (materialName.js), qui tient les cinq portes
//     (Ausgabe, Rückgabe, Transfer, Verlust, Verbrauch) et l'écran : Stück seul,
//     mais toutes ses formes (Stck, pcs, Stücke…) ;
//   · `mengeGanzFehler` (logic.js), qui tient la correction de stock
//     (bestandStreng.js) : Stück, Paar, Satz, Set, mais par `normEinheit`, qui ne
//     connaît pas Stck, pcs ni Stücke.
//  Ils se contredisent sur 7 unités sur 11 : une demi-paire sort par la porte,
//  une demi-« Stck » entre par la correction de stock.
//  Sous l'interrupteur, un seul juge : la table des familles, avec Paar et
//  Set/Satz. Le reste d'une ancienne demi-pièce se rend toujours (stueckRestFehler).
//  INTERRUPTEUR : read_from["material:stueck_familien"] = "an".
//  STANDARD AUS = l'app d'aujourd'hui à l'identique.
//  docs/schalter/material-stueck-familien.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { stueckFamilienSchalterSetzen } from "./materialName.js";

export const STUECK_FAMILIEN_SCHALTER = "material:stueck_familien";

/** L'interrupteur est-il allumé ? Toute erreur de lecture vaut ÉTEINT. */
export function stueckJugeAn() {
  try { return schalterAn(STUECK_FAMILIEN_SCHALTER) === true; } catch { return false; }
}

stueckFamilienSchalterSetzen(stueckJugeAn);
