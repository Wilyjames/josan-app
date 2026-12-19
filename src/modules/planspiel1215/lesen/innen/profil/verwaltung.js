// PLANSPIEL-3 · 18.12.2026 — l'intérieur du profil « verwaltung » pour la KW choisie (clé planspiel:innen_profile_1218, AUS).
//  Lecteur PUR : tout passe par kern.js#lesenProfilInnen (sources, droits, « nicht gelesen »).
import { profilLeser } from "./kern.js";

export const PROFIL = "verwaltung";
export const SCHWERPUNKT = "Stammdaten, Nachweise, Anträge und Dokumente der Mitarbeiter.";
export const lesenInnenVerwaltung = profilLeser(PROFIL, () => ({ schwerpunkt: SCHWERPUNKT }));
