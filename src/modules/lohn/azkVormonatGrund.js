// ============================================================
//  31.10.2026 · B-13 Folge (r363.6) — DER VON HAND GESETZTE AZK-VORMONAT
//  ALS GELDQUELLE BRAUCHT EINEN GRUND.
//
//  Seit B-13 ist ein von Hand gesetzter Vormonat (`state:nachweis`,
//  Journal-Art „korrektur“) eine Quelle des bezahlbaren Guthabens
//  (`azkGuthabenAusJournal`) — sobald der Lohn-Manager den Abbau bezahlen
//  lässt und der Monat ab dem Stichtag gilt (`azkBrauchtGuthaben`). Eine
//  Zahl, die Geld auslöst, wird wie die Korrekturzeilen des Kontos
//  (`azkKorrekturRepository.korrigieren` / `zuruecknehmen`) MIT Grund,
//  Akteur und Verlauf-Eintrag gesetzt — in BEIDE Richtungen (setzen und
//  zurück auf automatisch), denn beide bewegen Geld.
//
//  ENTSCHIEDEN: Pflicht nur, wenn der Vormonat Geldquelle ist (Schalter
//  „Abbau bezahlen“ EIN, Monat ab Stichtag). Sonst bleibt der Ablauf wie
//  bisher (kein Dialog) — Grund: der Schalter steht im Standard AUS, ohne
//  ihn ist die Zahl keine Geldquelle, und nichts Bestehendes ändert sich.
//
//  Reine Logik + der Dialog (`frage()`, n°124 — nie ein prompt) ; der
//  NachweisTab ruft nur `azkVormonatGrundFragen` und `azkVormonatVerlaufGrund`.
// ============================================================
import { azkBrauchtGuthaben } from "./azkAuszahlungRegel.js";
import { tt } from "../../i18n.js";

export const AZK_VORMONAT_GRUND_FEHLT = "Ohne Grund wird der AZK-Vormonat nicht gesetzt (Geldquelle für den bezahlten Abbau).";
export const AZK_VORMONAT_GRUND_STANDARD = "AZK Vormonat von Hand gesetzt";

const leer = (v) => String(v ?? "").trim() === "";
const zahl = (v) => {
  const n = parseFloat(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
};

/** Ändert die Eingabe den gemerkten Hand-Wert ? (leer = zurück auf
 *  automatisch ; ohne Hand-Wert ist „leer“ keine Änderung.) */
export function azkVormonatAendert(eingabe, handWert = null) {
  if (leer(eingabe)) return handWert != null;
  return handWert == null || zahl(eingabe) !== zahl(handWert);
}

/** Ist der Hand-Vormonat in diesem Monat eine Geldquelle ? */
export function azkVormonatIstGeldquelle(sd, monat) {
  return !!azkBrauchtGuthaben(sd, monat);
}

/** Braucht diese Eingabe einen Pflichtgrund ? */
export function azkVormonatGrundNoetig({ sd, monat, eingabe, handWert = null } = {}) {
  return azkVormonatIstGeldquelle(sd, monat) && azkVormonatAendert(eingabe, handWert);
}

/** Die Tür vor `setVormonat` : fragt den Grund, wenn er Pflicht ist.
 *  Rend `{ ok, grund, unveraendert? }` :
 *   – keine Geldquelle → `{ ok: true, grund: null }` (Ablauf wie bisher) ;
 *   – Geldquelle, nichts geändert → `{ ok: false, unveraendert: true }`
 *     (kein Schreiben : der gemerkte Grund bleibt, kein leerer Verlauf) ;
 *   – Geldquelle, geändert → Dialog mit Pflichtfeld ; Abbruch oder leer →
 *     `{ ok: false }`, sonst `{ ok: true, grund }`. */
export async function azkVormonatGrundFragen({ sd, monat, eingabe, handWert = null, name = "", frageFn = null } = {}) {
  if (!azkVormonatIstGeldquelle(sd, monat)) return { ok: true, grund: null };
  if (!azkVormonatAendert(eingabe, handWert)) return { ok: false, unveraendert: true };
  const fn = frageFn || (await import("../../lib/frage.js")).frage;
  const zurueck = leer(eingabe);
  const a = await fn({
    titel: zurueck ? tt("AZK Vormonat wieder automatisch") : tt("AZK Vormonat von Hand setzen"),
    text: `${name ? name + " · " : ""}${monat}: ${zurueck ? tt("zurück auf die Kette") : zahl(eingabe).toLocaleString("de-DE") + " h"} — ${tt("der Vormonat ist Quelle des bezahlten AZK-Abbaus (Lohn-Einstellung). Grund, Akteur und Datum gehen in den Verlauf und ins AZK-Journal.")}`,
    eingabe: { label: tt("Grund"), pflicht: true },
    okLabel: zurueck ? tt("Zurücksetzen") : tt("Setzen"),
    gefahr: zurueck,   // setzen ist kein Löschen : kein Papierkorb, kein roter Knopf ; zurück auf automatisch entfernt den Hand-Wert
  });
  if (!a || !a.ok || leer(a.text)) return { ok: false };
  return { ok: true, grund: String(a.text).trim() };
}

/** Die Grund-Spalte des Verlaufs (`logEreignis({ grund })`) : wie bisher,
 *  und mit dem Pflichtgrund dahinter, wenn es einen gibt. */
export function azkVormonatVerlaufGrund({ name = "", monat = "", zurueck = false, grund = null } = {}) {
  const basis = zurueck
    ? `AZK Vormonat ${name} · ${monat} wieder automatisch (Kette)`
    : `AZK Vormonat ${name} · ${monat} von Hand gesetzt`;
  return leer(grund) ? basis : `${basis} — ${String(grund).trim()}`;
}
