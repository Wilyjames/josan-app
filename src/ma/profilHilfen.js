// ============================================================
//  30.10.2026 · K3-W1F-2 — Audit 2026-10-30, Bereich 04 (Profil und Meine
//  Dokumente). Les gestes purs du profil du Mitarbeiter, sortis de
//  `legacy/App.jsx` (qui ne doit pas grandir d'une ligne).
//    04-6  : l'erreur du changement de mot de passe, en allemand ;
//    04-11 : ouvrir une pièce — absent, hors ligne, refusé ne se confondent
//            plus, et le dernier bulletin ouvert reste en mémoire ;
//    04-9  : « Änderung melden » — le texte de départ du sonstiger Antrag.
//  Les textes sont des premiers jets allemands ; le Wortlaut final est à K1.
// ============================================================

import { kontoAktuell } from "../lib/storage.js";
import { tt } from "../i18n.js";
import { schalterAn } from "../data/backendFlag.js";

// ------------------------------------------------------------
//  T44.9 · PORTAGE MQ_PROFIL — P57 A (décision M6 9b4q du 16.11). Les neuf
//  lignes ci-dessus vivaient dans l'écran MORT ; l'écran vivant ne les avait
//  jamais reçues. Leur portage passe derrière CETTE clé, livrée AUS : à AUS,
//  le profil se comporte exactement comme aujourd'hui, au mot près. Si le
//  lecteur de la carte jette, on reste AUS — le profil ne tombe pas à cause
//  d'une clé. Fiche : docs/schalter/ma-profil-p57a.md
// ------------------------------------------------------------
export const MA_PROFIL_P57A_SCHALTER = "ma:profil_p57a";
export function p57aAn() { try { return schalterAn(MA_PROFIL_P57A_SCHALTER) === true; } catch { return false; } }

//  T44.9 (19.11) — l'aide de « PASSWORT ÄNDERN » disait 6 alors que l'écran refuse
//  moins de 10 (savePassword, AuthGate, rechte/neuesPasswort.js). Clé livrée AUS :
//  AUS = l'aide d'aujourd'hui au mot près. Fiche : docs/schalter/ma-profil-pw-hinweis-1119.md
export const MA_PROFIL_PW_HINWEIS_SCHALTER = "ma:profil_pw_hinweis_1119";
export function pwHinweisAn() { try { return schalterAn(MA_PROFIL_PW_HINWEIS_SCHALTER) === true; } catch { return false; } }
export function pwHinweisText(an) { return an ? "Mindestens 10 Zeichen. Ändert dein Login-Passwort." : "Mindestens 6 Zeichen. Ändert dein Login-Passwort."; }

/** 04-6 — jamais le texte brut (anglais) du serveur d'authentification. */
export function passwortFehlerText(error) {
  const m = String((error && (error.message || error.msg || error.error_description)) || error || "").toLowerCase();
  const code = String((error && (error.code || error.error_code)) || "").toLowerCase();
  if (/failed to fetch|network|fetch failed|load failed|offline|timeout/.test(m)) return "Keine Verbindung — das Passwort wurde nicht geändert. Bitte später erneut versuchen.";
  if (code === "same_password" || /different from the old|same as the old|should be different/.test(m)) return "Das neue Passwort muss sich vom bisherigen unterscheiden.";
  if (code === "weak_password" || /weak|at least|too short|should contain|characters/.test(m)) return "Das Passwort ist zu schwach — bitte länger und mit Zahlen oder Sonderzeichen wählen.";
  if (/session|jwt|not authenticated|reauthenticat|expired/.test(m)) return "Deine Anmeldung ist abgelaufen — bitte neu anmelden und erneut versuchen.";
  if (/rate limit|too many/.test(m)) return "Zu viele Versuche — bitte einige Minuten warten.";
  return "Das Passwort konnte nicht geändert werden. Bitte erneut versuchen.";
}

export const DATEI_OFFLINE_TEXT = "Keine Verbindung — die Datei kann gerade nicht geladen werden.";
export const DATEI_FEHLT_TEXT = "Datei nicht gefunden oder kein Zugriff — bitte die Verwaltung fragen.";
export const DATEI_FEHLER_TEXT = "Die Datei konnte nicht geladen werden. Bitte erneut versuchen.";

const istOffline = () => typeof navigator !== "undefined" && navigator && navigator.onLine === false;

// 04-11 : UN bulletin en mémoire (le dernier ouvert), pas un cache de fichiers.
// Lié au COMPTE (Prüfer D, 6526920706) : un changement de compte dans le même
// onglet ne rend jamais la pièce de l'autre sans passer par le serveur.
const zuletzt = { id: null, datei: null, konto: null };
export function dateiMerkerLeeren() { zuletzt.id = null; zuletzt.datei = null; zuletzt.konto = null; }
const kontoJetzt = () => { try { return kontoAktuell() || null; } catch { return null; } };

/** Lit une pièce. Rend `{ datei }` ou `{ fehler }` (un des trois textes).
 *  `merken` garde la pièce ouverte en mémoire pour le prochain « ansehen ». */
export async function dateiLaden(id, { lesen, offline = istOffline, merken = false, konto = kontoJetzt() } = {}) {
  const dateiId = String(id || "");
  if (!dateiId || typeof lesen !== "function") return { fehler: DATEI_FEHLT_TEXT };
  if (merken && konto && zuletzt.konto === konto && zuletzt.id === dateiId && zuletzt.datei) return { datei: zuletzt.datei };
  let datei;
  try { datei = await lesen(dateiId); } catch { return { fehler: offline() ? DATEI_OFFLINE_TEXT : DATEI_FEHLER_TEXT }; }
  if (!datei || !datei.data) return { fehler: offline() ? DATEI_OFFLINE_TEXT : DATEI_FEHLT_TEXT };
  if (merken && konto) { zuletzt.id = dateiId; zuletzt.datei = datei; zuletzt.konto = konto; }
  return { datei };
}

// 04-9 — « Änderung melden » ouvre le sonstiger Antrag déjà rempli de son
// sujet. Le texte de départ passe par ce relais, valable quelques secondes :
// lu deux fois par le StrictMode de React (initialiseur de `useState`), il ne
// s'efface donc pas à la lecture, il expire.
export const AENDERUNG_VORLAGE = "Änderung meiner Stammdaten (Name, Bankverbindung, Steuerklasse, Meldeadresse oder Führerschein): ";
export const VORLAGE_FRIST_MS = 5000;
let vorlage = { text: "", bis: 0 };
export function antragVorlageSetzen(text, jetzt = Date.now()) { vorlage = { text: String(text || ""), bis: jetzt + VORLAGE_FRIST_MS }; }
export function antragVorlageNehmen(jetzt = Date.now()) { return jetzt < vorlage.bis ? vorlage.text : ""; }

// 04-15 : les sprungmarken du profil (le composant vit dans MaProfilDokumente.jsx).
export const PROFIL_ABSCHNITTE = [
  ["Daten", "MEINE DATEN"], ["Nachweise", "MEINE NACHWEISE"], ["Dokumente", "MEINE DOKUMENTE"],
  ["Verfügbarkeit", "MEINE VERFÜGBARKEIT"], ["Anzeige", "ANZEIGE"],
];
export function abschnittFinden(wurzel, titel, uebersetzen = tt) {
  if (!wurzel || typeof wurzel.querySelectorAll !== "function") return null;
  const ziele = [titel, uebersetzen(titel)].map((t) => String(t || "").toUpperCase()).filter(Boolean);
  for (const k of wurzel.querySelectorAll(".sec")) {
    const t = k.querySelector(".sec-t");
    const text = String((t && t.textContent) || "").toUpperCase().trim();
    if (ziele.some((z) => text.startsWith(z))) return k;
  }
  return null;
}

//  23.12.2026 — un compte sans fiche : quoi faire, et le mot de passe reste modifiable. Clé livrée AUS : le texte nu
//  d'aujourd'hui. Écran : modules/ma-profil/ProfilOhneAkte.jsx. Fiche : docs/schalter/ma-profil-ohne-akte-1223.md
export const MA_PROFIL_OHNE_AKTE_SCHALTER = "ma:profil_ohne_akte_1223";
export function ohneAkteHilfeAn() { try { return schalterAn(MA_PROFIL_OHNE_AKTE_SCHALTER) === true; } catch { return false; } }
