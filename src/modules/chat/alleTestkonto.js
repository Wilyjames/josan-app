// ============================================================
//  18.11.2026 · HOTFIX (ordre du propriétaire, prod 02:46Z) — Team › « Josan Mitarbeiter » (Alle) :
//  un compte de TEST (p-rolle-*@josan-test.invalid) écrivait, et recevait le toast générique
//  « Die Nachricht konnte nicht gesendet werden ». Le serveur avait raison : team_alle_mitglied()
//  exclut ist_testkonto exprès (20261108202200) — aucun message de test ne part à ~95 vraies personnes
//  (POST rpc/team_alle_senden → 403, 42501). Rien ne change au serveur.
//  Sous `read_from["team:alle_testkonto_hinweis"] = "an"` (clé NEUVE ; AUS = l'écran d'hier) :
//    · compte de test : la saisie de « Alle » est remplacée par la barre verrouillée (même dessin que
//      « Nur lesen »), avec ALLE_TESTKONTO_TEXT ; le vœu d'anniversaire ne s'offre pas ;
//    · tout refus 42501 d'un envoi « Alle » (filet) : un texte clair au lieu du toast générique.
//  Fiche : docs/schalter/team-alle-testkonto-hinweis.md.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const ALLE_TESTKONTO_SCHALTER = "team:alle_testkonto_hinweis";
export const TESTKONTO_DOMAENE = "@josan-test.invalid";
export const ALLE_TESTKONTO_TEXT = "Testkonto: In „Alle“ wird nichts an echte Mitarbeiter gesendet.";
export const ALLE_OHNE_RECHT_TEXT = "In „Alle“ kannst du mit diesem Konto nicht schreiben.";

/** La clé. Toute lecture ratée vaut AUS. */
export function alleTestkontoAn(lese = schalterAn) {
  try { return lese(ALLE_TESTKONTO_SCHALTER) === true; } catch { return false; }
}

/** Un compte de test se reconnaît à son adresse (le même domaine que l'outil r8Testkonten). */
export function istTestkonto(email) {
  return typeof email === "string" && email.trim().toLowerCase().endsWith(TESTKONTO_DOMAENE);
}

/** Le verrou de la saisie « Alle » : le texte, ou "" (rien à verrouiller). */
export function alleTestkontoSperre({ an = false, email = null } = {}) {
  return an === true && istTestkonto(email) ? ALLE_TESTKONTO_TEXT : "";
}

/** Un refus de droit du serveur (42501 / 403) ? */
export function istRechteFehler(e) {
  if (!e) return false;
  const c = String(e.code || ""), s = Number(e.status || 0), m = String(e.message || "");
  return c === "42501" || s === 403 || /\b42501\b|permission denied|nicht berechtigt|kein mitglied/i.test(m);
}

/** L'erreur d'un envoi « Alle » telle que l'écran la dit : sous la clé, un refus de droit devient une
 *  phrase claire (Testkonto ou non) ; tout le reste, et AUS, passe tel quel. */
export function alleSendeFehler(e, { an = false, email = null } = {}) {
  if (an !== true || !istRechteFehler(e)) return e;
  const f = new Error(istTestkonto(email) ? ALLE_TESTKONTO_TEXT : ALLE_OHNE_RECHT_TEXT);
  f.code = "42501"; f.cause = e;
  return f;
}
