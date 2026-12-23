// C2-EINSTELLEN · la preuve que chaque réglage HORS catalogue agit : on change UNE valeur, on relit le résultat de la fonction de
//  l'app qui s'en sert, on la remet, on relit. Mondes inventés ; aucune base.
import "../_ln-abgleich-aus.js";
const AN = vi.hoisted(() => new Set(["projektierung:modul", "fix:hausregeln_wirken_1223"]));
vi.mock("../../lib/schalterKarte.js", async (o) => { const m = await o(); return { ...m, schalterAn: (k) => AN.has(k) || m.schalterAn(k) }; });
vi.mock("../../data/backendFlag.js", async (o) => { const m = await o(); return { ...m, schalterAn: (k) => AN.has(k) || m.schalterAn(k) }; });
import { it, expect, vi } from "vitest";
import fs from "node:fs";
import * as E from "../../modules/unterkunft/entscheidung.js";
import * as T from "../../modules/unterkunft/tankgeld.js";
import * as V from "../../modules/unterkunft/verbund.js";
import * as U from "../../modules/unterkunft/logic.js";
import * as G from "../../modules/fahrgemeinschaft/logic.js";
import * as W from "../../modules/statistik/wirtschaft.js";
import * as S from "../../modules/statistik/logic.js";
import * as N from "../../modules/notation/logic.js";
import * as TR from "../../modules/projekte/trackerEinstellungen.js";
import { MODELL_STANDARD, nachtragModell } from "../../modules/projekte/nachtragModell.js";
import { WEG_TOLERANZ_STANDARD, wegToleranzWert } from "../../modules/kraftstoff/wegToleranz.js";
import { anfrageGegenPlan } from "../../modules/zwillingRegler/verhalten/kraftstoffZwilling.js";
import { STANDARDWERTE, standardSatz } from "../../modules/standardwerte/katalog.js";
import { PARAMETER } from "../../modules/projektierung/regelwerk.js";
import * as WE from "../../modules/projektierung/weitereProjektierungen.js";
import * as RG from "../../modules/projektierung/regeln.js";
import { pruefen } from "../../modules/projektierung/pruefungen.js";
import { lfPlanen } from "../../modules/projektierung/lfSignalisierung.js";
import { sonderAuswerten } from "../../modules/projektierung/sonderfaelle.js";
import { regelwerk } from "../../modules/projektierung/regelwerk.js";
import { PARAMETER_WEITERE } from "../../modules/projektierung/weitereProjektierungen.js";
import { PARAMETER_WORT } from "../../modules/projektierung/hinweisTextDossier.js";
import { POSTEN_AUSRUESTUNG, WARNGEBER_ZUBEHOER, bedarfVon } from "../../modules/projektierung/bedarf.js";
import { BEISPIELE } from "../../modules/projektierung/beispiel.js";
import { dossierAnlegen, planVon } from "../../modules/projektierung/dossier.js";

const J = (x) => JSON.stringify(x), aus = [];
const WORT_MAT = { signalhorn: "Signalhorn", fahne: "Fahne", lampe: "Lampe" };
/** speicher, id, Name, Standard, andere Werte, Leser(regeln) → Ergebnis, wirkt auf, wer */
function miss({ sp, id, name, std, neu, lies, auf, wer, einheit = "", satz = "" }) {
  const z = { sp, id, name, std, neu, auf, wer, einheit, satz };
  try {
    const a = J(lies(std)); let b = a;
    for (const w of Array.isArray(neu) ? neu : [neu]) { b = J(lies(w)); if (b !== a) { z.neu = w; break; } }
    const c = J(lies(std)); z.m0 = a && a.slice(0, 200); z.m1 = b && b.slice(0, 200);
    z.beweis = a !== b && a === c ? "gemessen" : a === b ? "wirkt nicht" : "nicht gleich zurück";
  } catch (e) { z.beweis = "fehler"; z.grund = String(e.stack).slice(0, 400); }
  aus.push(z);
}

// ---------- Unterkunft: Bett oder Fahrt ----------
const WU = "Unterkunft: Bett oder tägliche Fahrt", LU = "Leitung und Unterkunft";
const uk = (k, name, neu, lies, einheit = "", auf = WU, std = E.ENTSCHEIDUNG_PARAMETER_STANDARD[k] ?? T.TANK_PRUEFUNG_STANDARD[k]) => miss({ sp: "Unterkunft: Entscheidung", id: `uk.${k}`, name, std, neu, einheit, auf, wer: LU, lies: (w) => lies({ [k]: w }) });
const kand = (km, min, tage, r) => E.kandidatPruefen({ entfernung: E.entfernungLesen({ routeKm: km, routeMinuten: min }), tageInFolge: tage, regeln: r }).kandidat;
uk("kandidatAbKm", "Kandidat ab (einfache Fahrt)", 300, (r) => kand(350, 100, 3, r), "km");
uk("kandidatAbMinuten", "Kandidat ab (einfache Fahrt)", 120, (r) => kand(200, 150, 3, r), "Min.");
uk("kandidatVerknuepfung", "Schwellen verknüpfen (km oder Minuten)", "und", (r) => kand(450, 100, 3, r));
uk("mindestTageInFolge", "Mindestens Tage in Folge", 4, (r) => kand(450, 200, 3, r), "Tage");
uk("empfehlungAbErsparnisProzent", "Empfehlung ab Ersparnis", 40, (r) => E.ersparnisRechnen({ fahrtEuro: 500, unterkunftEuro: 375, regeln: r }), "%");
uk("zimmerTeilenErlaubt", "Zimmer teilen erlaubt", true, (r) => E.zimmerTeilenPruefen({ regeln: r, zustimmung: true, freieBetten: 3, gleicheSchichtzeit: true }).erlaubt);
uk("maxProNachtEuro", "Höchstpreis pro Nacht", 40, (r) => E.unterkunftKosten({ naechte: 3, preisProNachtEuro: 60, regeln: r }), "€");
uk("entscheidungsVorlaufTage", "Vorlauf für die Entscheidung", 9, (r) => E.dringlichkeit({ abfahrtDatum: "2026-12-30", heute: "2026-12-23", tageInFolge: 3, regeln: r }), "Tage");
const FK = { distanzKm: 100, fahrten: 5 };
uk("fahrtRegel", "Regel der Fahrtkosten", "km_satz", (r) => E.fahrtKosten({ ...FK, regeln: { kmSatzEuro: 0.3, ...r } }));
uk("kmSatzEuro", "Kilometersatz", 0.3, (r) => E.fahrtKosten({ ...FK, regeln: { fahrtRegel: "km_satz", ...r } }), "€ je km");
uk("verbrauchL100", "Verbrauch für die Fahrtkosten", 8, (r) => E.fahrtKosten({ ...FK, regeln: { fahrtRegel: "tankgeld", preisEurL: 1.8, ...r } }), "l je 100 km");
uk("preisEurL", "Kraftstoffpreis für die Fahrtkosten", 1.8, (r) => E.fahrtKosten({ ...FK, regeln: { fahrtRegel: "tankgeld", verbrauchL100: 8, ...r } }), "€ je l");
uk("weitereFahrtkostenEuro", "Weitere Fahrtkosten", 20, (r) => E.fahrtKosten({ ...FK, regeln: { fahrtRegel: "km_satz", kmSatzEuro: 0.3, ...r } }), "€");
uk("sucheBasisUrl", "Adresse der Suche nach Unterkünften", "https://suche.example/zimmer", (r) => E.sucheVorlage({ ort: "Mainz", von: "2026-12-24", bis: "2026-12-26", personen: 2, regeln: r }).url);
const VB = { baustellen: ["A", "B"], naehe: "nah", folge: { laenge: 3 } };
const sig = (t, l, r) => V.verbundSignal({ verbund: { ...VB, folge: { laenge: l } }, tankEuro: t, regeln: r });
const WT = "Unterkunft: Hinweis aus Tankgeld und Ruhe";
uk("tankAufmerksamkeitAbEuro", "Hinweis auf Tankgeld ab", 250, (r) => sig(200, 3, r).aktiv, "€", WT);
uk("tankAufmerksamkeitAbTagen", "Hinweis auf Tankgeld ab Tagen", 4, (r) => sig(200, 3, r).aktiv, "Tage", WT);
uk("tankHochAbEuro", "Hohes Tankgeld ab", 180, (r) => sig(200, 3, r).stark, "€", WT);
uk("ruheHinweisAbTagenInFolge", "Hinweis auf Ruhe ab Tagen in Folge", 3, (r) => sig(10, 3, r).aktiv, "Tage", WT);
uk("ruheMitfahrerFaktor", "Mitfahrer: Faktor auf die Tage bis zum Hinweis", 1, (r) => [4, 6, 9, 11].map((n) => { try { return T.planSignal({ planTage: n, kostenQuelle: "mitfahrer", regeln: r }); } catch (e) { return e.message; } }), "", WT);
for (const g of E.AUSWAHL_GRUENDE) miss({ sp: "Unterkunft: Entscheidung", id: `uk.grund.${g}`, name: `Automatisch prüfen wegen: ${{ entfernung: "Entfernung oder Fahrzeit", kosten: "Fahrtkosten", strecke: "gemessener Strecke", ruhezeit: "zu kurzer Ruhezeit", schaetzung: "geschätzter Entfernung" }[g] || g}`, std: true, neu: false, wer: LU, auf: WU,
  lies: (w) => ({ an: E.auswahlGruendeVon({ auswahlGruende: { [g]: w } })[g], wahl: AUSWAHL(g, { auswahlGruende: { [g]: w } }) }) });
function AUSWAHL() { return null; }
miss({ sp: "Unterkunft: Entscheidung", id: "uk.nieKandidat", name: "Personen, die nie automatisch geprüft werden", std: [], neu: [["ma-1"]], wer: LU, auf: WU, lies: (w) => E.nieKandidatVon({ nieKandidat: w }) });

// ---------- Unterkunft: Regeln ----------
const ukr = (k, name, neu, lies, einheit, auf) => miss({ sp: "Unterkunft: Regeln", id: `ukregel.${k}`, name, std: U.REGELN_STANDARD[k], neu, lies: (w) => lies({ [k]: w }), einheit, auf, wer: LU });
ukr("bedarfAbStufe", "Bett nötig ab Entfernung", "mittel", (r) => [["67346 Speyer", "67433 Neustadt"], ["64283 Darmstadt", "64625 Bensheim"], ["64283 Darmstadt", "60311 Frankfurt"], ["67346 Speyer", "67059 Ludwigshafen"], ["64283 Darmstadt", "64331 Weiterstadt"]].map(([a, b]) => U.maBedarfStufe(`Weg 1, ${a}`, `Weg 2, ${b}`, r)), "", "Unterkunft: wer ein Bett braucht");
const HAUS = { id: "h1", name: "Haus", plaetze: 10, status: "aktiv", belegungen: [1, 2, 3, 4].map((i) => ({ id: "b" + i, name: "P" + i, maId: "p" + i, von: "2026-12-01", bis: "" })) };
ukr("warnAuslastung", "Warnung: Haus zu wenig belegt unter", 0.2, (r) => U.auslastungsScore(HAUS, [], "2026-12-23", r).stufe, "Anteil", "Unterkunft: Hinweis auf leere Betten");
ukr("vertragWarnTage", "Warnung vor dem Ende eines Vertrags", 10, (r) => U.vertragsHinweis({ id: "h1" }, [{ id: "v", unterkunftId: "h1", von: "2026-01-01", bis: "2027-01-20", status: "Aktiv" }], "2026-12-23", U.regelnMitStandard(r).vertragWarnTage).art, "Tage", "Unterkunft: Erinnerung an Verträge");

// ---------- Fahrgemeinschaft ----------
const DA = "Rheinstr. 20, 64283 Darmstadt", DA2 = "Heidelberger Str. 5, 64285 Darmstadt", WEI = "Bahnhofstr. 3, 64331 Weiterstadt", GRI = "Wilhelm-Leuschner-Str. 8, 64347 Griesheim", BEN = "Hauptstr. 44, 64625 Bensheim", FFM = "Mainzer Landstr. 1, 60311 Frankfurt";
const KM = { [`${DA}|${FFM}`]: 33, [`${DA2}|${FFM}`]: 33, [`${WEI}|${FFM}`]: 30, [`${GRI}|${FFM}`]: 36, [`${BEN}|${FFM}`]: 45, [`${DA}|${DA2}`]: 2, [`${DA}|${WEI}`]: 7, [`${DA}|${GRI}`]: 6, [`${DA}|${BEN}`]: 26, [`${DA2}|${WEI}`]: 8, [`${DA2}|${GRI}`]: 7, [`${DA2}|${BEN}`]: 25, [`${WEI}|${GRI}`]: 5, [`${WEI}|${BEN}`]: 30, [`${GRI}|${BEN}`]: 28 };
const dist = (a, b) => (a === b ? 0 : KM[`${a}|${b}`] ?? KM[`${b}|${a}`] ?? null);
const LEUTE = [["ma-a", "Anton", DA], ["ma-b", "Bruno", WEI], ["ma-c", "Carlo", GRI], ["ma-d", "David", DA2], ["ma-e", "Emil", BEN]].map(([id, name, start]) => ({ id, name, start }));
const fgA = (r, o = {}) => { const x = G.fgAnalyse({ datum: "2026-12-23", ...{}, baustelle: "Frankfurt West", baustellenAdr: FFM, eintraege: LEUTE.map((m, i) => ({ name: m.name, von: i === 3 ? "07:30" : "07:00", bis: "16:00" })), mitarbeiter: LEUTE,
  zuordnungen: [{ id: "z-a", fahrzeugId: "fz-a", mitarbeiterId: "ma-a", von: "2026-01-01", bis: "" }, { id: "z-e", fahrzeugId: "fz-e", mitarbeiterId: "ma-e", von: "2026-01-01", bis: "" }],
  fahrzeuge: [{ id: "fz-a", kennzeichen: "DA-AB 1", typ: "auto", sitze: 4, status: "verfuegbar" }, { id: "fz-e", kennzeichen: "HP-EF 5", typ: "auto", sitze: 4, status: "verfuegbar" }],
  fuehrerscheine: { "ma-a": { nummer: "B-1" }, "ma-e": { nummer: "B-5" }, "ma-b": { nummer: "B-2", privatAuto: true, privatAutoSitze: 7 } }, dist, regeln: r, ...o });
  return { v: x.vorschlaege.map((v) => [v.fahrer.name, v.mitfahrer.map((m) => m.name), v.betrag, v.liter]), allein: x.alleine.map((y) => y.name), ohne: x.ohneFahrer.map((y) => (y.mitglieder || []).map((m) => m.name)) }; };
const fgBreit = (r) => [fgA(r), fgA(r, { fahrzeuge: [], zuordnungen: [] }), fgA(r, { eintraege: ["Anton", "Bruno"].map((name) => ({ name, von: "07:00", bis: "16:00" })) }), fgA(r, { eintraege: ["Anton", "Bruno", "Carlo"].map((name) => ({ name, von: "07:00", bis: "16:00" })), zuordnungen: [{ id: "z-a", fahrzeugId: "fz-a", mitarbeiterId: "ma-a", von: "2026-01-01", bis: "" }] })];
for (const [k, name, neu, einheit] of [["zeitToleranzMin", "Gleicher Start: erlaubter Unterschied", [10, 5], "Min."], ["umwegMaxKm", "Größter Umweg", [40, 60, 2], "km"], ["startDistanzMaxKm", "Größter Abstand zwischen den Startorten", [5, 1], "km"], ["dienstZuerst", "Dienstwagen zuerst nehmen", false, ""], ["verbrauchL100", "Verbrauch für die Ersparnis", 6, "l je 100 km"], ["kraftstoffPreis", "Kraftstoffpreis für die Ersparnis", 2.5, "€ je l"], ["privatAutosErlaubt", "Privatautos erlaubt", false, ""], ["minMitfahrer", "Mindestens so viele Mitfahrer", 3, "Personen"]])
  miss({ sp: "Fahrgemeinschaft: Regeln", id: `fg.${k}`, name, std: G.FG_REGELN_STANDARD[k], neu, einheit, lies: (w) => fgBreit({ [k]: w }), auf: "Fahrgemeinschaft: Vorschläge und Ersparnis", wer: "Leitung und Fahrgemeinschaft" });

// ---------- Kraftstoff ----------
miss({ sp: "Kraftstoff: Regeln", id: "kr.wegToleranz", name: "Zuschlag auf die Strecke (Umweg)", std: WEG_TOLERANZ_STANDARD, neu: 12, einheit: "%", lies: (w) => wegToleranzWert({ wegToleranzProzent: w }), auf: "Kraftstoff: vorgeschlagenes Tankgeld", wer: "Leitung und Kraftstoff" });
miss({ sp: "Kraftstoff: Regeln", id: "kr.schwelleProzent", name: "Abweichung vom erwarteten Verbrauch, ab der geprüft wird", std: 10, neu: 40, einheit: "%", lies: (w) => [5, 15, 30].map((p) => anfrageGegenPlan({ schichtId: "s", betrag: 100 + p }, [{ schichtId: "s", eur: 100, km: 50 }], w).stand), auf: "Kraftstoff: Prüfung der Anfragen", wer: "Leitung und Kraftstoff" });

// ---------- Wirtschaft ----------
const wi = (k, name, neu, lies, einheit) => miss({ sp: "Statistik: Wirtschaft", id: `wirtschaft.${k}`, name, std: W.WIRTSCHAFT_REGELN_STANDARD[k], neu, einheit, lies: (w) => lies({ [k]: w }), auf: "Statistik: Ampel je Baustelle", wer: "Leitung und Statistik" });
wi("margeGruen", "Baustelle grün ab Marge", 8, (r) => W.baustellenStatus({ marge: 10, regeln: r }).stufe, "%");
wi("margeOrange", "Baustelle orange ab Marge", 2, (r) => W.baustellenStatus({ marge: 3, regeln: r }).stufe, "%");
wi("qualitaetMin", "Daten vollständig genug ab", 40, (r) => W.baustellenStatus({ marge: 20, datenQualitaet: 60, regeln: r }).provisorisch, "%");
const VZ = { zeilen: [{ baustelle: "A", erloes: 1000, anzahl: 5 }] };
wi("verwaltungMethode", "Verwaltungskosten verteilen", "je_schicht", (r) => W.verwaltungsPauschale({ ...VZ, regeln: { verwaltungWert: 3, ...r } }));
wi("verwaltungWert", "Verwaltungskosten: Wert", 7, (r) => W.verwaltungsPauschale({ ...VZ, regeln: { verwaltungMethode: "prozent_erloes", ...r } }), "% oder €");
for (const [k, std] of Object.entries(S.KOSTENMODELL_STANDARD)) miss({ sp: "Statistik: Kostenmodell", id: `kosten.${k}`, name: `Kosten verteilen: ${{ steuern: "Steuer und Versicherung", leasing: "Leasing", psa_kleidung: "Schutzkleidung", verpflegung: "Verpflegung", unterkunft: "Unterkunft", ausbildung: "Ausbildung", material: "Material", kraftstoff: "Kraftstoff", frei: "Freie Kosten" }[k] || k}`, std, neu: S.KOSTEN_WIRKUNG.filter((x) => x !== std),
  lies: (w) => S.wirkungFuer({ kategorie: k, betrag: 100 }, S.kostenmodell({ kostenmodell: { [k]: w }, [k]: w, modell: { [k]: w } })), auf: "Statistik: Kosten je Baustelle", wer: "Leitung und Statistik" });

// ---------- Bewertung ----------
const NS = N.NOTATION_REGELN_STANDARD, no = (id, name, std, neu, lies, einheit = "Punkte") => miss({ sp: "Bewertung: Regeln", id: `note.${id}`, name, std, neu, lies, einheit, auf: "Bewertung der Mitarbeiter", wer: "Leitung" });
no("startwert", "Startwert der Note", NS.startwert, 90, (w) => N.notationFuerMa([{ mitarbeiterId: "a", quelle: "ln_ablehnung", delta: -3 }], "a", N.notationRegelnMitStandard({ startwert: w }).startwert).gesamt);
const QN = { stellungnahme: "Stellungnahme", ln_ablehnung: "Leistungsnachweis abgelehnt", ln_verspaetung: "Leistungsnachweis zu spät", tankbeleg_fehlt: "Tankbeleg fehlt", dokument_verspaetung: "Dokument zu spät", puenktlichkeit: "Pünktlichkeit", bestaetigungs_quote: "Bestätigungen" };
for (const [k, v] of Object.entries(NS.deltas)) no(`delta.${k}`, `Abzug: ${QN[k]}`, v, v - 4, (w) => N.deltaFuer(k, { deltas: { [k]: w } }));
for (const [k, name, neu, einheit] of [["bonus", "Pünktlich: Bonus", 3, "Punkte"], ["toleranzMinuten", "Pünktlich: Toleranz", 9, "Min."], ["leichtMinuten", "Leicht zu spät bis", 30, "Min."], ["leichtDelta", "Leicht zu spät: Abzug", -4, "Punkte"], ["starkDelta", "Stark zu spät: Abzug", -9, "Punkte"]])
  no(`puenktlich.${k}`, name, NS.puenktlichkeit[k], neu, (w) => [-1, 0, 4, 7, 12, 20, 40].map((m) => N.puenktlichkeitDelta(m, { puenktlichkeit: { [k]: w } })), einheit);
no("stufe.gut", "Note gut ab", NS.stufen.gut, 90, (w) => N.noteStufe100(85, { stufen: { gut: w } }));
no("stufe.mittel", "Note mittel ab", NS.stufen.mittel, 50, (w) => N.noteStufe100(55, { stufen: { mittel: w } }));
for (const k of Object.keys(NS.aktiv).filter((x) => x !== "bestaetigungs_quote")) no(`aktiv.${k}`, `Zählt mit: ${QN[k]}`, true, false, (w) => [N.objektivAktionen({ aktiv: { [k]: w } }).map((a) => a.quelle), N.deltaFuer(k, { aktiv: { [k]: w } }), N.puenktlichkeitDelta(30, { aktiv: { [k]: w } })], "");

// ---------- Projekte ----------
const PR = (t) => TR.trackerParameter({ tracker: t });
for (const [k, name, neu, einheit] of [["alarm", "Projekt: Alarm, wenn vom Budget nur noch bleibt", 0.1, "Anteil"], ["warn", "Projekt: Warnung, wenn vom Budget nur noch bleibt", 0.6, "Anteil"], ["mwst", "Projekt: Mehrwertsteuer", 0.07, "Anteil"], ["ziel", "Projekt: Ziel-Rest für einen Nachtrag", 0.7, "Anteil"], ["toleranzEur", "Projekt: erlaubter Unterschied Rechnung zu Leistungsnachweis", 50, "€"]])
  miss({ sp: "Projekte: Nachtrag und Budget", id: `projekt.${k}`, name, std: TR.TRACKER_STANDARD[k], neu, einheit, auf: "Projekte: Ampel, Budget und Nachträge", wer: "Leitung und Projektmanagement", lies: (w) => PROJEKT(PR({ [k]: w })) });
function PROJEKT(param) {
  const mk = (id, menge, verbraucht) => ({ id, kurz: `Los ${id}`, name: id, positionen: [{ nr: "1", kurztext: "Sipo", einheit: "Std", menge, preis: 50, ln: [{ datum: "2026-12-01", menge: verbraucht }], mengeLN: verbraucht }], lnNachweise: [{ id: "n" + id, datum: "2026-12-01", nr: "1", betrag: verbraucht * 50, rechnungBetrag: verbraucht * 50 + 10, mengen: { 1: verbraucht }, positionen: [{ nr: "1", menge: verbraucht }] }] });
  const lose = [mk("a", 100, 45), mk("b", 100, 65), mk("c", 100, 80), mk("d", 100, 95)];
  return [lose.map((l) => TR.losBudget(l, [], param)), nachtragModell({ nachtragModell: true, lose }, { param, heute: "2026-12-23", lnVerbrauch: null }), lose.map((l) => TR.losFarbe && TR.losFarbe(l, param))];
}
miss({ sp: "Projekte: Nachtrag und Budget", id: "projekt.nachfassenTage", name: "Projekt: Nachtrag nachfassen nach", std: MODELL_STANDARD.nachfassenTage, neu: 3, einheit: "Tage", auf: "Projekte: Erinnerung an offene Nachträge", wer: "Leitung und Projektmanagement",
  lies: (w) => nachtragModell({ nachtragModell: true, lose: [{ id: "a", kurz: "Los 1", positionen: [{ nr: "1", preis: 50, menge: 100 }] }] }, { param: { nachfassenTage: w }, heute: "2026-12-23", nachtraege: [{ id: "n", nummer: 1, ref: "lv:a", status: "eingereicht", eingereichtAm: "2026-12-15", datum: "2026-12-15", positionen: [{ nr: "1", menge: 5 }] }] }) });

// ---------- Standardwerte (W8) ----------
for (const d of STANDARDWERTE) miss({ sp: "Standardwerte", id: `standard.${d.key}`, name: d.name, std: d.wert, neu: d.wert * 2, einheit: d.einheit, lies: (w) => standardSatz([{ schluessel: d.key, wert: w }])[d.key].wert, auf: d.wirktAuf || d.auf || "", wer: "Leitung" });

// ---------- Projektierung: Hausregeln ----------
const DOS = BEISPIELE.flatMap((b) => [{}, { einschaltungWahl: "technisch" }, { massnahmeWahl: "feste_absperrung" }].map((o) => { const d = dossierAnlegen({ id: b.id, modell: JSON.parse(J(b.modell)), datei: null, akteur: { id: "x", name: "X" }, zeit: "2026-12-23T08:00:00Z" }).dossier; d.optionen = { ...b.optionen, ...o }; return d; }));
const rechne = (haus) => DOS.map((d) => { const p = planVon(d, haus), rest = { ...p, regelwerk: undefined }; const w = rest.weitere ? { ...rest.weitere, regelwerk: null } : null; return [{ ...rest, weitere: w }, (() => { try { return bedarfVon(p, { modell: d.modell, optionen: d.optionen, haus: haus.bedarf ? haus : undefined }); } catch (e) { return e.message; } })()]; });
const still = (f) => { try { return f(); } catch (e) { return `!${e.message}`; } };
/** Alle Rechnungen des Moduls mit breiten Eingaben (jede Grenze liegt zwischen zwei Fällen). */
const breit = (haus) => { const aus = []; const nimm = (f) => aus.push(still(f)); const w = regelwerk(haus).werte;
  const gl = (art, massnahme, v, mehr = {}) => ({ art, nr: 1, name: art, massnahme, unter: {}, kmVon: 12.4, kmBis: 12.46, vArbeitKmh: v, vZulKmh: v, fahrten: true, ...mehr });
  for (const v of [60, 90, 115, 125, 159.5, 165, 198, 205, 230]) {
    for (const m of [1, 2, 3, 4, 5, 6]) for (const rz of [5, 14, 16, 25]) for (const art of ["agl", "ngl"]) nimm(() => RG.gleisRechnung(gl(art, m, v, { raeumzeitS: rz }), { haus, ...haus, werte: w }));
    for (const as of ["stufe"]) nimm(() => RG.annaeherungsstrecke(v, 25, { ...haus, asVerfahren: as }));
    for (const mg of [true, false]) nimm(() => RG.gleisRechnung(gl("agl", 5, v, { raeumzeitS: 5 }), { ...haus, werte: { ...w, maschineneigeneWarnanlage: mg } }));
    for (const [seite, abst] of [[2.6, 3.9], [2.4, 4.6], [3.4, 5.5], [0.4, 9]]) {
      const o = { ...haus, haus, versicherte: 5, seitlicherGleisbereichM: seite, gleisabstandM: abst, gbm: true, faMitReduzierung: true, faAbstandGleismitteM: seite, sicherheitsraumM: seite, sicherheitsraumAbstandM: seite, raumM: seite, seitenraumM: seite, aglGesperrt: false, tunnel: { kmVon: 12, kmBis: 13, nischen: false } };
      const g = gl("ngl", 4, v, { seitlicherGleisbereichM: seite, sicherheitsraumAbstandM: seite, sicherheitsraumM: seite, gleisabstandM: abst, faMitReduzierung: true, seitlicherRaumM: seite });
      nimm(() => WE.raumPruefung({ ...g }, o)); nimm(() => WE.raumPruefung({ ...g }, { ...o, verfahren: "absperrposten" })); nimm(() => WE.absperrposten(g, o)); nimm(() => WE.festeAbsperrungPlanung(g, o)); nimm(() => WE.festeAbsperrungPlanung({ ...g, kmBis: 12.407 }, o)); nimm(() => WE.festeAbsperrungPlanung({ ...g, kmBis: 12.411 }, o)); nimm(() => WE.festeAbsperrungPlanung(g, { ...o, verfahren: "feste_absperrung" }));
      nimm(() => WE.tunnelPruefung([gl("agl", 1, v), g], o)); nimm(() => WE.tunnelPruefung([gl("agl", 1, 230), g], o)); nimm(() => WE.hochgeschwindigkeit([gl("agl", 1, 230), g], o));
      for (const n of [2, 3]) for (const rz of [2, 4.5]) nimm(() => WE.selbstsicherung({ versicherte: n, vKmh: v, raeumzeitS: rz, sichtweiteM: 900 }, o));
      nimm(() => WE.gleisquerung({ vKmh: v, sichtweiteM: 900 }, o));
    }
  }
  for (const [innen, laenge] of [[1, 20], [2, 29.5]]) nimm(() => WE.postenplan({ schutzgleisArt: "agl", links: { km: 12.4, beginnKm: 12, annaeherungsstreckeM: 400 }, rechts: { km: 12.5, beginnKm: 12.9, annaeherungsstreckeM: 400 } }, { postenVerbindungM: 250, ...haus, haus, innenpostenAnzahl: innen, arbeitsstelleLaengeM: laenge }));
  for (const aus of [true, false]) nimm(() => WE.oberleitung({ kmVon: 12.4, kmBis: 12.46 }, { ...haus, haus, ausgeschaltet: aus, schaltKmVon: 12, schaltKmBis: 13 }));
  for (const db of [100, 107.5, 108.5, 109.5, 111, 113.5, 116.5, 117.5, 119, 120.5, 122]) for (const m of [1, 5]) nimm(() => pruefen({ gleise: [gl("agl", 1, 100, { massnahme: 5 }), gl("ngl", m, 100)], abschnitte1: [{ art: "wandernd", laengeM: 10, punkte: [], maschinen: [{ maschine: "Bagger", dbA: db }] }], texte: {} }, { werte: w }));
  for (const d of DOS) nimm(() => { const m = JSON.parse(J(d.modell)); m.gleise = m.gleise.map((g) => ({ ...g, unter: { ...(g.unter || {}), warngeberAufMaschinen: true } })); m.abschnitte1 = (m.abschnitte1 || []).map((a) => ({ ...a, laengeM: 400 })); return planVon({ ...d, modell: m }, haus).blaetter; });
  nimm(() => lfPlanen([{ gleis: "1", kmVon: 12.4, kmBis: 12.9, vKmh: 60, art: "lf1", richtung: "beide", richtungen: ["steigend", "fallend"] }, { gleis: "1", kmVon: 12.4, kmBis: 12.9, vKmh: 60, bremswegM: 700 }], { ...haus, haus, werte: w }));
  for (const rz of [18, 21, 29.5]) nimm(() => sonderAuswerten(JSON.parse(J(BEISPIELE[0].modell)), planVon(DOS[0], haus), { ohneRaum: { an: true, ort: "bruecke", raeumort: "x", vKmh: 100, raeumzeitS: rz, raeumzeitRegelS: 5 } }, { haus }));
  nimm(() => bedarfVon(planVon(DOS[0], haus), { modell: DOS[0].modell, haus, optionen: {} }));
  return aus; };
const andere = (p) => (p.werte ? p.werte.filter((x) => x !== p.wert) : [p.wert == null ? (p.min ?? 1) * 3 || 4 : null, p.wert != null && p.wert + 1, p.wert != null && p.wert * 2, p.wert != null && p.wert - 1, p.wert != null && p.wert / 2, p.min, p.max].filter((x) => typeof x === "number" && x !== p.wert && (p.min == null || x >= p.min) && (p.max == null || x <= p.max)));
for (const [k, p] of [...Object.entries(PARAMETER), ...Object.entries(PARAMETER_WEITERE)].filter(([k, p]) => k !== "warngeberJeRichtungMin" && !(p.min != null && p.min === p.max))) miss({ sp: "Projektierung: Hausregeln", id: `plan.${k}`, name: PARAMETER_WORT[k] || k, std: p.wert, neu: andere(p), einheit: p.einheit || "", lies: (w) => { const h = w == null ? {} : { [k]: w }; return [rechne(h), breit(h)]; }, auf: "Projektierung: Berechnung und Blätter", wer: "Leitung und Projektierung" });
AN.add("projektierung:material_hausregeln");
const mat = (id, name, std, neu, mach, einheit) => miss({ sp: "Projektierung: Hausregeln", id: `plan.bedarf.${id}`, name, std, neu, einheit, lies: (w) => rechne(w == null ? {} : { bedarf: mach(w) }).map((x) => x[1]), auf: "Projektierung: Materialliste", wer: "Leitung und Projektierung" });
mat("reserveProzent", "Material: Reserve", 0, 20, (w) => ({ reserveProzent: w }), "%"); mat("reserveStueck", "Material: Reserve je Position", 0, 3, (w) => ({ reserveStueck: w }), "Stück");
for (const k of POSTEN_AUSRUESTUNG) mat(`jePosten.${k}`, `Material je Posten: ${WORT_MAT[k] || k}`, null, 2, (w) => ({ jePosten: { [k]: w } }), "Stück");
for (const k of WARNGEBER_ZUBEHOER) mat(`jeWarngeber.${k}`, `Material je Warngeber: ${WORT_MAT[k] || k}`, null, 2, (w) => ({ jeWarngeber: { [k]: w } }), "Stück");
miss({ sp: "Projektierung: Hausregeln", id: "plan.bedarf.bleibtLiegen", name: "Material bleibt zwischen den Schichten liegen", std: false, neu: true, auf: "Projektierung: Materialliste", wer: "Leitung und Projektierung", lies: (w) => DOS.slice(0, 6).map((d) => { const p = planVon(d, {}); return bedarfVon(p, { modell: d.modell, optionen: {}, schichten: [{ id: "1", datum: "2026-12-23" }, { id: "2", datum: "2026-12-24" }], haus: { bedarf: { bleibtLiegen: w } } }); }) });

it("jede Regel wirkt: anderer Wert, anderes Ergebnis, zurück wie vorher", () => {
  if (process.env.AUS2) fs.writeFileSync(process.env.AUS2, J(aus));
  expect(aus.filter((z) => z.beweis !== "gemessen").map((z) => z.id)).toEqual([]); expect(aus.length).toBe(146);
});
