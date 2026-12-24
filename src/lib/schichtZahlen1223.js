// A1 (23.12.2026) — « 49 bestätigt », « 53 geplant » : les deux nombres de la semaine, calculés au MÊME endroit
// pour la Tagesübersicht et la Wochenbilanz. `ausser(e)` : absence accordée ou Schicht refusée, comptée dans aucun des deux.
import { weekEinsaetze, geplanteSchicht } from "./woche.js";

export function schichtZahlen(week, ausser = null, abgesagt = null) {   // 24.12 : `abgesagt(e)` = nach dem Ja abgesagt, weiter geplant, nicht mehr bestätigt (wie die Bilanz im Wochenplan)
  const g = week ? weekEinsaetze(week).filter((e) => geplanteSchicht(e) && !(ausser && ausser(e))) : [];
  const b = g.filter((e) => e.wirk && e.wirk.zaehlt && !(abgesagt && abgesagt(e))), netto = (l) => l.reduce((s, e) => s + e.net, 0);
  return { geplant: g.length, bestaetigt: b.length, nettoGeplant: netto(g), nettoBestaetigt: netto(b) };
}

/** La ligne « Kosten » du Wochenplan : les heures « geplant » des deux autres écrans, et à part celles qui tombent (absent,
 *  refusé, Ausfall). `alle` : les Schichten que l'estimation du Lohn additionne. geplant + ausfall = leur total. */
export function wochenStunden(week, alle, ausser = null) {
  const g = new Set((week ? weekEinsaetze(week) : []).filter((e) => geplanteSchicht(e) && !(ausser && ausser(e))).map((e) => e.id));
  let geplant = 0, ausfall = 0;
  for (const e of alle || []) { if (g.has(e.id)) geplant += e.net; else ausfall += e.net; }
  return { geplant, ausfall };
}
