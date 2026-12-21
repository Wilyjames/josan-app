// ============================================================
//  M1.ba-08 · 11.11.2026 — « PASSWORT VERGESSEN? » NE PEUT PAS ACCUSER UN MOT DE PASSE.
//
//  Geste du terrain : un Mitarbeiter qui a oublié son mot de passe sur la
//  Baustelle tape son e-mail et « Passwort vergessen? ». Un refus 4xx de
//  `resetPasswordForEmail` passait par `anmeldeFehlerText`, le texte de la
//  CONNEXION, et son dernier recours : « E-Mail oder Passwort falsch. » — alors
//  qu'aucun mot de passe n'a été tapé. La personne ne sait pas quoi faire.
//  Ici : réseau, limite de fréquence et panne gardent la phrase de la
//  connexion (même conduite) ; une adresse mal formée le dit ; tout autre
//  refus dit de réessayer, puis à qui demander un nouveau mot de passe.
// ============================================================
import { tt } from "../../i18n.js";
import { anmeldeFehlerText } from "../../lib/sessionMeldungen.js";

export const ZURUECKSETZEN_ALLGEMEIN = "Der Link zum Zurücksetzen konnte gerade nicht gesendet werden — bitte in einigen Minuten erneut versuchen. Klappt es nicht, setzt der Administrator oder die Geschäftsführung dein Passwort zurück.";

export function zuruecksetzenFehlerText(error) {
  const allgemein = anmeldeFehlerText(error);
  if (allgemein !== tt("E-Mail oder Passwort falsch.")) return allgemein;
  const wort = `${(error && error.code) || ""} ${(error && error.message) || ""}`;
  if (/email_address_invalid|invalid.*(email|format)|validate email/i.test(wort))
    return tt("Diese E-Mail-Adresse ist ungültig — bitte prüfen und erneut versuchen.");
  return tt(ZURUECKSETZEN_ALLGEMEIN);
}
