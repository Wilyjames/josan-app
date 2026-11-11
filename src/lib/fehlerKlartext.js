// ============================================================
//  30.10.2026 · K4-L-FEHLERTEXTE (Audit G7, 37-1, 37-6) — EIN FEHLERTEXT IST
//  EIN DEUTSCHER SATZ, KEIN ROHTEXT.
//
//  Rund 490 Stellen reichen `e.message` an `toast()` weiter, und `tt()` ist
//  seit dem 26.10. eine Identität. So erschien zum Beispiel
//  `ln_einreichen: TypeError: Failed to fetch`, der PostgREST-Text
//  `new row violates row-level security policy …`, englische Supabase-Texte
//  oder französische `RAISE`-Texte. Statt 490 Stellen einzeln anzufassen,
//  übersetzt `fehlerKlartext` an der EINEN Stelle, durch die jeder Toast
//  geht (`toastText`, App.jsx).
//
//  DIE REGEL :
//   · Erkannt wird nur, was eindeutig technisch, englisch oder französisch
//     ist. Ein deutscher Satz bleibt unverändert, auch ein Erfolgstext.
//   · Ein deutscher Kopf bleibt stehen (« Löschen fehlgeschlagen: TypeError:
//     Failed to fetch » → « Löschen fehlgeschlagen — Keine Verbindung … »).
//   · Ein Funktionspräfix (`ln_einreichen: `) fällt weg.
//   · Der Originaltext geht in die Konsole und in `letzteRohfehler()` (Diagnose).
//   · Rechte-Absagen nennen das Recht lesbar und wen man fragen kann.
// ============================================================
import { KOLLISION_MELDUNG } from "./storage.js";
import { rechteKatalog } from "./rechteKatalog.js";

const NETZ = "Keine Verbindung zum Server — bitte Internet prüfen und erneut versuchen.";
const FRIST = "Der Server hat nicht rechtzeitig geantwortet — bitte erneut versuchen.";
const SERVER = "Der Server ist gerade nicht erreichbar — bitte später erneut versuchen.";
const SITZUNG = "Die Sitzung ist abgelaufen — bitte neu anmelden.";
const ZU_VIELE = "Zu viele Versuche — bitte einen Moment warten und erneut versuchen.";
const GESPERRT = "Der Dienst ist vorübergehend gesperrt — bitte den Betreiber informieren.";
const DOPPELT = "Diesen Eintrag gibt es schon — bitte die vorhandenen Daten prüfen.";
const UNGUELTIG = "Die Eingabe ist ungültig — bitte die Angaben prüfen.";
const PFLICHT = "Eine Pflichtangabe fehlt — bitte die Angaben prüfen.";
const VERKNUEPFT = "Der Eintrag hängt mit anderen Daten zusammen — so kann er nicht gespeichert oder gelöscht werden.";
const ABGELEHNT = "Der Server hat diese Aktion abgelehnt.";
const INTERN = "Ein interner Fehler ist aufgetreten — bitte die Seite neu laden. Bleibt er, bitte den Admin informieren.";
const ALLGEMEIN = "Die Aktion ist fehlgeschlagen — bitte erneut versuchen. Bleibt der Fehler, bitte den Admin informieren.";
const FRAGEN = "bitte Admin oder Geschäftsführung fragen.";

// Rechte, die nur der Server kennt (RAISE 'Keine Berechtigung (x.y)').
const SERVER_RECHT = Object.freeze({
  "ln.bearbeiten": "Leistungsnachweise bearbeiten",
  "kosten.zuordnen": "Kosten zuordnen",
  "kraftstoff.bearbeiten": "Kraftstoff bearbeiten",
  "dsgvo.export": "DSGVO-Export",
  "whatsapp.erfassen": "WhatsApp-Meldungen erfassen",
  "whatsapp.validieren": "WhatsApp-Meldungen freigeben",
  "dokumente.medizinisch.select": "medizinische Dokumente lesen",
});

let katalog = null;
/** Lesbarer Name eines Rechts ; `null`, wenn unbekannt (dann kein Schlüssel im Text). */
export function rechtName(recht) {
  const r = String(recht || "").trim();
  if (!r) return null;
  if (SERVER_RECHT[r]) return SERVER_RECHT[r];
  try { if (!katalog) katalog = rechteKatalog(); } catch { katalog = []; }
  const z = katalog.find((k) => k.recht === r);
  return z && z.label ? z.label : null;
}

const rechtSatz = (recht) => {
  const n = rechtName(recht);
  return n ? `Dafür fehlt deinem Profil das Recht „${n}“ — ${FRAGEN}`
    : `Dafür fehlt deinem Profil das nötige Recht — ${FRAGEN}`;
};

// Ein Code (Postgres oder HTTP) zählt nur im technischen Zusammenhang : « 500
// Einträge importiert » oder eine Postleitzahl ist kein Fehlercode.
const kode = (...c) => { const k = `(?:${c.join("|")})`; return new RegExp(`(?:code|SQLSTATE|status|HTTP)\\W{0,3}${k}(?![0-9A-Za-z])|^\\s*${k}\\s*$|[\\[(]${k}[\\])]`, "i"); };

// Reihenfolge zählt : das Genaueste zuerst.
const REGELN = [
  // Rechte : RAISE mit Rechtschlüssel, Postgres 42501, PostgREST-RLS, 403.
  [/Keine Berechtigung \(([a-z_][a-z0-9_.]*)\)/i, (m) => rechtSatz(m[1])],
  [kode("42501", "403"), () => rechtSatz(null)],
  [/row[- ]level security|permission denied|insufficient[_ ]privilege|\bforbidden\b/i, () => rechtSatz(null)],
  // Kollision (Compare-and-swap) und der Haltegrund « verweigert ».
  // 11.11. (P028-3) : auch « Kollision: <Schlüssel> » (sSet) und « Kollision (veraltet): <Schlüssel> » — kein Schlüsselname auf dem Bildschirm. Ein deutscher Satz nach « Kollision: » bleibt.
  [/^\s*kollision(?:\s*\(veraltet\))?(?::\s*\S+)?\s*$|version (mismatch|conflict)|\bconflict\b/i, () => KOLLISION_MELDUNG],
  [kode("409"), () => KOLLISION_MELDUNG],
  [/^\s*verweigert\s*$/i, () => "Der Server hat diese Eingabe abgelehnt — sie wird nicht von allein gesendet."],
  // Postgres-Codes.
  [kode("23505"), () => DOPPELT],
  [/duplicate key|unique constraint|already exists/i, () => DOPPELT],
  [kode("23503"), () => VERKNUEPFT],
  [/foreign key constraint/i, () => VERKNUEPFT],
  [kode("23502"), () => PFLICHT],
  [/null value in column|violates not-null/i, () => PFLICHT],
  [kode("22023", "22P02", "22007", "22008"), () => UNGUELTIG],
  [/invalid input syntax|invalid parameter|invalid input value|out of range/i, () => UNGUELTIG],
  [kode("57014"), () => FRIST],
  [/statement timeout|canceling statement/i, () => FRIST],
  // Netz und Fristen.
  [/Failed to fetch|Load failed|NetworkError|Network ?request failed|fetch failed|ERR_NETWORK|ERR_INTERNET|ECONNRESET|ECONNREFUSED|socket hang up|net::ERR/i, () => NETZ],
  [/Lesen hat nicht geantwortet|Schreiben hat nicht geantwortet|timed? ?out|\bAbortError\b|signal is aborted/i, () => FRIST],
  [kode("408"), () => FRIST],
  // Sitzung, Last, Sperre, Server.
  [/JWT expired|invalid JWT|Auth session missing|Invalid Refresh Token|refresh_token_not_found|not authenticated|PGRST301/i, () => SITZUNG],
  [kode("401"), () => SITZUNG],
  [kode("429"), () => ZU_VIELE],
  [/rate limit|too many requests|over_request_rate_limit/i, () => ZU_VIELE],
  [kode("402"), () => GESPERRT],
  [/exceed_egress|\bquota\b|spend cap|project is restricted/i, () => GESPERRT],
  [kode("50[0-4]"), () => SERVER],
  [/Internal Server Error|Bad Gateway|Service Unavailable|Gateway Time-?out/i, () => SERVER],
  // Supabase Auth (Passwort setzen / ändern, Anmeldung).
  [/Invalid login credentials/i, () => "E-Mail oder Passwort falsch."],
  [/should be different from the old password|same_password/i, () => "Das neue Passwort muss sich vom alten unterscheiden."],
  [/Password should be at least (\d+)/i, (m) => `Das Passwort ist zu kurz — mindestens ${m[1]} Zeichen.`],
  [/weak[_ ]password|password is known to be weak|pwned/i, () => "Dieses Passwort ist zu leicht zu erraten — bitte ein anderes wählen."],
  [/Email not confirmed|email_not_confirmed/i, () => "Dieses Konto ist noch nicht aktiviert — bitte den Einladungslink öffnen."],
  [/User already registered|email_exists|user_already_exists/i, () => "Für diese E-Mail gibt es schon ein Konto."],
  [/Unable to validate email|invalid email|email_address_invalid/i, () => "Die E-Mail-Adresse ist ungültig."],
  [/User not found|user_not_found/i, () => "Dieses Konto wurde nicht gefunden."],
  [/reauthentication|requires recent login|reauthentication_needed/i, () => "Bitte zuerst neu anmelden und dann das Passwort ändern."],
  // JavaScript-Interna.
  [/Cannot read propert|undefined is not an object|is not a function|is not defined|Maximum call stack|Unexpected token|is not iterable|Cannot set propert/i, () => INTERN],
  [/\bJSON\b.*\b(parse|position)\b|Unexpected end of JSON/i, () => INTERN],
];

// Französisch (RAISE-Texte) und Englisch, die keine Regel nennt.
// 11.11. (mod-lib T5) : `\b` sieht einen Akzentbuchstaben nicht als Wortzeichen — « clé non admise », « écriture refusé » kamen französisch heraus.
const FRANZOESISCH = /(?:^|[^\p{L}\p{N}_])(refus[ée]e?s?|pas de session|interdit|introuvable|impossible|lecture|écriture|sauvegarde|clé|déjà|n'existe pas|non autoris[ée]|manquant)(?![\p{L}\p{N}_])/iu;
const ENGLISCH_WORT = /\b(the|is|not|failed|error|invalid|unable|cannot|could|denied|unexpected|must|should|does|was|found|missing|required|exception|undefined)\b/gi;
const DEUTSCH = /[äöüßÄÖÜ]|\b(der|die|das|nicht|bitte|wurde|keine?|ist|und|fehlgeschlagen|Fehler)\b/;

const ROH_MAX = 30;
const ROH = [];
/** Die letzten übersetzten Originaltexte (neuester zuletzt) — für die Diagnose. */
export const letzteRohfehler = () => ROH.slice();

/** Ein Funktionspräfix wie `ln_einreichen: ` oder `TypeError: ` abschneiden. */
function ohnePraefix(s) {
  let t = s;
  for (let i = 0; i < 3; i++) {
    const m = t.match(/^\s*([A-Za-z][A-Za-z0-9]*(?:[_.][A-Za-z0-9]+)+|[A-Z][a-zA-Z]*Error|Error)\s?:\s+/);
    if (!m) break;
    t = t.slice(m[0].length);
  }
  return t;
}

function satzFuer(t) {
  for (const [muster, satz] of REGELN) { const m = t.match(muster); if (m) return satz(m); }
  if (/pas de session|session (expir|absente)/i.test(t)) return SITZUNG;
  if (FRANZOESISCH.test(t) && !DEUTSCH.test(t)) return /refus|interdit|non autoris/i.test(t) ? ABGELEHNT : ALLGEMEIN;
  const englisch = (t.match(ENGLISCH_WORT) || []).length;
  if (englisch >= 2 && !DEUTSCH.test(t)) return ALLGEMEIN;
  return null;
}

/** Deutscher Kopf vor dem Rohtext (« Löschen fehlgeschlagen: … »), sonst "". */
function deutscherKopf(s) {
  const i = s.indexOf(": ");
  if (i <= 0 || i > 80) return "";
  const kopf = s.slice(0, i).trim();
  if (/[_]/.test(kopf) || /Error$/.test(kopf) || !DEUTSCH.test(kopf) || satzFuer(kopf)) return "";
  return kopf;
}

/**
 * Ein angezeigter Fehlertext auf Deutsch. Nimmt einen String oder ein Error ;
 * gibt einen String zurück. Unbekanntes Deutsch bleibt unverändert.
 */
export function fehlerKlartext(e) {
  const roh = typeof e === "string" ? e : (e && typeof e.message === "string" ? e.message : (e == null ? "" : String(e)));
  if (!roh || roh.length > 2000) return roh;
  const kopf = deutscherKopf(roh);
  const rest = ohnePraefix(kopf ? roh.slice(roh.indexOf(": ") + 2) : roh);
  const satz = satzFuer(rest);
  if (!satz) {
    // Nur ein Funktionspräfix vor einem deutschen Satz : das Präfix fällt weg.
    if (!kopf && rest !== roh && DEUTSCH.test(rest)) return merken(roh, rest);
    return roh;
  }
  const deko = (roh.match(/^\s*([⚠⛔❌✖✗]️?\s*)/u) || [])[1] || "";
  const aus = kopf ? `${kopf.replace(/^\s*[⚠⛔❌✖✗]️?\s*/u, "")} — ${satz}` : satz;
  return merken(roh, deko + aus);
}

function merken(roh, aus) {
  if (aus === roh) return roh;
  ROH.push({ am: Date.now(), roh, angezeigt: aus });
  if (ROH.length > ROH_MAX) ROH.shift();
  try { console.warn("[fehler] Rohtext ersetzt:", roh); } catch { /* ohne Konsole */ }
  return aus;
}
