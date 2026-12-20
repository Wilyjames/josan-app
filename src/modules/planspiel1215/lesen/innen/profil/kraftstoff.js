// PLANSPIEL-3 · 18.12.2026 — l'intérieur du profil « kraftstoff » pour la KW choisie (clé planspiel:innen_profile_1218, AUS).
//  Lecteur PUR : tout passe par kern.js#lesenProfilInnen (sources, droits, « nicht gelesen »).
import { profilLeser } from "./kern.js";

export const PROFIL = "kraftstoff";
export const SCHWERPUNKT = "Tankanfragen, Tankkarten, Verbrauch.";
export const lesenInnenKraftstoff = profilLeser(PROFIL, () => ({ schwerpunkt: SCHWERPUNKT }));
