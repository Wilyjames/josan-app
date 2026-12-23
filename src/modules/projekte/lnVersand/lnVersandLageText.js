// ============================================================
//  P5-MAIL-LN (23.12.2026) — les phrases et le secours de LnVersandLage.jsx. PUR (ni React, ni réseau).
// ============================================================
import { tt } from "../../../i18n.js";
import { ZEITZONE } from "./lnMailRegeln.js";
import { projektLage } from "./lnMailLage.js";

const GRUND = { bestaetigung: "wartet auf eine Bestätigung", kein_absender: "kein Absender bereit", keine_empfaenger: "keine Empfänger", ohne_nummer: "LN ohne Nummer",
  ohne_signatur: "LN ohne Unterschrift", nicht_eingerichtet: "Microsoft nicht eingerichtet", token: "Anmeldung bei Microsoft fehlgeschlagen", pdf: "PDF fehlt oder ist zu groß" };
const zeit = (iso) => (iso ? new Date(iso).toLocaleString("de-DE", { timeZone: ZEITZONE, dateStyle: "short", timeStyle: "short" }) : "");

/** Ce que l'écran sait sans la fonction de bord : les réglages (les LN restent « nicht gelesen »). */
export function lageAusEinstellungen(d, buero, { mailRegeln = false, jetzt = new Date() } = {}) {
  const zeilen = new Map((d.einstellungen || []).map((e) => [String(e.projekt_key), e]));
  const g = zeilen.get("*") || {};
  const global = { empfaenger: { an: g.an, cc: g.cc, bcc: g.bcc }, plan: g.plan || {}, zustaendig: g.zustaendig, vertretung: g.vertretung };
  const absender = (d.absender || []).map((a) => ({ ...a, testmail_ok: a.testmail_status === "ok" }));
  return (buero || []).map((p) => {
    const e = zeilen.get(String(p.id));
    const l = projektLage({ projekt: { key: String(p.id), name: p.titel || String(p.id), bestaetigt: true, plan: (e && e.plan) || {},
      einstellungen: e ? { zustaendig: e.zustaendig, vertretung: e.vertretung, empfaenger: { an: e.an, cc: e.cc, bcc: e.bcc }, aktiv: e.aktiv === true } : { aktiv: false } },
    global, absender, perioden: null, regeln: { mailRegeln }, jetzt });
    return { ...l, bestaetigt: null, ja: null };   // le oui n'est pas jugé ici
  });
}

/** La phrase du dernier passage : ce qu'il a DONNÉ, jamais seulement « gelaufen ». */
export function laufSatz(lauf) {
  if (!lauf || !lauf.am) return tt("Der automatische Versand ist noch nie gelaufen.");
  const e = lauf.ergebnis;
  const kopf = `${tt("Letzter Durchgang")}: ${zeit(lauf.am)}`;
  if (!e) return `${kopf} · ${tt("Ergebnis nicht bekannt")}`;
  if (e.ok === false) return `${kopf} · ${tt("nichts gesendet")}: ${tt(GRUND[e.grund] || "Fehler")}`;
  const gruende = Object.keys(e.nicht || {}).map((k) => tt(GRUND[k] || "Fehler"));
  return `${kopf} · ${e.gesendet > 0 ? `${e.gesendet} LN ${tt("gesendet")}` : tt("nichts gesendet")}${gruende.length ? `: ${[...new Set(gruende)].join(", ")}` : ""}`;
}
/** Les retours : rien à lire avant le premier envoi, lus, ou pas lisibles. */
export function ruecklaufSatz(lauf, gesamt) {
  const e = lauf && lauf.ergebnis && lauf.ergebnis.eingang;
  if (!gesamt) return tt("Rückläufe werden erst nach dem ersten Versand gelesen.");
  if (!e) return "";
  return e.ok ? tt("Rückläufe: Postfächer gelesen.") : `${tt("Rückläufe konnten nicht gelesen werden")}${e.fehler ? ` (${e.fehler})` : ""}.`;
}
