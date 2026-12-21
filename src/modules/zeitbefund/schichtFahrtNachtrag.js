// T41 · P1 P19 (= P3 P46) — l'interrupteur des deux corrections D1 du domaine Schicht (source l4c-d1) :
//  ① un état de trajet (unterwegs / vorort / feierabend) n'est plus pris pour une présence (adapter.js) ;
//  ② le même Nachtrag d'Abrechnung, rejoué à l'identique, ne pose plus un second décompte (repository.js).
// read_from["zeit:schicht_fahrt_nachtrag"], AUS par défaut : AUS, tout reste comme aujourd'hui.
import { schalterAn } from "../../lib/schalterKarte.js";   // 15.11.2026 · VERLAUF n°4 (t40-regel-graph-rein) : le drapeau se lit par le LECTEUR PUR de src/lib/schalterKarte.js, posé par backendFlag.js (readFromKarte) — mêmes valeurs, même contrat (carte[clé] === "an"), plus aucun chemin statique vers le magasin depuis le graphe de la règle. Comme P76. Ligne REMPLACÉE : le compte de lignes ne bouge pas.

export const SCHICHT_FAHRT_NACHTRAG_SCHALTER = "zeit:schicht_fahrt_nachtrag";
export function schichtFahrtNachtragAn() {
  try { return schalterAn(SCHICHT_FAHRT_NACHTRAG_SCHALTER) === true; } catch { return false; }
}
