// PLANSPIEL-3 · 18.12.2026 — l'intérieur du profil « unterkunft » pour la KW choisie (clé planspiel:innen_profile_1218, AUS).
//  Lecteur PUR : tout passe par kern.js#lesenProfilInnen (sources, droits, « nicht gelesen »).
import { profilLeser } from "./kern.js";

export const PROFIL = "unterkunft";
export const SCHWERPUNKT = "Unterkünfte buchen und belegen.";
export const lesenInnenUnterkunft = profilLeser(PROFIL, () => ({ schwerpunkt: SCHWERPUNKT }));
