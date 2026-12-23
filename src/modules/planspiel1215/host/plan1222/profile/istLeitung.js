// Z4 · 23.12.2026 — sorti de quellen1222.js tel quel : la liste de chaque profil (zwillingNeu/kern/liste.js) ne prend que cette question ;
// prise là-bas, elle faisait descendre tout le Planspiel des profils sur le téléphone du Mitarbeiter.
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";
import { PLANSPIEL_LEITUNG } from "../../schalter.js";

export const istLeitung = (profil) => { try { return rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) === true; } catch { return false; } };
