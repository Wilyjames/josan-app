// ============================================================
//  ZWILLING-SMART-1 · 25.12.2026 — LES BOUTONS DU REGISTRE SUR UNE LIGNE DE LA LISTE (clé zwilling:loest_alles_1224 ; ordre du Chef, 24.12., 23:08 : « un appui le règle, avec des alternatives »).
//  La pièce est components/loesen/Loesungen.jsx (les mêmes boutons que chez Wily et dans la ville). Ici seulement : quand une ligne en a, et où ils se posent.
//   · la ligne : le bouton principal, à la place de « Öffnen » ; toucher la ligne ouvre toujours la feuille, avec tous les chemins et l'ancien bouton ;
//   · rien que « Aufgabe an … » : la ligne garde son bouton d'hier (il mène au vrai geste), la feuille montre la tâche à côté ;
//   · une ligne dont les choses ne sont pas retrouvées exactement (dingVon.js) : comme hier. L'app du Mitarbeiter : comme hier.
// ============================================================
import { dingVon } from "../../../components/loesen/dingVon.js";
import { loestAn } from "../../../components/loesen/schalter.js";
import { memJetzt } from "../../../components/loesen/speicher.js";
import { werJetzt } from "../../../lib/zwilling/loesen/ausfuehren.js";
import { loesungenFuer } from "../../../lib/zwilling/loesen/register.js";

let mem = null, bis = 0;
/** Une seule vue de la mémoire pour toutes les lignes d'un même dessin. */
const memKurz = () => { const t = Date.now(); if (!mem || t > bis) { mem = memJetzt(); bis = t + 1000; } return mem; };
/** Une ou plusieurs lignes de la même cause → null | { ursache, dinge, eigen } ; `eigen` : un vrai geste, pas seulement une tâche. Une seule ligne introuvable : null, le bouton n'agirait pas sur tout ce qui est écrit. */
export function loesenVon(eintraege, wer = werJetzt()) {
  if (!loestAn() || !wer.drole || wer.drole === "mitarbeiter") return null;
  const l = eintraege.map((e) => (e.entscheidet ? null : dingVon(e, memKurz()))); if (!l.length || l.some((x) => !x || x.ursache !== l[0].ursache)) return null;
  const dinge = [...new Map(l.flatMap((x) => x.dinge).map((d) => [d.id, d])).values()], da = loesungenFuer(l[0].ursache, dinge, wer); if (!da.length) return null;
  return { ursache: l[0].ursache, dinge, eigen: da.some((x) => !x.loesung.aufgabe) && !da[0].loesung.aufgabe };
}
