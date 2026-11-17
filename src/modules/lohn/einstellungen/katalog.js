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
import { NZ_MAX_6H, NZ_MAX_STUNDEN, FZ_GANZE_SCHICHT, WERKSTUDENT_OHNE_ZULAGEN, VMA_AUSSENDIENST_EUR, MINIJOB_GRENZE_EUR, SCHICHTMODELL_PAUSEN } from "../../../lib/lnOptimierung.js";   // P1 P49 (14.11) : + Minijob-Grenze, Schichtmodell-Pausen (nur gelesen)
import { LN_ABGLEICH_AB, LN_OPT_AB } from "../../../lib/lnAbgleich.js";   // P1 P49 (14.11) : LN_OPT_AB vient de lnAbgleich.js (lnOptimierung.js ne le ré-exporte pas : la date tombait en « — »)
import { NACHWEIS_SAETZE_STANDARD } from "../nachweis.js"; import { UP_TEILZEIT_SCHLUESSEL, UP_TEILZEIT_STANDARD } from "../upStunden.js";
import { euro } from "../../../lib/format.js";   // n°91 (P49, 16.11) : les montants du bureau au format de toute l'app
import { AZK_AUSZAHLUNG_AB_STANDARD, AZK_ABBAU_BEZAHLT_STANDARD, AZK_ABBAU_OHNE_GUTHABEN_STANDARD, AZK_AUFBAU_AUSGEZAHLT_STANDARD } from "../azkAuszahlungRegel.js";
import { URLAUB_VOLLZEIT_STANDARD, URLAUB_TEILZEIT_STANDARD, URLAUB_VOLLZEIT_SCHLUESSEL, URLAUB_TEILZEIT_SCHLUESSEL } from "../../../lib/vertrag.js";   /* P1 P54 (c) : les défauts sont LUS du code, jamais recopiés ici */

export const LOHN_EINSTELLUNGEN_KEY = "state:lohneinstellungen";
export const LOHN_EINSTELLUNGEN_SCHALTER = "lohn:einstellungen";
export const LOHN_EINSTELLUNGEN_RECHT = "lohn.einstellungen_pflegen";
/** Wer schreibt, solange die Rechte-Tabelle nicht gelesen ist : Administrator + Lohnbuchhaltung (Lohnmanager).
 *  ROLLEN-VRAIS-DROITS (17.11) : die Liste steht im Aufruf (repository.js, darfLohnEinstellungen), keine Rollen-Konstante mehr. */

/** Die 7 Entscheidungen des Inhabers (Konzept §5), getroffen am 14.11.2026 (QCM 07:17Z, Punkte 3.1–3.7) — Text am Band.
 *  P1 P49 : vorher « Entscheidung offen » (Tranche 1). */
export const ENTSCHEIDUNG = Object.freeze({
  1: "Entscheidung 14.11.: beide Werte bleiben (125 % Standard, 100 % LN-Versionen und Nachweis); der Schirm zeigt die Abweichung.",
  2: "Entscheidung 14.11.: Stichtage ändert nur der Lohnmanager, mit Bestätigung und Verlauf.",
  3: "Entscheidung 14.11.: wohl gesetzwidrige Standards werden mit Warnung angezeigt; der Lohn bleibt unverändert.",
  4: "Entscheidung 14.11.: Mindestlohn, Midijob und Pfändungsfreigrenze werden ergänzt — nur als Hinweis, nie als Sperre.",
  5: "Entscheidung 14.11.: ein Bundesland für die ganze Firma (Standard Hessen).",
  6: "Entscheidung 14.11.: Pausen in einer Tabelle; ein Verstoß gegen das ArbZG warnt, sperrt aber nicht.",
  7: "Entscheidung 14.11.: die Minijob-Grenze ist eine datierte Einstellung, die der Lohnmanager setzt.",
});
/** Pflicht des Inhabers (3.7) : JEDE Einstellung ist erklärt (Feld `erklaerung`, Bank ③). */
export const ERKLAERUNG_PFLICHT = true;

const regel = (id) => ZUSCHLAG_DEF.regeln.find((r) => r.id === id) || {};
const zuschlagText = (r) => `${r.proz} %${r.von ? ` ${r.von}–${r.bis}` : ""}${r.aktiv === false ? " (aus)" : ""} · Lohnart ${r.lohnart}`;
const janein = (b) => (b ? "an" : "aus");
const datum = (iso) => (iso && /^\d{4}-\d{2}/.test(iso) ? `${iso.slice(8, 10) ? `${iso.slice(8, 10)}.` : ""}${iso.slice(5, 7)}.${iso.slice(0, 4)}` : String(iso || "—"));

/** Die 16 Länder (Kürzel) — für die eine Feiertags-Einstellung der Firma (Entscheidung 5). */
export const BUNDESLAENDER = Object.freeze(["BW", "BY", "BE", "BB", "HB", "HH", "HE", "MV", "NI", "NW", "RP", "SL", "SN", "ST", "SH", "TH"]);
const pausenText = Object.entries(SCHICHTMODELL_PAUSEN).map(([schicht, min]) => `${schicht}: ${min} min`).join(" · ");

const EDITOR_ZUSCHLAG = Object.freeze({ seg: "konditionen", text: "Zuschlagssätze (Konditionen)" });
const EDITOR_KONDITIONEN = Object.freeze({ seg: "konditionen", text: "Konditionen" });
const EDITOR_AZK = Object.freeze({ seg: "azk", text: "AZK-Einstellungen" });

/** Abschnitt A — « Zusätzlicher Lohn ». Reihenfolge = Konzept A1…A19 ; `inventar` = Zeile der Tabelle 1. */
export const LOHN_EINSTELLUNGEN = Object.freeze([
  { id: "A1-nacht", erklaerung: "Prozentsatz für Arbeit in der Nacht. Gilt für jede Stunde im Nachtfenster und wird als eigene Lohnart (8100) abgerechnet.", nr: "A1", inventar: "T1-1", label: "Nachtzuschlag", art: "editor", editor: EDITOR_ZUSCHLAG, lohnarten: [8100], standard: zuschlagText(regel("z-nacht")), garde: "§3b EStG: steuerfreie Grenzen beachten" },
  { id: "A1-sonntag", erklaerung: "Prozentsatz für Arbeit am Sonntag, als eigene Lohnart (8101).", nr: "A1", inventar: "T1-2", label: "Sonntagszuschlag", art: "editor", editor: EDITOR_ZUSCHLAG, lohnarten: [8101], standard: zuschlagText(regel("z-so")), garde: "§3b EStG: steuerfreie Grenzen beachten" },
  { id: "A1-feiertag", erklaerung: "Prozentsatz für Arbeit an einem gesetzlichen Feiertag, als eigene Lohnart (8102).", nr: "A1", inventar: "T1-3", label: "Feiertagszuschlag", art: "editor", editor: EDITOR_ZUSCHLAG, lohnarten: [8102], standard: zuschlagText(regel("z-fei")), garde: "§3b EStG: steuerfreie Grenzen beachten" },
  { id: "A1-samstag", erklaerung: "Prozentsatz für Arbeit am Samstag (Lohnart 8103). Ist er aus, gibt es samstags keinen Zuschlag.", nr: "A1", inventar: "T1-4", label: "Samstagszuschlag", art: "editor", editor: EDITOR_ZUSCHLAG, lohnarten: [8103], standard: zuschlagText(regel("z-sa")) },
  { id: "A2-ln-versionen", erklaerung: "Die Sätze aus den Lohnnachweisen, die beim Laden wieder eingespielt werden. Nur zum Lesen; geändert wird über die Zuschlagssätze.", nr: "A2", inventar: "T1-5", label: "LN-Zuschlagsversionen (eingespielt)", art: "code", lohnarten: [8100, 8101, 8102], standard: `NZ 23–06 25 % · SZ 50 % · FZ 100 % · ÜZ 25 % über ${UEZ_REFERENZ_STANDARD} h · ab ${datum(LN_ABGLEICH_AB)}`, hinweis: "Werden beim Laden wieder eingespielt; Änderung über die Zuschlagssätze." },
  { id: "A3-fz-abweichung", erklaerung: "Zeigt, dass der Feiertagszuschlag an zwei Stellen verschieden hoch ist. Nichts wird angeglichen; die Zeile macht den Unterschied sichtbar.", nr: "A3", inventar: "T1-3, T1-17", label: "Feiertagszuschlag: Abweichung 125 % / 100 %", art: "entschieden", entscheidung: 1, lohnarten: [8102], standard: `Standard ${regel("z-fei").proz} % · LN-Versionen und Nachweis ${NACHWEIS_SAETZE_STANDARD.fz} %` },
  { id: "A4-uez-referenz", erklaerung: "Ab wie vielen Stunden am Tag Überstunden zählen. Wird bei den Zuschlagssätzen je Regel eingestellt.", nr: "A4", inventar: "T1-6", label: "Überstunden ab (Tagesreferenz)", art: "editor", editor: EDITOR_ZUSCHLAG, standard: `${UEZ_REFERENZ_STANDARD} h je Regel` },
  { id: "A18-eur-max", erklaerung: "Der größte Betrag, den man als Zuschlag in Euro je Stunde eingeben kann. Fest im Code, schützt vor Tippfehlern.", nr: "A18", inventar: "T1-7", label: "Zuschlag in €/h: Höchstwert der Eingabe", art: "code", standard: `${euro(EUR_PRO_STUNDE_MAX)}/h` },
  { id: "A18-prozent", erklaerung: "Wie genau ein Prozentsatz gespeichert wird. Fest im Code.", nr: "A18", inventar: "T1-8", label: "Prozentsatz: Nachkommastellen", art: "code", standard: "1 Nachkommastelle (abgeschnitten)" },
  { id: "A5-basis-ab", erklaerung: "Ab diesem Tag werden Zuschläge auf den Grundlohn ohne Funktionszusatz gerechnet. Davor galt die alte Basis. Nur der Lohnmanager ändert den Tag, mit Bestätigung.", nr: "A5", inventar: "T1-9", label: "Zuschlagsbasis = Grundlohn ohne Zusatz, ab", art: "einstellung", entscheidung: 2, schluessel: "stichtag.zuschlagBasisAb", angebunden: true /* P1 P49 : lu par le calcul (lignes LM, m3/t42-lm-1114 @e10a743fb2) */, typ: "datum", wert: LN_ABGLEICH_AB, standard: `${datum(LN_ABGLEICH_AB)} (sd.zuschlagBasisAb)`, bestaetigen: true },
  { id: "A6-ausfall", erklaerung: "Ob bezahlte Ausfallzeit auch Zuschläge bekommt. Gilt nur für Schichten vor dem Stichtag darunter.", nr: "A6", inventar: "T1-10", label: "Ausfall (bezahlt): Zuschläge einrechnen", art: "editor", editor: EDITOR_KONDITIONEN, standard: "aus · nur für Schichten vor dem Stichtag" },
  { id: "A6-ausfall-ab", erklaerung: "Ab diesem Tag bekommt bezahlte Ausfallzeit keine Zuschläge mehr. Nur der Lohnmanager ändert den Tag, mit Bestätigung.", nr: "A6", inventar: "T1-10", label: "Ausfall ohne Zuschläge, Stichtag", art: "einstellung", entscheidung: 2, schluessel: "stichtag.ausfallOhneZuschlaegeAb", angebunden: true /* P1 P49 : lu par le calcul (lignes LM, m3/t42-lm-1114 @e10a743fb2) */, typ: "datum", wert: AUSFALL_OHNE_ZUSCHLAEGE_AB, standard: datum(AUSFALL_OHNE_ZUSCHLAEGE_AB), bestaetigen: true },
  { id: "A7-vertrag", erklaerung: "Welche Vertragsarten Zulagen bekommen. Teilzeit ohne Zulagen ist wohl gegen das Gesetz (§4 TzBfG): die Zeile warnt, der Lohn bleibt, wie er ist.", nr: "A7", inventar: "T1-11", label: "Zulagen je Vertragsart", art: "entschieden", entscheidung: 3, standard: "Katalog des Codes (Geschäftsführer/Teilzeit ohne)", garde: "§4 TzBfG: Gleichbehandlung Teilzeit" },
  { id: "A8-nz-6h", erklaerung: "Begrenzt den Nachtzuschlag auf eine Höchstzahl von Stunden je Schicht.", nr: "A8", inventar: "T1-12", label: "Nachtzuschlag höchstens N Stunden je Schicht", art: "code", standard: janein(NZ_MAX_6H), hinweis: "Vom Inhaber nicht freigegeben — nicht einstellbar", lohnarten: [8100] },   // P1 P49 (14.11) : plafond NZ refusé par le propriétaire → lecture seule, aucune clé
  { id: "A8-nz-stunden", erklaerung: "Die Höchstzahl der Stunden mit Nachtzuschlag je Schicht, wenn die Begrenzung an ist.", nr: "A8", inventar: "T1-12", label: "Nachtzuschlag: Höchststunden", art: "code", standard: `${NZ_MAX_STUNDEN} h`, hinweis: "Vom Inhaber nicht freigegeben — nicht einstellbar", lohnarten: [8100] },   // P1 P49 (14.11) : refusé → lecture seule (la borne sert aussi l’entscheid nz6h du 11.11)
  { id: "A9-fz-schicht", erklaerung: "Ob der Feiertagszuschlag für die ganze Schicht gilt oder nur für die Stunden am Feiertag selbst.", nr: "A9", inventar: "T1-13", label: "Feiertagszuschlag auf die ganze Schicht", art: "einstellung", schluessel: "fz.ganzeSchicht", typ: "schalter", wert: FZ_GANZE_SCHICHT, angebunden: true /* P1 P49 : lu par lnOptimierung.zuschlagStundenOpt (lohnEinstellungWert) */, standard: janein(FZ_GANZE_SCHICHT), hinweis: `gilt ab ${datum(LN_OPT_AB)} · Schalter lohn:feiertag_stundengenau geht vor`, lohnarten: [8102] },
  { id: "A10-werkstudent", erklaerung: "Ob Werkstudenten keine Zulagen bekommen. Das ist wohl eine Ungleichbehandlung: die Zeile warnt, der Lohn bleibt, wie er ist.", nr: "A10", inventar: "T1-14", label: "Werkstudent ohne Zulagen", art: "entschieden", entscheidung: 3, standard: janein(WERKSTUDENT_OHNE_ZULAGEN), garde: "Gleichbehandlung" },
  { id: "A11-pause-ab", erklaerung: "Ab diesem Tag wird die Pause von den Stunden mit Zuschlag abgezogen. Nur der Lohnmanager ändert den Tag, mit Bestätigung.", nr: "A11", inventar: "T1-15", label: "Pause in den Zuschlägen, ab", art: "einstellung", entscheidung: 2, schluessel: "stichtag.pauseZuschlagAb", angebunden: true /* P1 P49 : lu par le calcul (lignes LM, m3/t42-lm-1114 @e10a743fb2) */, typ: "datum", wert: LN_ABGLEICH_AB, standard: `${datum(LN_ABGLEICH_AB)} (sd.pauseZuschlagAb)`, bestaetigen: true },
  { id: "A12-feiertage", erklaerung: "Die Liste der gesetzlichen Feiertage, an denen der Feiertagszuschlag gilt. Wird bei den Konditionen gepflegt.", nr: "A12", inventar: "T1-16", label: "Feiertage (Liste)", art: "editor", editor: EDITOR_KONDITIONEN, standard: `${ZUSCHLAG_DEF.feiertage.length} Tage 2026, andere Jahre berechnet` },
  { id: "A12-land", erklaerung: "Das Bundesland, dessen Feiertage für die ganze Firma gelten. Standard Hessen.", nr: "A12", inventar: "T1-16", label: "Bundesland der Feiertage", art: "einstellung", entscheidung: 5, schluessel: "feiertage.bundesland", typ: "liste", optionen: BUNDESLAENDER, wert: "HE", standard: "Hessen", bestaetigen: true },
  { id: "A17-nachweis", erklaerung: "Die Sätze, die im Stundennachweis gedruckt werden. Sie können von den Zuschlagssätzen abweichen (siehe Feiertagszuschlag 125/100).", nr: "A17", inventar: "T1-17", label: "Sätze im Nachweis", art: "editor", editor: EDITOR_KONDITIONEN, entscheidung: 1, standard: `ÜZ ${NACHWEIS_SAETZE_STANDARD.uez} % · NZ ${NACHWEIS_SAETZE_STANDARD.nz} % · SZ ${NACHWEIS_SAETZE_STANDARD.sz} % · FZ ${NACHWEIS_SAETZE_STANDARD.fz} %` },
  { id: "A13-funktion", erklaerung: "Zusätzlicher Stundenlohn für eine Funktion (zum Beispiel Sakra). Gilt für alle mit dieser Funktion oder je Mitarbeiter.", nr: "A13", inventar: "T1-18", label: "Funktionszusätze", art: "editor", editor: EDITOR_KONDITIONEN, standard: "global je Funktion, sonst je Mitarbeiter" },
  { id: "A14-mindest", erklaerung: "Kurze Tage auf der Baustelle werden auf diese Mindestminuten aufgestockt. Nicht für Minijobs.", nr: "A14", inventar: "T1-19", label: "Aufstockung auf Mindestminuten je Tag", art: "einstellung", schluessel: "mindest.tagMinuten", angebunden: true /* P1 P49 : lu par le calcul (lignes LM, m3/t42-lm-1114 @e10a743fb2) */, typ: "minuten", wert: MINDEST_TAG_MINUTEN, standard: `${MINDEST_TAG_MINUTEN} min · ab ${datum(MINDEST_PFLICHT_AB)} · nur Baustelle, kein Minijob`, min: 0, max: 600, warnung: "Wirkt auf jeden Arbeitstag jedes Mitarbeiters.", lohnarten: [1006] },
  { id: "A15-vma", erklaerung: "Verpflegungsmehraufwand: steuerfreie Pauschale für lange Tage außer Haus. Die Versionen werden bei den Konditionen gepflegt.", nr: "A15", inventar: "T1-20", label: "Verpflegungsmehraufwand (Versionen)", art: "editor", editor: EDITOR_KONDITIONEN, lohnarten: [1005], standard: `${VMA_DEF.modus} · ${euro(VMA_DEF.satz)} ab ${VMA_DEF.schwelle} h` },
  { id: "A15-ln-vma-satz", erklaerung: "Der Betrag der Pauschale in den Lohnnachweisen. Höchstens der gesetzliche Satz.", nr: "A15", inventar: "T1-21", label: "LN-VMA: Satz", art: "einstellung", schluessel: "vma.ln.satz", angebunden: true /* P1 P49 : lu par le calcul (lignes LM, m3/t42-lm-1114 @e10a743fb2) */, typ: "euro", wert: LN_VMA.satz, standard: `${euro(LN_VMA.satz)}`, min: 0, max: VMA_DEF.satz, warnung: "Pauschale steuerfrei: höchstens der gesetzliche Satz.", lohnarten: [1005] },
  { id: "A15-ln-vma-schwelle", erklaerung: "Ab wie vielen Stunden netto die Pauschale in den Lohnnachweisen gilt.", nr: "A15", inventar: "T1-21", label: "LN-VMA: ab Stunden netto", art: "einstellung", schluessel: "vma.ln.schwelle", angebunden: true /* P1 P49 : lu par le calcul (lignes LM, m3/t42-lm-1114 @e10a743fb2) */, typ: "stunden", wert: LN_VMA.schwelle, standard: `${LN_VMA.schwelle} h`, min: 1, max: 24, lohnarten: [1005] },
  { id: "A15-aussendienst", erklaerung: "Pauschale für Mitarbeiter im Außendienst. Wird bei den Konditionen gepflegt.", nr: "A15", inventar: "T1-22", label: "VMA Außendienst", art: "editor", editor: EDITOR_KONDITIONEN, lohnarten: [1005], standard: `${euro(VMA_AUSSENDIENST_EUR)}` },
  { id: "A16-azk", erklaerung: "Regeln, wann Stunden vom Arbeitszeitkonto ausgezahlt werden. Wird in den AZK-Einstellungen gepflegt.", nr: "A16", inventar: "T1-23", label: "AZK-Auszahlung", art: "editor", editor: EDITOR_AZK, lohnarten: [1007, 1008], standard: `ab ${datum(AZK_AUSZAHLUNG_AB_STANDARD)} · Abbau bezahlt ${janein(AZK_ABBAU_BEZAHLT_STANDARD)} · ohne Guthaben ${janein(AZK_ABBAU_OHNE_GUTHABEN_STANDARD)} · Aufbau ausgezahlt ${janein(AZK_AUFBAU_AUSGEZAHLT_STANDARD)}` },
  { id: "A20-up-teilzeit", erklaerung: "Wie viele Stunden ein unproduktiver Tag (UP) eines Teilzeit-Mitarbeiters zählt, wenn am Eintrag keine Stundenzahl steht. Vollzeit und Werkstudent bleiben beim Standard.", nr: "A20", inventar: "LOHN-1117", label: "UP-Tag Teilzeit: Stunden", art: "einstellung", schluessel: UP_TEILZEIT_SCHLUESSEL, angebunden: true /* 17.11 : lu par upStunden.js#upStundenStandard (nachweis.js) */, typ: "stunden", wert: UP_TEILZEIT_STANDARD, standard: `${UP_TEILZEIT_STANDARD} h`, min: 0, max: 24, bestaetigen: true },
  { id: "A19-revue", erklaerung: "Eine Einstellung beim Bauen der App, nicht im Betrieb. Nur zum Lesen.", nr: "A19", inventar: "T1-24", label: "VITE_LOHN_REVUE_LIB", art: "code", standard: "Build-Variable (nicht im Betrieb einstellbar)" },
  // ——— P1 P49 (14.11.2026) : Abschnitte B und F nach den Entscheidungen des Inhabers ———
  { id: "B1-pausen", erklaerung: "Wie lange die Pause je Schichtmodell ist. Ist eine Pause kürzer als das Arbeitszeitgesetz verlangt, warnt die App, ohne zu sperren.", nr: "B1", inventar: "T2-1, T2-4, T2-5", label: "Pausen (eine Tabelle)", art: "entschieden", entscheidung: 6, standard: pausenText, garde: "ArbZG §4: über 6 h 30 min, über 9 h 45 min — Warnung, keine Sperre" },
  { id: "F1-minijob", erklaerung: "Die Verdienstgrenze für Minijobs je Monat. Was darüber liegt, geht ins Arbeitszeitkonto. Der Lohnmanager setzt sie mit einem Datum, ab dem sie gilt.", nr: "F1", inventar: "T2-23", label: "Minijob-Grenze (je Monat)", art: "einstellung", entscheidung: 7, schluessel: "minijob.grenze", angebunden: true /* P1 P49 : lu par le calcul (lignes LM, m3/t42-lm-1114 @e10a743fb2) */, typ: "euro", wert: MINIJOB_GRENZE_EUR, standard: `${euro(MINIJOB_GRENZE_EUR)}`, min: 0, bestaetigen: true },
  { id: "F2-mindestlohn", erklaerung: "Der gesetzliche Mindestlohn je Stunde. Ist er gesetzt, warnt die App bei jedem Stundensatz darunter. Sie ändert keinen Lohn.", nr: "F2", inventar: "T2-22", label: "Gesetzlicher Mindestlohn (je Stunde)", art: "einstellung", entscheidung: 4, schluessel: "hinweis.mindestlohn", typ: "euro", wert: null, standard: "nicht gesetzt", min: 0, nurHinweis: true, bestaetigen: true },
  { id: "F3-midijob", erklaerung: "Die obere Grenze des Übergangsbereichs (Midijob). Ist sie gesetzt, zeigt die App einen Hinweis. Die App rechnet keine Midijob-Beiträge.", nr: "F3", inventar: "T2-24", label: "Midijob: Obergrenze (je Monat)", art: "einstellung", entscheidung: 4, schluessel: "hinweis.midijobGrenze", typ: "euro", wert: null, standard: "nicht gesetzt", min: 0, nurHinweis: true, bestaetigen: true },
  // ——— P1 P54 (c) (17.11.2026) : le droit à congés par défaut, sur réponse du propriétaire ———
  { id: "H1-urlaub-vollzeit", erklaerung: "Wie viele Urlaubstage ein Vollzeit-Vertrag im Jahr bekommt, wenn beim Mitarbeiter nichts Eigenes eingetragen ist. Ein eingetragener Wert geht immer vor.", nr: "H1", inventar: "—", label: "Urlaubstage Vollzeit (je Jahr)", art: "einstellung", schluessel: URLAUB_VOLLZEIT_SCHLUESSEL, angebunden: true /* P1 P54 (c) : lu par lib/vertrag.js#urlaubsAnspruchStandard, sous lohn:urlaub_standard_parameter */, typ: "tage", wert: URLAUB_VOLLZEIT_STANDARD, standard: `${URLAUB_VOLLZEIT_STANDARD} Tage`, min: 0, max: 365, bestaetigen: true, warnung: "Ändert den Urlaubsanspruch aller Vollzeit-Verträge ohne eigenen Eintrag — und damit Resturlaub, Abgeltung und Urlaubsentgelt.", garde: "BUrlG §3: mindestens 24 Werktage auf 6 Tage (= 4 Wochen)" },
  { id: "H1-urlaub-teilzeit", erklaerung: "Wie viele Urlaubstage ein Teilzeit-Vertrag im Jahr bekommt, wenn beim Mitarbeiter nichts Eigenes eingetragen ist. Ein eingetragener Wert geht immer vor.", nr: "H1", inventar: "—", label: "Urlaubstage Teilzeit (je Jahr)", art: "einstellung", schluessel: URLAUB_TEILZEIT_SCHLUESSEL, angebunden: true /* P1 P54 (c) : lu par lib/vertrag.js#urlaubsAnspruchStandard, sous lohn:urlaub_standard_parameter */, typ: "tage", wert: URLAUB_TEILZEIT_STANDARD, standard: `${URLAUB_TEILZEIT_STANDARD} Tage`, min: 0, max: 365, bestaetigen: true, warnung: "Ändert den Urlaubsanspruch aller Teilzeit-Verträge ohne eigenen Eintrag — und damit Resturlaub, Abgeltung und Urlaubsentgelt.", garde: "§4 TzBfG: Gleichbehandlung Teilzeit — vier Wochen bleiben vier Wochen" },
  { id: "G4-pfaendung", erklaerung: "Der Betrag, der bei einer Pfändung frei bleibt. Ist er gesetzt, warnt die App, wenn ein Abzug darunter führen würde. Sie ändert keinen Abzug.", nr: "G4", inventar: "T2-29", label: "Pfändungsfreigrenze (je Monat)", art: "einstellung", entscheidung: 4, schluessel: "hinweis.pfaendungsfreigrenze", typ: "euro", wert: null, standard: "nicht gesetzt", min: 0, nurHinweis: true, bestaetigen: true },
]);

/** Ein Eintrag nach Schlüssel (nur Art « einstellung »). */
export const eintragFuer = (schluessel) => LOHN_EINSTELLUNGEN.find((e) => e.art === "einstellung" && e.schluessel === schluessel) || null;
