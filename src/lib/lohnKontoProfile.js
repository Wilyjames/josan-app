// ============================================================
//  HOTFIX 24.11.2026 (ordre direct du propriétaire : « tout ce qui relève du Lohn doit être accessible par
//  le Lohn ») — LES ÉCRANS DE PAIE JUGENT SUR TOUS LES PROFILS DU COMPTE, COMME LE SERVEUR.
//
//  MESURÉ : le compte du Lohnmanager porte trois profils (lohn, verwaltung, teamleiter). Le serveur juge sur
//  leur UNION (rollen_von, rechte_nur_aktives_profil absent) et accepte ses écritures de paie quel que soit le
//  profil choisi ; l'écran, lui, jugeait sur le SEUL profil actif. Sous « Teamleiter » ou « Verwaltung », la
//  DATEV-PNr, la Vertragsart, la Steuerklasse et les taux étaient « Nur lesen » alors que le serveur les
//  aurait pris.
//
//  LA RÈGLE : pour un droit de paie seulement (`lohn.*`, le domaine d'écriture « lohn »), une question posée
//  pour le profil ACTIF de la session compte aussi les autres profils du MÊME compte
//  (verlaufAkteur().droles, déjà la base de l'union côté serveur, W3f/A03). Une question posée pour un autre
//  profil (aperçu des droits, banc, autre compte) ne change pas. Aucun autre droit ne bouge.
// ============================================================
import { verlaufAkteur } from "./akteurKarte.js";

/** Les profils à juger pour `drole` : lui seul, ou — s'il est le profil actif de la session — tous ceux du compte. */
export function kontoProfile(drole) {
  const d = drole == null ? "" : String(drole);   // tel quel : « lohn» avec espace n'est PAS lohn (Q06/Q41)
  const a = verlaufAkteur();
  if (!d || !a || !a.drole || String(a.drole) !== d) return [d];
  const alle = [d, ...(Array.isArray(a.droles) ? a.droles : [])].map((x) => (x == null ? "" : String(x))).filter(Boolean);
  return [...new Set(alle)];
}
/** Les AUTRES profils du compte (vide hors session ou pour un profil qui n'est pas l'actif). */
export const andereProfile = (drole) => kontoProfile(drole).filter((x) => x !== (drole == null ? "" : String(drole)));

/** Un droit de paie : `lohn.*` (pas `lohnklaerung.*`, pas `lohnsatz.*` : ceux-là restent au profil actif). */
export const istLohnRecht = (name) => /^lohn\./.test(String(name || ""));
