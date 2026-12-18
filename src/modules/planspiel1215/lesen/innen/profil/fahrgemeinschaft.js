// PLANSPIEL-3 · 18.12.2026 — l'intérieur du profil « fahrgemeinschaft » pour la KW choisie (clé planspiel:innen_profile_1218, AUS).
//  Lecteur PUR : tout passe par kern.js#lesenProfilInnen (sources, droits, « nicht gelesen »).
import { profilLeser } from "./kern.js";

export const PROFIL = "fahrgemeinschaft";
export const SCHWERPUNKT = "Fahrgemeinschaften und Fahrten.";
export const lesenInnenFahrgemeinschaft = profilLeser(PROFIL, () => ({ schwerpunkt: SCHWERPUNKT }));
