// ============================================================
//  PLANSPIEL 1222 · K7 VILLE-AUTOPILOT — la clé et les lieux. PUR.
//  Clé planspiel:ville_autopilot_1222, livrée AUS (exactement « an ») : AUS = aucun pied, rien chargé, la ville d'hier.
//  Lieux : les huit bâtiments « Autopilot · … » de la ville (ap.*), chacun avec les siens ; les Hände, la tour (Regler),
//  la Selbstständigkeit, la gare des Hebel et le moteur du Netz : ensemble.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { SELBST_BEREICHE } from "../../../../zwillingRegler/selbst/selbst.js";
import { BEREICH } from "../../../../v2/autonomie/zulaessigkeit.js";

export const VILLE_AUTOPILOT_SCHALTER = "planspiel:ville_autopilot_1222";
export function villeAutopilotAn(an = schalterAn) { try { return an(VILLE_AUTOPILOT_SCHALTER) === true; } catch { return false; } }

/** Les deux dessins (la rue des autopilotes, l'escalier des niveaux) : clé à part, livrée AUS ; ils attendent l'accord du Chef sur l'image.
 *  AUS : pas de rue ; les cinq niveaux en boutons plats, comme les quatre nombres, avec la même explication. */
export const VILLE_AUTOPILOT_BILD_SCHALTER = "planspiel:ville_autopilot_bild_1222";
export function villeAutopilotBildAn(an = schalterAn) { try { return an(VILLE_AUTOPILOT_BILD_SCHALTER) === true; } catch { return false; } }

const ALLE = Object.freeze(["org.haende", "zw.tuerme", "regler.autonomie", "ring.stell"]);
/** Le lieu → { ort, bereich (null = tous), titel, eigen (le bâtiment est celui de l'Autopilot) } ; null = pas un lieu d'ici. */
export function autopilotOrt(id) {
  const o = id == null ? "" : String(id).trim();
  if (ALLE.includes(o)) return { ort: o, bereich: null, titel: "Alle Autopiloten", eigen: false };
  if (o === "netz.motor") return { ort: o, bereich: "ablaeufe", titel: "Autopilot Netz", eigen: false };
  const m = /^ap\.([a-z]+)$/.exec(o), b = m && Object.prototype.hasOwnProperty.call(BEREICH, m[1]) ? BEREICH[m[1]] : null;
  return b ? { ort: o, bereich: b, titel: `Autopilot ${m[1] === "netz" ? "Netz" : SELBST_BEREICHE[b]}`, eigen: true } : null;
}
