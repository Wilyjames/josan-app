// K-ROUGES-C (aud-d10-301, remarque A6) : le champ « Kosten in € » de la stratégie, lu à l'allemande (« 1.200,50 » → 1200.5).
// Texte illisible (« 12a ») ou vide → "" : comme l'ancien <input type=number>, aucune valeur lisible ne survit à une frappe
// illisible, et rien n'est inventé (jamais 0). « Auf dem Plan rechnen » lit donc "" = « pas de coût connu ».
import { zahlPunktText } from "../../../../lib/zahlEingabe.js";

export function kostenAusText(text) {
  const z = zahlPunktText(String(text ?? ""), { min: 0 });
  return z === null ? "" : z;
}
