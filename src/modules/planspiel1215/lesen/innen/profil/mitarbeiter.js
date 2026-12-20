// PLANSPIEL-3 · 18.12.2026 — l'intérieur du profil « mitarbeiter » pour la KW choisie (clé planspiel:innen_profile_1218, AUS).
//  Lecteur PUR : tout passe par kern.js#lesenProfilInnen (sources, droits, « nicht gelesen »).
import { profilLeser } from "./kern.js";

export const PROFIL = "mitarbeiter";
export const SCHWERPUNKT = "Der Mitarbeiter im Feld: Schichten, Tagesberichte, Anträge.";
export const lesenInnenMitarbeiter = profilLeser(PROFIL, () => ({ schwerpunkt: SCHWERPUNKT }));
