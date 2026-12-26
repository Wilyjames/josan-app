// Z4 (26.12.2026, clé smart:radar_1226) — « Öffnen » du Compliance-Radar : le dossier de CETTE Baustelle, pas la liste des Projekte. Chargé au clic seulement.
import { phaseCOeffnen } from "../../lib/phasec.js";
import { heuteIso } from "../../lib/dates.js";
import { auditProbeListe } from "./auditProbeListe.js";

/** `z.akteVon` : { id, name } de la mesure (radarZiel). → true : le dossier est ouvert ; false : aucun Kasten du plan ne porte ce nom, l'appelant fait comme hier. */
export function akteTuer(z, weeks, oeffnen = phaseCOeffnen) {
  const a = z && z.akteVon; if (!a) return false;
  const g = auditProbeListe({ proben: [{ ziel_id: a.id, bezeichnung: a.name }], weeks, heute: heuteIso() }).gemessen[0];
  if (!g || !g.akte) return false;
  const r = oeffnen({ schirm: "akte", baustelleKey: g.akte });
  return !(r && r.refus);
}
