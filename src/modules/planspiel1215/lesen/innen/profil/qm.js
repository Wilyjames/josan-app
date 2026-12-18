// PLANSPIEL-3 · 18.12.2026 — l'intérieur du profil « qm » pour la KW choisie (clé planspiel:innen_profile_1218, AUS).
//  Lecteur PUR : tout passe par kern.js#lesenProfilInnen (sources, droits, « nicht gelesen »).
import { profilLeser } from "./kern.js";

export const PROFIL = "qm";
export const SCHWERPUNKT = "Qualität, Kontrollen, Abweichungen.";
export const lesenInnenQm = profilLeser(PROFIL, () => ({ schwerpunkt: SCHWERPUNKT }));
