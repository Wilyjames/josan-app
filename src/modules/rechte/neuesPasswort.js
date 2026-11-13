// ============================================================
//  M1.ba-08 · 11.11.2026 — L'ÉCRAN « NEUES PASSWORT » (invitation, réinitialisation).
//
//  Audit K4 31 #6 : l'erreur de `updateUser` passait par `anmeldeFehlerText`,
//  le texte de la CONNEXION — tout refus qu'il ne reconnaissait pas devenait
//  « E-Mail oder Passwort falsch. », sur un écran qui n'a pas de champ E-Mail.
//  Ici, chaque cause de ce geste-là a sa phrase. Réseau, limite de fréquence et
//  panne du service restent ceux de la connexion (même conduite à tenir).
//  Audit K4 31 #14 : deux saisies, comparées avant tout envoi.
// ============================================================
import { tt } from "../../i18n.js";
import { anmeldeFehlerText } from "../../lib/sessionMeldungen.js";

export const MINDESTLAENGE = 10;   // le plancher de l'écran (AuthGate, 12.09.2026) ; celui du serveur peut être plus haut

export function neuesPasswortPruefen(np, np2) {
  if (String(np || "").length < MINDESTLAENGE) return tt("Passwort: mindestens 10 Zeichen.");
  if (np !== np2) return tt("Die beiden Passwörter stimmen nicht überein — bitte beide Felder gleich ausfüllen.");
  return "";
}

export function neuesPasswortFehlerText(error) {
  const st = Number(error && error.status) || 0;
  const wort = `${(error && error.name) || ""} ${(error && error.code) || ""} ${(error && error.message) || ""}`;
  if (/same_password|different from the old/i.test(wort))
    return tt("Das ist dasselbe Passwort wie bisher — bitte ein anderes wählen.");
  if (/weak_password|at least \d+ characters|password should|too weak|pwned/i.test(wort))
    return tt("Der Server lehnt dieses Passwort als zu schwach ab — bitte ein längeres Passwort mit Buchstaben, Ziffern und Zeichen wählen.");
  if (st === 401 || st === 403 || /session missing|SessionMissing|otp_expired|expired|invalid.*token|jwt/i.test(wort))
    return tt("Der Link ist abgelaufen oder wurde schon benutzt — bitte auf der Anmeldeseite „Passwort vergessen?“ tippen und den neuen Link öffnen.");
  const allgemein = anmeldeFehlerText(error);
  if (allgemein !== tt("E-Mail oder Passwort falsch.")) return allgemein;   // réseau, 429, panne : la phrase de la connexion est juste
  return tt("Das Passwort konnte nicht gespeichert werden — bitte erneut versuchen. Bleibt der Fehler, bitte den Admin informieren.");
}
