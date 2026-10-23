// ============================================================
//  BUGS-947 · L02 · S010-1 — UN RETOUR D'ONGLET NE RESSUSCITE PAS UNE
//  SESSION DÉJÀ EXPIRÉE.
//
//  LE FAIT. `AKTIVITAET_EREIGNISSE` (lib/sitzungsablauf.js) compte `focus` et
//  `visibilitychange` comme une présence — à juste titre : « le retour sur
//  l'onglet, voilà quelqu'un qui est là ». `SitzungsWache` y branchait
//  `merken()`, qui remet le compteur à l'instant présent sans rien demander.
//
//  Sur un téléphone, ou sur un onglet mis en sommeil par le navigateur, le
//  battement d'horloge NE TOURNE PAS pendant le gel : aucun `schlagen()` ne
//  passe, donc personne ne constate l'expiration. Au retour, l'événement
//  `focus` arrive AVANT le premier battement et remet le compteur à zéro :
//  la session que le délai avait condamnée repart pour un tour complet. Un
//  appareil de chantier posé toute la nuit et rouvert le matin retrouve donc
//  la session de la veille, grande ouverte — ce que le délai existe
//  précisément pour empêcher. (Un onglet de bureau seulement bridé continue
//  de battre environ une fois par minute : lui se déconnecte bien, et c'est
//  pourquoi le défaut ne se voyait pas au bureau.)
//
//  LA RÈGLE. Un geste de présence est d'abord LU, puis seulement honoré :
//  si la session est déjà expirée à l'instant où le geste arrive, c'est la
//  déconnexion qui part, pas le réarmement. On ne retire pas `focus` des
//  gestes de présence — un retour sur l'onglet d'une session VIVANTE est une
//  présence, et le lui refuser rendrait le délai faux dans l'autre sens.
//
//  POURQUOI DANS SON PROPRE FICHIER : ce dépôt n'a ni jsdom ni
//  testing-library, et `SitzungsWache` sort tout de suite quand `window`
//  manque. La règle laissée dans son effet serait donc INJOUABLE (même
//  leçon qu'en tête de `lib/sessionMeldungen.js`). Son voisinage naturel est
//  `lib/sitzungsablauf.js`, hors du périmètre du lot L02 : le rapport le
//  signale à la coordination.
// ============================================================
import { sitzungsLage } from "../lib/sitzungsablauf.js";

/** Ce qu'un geste de présence doit produire, à cet instant.
 *
 *  @returns `{ tun, lage }` où `tun` vaut :
 *    · `"abmelden"` — la session était DÉJÀ expirée quand le geste est
 *      arrivé (onglet gelé, appareil réveillé) : on ferme, on ne réarme pas ;
 *    · `"erneuern"` — quelqu'un est là et la session vit : le compteur
 *      repart de cet instant ;
 *    · `"nichts"`   — on ne sait pas encore (aucun geste de référence, ou
 *      une heure illisible) : règle ① de `sitzungsablauf.js`, l'appelant ne
 *      fait RIEN, et surtout ne déconnecte pas.
 *  `lage` est la lecture qui a servi, pour que l'appelant l'affiche sans la
 *  recalculer.
 */
export function praesenzGeste(letzteAktivitaet, jetzt, opt = {}) {
  const lage = sitzungsLage(letzteAktivitaet, jetzt, opt);
  if (!lage.lesbar) return { tun: "nichts", lage };
  return { tun: lage.abgelaufen ? "abmelden" : "erneuern", lage };
}
