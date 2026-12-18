// PLANSPIEL-3 · 18.12.2026 — l'intérieur du profil « teamleiter » pour la KW choisie (clé planspiel:innen_profile_1218, AUS).
//  Lecteur PUR : tout passe par kern.js#lesenProfilInnen (sources, droits, « nicht gelesen »).
import { profilLeser } from "./kern.js";

export const PROFIL = "teamleiter";
export const SCHWERPUNKT = "Koordination, Aufgaben zuweisen und überwachen, Eskalationen.";
export const lesenInnenTeamleiter = profilLeser(PROFIL, () => ({ schwerpunkt: SCHWERPUNKT }));
