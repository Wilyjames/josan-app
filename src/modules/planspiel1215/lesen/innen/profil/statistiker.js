// PLANSPIEL-3 · 18.12.2026 — l'intérieur du profil « statistiker » pour la KW choisie (clé planspiel:innen_profile_1218, AUS).
//  Lecteur PUR : tout passe par kern.js#lesenProfilInnen (sources, droits, « nicht gelesen »).
import { profilLeser } from "./kern.js";

export const PROFIL = "statistiker";
export const SCHWERPUNKT = "Liest Zahlen und Auswertungen.";
export const lesenInnenStatistiker = profilLeser(PROFIL, () => ({ schwerpunkt: SCHWERPUNKT }));
