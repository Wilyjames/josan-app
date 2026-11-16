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
import { lnAbgleichGilt } from "../../lib/lnAbgleich.js";
import { schalterAn } from "../../data/backendFlag.js";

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
  if (azkBrauchtGuthaben(sd, monat)) return true;
  // Z1 (c-lohn1, 11.11.2026) : sous la règle Folgemonat (LN-ABGLEICH, défaut 01.09.2026), le Vormonat
  // posé à la main entre dans le solde dont le Abbau et le Aufbau du Vormonat se PAIENT (nachweis.js,
  // azkFolgemonat) : c'est une Geldquelle — même porte, même Pflichtgrund. Derrière l'interrupteur
  // (AUS : comme avant), parce que cela ajoute une question obligatoire à un geste existant.
  return azkVormonatFolgemonatGrundAn() && !!monat && lnAbgleichGilt(sd, "azkFolgemonatAb", monat);
}
export const AZK_VORMONAT_FOLGEMONAT_SCHALTER = "lohn:azk_vormonat_grund_folgemonat";
function azkVormonatFolgemonatGrundAn() {
  try { return schalterAn(AZK_VORMONAT_FOLGEMONAT_SCHALTER) === true; } catch { return false; }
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

/*  31.10.2026 · B-13 Folge-2 (r363.6, R6-Notiz) — ALTE HAND-VORMONATE OHNE
 *  GRUND. Was von Hand gesetzt wurde, solange „Abbau bezahlen“ AUS war, trägt
 *  keinen Grund — und wird mit dem Einschalten Geldquelle (das bezahlbare
 *  Guthaben zählt die Hand-Vormonate ALLER Monate, `azkGuthabenAusJournal`).
 *  „Ohne Grund“ = leer ODER der Standardtext, den `azkMerkSchreiben` bei AUS
 *  schreibt („AZK Vormonat von Hand gesetzt“, AZK_VORMONAT_GRUND_STANDARD).
 *  Das Panel NENNT sie (Hinweis) ; es ändert nichts von selbst.
 *  `merk` = state:nachweis ({ `${maId}|${monat}` | `${maId}|buero|${monat}` :
 *  { azkVormonat, autor?, datum?, grund? } }). Rend [{ schluessel, maId,
 *  monat, bereich, name }] (sortiert), `name` aus den Stammdaten, wenn bekannt. */
export function azkVormonateOhneGrund(merk, sd = null) {
  const out = [];
  const mas = (sd && sd.mitarbeiter) || [];
  for (const [schluessel, h] of Object.entries(merk && typeof merk === "object" ? merk : {})) {
    if (!h || typeof h !== "object" || h.azkVormonat == null || String(h.azkVormonat).trim() === "") continue;
    if (!leer(h.grund) && String(h.grund).trim() !== AZK_VORMONAT_GRUND_STANDARD) continue;   // bei AUS schreibt azkMerkSchreiben den Standardtext — das ist KEIN Grund
    const t = schluessel.split("|");
    const buero = t.length === 3 && t[1] === "buero";
    const maId = t[0]; const monat = buero ? t[2] : t[1];
    const ma = mas.find((x) => x && String(x.id) === String(maId));
    out.push({ schluessel, maId, monat: monat || "", bereich: buero ? "buero" : "baustelle", name: (ma && ma.name) || maId });
  }
  return out.sort((a, b) => (a.monat < b.monat ? -1 : a.monat > b.monat ? 1 : a.name.localeCompare(b.name)));
}

export const azkVormonateOhneGrundText = (n) =>
  `${n} ${n === 1 ? tt("Hand-Vormonat") : tt("Hand-Vormonate")} ${tt("ohne Grund – bitte prüfen")}`;
