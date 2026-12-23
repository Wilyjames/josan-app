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

// P6 23.12.2026 — ce que dit un envoi accepté : le lien est demandé, son arrivée n'est PAS connue ;
// et l'autre chemin (l'Administrator pose un mot de passe) se lit avant que la personne ait attendu une heure.
export const ZURUECKSETZEN_ANGEFORDERT = "Falls ein Konto existiert, ist der Link angefordert. Nach 10 Minuten nichts da, auch nicht im Spam-Ordner? Dann setzt der Administrator oder die Geschäftsführung dein Passwort zurück.";
export const ZURUECKSETZEN_LIMIT = "Im Moment gehen keine weiteren E-Mails raus: Das Versand-Limit ist erreicht. Bitte in einer Stunde erneut versuchen. Eilt es, setzt der Administrator oder die Geschäftsführung dein Passwort zurück.";
export const ZURUECKSETZEN_UNKLAR = "Der Server hat nicht rechtzeitig geantwortet. Vielleicht kommt der Link trotzdem: bitte 10 Minuten warten. Sonst setzt der Administrator oder die Geschäftsführung dein Passwort zurück.";

export function zuruecksetzenFehlerText(error) {
  // P6 23.12.2026 — lu AVANT la phrase de connexion. Un SMTP refusé arrive en 500, et supabase-js jette son texte
  // (AuthRetryableFetchError, « {} ») : l'écran disait « nur die Verbindung fehlt », alors que le serveur avait répondu.
  // Mesuré dans l'app montée. Il reste le statut : 500 = pas parti ; 502 à 504 et 52x = on ne sait pas ; 0 = réseau coupé.
  const st = Number(error && error.status) || 0;
  const ohneText = !!error && error.name === "AuthRetryableFetchError";
  const roh = `${(error && error.code) || ""} ${(error && error.message) || ""}`;
  if ((ohneText && st === 500) || /error sending|email_address_not_authorized|email address not authorized/i.test(roh)) return tt(ZURUECKSETZEN_ALLGEMEIN);
  if (/email rate limit exceeded/i.test(roh)) return tt(ZURUECKSETZEN_LIMIT);
  if ((ohneText && st > 500) || st === 504 || /request_timeout/i.test(roh)) return tt(ZURUECKSETZEN_UNKLAR);
  const allgemein = anmeldeFehlerText(error);
  if (allgemein !== tt("E-Mail oder Passwort falsch.")) return allgemein;
  const wort = `${(error && error.code) || ""} ${(error && error.message) || ""}`;
  if (/email_address_invalid|invalid.*(email|format)|validate email/i.test(wort))
    return tt("Diese E-Mail-Adresse ist ungültig — bitte prüfen und erneut versuchen.");
  return tt(ZURUECKSETZEN_ALLGEMEIN);
}
