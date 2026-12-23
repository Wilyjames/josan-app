// P1-PROJEKTE (23.12.2026) — UNE PARTIE DES HEURES SANS PRIX. `budgetStand` comptait ces heures (`ohnePreisStunden`) sans que
// personne ne les montre : « Verbraucht » et « Rest » se lisaient comme complets. Aucune heure chiffrée : c'est `ohnePreis`, déjà dit.
import { tt } from "../../i18n.js";
import { mengeDe } from "./trackerDaten.js";
/** La phrase, ou null (tout a un prix, ou rien n'en a). */
export function preisLueckeText(stand) {
  const h = +((stand && stand.ohnePreisStunden) || 0);
  if (!(h > 0) || stand.ohnePreis) return null;
  return `${mengeDe(h, 2)} ${tt("Std. ohne Preis — der Verbrauch laut Plan ist unvollständig")}`;
}
