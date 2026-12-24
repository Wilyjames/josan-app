// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LES DROITS ARRIVENT PARFOIS APRÈS L'ÉCRAN. « Start » est la première page de l'app : elle se pose
//  avant que la personne (lib/verlauf.js) et la table des droits (lib/rechteSpeicher.js) soient lues. Un droit jugé une seule fois, au premier
//  dessin, restait alors « non » toute la séance (vu au téléphone : la porte « Planspiel » manquait). Aucun droit n'est jugé ici : ce sont les
//  portes de l'app, demandées de nouveau quand elles ont changé.
// ============================================================
import { useSyncExternalStore } from "react";
import { planspielRechteAn, simulierenDarf } from "../../../lib/planspielRecht1223.js";
import { standardRollen } from "../../../lib/rechteKatalog.js";
import { rechteAbonnieren, rechteGeladen, rechteStand } from "../../../lib/rechteSpeicher.js";
import { aufAkteur, verlaufAkteur } from "../../../lib/verlauf.js";
import { stadtZeigen } from "../../planspielFassung/josan/oeffnen.js";

/** Qui l'appelle se redessine quand la personne ou ses droits arrivent, et quand la Leitung les change. */
export function useRechtStand() {
  useSyncExternalStore(aufAkteur, verlaufAkteur, verlaufAkteur);
  return useSyncExternalStore(rechteAbonnieren, rechteStand, rechteStand);
}

const gelesen = () => rechteGeladen() && !!(verlaufAkteur() || {}).drole;
/** « Planspiel » (le droit planspiel.simulieren ; sa clé éteinte : la règle d'hier, qui voit le bouton de la ville) : true, false — ou null tant que la
 *  personne ou ses droits ne sont pas lus, et seulement pour un profil qui l'a d'habitude (lib/rechteKatalog.js) : sa place est gardée, muette. PUR. */
export function planspielDarf(profil) {
  if (!profil) return false;
  try {
    if (simulierenDarf(stadtZeigen(profil)) === true) return true;
    return !gelesen() && planspielRechteAn() && (standardRollen("planspiel.simulieren") || []).includes(profil) ? null : false;
  } catch { return false; }
}
