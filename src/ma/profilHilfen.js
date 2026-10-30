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
const zuletzt = { id: null, datei: null };
export function dateiMerkerLeeren() { zuletzt.id = null; zuletzt.datei = null; }

/** Lit une pièce. Rend `{ datei }` ou `{ fehler }` (un des trois textes).
 *  `merken` garde la pièce ouverte en mémoire pour le prochain « ansehen ». */
export async function dateiLaden(id, { lesen, offline = istOffline, merken = false } = {}) {
  const dateiId = String(id || "");
  if (!dateiId || typeof lesen !== "function") return { fehler: DATEI_FEHLT_TEXT };
  if (merken && zuletzt.id === dateiId && zuletzt.datei) return { datei: zuletzt.datei };
  let datei;
  try { datei = await lesen(dateiId); } catch { return { fehler: offline() ? DATEI_OFFLINE_TEXT : DATEI_FEHLER_TEXT }; }
  if (!datei || !datei.data) return { fehler: offline() ? DATEI_OFFLINE_TEXT : DATEI_FEHLT_TEXT };
  if (merken) { zuletzt.id = dateiId; zuletzt.datei = datei; }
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
