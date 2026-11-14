// ============================================================
//  LOHN-EINSTELLUNGEN · Tranche 1 (14.11.2026, M3.lohnein) — DER KATALOG
//  des « zusätzlichen Lohns » (Abschnitt A des Konzepts v2,
//  coord/bus-1111 travail/M3.app37/lohn-einstellungen-konzept.md ;
//  Inventar : travail/M4.r-paie-39/LOHN-PARAMETER-INVENTAIRE.md, Tabelle 1).
//
//  Eine Zeile je Parameter. Der Schirm (LohnEinstellungen.jsx) wird NUR aus
//  dieser Liste gebaut : was hier steht, steht am Schirm.
//
//  STANDARD = HEUTE : kein Standard ist hier abgeschrieben. Jeder Wert wird aus
//  der Konstante des Codes GELESEN, die die Rechnung heute benutzt. Ohne
//  gespeicherte Version liest man also genau das, was heute gerechnet wird.
//
//  ARTEN :
//   · "editor"      — schon heute einstellbar UND datiert, mit eigenem Editor
//                     (ZuschlagSaetze, Konditionen, AZK …) : nicht kopiert, der
//                     Schirm zeigt den Wert und führt zum bestehenden Editor ;
//   · "einstellung" — neu einstellbar, als datierte Version in
//                     state:lohneinstellungen (append-only). `angebunden` sagt,
//                     ob die Lohnrechnung die Version schon liest ; solange
//                     nicht, bleibt die Zeile lesend (« Anbindung folgt ») —
//                     nie ein Speichern, das nichts bewirkt ;
//   · "offen"       — Entscheidung des Inhabers offen (Konzept §5) : LESEND,
//                     mit Band « Entscheidung offen », die Rechnung bleibt ;
//   · "code"        — fest im Code (oder Build) : lesend, « Code fest ».
//  Keine Namen, keine echten Beträge : nur die Standards des Codes.
// ============================================================
import { ZUSCHLAG_DEF, UEZ_REFERENZ_STANDARD, EUR_PRO_STUNDE_MAX, AUSFALL_OHNE_ZUSCHLAEGE_AB, VMA_DEF, LN_VMA, MINDEST_TAG_MINUTEN, MINDEST_PFLICHT_AB } from "../../../lib/lohn.js";
import { NZ_MAX_6H, NZ_MAX_STUNDEN, FZ_GANZE_SCHICHT, WERKSTUDENT_OHNE_ZULAGEN, VMA_AUSSENDIENST_EUR, LN_OPT_AB } from "../../../lib/lnOptimierung.js";
import { LN_ABGLEICH_AB } from "../../../lib/lnAbgleich.js";
import { NACHWEIS_SAETZE_STANDARD } from "../nachweis.js";
import { AZK_AUSZAHLUNG_AB_STANDARD, AZK_ABBAU_BEZAHLT_STANDARD, AZK_ABBAU_OHNE_GUTHABEN_STANDARD, AZK_AUFBAU_AUSGEZAHLT_STANDARD } from "../azkAuszahlungRegel.js";

export const LOHN_EINSTELLUNGEN_KEY = "state:lohneinstellungen";
export const LOHN_EINSTELLUNGEN_SCHALTER = "lohn:einstellungen";
export const LOHN_EINSTELLUNGEN_RECHT = "lohn.einstellungen_pflegen";
/** Wer schreibt, solange die Rechte-Tabelle nicht gelesen ist : Administrator + Lohnbuchhaltung (Lohnmanager). */
export const LOHN_EINSTELLUNGEN_RECHT_STANDARD = Object.freeze(["master", "lohn"]);

/** Die 7 offenen Entscheidungen des Inhabers (Konzept §5) — Text am Band. */
export const ENTSCHEIDUNG_OFFEN = Object.freeze({
  1: "FZ: 125 % (Standard, Konditionen) gegen 100 % (LN-Versionen, Nachweis) — eine Quelle, welcher Wert?",
  2: "Stichtage (sd.*Ab): öffnen oder lesend lassen?",
  3: "Standards, die wohl gegen das Gesetz verstoßen (Krank nur Vollzeit, Urlaub Teilzeit, Teilzeit/Werkstudent ohne Zulagen)",
  4: "Fehlt im Code: Mindestlohn, Midijob, Pfändungsfreigrenze",
  5: "Bundesland der Feiertage (heute Hessen fest)",
  6: "Pausen: drei Kopien, Schichtmodell ohne Pause",
  7: "Minijob-Grenze: ab wann datieren?",
});

const regel = (id) => ZUSCHLAG_DEF.regeln.find((r) => r.id === id) || {};
const zuschlagText = (r) => `${r.proz} %${r.von ? ` ${r.von}–${r.bis}` : ""}${r.aktiv === false ? " (aus)" : ""} · Lohnart ${r.lohnart}`;
const janein = (b) => (b ? "an" : "aus");
const datum = (iso) => (iso && /^\d{4}-\d{2}/.test(iso) ? `${iso.slice(8, 10) ? `${iso.slice(8, 10)}.` : ""}${iso.slice(5, 7)}.${iso.slice(0, 4)}` : String(iso || "—"));

const EDITOR_ZUSCHLAG = Object.freeze({ seg: "konditionen", text: "Zuschlagssätze (Konditionen)" });
const EDITOR_KONDITIONEN = Object.freeze({ seg: "konditionen", text: "Konditionen" });
const EDITOR_AZK = Object.freeze({ seg: "azk", text: "AZK-Einstellungen" });

/** Abschnitt A — « Zusätzlicher Lohn ». Reihenfolge = Konzept A1…A19 ; `inventar` = Zeile der Tabelle 1. */
export const LOHN_EINSTELLUNGEN = Object.freeze([
  { id: "A1-nacht", nr: "A1", inventar: "T1-1", label: "Nachtzuschlag", art: "editor", editor: EDITOR_ZUSCHLAG, lohnarten: [8100], standard: zuschlagText(regel("z-nacht")), garde: "§3b EStG: steuerfreie Grenzen beachten" },
  { id: "A1-sonntag", nr: "A1", inventar: "T1-2", label: "Sonntagszuschlag", art: "editor", editor: EDITOR_ZUSCHLAG, lohnarten: [8101], standard: zuschlagText(regel("z-so")), garde: "§3b EStG: steuerfreie Grenzen beachten" },
  { id: "A1-feiertag", nr: "A1", inventar: "T1-3", label: "Feiertagszuschlag", art: "editor", editor: EDITOR_ZUSCHLAG, lohnarten: [8102], standard: zuschlagText(regel("z-fei")), garde: "§3b EStG: steuerfreie Grenzen beachten" },
  { id: "A1-samstag", nr: "A1", inventar: "T1-4", label: "Samstagszuschlag", art: "editor", editor: EDITOR_ZUSCHLAG, lohnarten: [8103], standard: zuschlagText(regel("z-sa")) },
  { id: "A2-ln-versionen", nr: "A2", inventar: "T1-5", label: "LN-Zuschlagsversionen (eingespielt)", art: "code", lohnarten: [8100, 8101, 8102], standard: `NZ 23–06 25 % · SZ 50 % · FZ 100 % · ÜZ 25 % über ${UEZ_REFERENZ_STANDARD} h · ab ${datum(LN_ABGLEICH_AB)}`, hinweis: "Werden beim Laden wieder eingespielt; Änderung über die Zuschlagssätze." },
  { id: "A3-fz-abweichung", nr: "A3", inventar: "T1-3, T1-17", label: "Feiertagszuschlag: Abweichung 125 % / 100 %", art: "offen", offen: 1, lohnarten: [8102], standard: `Standard ${regel("z-fei").proz} % · LN-Versionen und Nachweis ${NACHWEIS_SAETZE_STANDARD.fz} %` },
  { id: "A4-uez-referenz", nr: "A4", inventar: "T1-6", label: "Überstunden ab (Tagesreferenz)", art: "editor", editor: EDITOR_ZUSCHLAG, standard: `${UEZ_REFERENZ_STANDARD} h je Regel` },
  { id: "A18-eur-max", nr: "A18", inventar: "T1-7", label: "Zuschlag in €/h: Höchstwert der Eingabe", art: "code", standard: `${EUR_PRO_STUNDE_MAX} €/h` },
  { id: "A18-prozent", nr: "A18", inventar: "T1-8", label: "Prozentsatz: Nachkommastellen", art: "code", standard: "1 Nachkommastelle (abgeschnitten)" },
  { id: "A5-basis-ab", nr: "A5", inventar: "T1-9", label: "Zuschlagsbasis = Grundlohn ohne Zusatz, ab", art: "offen", offen: 2, standard: `${datum(LN_ABGLEICH_AB)} (sd.zuschlagBasisAb)` },
  { id: "A6-ausfall", nr: "A6", inventar: "T1-10", label: "Ausfall (bezahlt): Zuschläge einrechnen", art: "editor", editor: EDITOR_KONDITIONEN, standard: "aus · nur für Schichten vor dem Stichtag" },
  { id: "A6-ausfall-ab", nr: "A6", inventar: "T1-10", label: "Ausfall ohne Zuschläge, Stichtag", art: "offen", offen: 2, standard: datum(AUSFALL_OHNE_ZUSCHLAEGE_AB) },
  { id: "A7-vertrag", nr: "A7", inventar: "T1-11", label: "Zulagen je Vertragsart", art: "offen", offen: 3, standard: "Katalog des Codes (Geschäftsführer/Teilzeit ohne)", garde: "§4 TzBfG: Gleichbehandlung Teilzeit" },
  { id: "A8-nz-6h", nr: "A8", inventar: "T1-12", label: "Nachtzuschlag höchstens N Stunden je Schicht", art: "einstellung", schluessel: "nz.max6h", typ: "schalter", wert: NZ_MAX_6H, standard: janein(NZ_MAX_6H), hinweis: `gilt ab ${datum(LN_OPT_AB)}`, lohnarten: [8100] },
  { id: "A8-nz-stunden", nr: "A8", inventar: "T1-12", label: "Nachtzuschlag: Höchststunden", art: "einstellung", schluessel: "nz.maxStunden", typ: "stunden", wert: NZ_MAX_STUNDEN, standard: `${NZ_MAX_STUNDEN} h`, min: 1, max: 10, lohnarten: [8100] },
  { id: "A9-fz-schicht", nr: "A9", inventar: "T1-13", label: "Feiertagszuschlag auf die ganze Schicht", art: "einstellung", schluessel: "fz.ganzeSchicht", typ: "schalter", wert: FZ_GANZE_SCHICHT, standard: janein(FZ_GANZE_SCHICHT), hinweis: `gilt ab ${datum(LN_OPT_AB)} · Schalter lohn:feiertag_stundengenau geht vor`, lohnarten: [8102] },
  { id: "A10-werkstudent", nr: "A10", inventar: "T1-14", label: "Werkstudent ohne Zulagen", art: "offen", offen: 3, standard: janein(WERKSTUDENT_OHNE_ZULAGEN), garde: "Gleichbehandlung" },
  { id: "A11-pause-ab", nr: "A11", inventar: "T1-15", label: "Pause in den Zuschlägen, ab", art: "offen", offen: 2, standard: `${datum(LN_ABGLEICH_AB)} (sd.pauseZuschlagAb)` },
  { id: "A12-feiertage", nr: "A12", inventar: "T1-16", label: "Feiertage (Liste)", art: "editor", editor: EDITOR_KONDITIONEN, standard: `${ZUSCHLAG_DEF.feiertage.length} Tage 2026, andere Jahre berechnet` },
  { id: "A12-land", nr: "A12", inventar: "T1-16", label: "Bundesland der Feiertage", art: "offen", offen: 5, standard: "Hessen (Code fest)" },
  { id: "A17-nachweis", nr: "A17", inventar: "T1-17", label: "Sätze im Nachweis", art: "editor", editor: EDITOR_KONDITIONEN, offen: 1, standard: `ÜZ ${NACHWEIS_SAETZE_STANDARD.uez} % · NZ ${NACHWEIS_SAETZE_STANDARD.nz} % · SZ ${NACHWEIS_SAETZE_STANDARD.sz} % · FZ ${NACHWEIS_SAETZE_STANDARD.fz} %` },
  { id: "A13-funktion", nr: "A13", inventar: "T1-18", label: "Funktionszusätze", art: "editor", editor: EDITOR_KONDITIONEN, standard: "global je Funktion, sonst je Mitarbeiter" },
  { id: "A14-mindest", nr: "A14", inventar: "T1-19", label: "Aufstockung auf Mindestminuten je Tag", art: "einstellung", schluessel: "mindest.tagMinuten", typ: "minuten", wert: MINDEST_TAG_MINUTEN, standard: `${MINDEST_TAG_MINUTEN} min · ab ${datum(MINDEST_PFLICHT_AB)} · nur Baustelle, kein Minijob`, min: 0, max: 600, warnung: "Wirkt auf jeden Arbeitstag jedes Mitarbeiters.", lohnarten: [1006] },
  { id: "A15-vma", nr: "A15", inventar: "T1-20", label: "Verpflegungsmehraufwand (Versionen)", art: "editor", editor: EDITOR_KONDITIONEN, lohnarten: [1005], standard: `${VMA_DEF.modus} · ${VMA_DEF.satz} € ab ${VMA_DEF.schwelle} h` },
  { id: "A15-ln-vma-satz", nr: "A15", inventar: "T1-21", label: "LN-VMA: Satz", art: "einstellung", schluessel: "vma.ln.satz", typ: "euro", wert: LN_VMA.satz, standard: `${LN_VMA.satz} €`, min: 0, max: VMA_DEF.satz, warnung: "Pauschale steuerfrei: höchstens der gesetzliche Satz.", lohnarten: [1005] },
  { id: "A15-ln-vma-schwelle", nr: "A15", inventar: "T1-21", label: "LN-VMA: ab Stunden netto", art: "einstellung", schluessel: "vma.ln.schwelle", typ: "stunden", wert: LN_VMA.schwelle, standard: `${LN_VMA.schwelle} h`, min: 1, max: 24, lohnarten: [1005] },
  { id: "A15-aussendienst", nr: "A15", inventar: "T1-22", label: "VMA Außendienst", art: "editor", editor: EDITOR_KONDITIONEN, lohnarten: [1005], standard: `${VMA_AUSSENDIENST_EUR} €` },
  { id: "A16-azk", nr: "A16", inventar: "T1-23", label: "AZK-Auszahlung", art: "editor", editor: EDITOR_AZK, lohnarten: [1007, 1008], standard: `ab ${datum(AZK_AUSZAHLUNG_AB_STANDARD)} · Abbau bezahlt ${janein(AZK_ABBAU_BEZAHLT_STANDARD)} · ohne Guthaben ${janein(AZK_ABBAU_OHNE_GUTHABEN_STANDARD)} · Aufbau ausgezahlt ${janein(AZK_AUFBAU_AUSGEZAHLT_STANDARD)}` },
  { id: "A19-revue", nr: "A19", inventar: "T1-24", label: "VITE_LOHN_REVUE_LIB", art: "code", standard: "Build-Variable (nicht im Betrieb einstellbar)" },
]);

/** Ein Eintrag nach Schlüssel (nur Art « einstellung »). */
export const eintragFuer = (schluessel) => LOHN_EINSTELLUNGEN.find((e) => e.art === "einstellung" && e.schluessel === schluessel) || null;
