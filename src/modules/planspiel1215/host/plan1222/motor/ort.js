// ============================================================
//  PLANSPIEL 1222 · MOTOR — où le moteur se pose dans la ville d'AUJOURD'HUI (règle du Chef, 22.12 : la ville reste telle
//  quelle, on l'optimise). Il s'ajoute SOUS l'intérieur du lieu (pied, host/innenPied1221.js) ; aucun lieu neuf, rien retiré.
//   · « Regler » (zw.tuerme, la tour)  : Alarmkanal, l'écart suivi, les neuf moteurs, Autopilot, passage, niveaux, 7 organes, 7 raccordements ;
//   · les 7 organes (org.*)            : le sien seulement, et ce qui le regarde (Hände : passage et niveaux…) ;
//   · « Störungen » (rk.stoerung)      : Alarmkanal, puis les perturbations sur la chaîne ;
//   · une gare (g1…g7), une condition (bed.*) : ce qui la touche ; « Die nächsten 28 Tage » : tout ce qui est en vue.
//  Clé commune planspiel:plan_konzept_1222, livrée AUS (exactement « an ») : AUS = aucun pied, rien chargé. PUR.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";

export const PLAN_KONZEPT_SCHALTER = "planspiel:plan_konzept_1222";
export function motorOrtAn(an = schalterAn) { try { return an(PLAN_KONZEPT_SCHALTER) === true; } catch { return false; } }

/** Le lieu → les blocs à montrer, dans l'ordre. */
export const MOTOR_ORTE = Object.freeze({
  "zw.tuerme": ["alarm", "kreis", "motoren", "autopilot", "durchgang", "stufen", "organe", "anschluesse"],
  "org.sinne": ["organ"], "org.voraus": ["organ", "sicht"], "org.vorschlag": ["organ", "vorschlaege"], "org.sim": ["organ"],
  "org.haende": ["organ", "autopilot", "durchgang", "stufen"], "org.gedaechtnis": ["organ"], "org.stimme": ["organ"],
  "rk.stoerung": ["alarm", "stoerungen"], "bed.gleis": ["sicht"],
});
/** Les blocs d'un lieu de la ville ; null = le moteur n'a rien à y dire. */
export function motorOrt(id) {
  const o = id == null ? "" : String(id).trim();
  if (Object.prototype.hasOwnProperty.call(MOTOR_ORTE, o)) return { ort: o, teile: MOTOR_ORTE[o] };
  return /^(g[1-7]|bed\.(person_regel|einweisung|fahrzeug|fahrt|unterkunft|material|kraftstoff|system))$/.test(o) ? { ort: o, teile: ["platz"] } : null;
}
