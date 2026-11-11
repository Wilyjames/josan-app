// ============================================================
//  V-12 (vidéo MA, 11.11) — LE DÉPART PROPOSÉ PAR LE PROFIL.
//  « Depot Nord, Halle 2 » était pré-rempli, puis refusé par la même fiche
//  (« Startadresse muss genau sein ») : une impasse tendue par l'app. On ne
//  propose plus que ce que le juge de la fiche (`adresseGenau`) accepte ;
//  sinon le champ reste vide et l'indice de l'étape dit quoi saisir.
// ============================================================
import { clean } from "../../lib/format.js";
import { adresseGenau } from "./logic.js";

/** L'adresse de départ à pré-remplir pour ce profil, ou "". */
export function startVorschlag(me) {
  const s = clean(me && me.start);
  return s && adresseGenau(s) ? s : "";
}
