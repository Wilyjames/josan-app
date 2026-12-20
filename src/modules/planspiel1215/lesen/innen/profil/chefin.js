// PLANSPIEL-3 · 18.12.2026 — l'intérieur du profil « chefin » pour la KW choisie (clé planspiel:innen_profile_1218, AUS).
//  Lecteur PUR : tout passe par kern.js#lesenProfilInnen (sources, droits, « nicht gelesen »).
import { profilLeser } from "./kern.js";

export const PROFIL = "chefin";
export const SCHWERPUNKT = "Führt das Unternehmen: sieht alles, entscheidet, gibt frei.";
export const lesenInnenChefin = profilLeser(PROFIL, () => ({ schwerpunkt: SCHWERPUNKT }));
