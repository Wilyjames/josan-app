// PLAN 1222 · HAND — wer einen wartenden Schritt weitergibt : la Leitung, comme l'onglet « Abläufe » de l'app aujourd'hui (sonder.vollzugriff).
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";
import { PLANSPIEL_LEITUNG } from "../../schalter.js";
export const darfWeitergeben = (profil) => rechtOderListe1219("sonder.vollzugriff", String(profil || ""), PLANSPIEL_LEITUNG) === true;
