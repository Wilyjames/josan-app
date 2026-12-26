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
import { kollisionsMeldung } from "./kollisionsText.js";
import { klartext } from "./klartext1223.js"; import { schalterAn } from "./schalterKarte.js";   // P101 (42) : lecteur pur, posé par backendFlag ; sans lecteur = AUS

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
// 11.11. (A.l-p028, zweiter Wagen) — was noch nackt ankam.
const ZU_LANG = "Die Eingabe ist zu lang — bitte kürzen.";
const BESCHAEFTIGT = "Der Server war gerade beschäftigt — bitte erneut versuchen.";
const NICHT_GEFUNDEN = "Der Eintrag wurde nicht gefunden — bitte die Ansicht neu laden.";
const SERVER_ALT = "Diese Funktion kennt der Server noch nicht — bitte die Seite neu laden. Bleibt der Fehler, bitte den Admin informieren.";
const GERAET_VOLL = "Der Speicher dieses Geräts ist voll — bitte Platz schaffen und erneut versuchen.";
const BROWSER_ZUGRIFF = "Der Browser hat den Zugriff nicht erlaubt — bitte in den Einstellungen des Browsers freigeben.";
const NEU_LADEN = "Dieser Bereich konnte nicht geladen werden — bitte die Seite neu laden.";
const ZU_GROSS = "Die Datei ist zu groß.";
const FORMAT = "Dieses Dateiformat wird nicht unterstützt.";
const LINK_ALT = "Der Link ist abgelaufen oder ungültig — bitte einen neuen anfordern.";
const KONTO_GESPERRT = `Dieses Konto ist gesperrt — ${FRAGEN}`;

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
  [kode("409", "PT409"), () => KOLLISION_MELDUNG],
  [kode("40001", "40P01"), () => BESCHAEFTIGT],
  [/deadlock detected|could not serialize access/i, () => BESCHAEFTIGT],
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
  [kode("23514"), () => UNGUELTIG],
  [/violates check constraint/i, () => UNGUELTIG],
  [kode("22001"), () => ZU_LANG],
  [/value too long for type/i, () => ZU_LANG],
  // PostgREST : keine Zeile ; Server älter als die App (Funktion, Tabelle, Spalte fehlt).
  [/PGRST116|JSON object requested|result contains 0 rows/i, () => NICHT_GEFUNDEN],
  [/PGRST20[245]|schema cache|\b(?:function|relation|column) .{1,160} does not exist/i, () => SERVER_ALT],
  [kode("42883", "42P01", "42703"), () => SERVER_ALT],
  [kode("57014"), () => FRIST],
  [/statement timeout|canceling statement/i, () => FRIST],
  // Netz und Fristen.
  [/Failed to send a request to the Edge Function/i, () => NETZ],
  [/Failed to fetch|Load failed|NetworkError|Network ?request failed|fetch failed|ERR_NETWORK|ERR_INTERNET|ECONNRESET|ECONNREFUSED|socket hang up|net::ERR/i, () => NETZ],
  [/Lesen hat nicht geantwortet|Schreiben hat nicht geantwortet|timed? ?out|\bAbortError\b|signal is aborted/i, () => FRIST],
  [kode("408"), () => FRIST],
  // Ein Teil der App liess sich nicht laden (nach « Failed to fetch » : ohne Netz bleibt es « Keine Verbindung »).
  [/Loading (?:CSS )?chunk|dynamically imported module|Importing a module script failed/i, () => NEU_LADEN],
  // Dateien.
  [kode("413"), () => ZU_GROSS],
  [/payload too large|entity too large|exceeded the maximum allowed size/i, () => ZU_GROSS],
  [kode("415"), () => FORMAT],
  [/mime type .{0,80}not supported|unsupported media type|invalid_mime_type/i, () => FORMAT],
  // Sitzung, Last, Sperre, Server.
  [/JWT expired|invalid JWT|Auth session missing|Invalid Refresh Token|refresh_token_not_found|not authenticated|PGRST301|session_not_found|Session from session_id claim/i, () => SITZUNG],
  [kode("401"), () => SITZUNG],
  [kode("429"), () => ZU_VIELE],
  [/rate limit|too many requests|over_request_rate_limit/i, () => ZU_VIELE],
  [kode("402"), () => GESPERRT],
  [/exceed_egress|\bquota\b|spend cap|project is restricted/i, () => GESPERRT],
  [kode("50[0-4]"), () => SERVER],
  [/Internal Server Error|Bad Gateway|Service Unavailable|Gateway Time-?out|Edge Function returned a non-2xx/i, () => SERVER],
  // Supabase Auth (Passwort setzen / ändern, Anmeldung).
  [/Invalid login credentials/i, () => "E-Mail oder Passwort falsch."],
  [/should be different from the old password|same_password/i, () => "Das neue Passwort muss sich vom alten unterscheiden."],
  [/Password should be at least (\d+)/i, (m) => `Das Passwort ist zu kurz — mindestens ${m[1]} Zeichen.`],
  [/Password should contain at least one character of each:/i, (m) => passwortZusammensetzung(m.input)],   // L-REFUS-3 · P100-11 : aussi quand l'appelant ne passe que `error.message`
  [/weak[_ ]password|password is known to be weak|pwned/i, () => "Dieses Passwort ist zu leicht zu erraten — bitte ein anderes wählen."],
  [/Email not confirmed|email_not_confirmed/i, () => "Dieses Konto ist noch nicht aktiviert — bitte den Einladungslink öffnen."],
  [/User already registered|email_exists|user_already_exists/i, () => "Für diese E-Mail gibt es schon ein Konto."],
  [/Unable to validate email|invalid email|email_address_invalid/i, () => "Die E-Mail-Adresse ist ungültig."],
  [/User not found|user_not_found/i, () => "Dieses Konto wurde nicht gefunden."],
  [/reauthentication|requires recent login|reauthentication_needed/i, () => "Bitte zuerst neu anmelden und dann das Passwort ändern."],
  [/otp_expired|link is invalid or has expired|Token has expired or is invalid/i, () => LINK_ALT],
  [/you can only request this after (\d+) seconds?/i, (m) => `Bitte ${m[1]} Sekunden warten und dann erneut versuchen.`],
  [/user is banned|user_banned/i, () => KONTO_GESPERRT],
  // JavaScript-Interna.
  [/Cannot read propert|undefined is not an object|is not a function|is not defined|Maximum call stack|Unexpected token|is not iterable|Cannot set propert/i, () => INTERN],
  [/\bJSON\b.*\b(parse|position)\b|Unexpected end of JSON/i, () => INTERN],
  // Ein `toast(e.message)` ohne Nachricht.
  [/^\s*(?:undefined|null|NaN|\[object Object\])\s*$/, () => ALLGEMEIN],
];

// L-REFUS-3 · P100-11 (11.11.2026) — DER CODE ZUERST, DER TEXT DANACH.
// `@supabase/auth-js` gibt jedem Fehler einen stabilen `code` (weak_password,
// over_email_send_rate_limit, same_password …) ; der englische Text wechselt
// mit der Einstellung des Projekts. Beim « weak_password » der Zusammensetzung
// (« Password should contain at least one character of each: … ») fand keine
// Textregel etwas, und der Satz kam englisch auf den Bildschirm. Ein Fehler-
// objekt mit `code` wird darum zuerst am Code gelesen ; Postgres/PostgREST-
// Codes (42501, 23505, PGRST116 …) laufen durch dieselben Regeln wie im Text.
const ZEICHENARTEN = [
  [/[a-z]{5,}/, "Kleinbuchstaben"], [/[A-Z]{5,}/, "Großbuchstaben"], [/[0-9]{5,}/, "Ziffern"],
];
function passwortZusammensetzung(text) {
  const m = String(text || "").match(/at least one character of each:\s*(.+)$/is);
  if (!m) return null;
  const teile = m[1].split(/,\s+/).map((t) => t.trim()).filter(Boolean);
  const arten = teile.map((t) => { for (const [muster, name] of ZEICHENARTEN) if (muster.test(t)) return name; return "Sonderzeichen"; });
  const liste = [...new Set(arten)];
  const satz = liste.length > 1 ? `${liste.slice(0, -1).join(", ")} und ${liste[liste.length - 1]}` : (liste[0] || "verschiedene Zeichenarten");
  return `Das Passwort muss ${satz} enthalten.`;
}
const SCHWACH = "Dieses Passwort ist zu leicht zu erraten — bitte ein anderes wählen.";
function passwortSchwach(e) {
  const zusammen = passwortZusammensetzung(e && e.message);
  if (zusammen) return zusammen;
  const gruende = Array.isArray(e && e.reasons) ? e.reasons : [];
  const laenge = String((e && e.message) || "").match(/at least (\d+)/i);
  if (gruende.includes("length") || laenge) return laenge ? `Das Passwort ist zu kurz — mindestens ${laenge[1]} Zeichen.` : "Das Passwort ist zu kurz.";
  if (gruende.includes("characters")) return "Das Passwort muss Buchstaben, Ziffern und Sonderzeichen mischen.";
  return SCHWACH;
}
const AUTH_CODE = Object.freeze({
  weak_password: passwortSchwach,
  same_password: () => "Das neue Passwort muss sich vom alten unterscheiden.",
  invalid_credentials: () => "E-Mail oder Passwort falsch.",
  email_not_confirmed: () => "Dieses Konto ist noch nicht aktiviert — bitte den Einladungslink öffnen.",
  email_exists: () => "Für diese E-Mail gibt es schon ein Konto.",
  user_already_exists: () => "Für diese E-Mail gibt es schon ein Konto.",
  email_address_invalid: () => "Die E-Mail-Adresse ist ungültig.",
  user_not_found: () => "Dieses Konto wurde nicht gefunden.",
  reauthentication_needed: () => "Bitte zuerst neu anmelden und dann das Passwort ändern.",
  otp_expired: () => LINK_ALT,
  user_banned: () => KONTO_GESPERRT,
  session_not_found: () => SITZUNG,
  session_expired: () => SITZUNG,
  refresh_token_not_found: () => SITZUNG,
  refresh_token_already_used: () => SITZUNG,
  over_email_send_rate_limit: () => ZU_VIELE,
  over_sms_send_rate_limit: () => ZU_VIELE,
  over_request_rate_limit: () => ZU_VIELE,
});
/** Satz aus `e.code` (Auth-Code oder SQLSTATE/PGRST), sonst `null`. */
function codeSatz(e) {
  const c = e && typeof e === "object" && typeof e.code === "string" ? e.code.trim() : "";
  if (!c) return null;
  if (Object.prototype.hasOwnProperty.call(AUTH_CODE, c)) return AUTH_CODE[c](e);
  if (/^(?:[0-9A-Z]{5}|PGRST\d{3})$/.test(c)) return satzFuer(`code ${c}`);
  return null;
}

// Gerät und Browser — am ROHTEXT geprüft, weil `ohnePraefix` den Fehlernamen
// abschneidet : « NotAllowedError: Permission denied » ist der Browser, nicht
// das Profil ; « QuotaExceededError » ist der volle Gerätespeicher, nicht der Dienst.
const VORAB = [
  [/\bNotAllowedError\b/, BROWSER_ZUGRIFF],
  [/\bQuotaExceededError\b|exceeded the quota/i, GERAET_VOLL],
];
const vorabSatz = (roh) => { for (const [muster, satz] of VORAB) if (muster.test(roh)) return satz; return null; };
// A22 (42) · 14.11.2026 — 23505 n'est pas toujours un doublon. G38 (20261113433220) refuse un second
// compte pour une même Personalakte : errcode 23505, hint « akte_hat_konto », message allemand exact.
// Le hint (ou le message) passe AVANT le code : sinon « Diesen Eintrag gibt es schon », et la personne
// ne sait pas qu'il faut d'abord lâcher ou supprimer l'autre compte.
const AKTE_HAT_KONTO = "Diese Personalakte hat bereits ein aktives Konto — erst jenes Konto lösen oder löschen.";
const HINT_SATZ = Object.freeze({ akte_hat_konto: AKTE_HAT_KONTO });
VORAB.push([/\bakte_hat_konto\b|Personalakte hat bereits ein aktives Konto/i, AKTE_HAT_KONTO]);   VORAB.push([/^\s*Dieser Tankbeleg wurde bereits eingereicht\s*$/, "Dieser Tankbeleg wurde bereits eingereicht. Ist es ein zweiter, echter Beleg, gibt ihn der Kraftstoff-Manager mit Grund frei."]);   // N1 (13.12) : le 23514 du garde trg_11_tankbeleg_doppel — avant le code (sinon « Die Eingabe ist ungültig »)
// P101 (42) · 14.11.2026 · M6.a2-droits — un 42501 de DÉBIT n'est pas un « pas le droit ». A21 (20261113433740,
// trg_15_a21_teamchat_garde) refuse plus de N envois du chat d'équipe en 60 s avec errcode 42501 et le message
// « Team-Chat : zu viele Nachrichten in einer Minute (höchstens N) ». Sans ceci, codeSatz dit la phrase de droit.
// Sous la MÊME clé que le serveur (AUS = le texte d'aujourd'hui) ; la question pure d'abord, la carte ensuite.
// Tout autre 42501 (id d'un autre, RLS) garde la phrase de droit. Banc : src/__tests__/p101-klartext-1114/.
const DROSSEL_SCHALTER = "chat:teamchat_id_drossel";
const DROSSEL_MUSTER = /Team-Chat : zu viele Nachrichten in einer Minute \(höchstens (\d{1,3})\)/;
const drosselSatz = (roh) => {
  const m = roh.match(DROSSEL_MUSTER);
  if (!m || !schalterAn(DROSSEL_SCHALTER)) return null;
  return `Zu viele Nachrichten in einer Minute (höchstens ${m[1]}) — bitte kurz warten und dann erneut senden.`;
};
/** Satz aus `e.hint` (Postgres HINT, vom Server gesetzt), sonst `null`. */
const hintSatz = (e) => { const h = e && typeof e === "object" && typeof e.hint === "string" ? e.hint.trim() : ""; return h && Object.prototype.hasOwnProperty.call(HINT_SATZ, h) ? HINT_SATZ[h] : null; };

// Französisch (RAISE-Texte) und Englisch, die keine Regel nennt.
// 11.11. (mod-lib T5) : `\b` sieht einen Akzentbuchstaben nicht als Wortzeichen — « clé non admise », « écriture refusé » kamen französisch heraus.
const FRANZOESISCH = /(?:^|[^\p{L}\p{N}_])(refus[ée]e?s?|pas de session|interdit|introuvable|impossible|lecture|écriture|sauvegarde|clé|déjà|n'existe pas|non autoris[ée]|manquant)(?![\p{L}\p{N}_])/iu;
// Französische Funktionswörter : zwei verschiedene, und kein deutsches Wort → französisch (Trigger-Texte wie « … n'est pas à moi »).
const FRANZ_WORT = /(?:^|[^\p{L}\p{N}_])((?:les?|une?|ne|pas|que|qui|pour|sans|avec|dans|hors|trop|aucune?|encore|doit|peut|ici|ainsi|rien|sur|ce|cette|il|elle|est|sont|par|et|ou|à|où|aux?|vide|absente?s?|illisible|obligatoire|moi|comme|valeur|préfixe|clefs?|jeton|bornes|bouge|conteneur|manquante?|attendue?|[ndlsc]['’](?=\p{L})|qu['’](?=\p{L}))(?![\p{L}\p{N}_]))/giu;   // HF-IOS 30.11 : sans lookbehind (iOS < 16.4) — le mot est le groupe 1 (matchAll), banc hf-ios
const FRANZ_ABSAGE = /refus|interdit|non autoris|n['’ ]est (?:pas|plus) à|(?:^|[^\p{L}])ne (?:se |s['’ ]|reçoit|change|disparaît)|cesserait|hors des valeurs/iu;
const ENGLISCH_WORT = /\b(the|is|not|failed|error|invalid|unable|cannot|could|denied|unexpected|must|should|does|was|found|missing|required|exception|undefined|failure|requested|returned|for|this|that|after|only|can|please|has|have|been|are|with|while|before|occurred|no|rows|or|database|saving)\b/gi;
const DEUTSCH = /[äöüßÄÖÜ]|\b(der|die|das|nicht|bitte|wurde|keine?|ist|und|fehlgeschlagen|Fehler)\b/;

// « state:ist » ist kein deutsches « ist » : Schlüssel zählen nicht als Wörter.
const istDeutsch = (t) => DEUTSCH.test(t.replace(/\b[a-z]+:[a-z0-9_.]+/g, " "));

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
  if (istDeutsch(t)) return null;
  if (FRANZOESISCH.test(t)) return FRANZ_ABSAGE.test(t) ? ABGELEHNT : ALLGEMEIN;
  const franz = new Set([...t.matchAll(FRANZ_WORT)].map((m) => m[1].toLowerCase()));
  if (franz.size >= 2) return FRANZ_ABSAGE.test(t) ? ABGELEHNT : ALLGEMEIN;
  const englisch = (t.match(ENGLISCH_WORT) || []).length;
  if (englisch >= 2) return ALLGEMEIN;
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
  // Ein Objekt ohne Nachricht bleibt, was es war : `sendeFehlerText` (chat) erkennt es so und setzt seinen eigenen Satz.
  if (typeof e !== "string" && roh === "[object Object]") return roh;
  const kopf = deutscherKopf(roh);
  const rest = ohnePraefix(kopf ? roh.slice(roh.indexOf(": ") + 2) : roh);
  const satz = drosselSatz(roh) || vorabSatz(roh) || hintSatz(e) || codeSatz(e) || satzFuer(rest);   // L-REFUS-3 · P100-11 : le code de l'erreur d'abord
  if (!satz) {
    // Nur ein Funktionspräfix vor einem deutschen Satz : das Präfix fällt weg.
    if (!kopf && rest !== roh && DEUTSCH.test(rest)) return merken(roh, ohneSchluessel(rest));
    return merken(roh, ohneSchluessel(roh));
  }
  const deko = (roh.match(/^\s*([⚠⛔❌✖✗]️?\s*)/u) || [])[1] || "";
  const aus = kopf ? `${kopf.replace(/^\s*[⚠⛔❌✖✗]️?\s*/u, "")} — ${klartext(satz)}` : klartext(satz);   // A4 24.12 : fix:klartext_1223, la phrase sans mot d'informatique, aussi dans une phrase composée
  return merken(roh, deko + aus);
}

// Ein deutscher Satz des Servers, der einen Speicherschlüssel (« state:material »)
// oder einen Rechtschlüssel in Klammern am Ende trägt : der Satz bleibt, der
// Schlüssel wird beim Namen des Hauses genannt (kollisionsText) ; ein
// unbekannter Schlüssel bleibt stehen — ausser als Klammer am Ende einer Absage.
// (`DEUTSCH` kennt keine Grossschreibung am Satzanfang : hier wird nicht danach gefragt.)
const SCHLUESSEL = /(^|[^\p{L}\p{N}_/.:])((?:state|app|plan):[a-z0-9_]+(?![\p{L}\p{N}_:/]))/giu;   // HF-IOS 30.11 : sans lookbehind (iOS < 16.4) — le caractère d'avant (groupe 1) est rendu tel quel
const KLAMMER_ENDE = /\s*\(([a-z][a-z0-9]*(?:[._:][a-z0-9_]+)+)\)\s*$/;
function ohneSchluessel(s) {
  let t = s;
  if (t.includes(":")) t = t.replace(SCHLUESSEL, (_ganz, vor, key) => {
    let name = "";
    try { name = kollisionsMeldung(key, "", null); } catch { name = ""; }
    return vor + (name || key);
  });
  if (/Keine Berechtigung|\bdarf\b|\bdürfen\b/.test(t)) t = t.replace(KLAMMER_ENDE, "");
  return t;
}

function merken(roh, aus) {
  if (aus === roh) return roh;
  ROH.push({ am: Date.now(), roh, angezeigt: aus });
  if (ROH.length > ROH_MAX) ROH.shift();
  try { console.warn("[fehler] Rohtext ersetzt:", roh); } catch { /* ohne Konsole */ }
  return aus;
}
