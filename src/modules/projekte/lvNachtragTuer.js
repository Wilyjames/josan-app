// m1/ba-04-chantier-1111 (11.11.2026) — revue rev-projekte F3 (majeure, argent).
//
// « Nachtrag beantragen » d'un Los en alarme posait un SECOND Nachtrag pour le
// même Los dès que le premier avait plus de 10 s (le dédoublonnage du
// repository ne couvre que le double clic) : l'alarme reste allumée tant que
// le premier n'est pas genehmigt, le bouton aussi — un second clic, ou un
// collègue, doublait la Menge-NT (42 au lieu de 21) vers le client.
// Règle : tant qu'un Nachtrag `lv:<losId>` du projet est erfasst, en Prüfung
// ou eingereicht, on n'en pose pas d'autre ; on le dit, avec son numéro.
// Abgelehnt / storniert / abgerechnet : une nouvelle demande est un acte neuf.
import { sGet } from "../../lib/storage.js";
import { NACHTRAG_KEY } from "./logic.js";

export const LV_NACHTRAG_LAEUFT = ["erfasst", "pruefung", "eingereicht"];

/** Le Nachtrag encore en cours pour ce Los (ou null) — dans la liste donnée. */
export function laufenderLosNachtrag(nachtraege, projektId, losId) {
  return (Array.isArray(nachtraege) ? nachtraege : []).find((n) => n && n.projektId === projektId
    && n.ref === `lv:${losId}` && LV_NACHTRAG_LAEUFT.includes(n.status)) || null;
}

/** Relit le magasin au moment du geste (un collègue a pu poser le sien). */
export async function laufenderLosNachtragFrisch(projektId, losId) {
  return laufenderLosNachtrag(await sGet(NACHTRAG_KEY, []), projektId, losId);
}
