// A1 (23.12.2026) — « 49 bestätigt », « 53 geplant » : les deux nombres de la semaine, calculés au MÊME endroit
// pour la Tagesübersicht et la Wochenbilanz. `ausser(e)` : absence accordée ou Schicht refusée, comptée dans aucun des deux.
import { weekEinsaetze, geplanteSchicht } from "./woche.js";

export function schichtZahlen(week, ausser = null) {
  const g = week ? weekEinsaetze(week).filter((e) => geplanteSchicht(e) && !(ausser && ausser(e))) : [];
  const b = g.filter((e) => e.wirk && e.wirk.zaehlt), netto = (l) => l.reduce((s, e) => s + e.net, 0);
  return { geplant: g.length, bestaetigt: b.length, nettoGeplant: netto(g), nettoBestaetigt: netto(b) };
}
