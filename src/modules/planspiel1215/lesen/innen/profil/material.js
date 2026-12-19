// PLANSPIEL-3 · 18.12.2026 — l'intérieur du profil « material » pour la KW choisie (clé planspiel:innen_profile_1218, AUS).
//  Lecteur PUR : tout passe par kern.js#lesenProfilInnen (sources, droits, « nicht gelesen »).
import { profilLeser } from "./kern.js";

export const PROFIL = "material";
export const SCHWERPUNKT = "Material anfordern, ausgeben, zurücknehmen.";
export const lesenInnenMaterial = profilLeser(PROFIL, () => ({ schwerpunkt: SCHWERPUNKT }));
