// ============================================================
//  REPRISE 16.12.2026 — FIX-PROFILS LOT 1 · clé `fix:profile_sicht_1216` (AUS par défaut ; client ET serveur).
//  Fiche : docs/schalter/fix-profile-sicht-1216.md. Audit 2 (16.12) : G1, G2, G10.
//  Décision de REPRISE (la Chefin a délégué) : les droits restent l'UNION des profils que porte un compte — chaque
//  test ci-dessous lit donc TOUS les profils du compte (verlaufAkteur().droles, à défaut le profil actif).
//   · G1  « Regler & Simulation » dans « Mein digitaler Zwilling » : Geschäftsführung et Administrator seulement
//         (la même règle que le serveur, zwilling_regler_leitung : l'union). Les autres profils n'ont plus la carte.
//   · G2  Lage › Vorausblick : « Abwesenheiten je KW » et « LV-Budget bis Projektende » pour la direction
//         (Administrator, Geschäftsführung) et l'Einsatzleitung seulement ; le reste du Vorausblick ne change pas.
//   · G10 « Vom Ereignis gestartet » : « Zu den Vorschlägen » n'est montré qu'à qui a l'onglet Abläufe du
//         « Digitaler Zwilling » (la Leitung, comme le menu : istAdmin du profil actif). L'Einsatzleitung lit la carte
//         et reçoit une phrase qui dit qui donne le Ja — plus de bouton qui ne s'ouvre pas.
//  AUS (absente, « aus », autre valeur, carte illisible) : chaque fonction rend ce que l'app fait aujourd'hui, à l'octet.
//  Pur : aucun React, aucun DOM ; ne lève jamais.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { verlaufAkteur } from "./verlauf.js";
import { istAdmin } from "./roles.js";

export const PROFILE_SICHT_SCHALTER = "fix:profile_sicht_1216";
export const REGLER_SICHT = Object.freeze(["master", "chefin"]);
export const VORAUS_PERSONAL_SICHT = Object.freeze(["master", "chefin", "einsatzleiter"]);
export const VORSCHLAEGE_HINWEIS = "Ja oder Nein gibt die Geschäftsführung im Digitalen Zwilling unter „Abläufe“.";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function profileSichtAn() {
  try { return schalterAn(PROFILE_SICHT_SCHALTER) === true; } catch { return false; }
}

/** Tous les profils du compte connecté (l'union), à défaut le profil actif ; `ich` : banc. */
export function meineProfile(ich = undefined) {
  try {
    const a = ich !== undefined ? ich : verlaufAkteur();
    if (!a) return [];
    const l = Array.isArray(a.droles) && a.droles.length ? a.droles : a.drole ? [a.drole] : [];
    return [...new Set(l.map(String).filter(Boolean))];
  } catch { return []; }
} import { appTorSetzen } from "../modules/v2/kern/appTor.js"; appTorSetzen({ meineProfile });   // A61 (QUELLEN) : déposé pour la V2 (kern/appTor.js)
const traegt = (liste, ich) => meineProfile(ich).some((p) => liste.includes(p));

/** G1 : la carte « Regler & Simulation » est-elle montrée ? AUS : oui (l'écran d'aujourd'hui). */
export function reglerKarteSichtbar(ich = undefined) {
  if (!profileSichtAn()) return true;
  return traegt(REGLER_SICHT, ich);
}

/** G2 : le Vorausblick calculé `d`, sans absences ni LV pour qui n'y a pas droit. AUS, ou droit : `d`, le même objet. */
export function vorausblickSicht(d, ich = undefined) {
  try {
    if (!d || typeof d !== "object" || !profileSichtAn() || traegt(VORAUS_PERSONAL_SICHT, ich)) return d;
    if (!("abwesenheit" in d) && !("lv" in d)) return d;
    const { abwesenheit: _a, lv: _l, ...rest } = d;
    return rest;
  } catch { return d; }
}

/** G10 : « Zu den Vorschlägen » est-il montré au profil actif `drole` ? AUS : oui (l'écran d'aujourd'hui). */
export function vorschlaegeKnopfSichtbar(drole) {
  if (!profileSichtAn()) return true;
  try { return istAdmin(drole) === true; } catch { return false; }
}
