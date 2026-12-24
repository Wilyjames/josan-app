// 24.12.2026 — UN JOUR PASSÉ N'A PLUS BESOIN DE RIEN. Un mercredi, « kein Bett » et « Fahrt passt nicht mehr » disaient encore lundi : personne n'y peut plus rien.
// Seule la semaine EN COURS se coupe à aujourd'hui ; une semaine passée ou à venir, ouverte à l'écran, se lit en entier comme hier. PUR.
import { berlinTag, dayDate } from "./dates.js";

/** Le jour à partir duquel cette semaine se juge (« JJJJ-MM-TT ») ; "" : toute la semaine. `heute` : JJJJ-MM-TT, sans lui le jour de Berlin. */
export function wocheAbHeute(monday, heute = berlinTag(new Date())) {
  const von = dayDate(monday, 0), bis = dayDate(monday, 6); if (!von || !bis || !heute) return "";
  return heute > berlinTag(von) && heute <= berlinTag(bis) ? heute : "";
}
