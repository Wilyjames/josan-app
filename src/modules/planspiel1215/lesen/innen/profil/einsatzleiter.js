// PLANSPIEL-3 · 18.12.2026 — l'intérieur du profil « einsatzleiter » pour la KW choisie (clé planspiel:innen_profile_1218, AUS).
//  Lecteur PUR : tout passe par kern.js#lesenProfilInnen (sources, droits, « nicht gelesen »).
import { profilLeser } from "./kern.js";

export const PROFIL = "einsatzleiter";
export const SCHWERPUNKT = "Plant die Woche, besetzt die Schichten, hält die Baustellen am Laufen.";
export const lesenInnenEinsatzleiter = profilLeser(PROFIL, () => ({ schwerpunkt: SCHWERPUNKT }));
