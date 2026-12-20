// Z1 · L7 (13.12.2026, clé zwilling:grenzen_l7_1213) — une ligne de la bande dont les heures ont été MESURÉES sur le plan
// (mitStunden pose toujours `imSpiel`) et restent inconnues porte « ohne Stundenwert » : elle est rangée après les lignes
// chiffrées, par échéance puis ancienneté (effekt.js#ohneStundenOrdnung), sans heure inventée. Écran de paie : jamais.
// AUS : false partout (la bande d'hier).
import { grenzenL7An } from "./schalter.js";

export function ohneStundenwert(e, lohn = false) {
  if (lohn || !e || typeof e !== "object" || !("imSpiel" in e) || e.imSpiel != null) return false;
  return grenzenL7An();
}
