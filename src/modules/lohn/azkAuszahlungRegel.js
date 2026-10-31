// ============================================================
//  31.10.2026 · B-13 (K1E-17) — AZK-AUFBAU UND -ABBAU: BEZAHLT, ZUM GRUNDLOHN,
//  EINGESTELLT VOM LOHN-MANAGER.
//
//  Wortlaut des Inhabers, 31.10.2026 (docs/INHABER-ENTSCHEIDE/
//  K1-ENTSCHEIDE-2026-10-31.md, K1E-17, auf origin/docs/inhaber-entscheide) :
//      « l azk ab/aufbau c est par rapport au grundlohn..c est payer mais
//        laisse tout ces parametre au lohnmanager »
//      « Laisse le parametre au lohnmanager c est lui qui decide »
//
//  DREI EINSTELLUNGEN (Lohn › Konditionen › Absenzen & Lohn), in
//  `sd.azkAuszahlung = { abbauBezahlt, aufbauAusgezahlt, ab }` ; ein Feld,
//  das fehlt, ist der Standard (der Standard selbst wird nicht gespeichert) :
//   · abbauBezahlt      — Standard EIN (K1E-17) : die Stunden, die das Konto
//                          im Monat abgibt (Ist unter Soll), werden zum
//                          Grundlohn bezahlt ; das Konto sinkt wie bisher.
//   · aufbauAusgezahlt  — Standard AUS, weil der Wortlaut vom 19.08.2026 gilt
//                          (docs/ANFORDERUNGEN-WORTLAUT.md:600) :
//                          « les heres supplementaire vont tjrs au compteur ».
//                          EIN : die Aufbau-Stunden des Monats werden zum
//                          Grundlohn ausgezahlt und verlassen das Konto im
//                          selben Monat wieder — nie beides zugleich (Konto
//                          UND Geld), die Regel des n°46.
//   · ab                — Stichtag, Standard 01.11.2026. Ein Monat folgt den
//                          Einstellungen, wenn sein ERSTER TAG am Stichtag oder
//                          danach liegt (wie die UP-Regel von B-05). Frühere
//                          Monate rechnen unverändert, auch neu gerechnet ;
//                          es gibt keine Datenmigration und keine Rückrechnung.
//
//  BEWERTUNG : Stunden × GRUNDLOHN des Mitarbeiters (`grundlohnAm`, die Zeile
//  Grundlohn des Nachweises) — nie der Stundensatz mit Funktionszusatz, nie
//  ein Zuschlag. Das Geld ist EINE Lohnart-Zeile je Richtung, einmal gerundet
//  (`geldLinie`, n°230) ; Lohn-Monat und DATEV lesen dieselbe Zahl.
//
//  Kein neues Recht : die Felder stehen im Konditionen-Schirm des Lohns und
//  schreiben die Stammdaten wie die Absenz-Regeln daneben (bestehendes Recht).
//  Diese Datei ist rein : weder Magazin noch Netz.
// ============================================================

export const AZK_AUSZAHLUNG_AB_STANDARD = "2026-11-01";
export const AZK_ABBAU_BEZAHLT_STANDARD = true;
export const AZK_AUFBAU_AUSGEZAHLT_STANDARD = false;

import { geldLinie } from "../../lib/lohn.js";

const ISO_TAG = /^(\d{4})-(\d{2})-(\d{2})$/;
const R2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Die drei Einstellungen, mit ihren Standards aufgefüllt. */
export function azkAuszahlungEinstellungen(sd) {
  const roh = (sd && sd.azkAuszahlung && typeof sd.azkAuszahlung === "object") ? sd.azkAuszahlung : {};
  const ab = typeof roh.ab === "string" && ISO_TAG.test(roh.ab.trim()) ? roh.ab.trim() : AZK_AUSZAHLUNG_AB_STANDARD;
  return {
    abbauBezahlt: typeof roh.abbauBezahlt === "boolean" ? roh.abbauBezahlt : AZK_ABBAU_BEZAHLT_STANDARD,
    aufbauAusgezahlt: typeof roh.aufbauAusgezahlt === "boolean" ? roh.aufbauAusgezahlt : AZK_AUFBAU_AUSGEZAHLT_STANDARD,
    ab,
  };
}

/** Folgt der Monat („YYYY-MM“ oder ein Datum darin) den Einstellungen ? */
export function azkAuszahlungGilt(sd, monat) {
  const m = /^\s*(\d{4})-(\d{2})/.exec(String(monat == null ? "" : monat));
  if (!m) return false;   // ohne Monat : nichts bezahlen — das heutige Verhalten
  return `${m[1]}-${m[2]}-01` >= azkAuszahlungEinstellungen(sd).ab;
}

/** Das Geld des Monats aus der AZK-Bewegung : `null` vor dem Stichtag, ohne
 *  Grundlohn oder ohne Bewegung — dann ändert sich nichts. `azk` = das Konto
 *  des Monats (aufbau/abbau in Stunden), `grundlohn` = €/h der Grundlohn-Zeile. */
export function azkAuszahlungFuer(sd, monat, azk, grundlohn) {
  if (!azk || !(+grundlohn > 0) || !azkAuszahlungGilt(sd, monat)) return null;
  const e = azkAuszahlungEinstellungen(sd);
  const abbauStunden = e.abbauBezahlt ? R2(Math.max(0, +azk.abbau || 0)) : 0;
  const aufbauStunden = e.aufbauAusgezahlt ? R2(Math.max(0, +azk.aufbau || 0)) : 0;
  if (!abbauStunden && !aufbauStunden) return null;
  const abbauEuro = geldLinie(abbauStunden * grundlohn);
  const aufbauEuro = geldLinie(aufbauStunden * grundlohn);
  return { ab: e.ab, grundlohn: +grundlohn, abbauStunden, abbauEuro, aufbauStunden, aufbauEuro,
    betrag: geldLinie(abbauEuro + aufbauEuro) };
}

// Der Schreiber der drei Felder (components/AzkAuszahlungFelder.jsx).
const STANDARD = { abbauBezahlt: AZK_ABBAU_BEZAHLT_STANDARD, aufbauAusgezahlt: AZK_AUFBAU_AUSGEZAHLT_STANDARD, ab: AZK_AUSZAHLUNG_AB_STANDARD };
const TEXT = { abbauBezahlt: "AZK-Abbau wird bezahlt", aufbauAusgezahlt: "AZK-Aufbau wird ausgezahlt", ab: "AZK-Auszahlung gilt ab" };

/** Die Regel zuerst, der Zeuge danach (S164-5). Ein Wert gleich dem Standard
 *  wird nicht gespeichert ; ohne Feld gilt der Standard. */
export function azkAuszahlungSetzen(sd, setStammdaten, journal, feld, wert) {
  if (feld === "ab" && !ISO_TAG.test(String(wert || ""))) return;
  const vorher = azkAuszahlungEinstellungen(sd)[feld];
  if (wert === vorher) return;
  const roh = { ...((sd && sd.azkAuszahlung) || {}) };
  if (wert === STANDARD[feld]) delete roh[feld]; else roh[feld] = wert;
  const neu = { ...sd }; if (Object.keys(roh).length) neu.azkAuszahlung = roh; else delete neu.azkAuszahlung;
  setStammdaten(neu);
  const wort = (x) => (typeof x === "boolean" ? (x ? "ja" : "nein") : x);
  if (journal) journal("azk_auszahlung_geaendert", { regel: TEXT[feld] }, wort(vorher), wort(wert));
}
