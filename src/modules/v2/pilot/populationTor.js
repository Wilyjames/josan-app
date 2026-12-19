// ============================================================
//  V2 · PILOT · populationTor.js (compte 2, C2-POPULATION, lot F31 ; concept 17.3 « Extension ») — le lecteur de la clé
//  maître concept:v2_population_1219 et la porte par contexte pour un hôte V2. Livrée AUS : absente, illisible, ≠ « an »
//  → `v2PopulationAn()` faux et `v2SichtbarFuerKontext(clé, kontext)` = `v2SichtbarFuer(clé, kontext.profil)` de
//  profilTor.js, exactement comme aujourd'hui. Fiche : docs/schalter/concept-v2-population-1219.md.
//  Le jour est la date de Berlin (Europe/Berlin explicitement), jamais celle du navigateur.
// ============================================================
import { readFromKarte, schalterAn } from "../../../lib/schalterKarte.js";
import { sichtbarFuerKontext, bildschirmFuer, POPULATION_SCHALTER } from "./population.js";

export const V2_POPULATION_SCHALTER = POPULATION_SCHALTER;
export const v2PopulationAn = () => { try { return schalterAn(V2_POPULATION_SCHALTER) === true; } catch { return false; } };

/** La date du jour à Berlin, « YYYY-MM-DD ». Illisible → null (aucune population ne vaut alors). */
export function berlinHeute(jetzt = new Date()) {
  try {
    const t = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(jetzt);
    return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : null;
  } catch { return null; }
}

/** L'interrupteur d'un écran V2 pour un contexte { profil, konto, baustellen, teams }, sur la carte déjà chargée. */
export function v2SichtbarFuerKontext(key, kontext, jetzt) {
  try { return sichtbarFuerKontext(key, kontext, readFromKarte(), berlinHeute(jetzt)) === true; } catch { return false; }
}
/** L'interrupteur ET le droit de l'écran : ce qu'un hôte V2 doit demander avant de rendre l'écran. */
export function v2BildschirmFuer(key, kontext, jetzt) {
  try { return bildschirmFuer(key, kontext, readFromKarte(), berlinHeute(jetzt)) === true; } catch { return false; }
}
