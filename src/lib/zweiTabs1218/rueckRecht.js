// ============================================================
//  RACCORD A44 (19.12.2026, scan 403 du compte 2, 258c99bea4) — la garde CLIENT du retour réservé de la vernetzung.
//  zwilling_auftrag_rueckgaengig_reservieren / _abschliessen (migration 20261218581000) passent, comme leur frère
//  zwilling_auftrag_rueckgaengig, par public.zwilling_regler_garde() : « Nur für das Büro » (42501) quand le compte n'a
//  aucun profil de bureau (public.zwilling_konto_profile = profiles.drole/droles ∩ public.zwilling_buero_profile()).
//  Ici, la même règle, lue sur l'acteur courant : un compte connu sans profil de bureau (session Mitarbeiter, ou profils
//  hors de la liste) n'appelle PAS le serveur. Acteur inconnu → on laisse le serveur juger (jamais de refus deviné).
//  Utilisé seulement sous la clé fix:vernetzung_rueckgaengig_1218 (ausfuehren.js rueckgaengigReserviert). Aucun import lourd.
// ============================================================
import { verlaufAkteur } from "../akteurKarte.js";

/** La liste du serveur, mot pour mot (public.zwilling_buero_profile, 20261213030000 ; banc : égale à BUERO_PROFILE et au SQL). */
export const RUECK_BUERO_PROFILE = Object.freeze(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff",
  "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]);

/** Le message allemand du refus (sans code brut). */
export const NUR_BUERO = "Nur für das Büro — mit diesem Konto ist Rückgängig nicht möglich.";

/** Les profils de l'acteur : `null` = inconnu ; `[]` = session Mitarbeiter (aucun profil Dispo). */
export function rueckProfile(ich = undefined) {
  try {
    const a = ich !== undefined ? ich : verlaufAkteur();
    if (!a) return null;
    const l = [...new Set([...(Array.isArray(a.droles) ? a.droles : []), a.drole].filter(Boolean).map(String))];
    if (l.length) return l;
    return a.maId ? [] : null;
  } catch { return null; }
}

/** `true` = ne pas appeler le serveur (compte connu, aucun profil de bureau). */
export function rueckVerweigert(ich = undefined) {
  const p = rueckProfile(ich);
  return p !== null && !p.some((x) => RUECK_BUERO_PROFILE.includes(x));
}
