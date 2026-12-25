// ============================================================
//  ZWILLING-SMART-1 · 25.12.2026 — LES BOUTONS DU REGISTRE SUR UNE LIGNE DE LA LISTE (clé zwilling:loest_alles_1224 ; ordre du Chef, 24.12., 23:08 : « un appui le règle, avec des alternatives »).
//  La pièce est components/loesen/Loesungen.jsx (les mêmes boutons que chez Wily et dans la ville). Ici seulement : quand une ligne en a, et où ils se posent.
//   · la ligne : le bouton principal, à la place de « Öffnen » ; toucher la ligne ouvre toujours la feuille, avec tous les chemins et l'ancien bouton ;
//   · rien que « Aufgabe an … » : la ligne garde son bouton d'hier (il mène au vrai geste), la feuille montre la tâche à côté ; sauf quand seule l'Einsatzleitung décide : l'écran d'hier ne le permet plus, la tâche est alors le vrai geste ;
//   · une ligne dont les choses ne sont pas retrouvées exactement (dingVon.js) : comme hier. L'app du Mitarbeiter : comme hier.
// ============================================================
import { dingVon } from "../../../components/loesen/dingVon.js";
import { loestAn } from "../../../components/loesen/schalter.js";
import { dossierGelistet } from "../../../lib/zwilling/dossierSpeicher1225.js";
import { memJetzt } from "../../../components/loesen/speicher.js";
import { werJetzt } from "../../../lib/zwilling/loesen/ausfuehren.js";
import { loesungenFuer, planAufgabe } from "../../../lib/zwilling/loesen/register.js";

/** « Aufgabe an … », « In meine Aufgaben » (u-aufgabe.js, <domaine>-aufgabe) : une tâche sans plus. « Beim Kunden nachfassen » est un geste du métier, même s'il passe par une tâche. */
const NUR_AUFGABE = /(?:^|-)aufgabe(?:-|$)/;
let mem = null, bis = 0;
/** Une seule vue de la mémoire pour toutes les lignes d'un même dessin. */
const memKurz = () => { const t = Date.now(); if (!mem || t > bis) { mem = memJetzt(); bis = t + 1000; } return mem; };
/** `e.sache` ({ ursache, dinge }) : la ligne dit elle-même sa chose (le mois de paie). Une ou plusieurs lignes de la même cause → null | { ursache, dinge, eigen, erste } ; `eigen` : un vrai geste, pas seulement une tâche ; `erste` : la solution du bouton principal. Une seule ligne introuvable : null, le bouton n'agirait pas sur tout ce qui est écrit. */
export function loesenVon(eintraege, wer = werJetzt()) {
  if (!loestAn() || !wer.drole || wer.drole === "mitarbeiter") return null;
  const l = eintraege.map((e) => (e.entscheidet ? null : e.sache || dingVon(e, memKurz()))); if (!l.length || l.some((x) => !x || x.ursache !== l[0].ursache)) return null;
  const dinge = [...new Map(l.flatMap((x) => x.dinge).map((d) => [d.id, d])).values()], da = loesungenFuer(l[0].ursache, dinge, wer); if (!da.length) return null;
  dossierGelistet(l[0].ursache, dinge, wer);   // was in ihrer Liste steht, geht auch als Dossier auf
  return { ursache: l[0].ursache, dinge, eigen: !NUR_AUFGABE.test(da[0].loesung.id) || planAufgabe(l[0].ursache, dinge, wer), erste: da[0].loesung.id };
}
/** Un sujet (« Nach Thema ») et toutes ses lignes : seulement si elles sont exactement les siennes, pour qu'un appui règle tout ce que son nombre dit. */
export function loesenGruppe(g, eintraege, wer = werJetzt()) {
  const soll = new Set((g.ids || []).map(String)), l = eintraege.filter((e) => (e.ids || []).some((x) => soll.has(String(x)))), da = new Set(l.flatMap((e) => (e.ids || []).map(String)));
  const r = soll.size && da.size === soll.size && [...soll].every((x) => da.has(x)) ? loesenVon(l, wer) : null;
  return r && r.dinge.length === g.anzahl ? r : null;   // « 73 fehlende Rechnungen » in 13 Bündeln : der Knopf würde « 13 » sagen ; eine Zahl überall, sonst keiner
}
