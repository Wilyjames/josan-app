// REV-LN 1111 · P072-1 / P072-D2 — le jugement de la PORTE, rendu AVANT le
// geste (avant un fichier écrit, avant une boîte qui fait saisir un Grund).
// C'est la même règle que la porte du repository (`torWache` : darfSchreiben
// sur la matrice, surcharge stammdaten comprise, trace « zugriff_verweigert »),
// jouée une fois : la porte n'est alors pas appelée. Rend le texte du refus
// ou null. Les hooks n'appellent pas `torWache` eux-mêmes (banc lauf4/d2).
import { torWache } from "../../lib/torwache.js";

export function vorabUrteil(bereich, porte) {
  return torWache(bereich)(porte);
}
