// ============================================================
//  PLANSPIEL-FASSUNG — QUI AGIT DANS LA NOUVELLE PAGE (23.12.2026). À part de fassungRecht1223.js (qui l'OUVRE) : juger un droit tire toute la
//  table des droits, règle des comptes de paie comprise ; un écran qui demande seulement « ce profil a-t-il la page ? » ne la charge pas.
// ============================================================
import { darfPlanspiel } from "../../planspielFassung/rechte/planspielRechte.js";
import { PLANSPIEL_LEITUNG } from "./schalter.js";

/** RECHTE-PLANSPIEL-1223.md, étape 2 — tous les profils ouverts LISENT la page ; agir demande le droit du serveur (planspielFassung/rechte/planspielRechte.js : la table
 *  vivante, la table du Chef tant que le serveur ne connaît pas ces droits). Dans « Einstellen », chaque réglage « tief » demande en plus planspiel.tief. */
export const HANDELN = Object.freeze({
  geste: (p) => darfPlanspiel("simulieren", p),       // « In der App übernehmen »
  antwort: (p) => darfPlanspiel("simulieren", p),     // Ja, Nein, Einspruch
  regeln: (p) => darfPlanspiel("einstellen", p),      // « Einstellen »
  stopp: (p) => PLANSPIEL_LEITUNG.includes(p),        // le vrai Stopp : comme avant l'ouverture aux 13 (seule la Leitung avait la page)
});
/** Ce profil peut-il passer cette porte ? Profil ou porte inconnus : non. */
export function darfHandeln(profil, tor) { return Object.hasOwn(HANDELN, tor) && HANDELN[tor](profil) === true; }
/** L'oreille reste là pour qui lit la page : une page qui envoie sans droit reçoit un refus clair, et une feuille ouverte se ferme avec sa phrase quand le droit tombe. */
export const liestPlanspiel = (profil) => darfPlanspiel("lesen", profil);
