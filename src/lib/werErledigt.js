// C2-ROLLEN16 · 23.12.2026 — ein Schritt, dessen Bildschirm nicht im Menü dieses Profils ist: statt eines Knopfes, der abgelehnt wird,
//  steht da, wer ihn erledigt. Der Name kommt aus der Regel selbst (`besitzer`), nicht aus einer zweiten Liste.
import { regelVon } from "./entscheidungen.js";
import { DROLE_LABEL } from "./roles.js";
import { tt } from "../i18n.js";

export function werErledigt(regel) {
  const r = regelVon(regel), b = r && r.besitzer;
  return b && DROLE_LABEL[b] ? `${tt("Zuständig")}: ${tt(DROLE_LABEL[b])}` : tt("Nicht in deinem Menü");
}
