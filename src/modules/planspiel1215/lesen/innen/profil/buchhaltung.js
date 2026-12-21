// PLANSPIEL-3 · 18.12.2026 — l'intérieur du profil « lohn » pour la KW choisie (clé planspiel:innen_profile_1218, AUS).
//  Lecteur PUR : tout passe par kern.js#lesenProfilInnen (sources, droits, « nicht gelesen »).
//  Le fichier s'appelle buchhaltung.js : un nom en « lohn* » serait pris pour la paie par la garde H4 (regelPaie).
import { profilLeser } from "./kern.js";

export const PROFIL = "lohn";
export const SCHWERPUNKT = "Lohnbuchhaltung: bleibt in ihrem Schirm, hier nur die Abläufe.";
export const lesenInnenLohn = profilLeser(PROFIL, () => ({ schwerpunkt: SCHWERPUNKT }));
