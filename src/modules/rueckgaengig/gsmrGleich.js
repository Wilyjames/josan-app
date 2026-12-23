// A1-WOCHENPLAN · 23.12.2026 — « RÜCKGÄNGIG » ET LA LIGNE « GSM-R » QUE L'APP POSE ELLE-MÊME.
//
// Quand un geste change les Sakra d'un jour, l'app rapproche aussitôt le matériel (useSakraGsmrAbgleich, clé
// plan:sakra_gsmr_auto_1203). « Rückgängig » comparait le Kasten à ce que le GESTE avait écrit : il prenait cette
// ligne pour la saisie d'un collègue et refusait. Ici, pur : le Kasten tel que l'app le laisse après le geste, avec
// la MÊME règle et pour les MÊMES jours que le rapprochement. Tout autre écart reste un vrai changement, donc un refus.
import { sakraGsmrAutoAn, sakraBild, gsmrAutoAbgleich } from "../../lib/sakraGsmr.js";
import { packWeek } from "../../lib/woche.js";
import { geaenderteTage } from "../../hooks/useSakraGsmrAbgleich.js";

/** La forme STOCKÉE d'un Kasten, pour comparer deux états. Sans `stand` (qui a touché la Schicht en dernier, et quand) :
 *  le rapprochement pose cette marque lui aussi, et une date n'est pas un contenu. Le reste compte en entier. */
export function kastenForm(w, block) {
  const days = ((block && block.days) || []).map((D) => (D && D.stand ? { ...D, stand: null } : D));
  return JSON.stringify(packWeek({ tag: w.tag, monday: w.monday, blocks: [{ ...block, days }] }).blocks[0]);
}

export function nachGsmrAbgleich(vorher, nachher, artikel = []) {
  if (!nachher || !sakraGsmrAutoAn()) return nachher;
  const bild = (b) => sakraBild({ blocks: [b] });
  return geaenderteTage(bild(vorher), bild(nachher))
    .reduce((b, [, d]) => ({ ...b, mat: gsmrAutoAbgleich(b, d, { artikel }) }), nachher);
}
