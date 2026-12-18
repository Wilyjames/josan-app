// V2 · C2-PERF (compte 2, lot 28, concept 16.4) — la clé `concept:v2_perf_1219`, livrée AUS (Empfehlung: an).
// AN → szenario/gesamt.js demande au moteur personnel la recherche accélérée (`schnell` : personal/suchenSchnell.js et les affectations rangées par personne) :
// même parcours, même résultat à l'octet, moins de temps par nœud. Lecteur pur de la carte (lib/schalterKarte.js, aucun
// import). Sans carte, carte illisible, toute autre valeur que « an » : éteinte → `suchen` d'avant. Fiche : docs/schalter/concept-v2-perf-1219.md.
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_PERF_SCHALTER = "concept:v2_perf_1219";
export function v2PerfAn() {
  try { return schalterAn(V2_PERF_SCHALTER) === true; } catch { return false; }
}
