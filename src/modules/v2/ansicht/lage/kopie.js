// V2 · LAGE COMPLÈTE · kopie.js — la copie de référence (concept 17.2, inventée) avec ses segments, et son instant de
// lecture fixe (lundi 14.12.2026, 18:00 Berlin : les deux Einsätze de 22 Uhr sont « à venir »). Simulation = la même copie
// avec la Verstärkung fictive Y. PUR.
import { dossier172, eingabe } from "../tranche172.js";
import { berlinMinuten } from "../../kern/index.js";

export const KOPIE_JETZT = berlinMinuten("2026-12-14", "18:00");
export const KOPIE_STAND = "Mo 14.12.2026, 18:00";

function mitSegment(d) {
  const segs = Object.fromEntries(eingabe(d.szenario).bedarfe.map((b) => [b.engagementId, b.segment]));
  return d.bedarf.map((b) => ({ ...d.verdikte[b.id], tag: d.tag, team: b.team, segment: segs[b.id] ? { ...segs[b.id] } : null }));
}
export const kopieVerdikte = () => mitSegment(dossier172());
export const simulationVerdikte = () => mitSegment(dossier172({ mitY: true }));
