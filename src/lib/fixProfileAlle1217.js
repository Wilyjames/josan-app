// ============================================================
//  REPRISE 17.12.2026 (C7) — FIX-PROFILS · clé `fix:profile_alle_1217` (AUS par défaut ; client seulement).
//  Fiche : docs/schalter/fix-profile-alle-1217.md. Mission FIX-PROFILS : « l'écran doit MONTRER tous les profils portés,
//  pas un seul ». Les droits restent l'UNION (inchangé) ; ici, seulement la phrase qui le dit, sous le titre de
//  « Mein digitaler Zwilling » : « Deine Profile: Geschäftsführung · Einsatzleitung. »
//  AUS (absente, « aus », autre valeur, carte illisible) : "" — la phrase d'aujourd'hui, à l'octet. Pur, ne lève jamais.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { meineProfile } from "./fixProfileSicht1216.js";
import { DROLE_LABEL } from "./roles.js";

export const PROFILE_ALLE_SCHALTER = "fix:profile_alle_1217";

export function profileAlleAn() {
  try { return schalterAn(PROFILE_ALLE_SCHALTER) === true; } catch { return false; }
}

/** Les profils portés, en clair, dans l'ordre du compte ; `ich` : banc. */
export function profileNamen(ich = undefined) {
  return meineProfile(ich).map((p) => DROLE_LABEL[p] || p);
}

/** Le complément de la phrase d'en-tête : AUS ou aucun profil → "". */
export function profileZeile(ich = undefined) {
  if (!profileAlleAn()) return "";
  const n = profileNamen(ich);
  if (!n.length) return "";
  return ` ${n.length === 1 ? "Dein Profil" : "Deine Profile"}: ${n.join(" · ")}.`;
}
