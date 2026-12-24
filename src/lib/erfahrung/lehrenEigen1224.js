// A1 (24.12.2026, clé erfahrung:lehren_eigene_1224, serveur ET écran ; AUS = la base) — L'EINSATZLEITUNG ÉCRIT SES PROPRES LEÇONS.
// Le droit étroit `lehren_eigen` : tenir une leçon à son compte, la clore et la rouvrir avec motif ; celles des autres se lisent seulement.
// Le serveur juge pareil (20261224011000) ; ici, l'écran ne montre pas un bouton qui serait refusé.
import { schalterAn } from "../schalterKarte.js";
import { darfSchreiben, istProfil, schreibRechteAktuell } from "../roles.js";
import { verlaufAkteur } from "../verlauf.js";

export const LEHREN_EIGENE_SCHALTER = "erfahrung:lehren_eigene_1224";
export const lehrenEigeneAn = () => { try { return schalterAn(LEHREN_EIGENE_SCHALTER) === true; } catch { return false; } };
/** Le compte de la session (l'uuid de la connexion), ou null. */
export const meinKonto = () => { try { const s = globalThis.window && window.storage, k = s && typeof s.kontoId === "function" ? s.kontoId() : null; return typeof k === "string" && k ? k : null; } catch { return null; } };
const profil = () => { const a = verlaufAkteur(), d = a && a.drole ? String(a.drole).trim() : ""; return istProfil(d) ? d : ""; };
/** Le droit entier (`erfahrung`) ? */
export const darfAlleLehren = (drole = profil()) => !!drole && darfSchreiben("erfahrung", drole, schreibRechteAktuell());
/** Seulement les siennes : clé AN, droit étroit, compte connu, sans le droit entier. */
export const nurEigeneLehren = (drole = profil()) => !!drole && lehrenEigeneAn() && !darfAlleLehren(drole) && darfSchreiben("lehren_eigen", drole, schreibRechteAktuell()) && !!meinKonto();
/** Peut-on clore ou rouvrir CETTE leçon ? */
export const lehreMeine = (l) => !!(l && l.autorKonto && l.autorKonto === meinKonto());
export const darfLehre = (l, drole = profil()) => darfAlleLehren(drole) || (nurEigeneLehren(drole) && lehreMeine(l));
