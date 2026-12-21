// ============================================================
//  HOTFIX 13.11.2026 (propriétaire) — LE RECHNUNGSAUSGANG « TRACKER v5 ».
//
//  Un FAUX classeur, construit ici (noms et montants inventés), avec la
//  structure du vrai : bandeaux (titre, KPI, « Stand: »), ligne de groupes,
//  en-tête « Nummer » ligne 7 (mois 2026) et ligne 3 (« 2025 »), colonnes
//  Info 4/5 ou Status/Alarm, lignes vides (Skonto = 0 seul), ligne SUMME, un
//  Storno, et les onglets de tableau de bord à ignorer.
//
//  Rouge sans le patch (registerV5.js n'existe pas, une seule facture par
//  Schicht, l'import remplace tout) ; vert avec. Cas exigés :
//   ① lecture v5 ; ② deux chargements successifs : rien de perdu, bilan
//   juste ; ③ trois Rechnungen sur une Baustelle ; ④ Rechnung stornée ;
//   ⑤ AUS = comme avant.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import * as XLSX from "xlsx";
import { leseWorkbook, parseRegister } from "../../../lib/excel.js";
import { emptyBlock } from "../../../lib/woche.js";
import { mitStandardStammdaten } from "../../../lib/stammdaten.js";
import { buildGeld } from "../../../lib/geld.js";
import { euro } from "../../../lib/format.js";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import * as V5 from "../registerV5.js";
import * as ES from "../erloesSchicht.js";
import { registerVergleich, registerErsatzFrage } from "../registerErsatz.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

// ------------------------------------------------------------
//  Le faux classeur.
// ------------------------------------------------------------
const KOPF_A = ["Nummer", "Datum", "Objekt", "Leistungszeitraum", "Monat", "Jahr", "Netto", "Kürzung", "Skonto", "Skonto %",
  "Einheit", "Brutto", "Eingegangenes Brutto", "Offen", "Kunde", "Baustelle", "Bestellnummer", "Info 1", "Info 2", "Info 3",
  "Info 4", "Info 5", "Fälligkeit", "Tage"];
const KOPF_B = ["Nummer", "Datum", "Objekt", "Leistungszeitraum", "Monat", "Jahr", "Netto", "Kürzung", "Skonto", "Skonto %",
  "Einheit", "Brutto", "Eingegangenes Brutto", "Offen", "Kunde", "Baustelle", "Bestellnummer", "Info 1", "Info 2", "Info 3",
  "Status", "Alarm", "Fälligkeit", "Tage"];
const d = (j, m, t) => new Date(Date.UTC(j, m - 1, t, 12));

/** Une ligne de facture selon l'en-tête `kopf`. */
function zeile(kopf, f) {
  const w = { Skonto: 0, "Skonto %": 0, Kürzung: 0, Einheit: "€", Monat: "", Tage: 14, ...f };
  return kopf.map((k) => (w[k] === undefined ? null : w[k]));
}
const leer = (kopf) => kopf.map((k) => (k === "Skonto" ? 0 : null));
const summe = (kopf, netto) => kopf.map((k) => (k === "Nummer" ? "SUMME" : k === "Netto" ? netto : null));

function monatBlatt(titel, kopf, zeilen) {
  const aoa = [
    [`Rechnungsausgang ${titel}`],
    ["RECHNUNGEN", 3, "NETTO", 9999, "BRUTTO", 11898.81],
    ["Stand: 13.11.2026"],
    [],
    [],
    ["Rechnung", null, null, null, null, null, "Rechnungsbetrag", null, null, null, null, null, null, null, "Kundenangaben", null, null, null, null, null, "Fälligkeit / Status"],
    kopf,                                   // ligne 7
    ...zeilen,
  ];
  return XLSX.utils.aoa_to_sheet(aoa, { cellDates: true });
}

function archivBlatt(kopf, zeilen) {
  const aoa = [["Archiv 2025"], ["Rechnung", null, null, null, null, null, "Rechnungsbetrag"], kopf, ...zeilen];   // en-tête ligne 3
  return XLSX.utils.aoa_to_sheet(aoa, { cellDates: true });
}

/** Version 1 du classeur. `aenderung` permet la version 2. */
function klasseur({ v2 = false } = {}) {
  const wb = XLSX.utils.book_new();
  // Tableaux de bord — y compris un faux en-tête « Nummer/Netto/Objekt » qui
  // ne doit PAS entrer comme facture.
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Übersicht"], [], ["Nummer", "Netto", "Objekt", "Baustelle"], ["UEB-1", 999999, "A000000", "Kein Ort"]]), "Übersicht");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Stornobearbeitung"], [], ["Nummer", "Grund", "Datum"], ["26-1003", "Doppelt", d(2026, 10, 20)]]), "Stornobearbeitung");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Ersatz-Zuordnung"], [], ["Storno-Nr.", "Ersatz-Nr."], ["26-1003", "26-1004"]]), "Ersatz-Zuordnung");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Fälligkeit"], ["Nummer", "Netto", "Objekt"], ["26-1001", 1, "A1"]]), "Fälligkeit");
  const okt = [
    zeile(KOPF_A, { Nummer: "26-1001", Datum: d(2026, 10, 5), Objekt: "A900001", Leistungszeitraum: "14 -24.09.2026", Monat: "Oktober", Jahr: 2026,
      Netto: 1000, Brutto: 1190, "Eingegangenes Brutto": v2 ? 1190 : 0, Offen: v2 ? 0 : 1190, Kunde: "Kunde Nord GmbH", Baustelle: "Bahnhof Testdorf",
      Bestellnummer: "BEST-11", "Info 1": "Teil 1", "Info 4": "x4", Fälligkeit: d(2026, 10, 19) }),
    leer(KOPF_A),
    zeile(KOPF_A, { Nummer: "26-1002", Datum: d(2026, 10, 6), Objekt: "A900001", Leistungszeitraum: "25.09.-30.09.2026", Monat: "Oktober", Jahr: 2026,
      Netto: 500, Brutto: 595, "Eingegangenes Brutto": 595, Offen: 0, Kunde: "Kunde Nord GmbH", Baustelle: "Bahnhof Testdorf", Fälligkeit: d(2026, 10, 20) }),
    zeile(KOPF_A, { Nummer: "26-1003", Datum: d(2026, 10, 7), Objekt: "A900002", Leistungszeitraum: "01.10.2026", Monat: "Oktober", Jahr: 2026,
      Netto: 200, Brutto: 238, "Eingegangenes Brutto": 238, Offen: 0, Kunde: "Kunde Süd AG", Baustelle: "Strecke Probe", Fälligkeit: d(2026, 10, 21) }),
    leer(KOPF_A), leer(KOPF_A),
    summe(KOPF_A, 1700),
  ];
  const nov = [
    zeile(KOPF_B, { Nummer: "26-1004", Datum: d(2026, 11, 2), Objekt: "A900002", Leistungszeitraum: "01.10.2026", Monat: "November", Jahr: 2026,
      Netto: 200, Brutto: 238, "Eingegangenes Brutto": 0, Offen: 238, Kunde: "Kunde Süd AG", Baustelle: "Strecke Probe", Status: "offen", Alarm: "", Fälligkeit: d(2026, 11, 16) }),
    zeile(KOPF_B, { Nummer: "26-1005", Datum: d(2026, 11, 3), Objekt: "A900001", Leistungszeitraum: "01 -02.10.2026", Monat: "November", Jahr: 2026,
      Netto: 300, Brutto: 357, "Eingegangenes Brutto": 357, Offen: 0, Kunde: "Kunde Nord GmbH", Baustelle: "Bahnhof Testdorf", Status: "bez.", Fälligkeit: d(2026, 11, 17) }),
    ...(v2 ? [] : [zeile(KOPF_B, { Nummer: "26-1006", Datum: d(2026, 11, 4), Objekt: "A900003", Leistungszeitraum: "03.10.2026", Monat: "November", Jahr: 2026,
      Netto: 80, Brutto: 95.2, "Eingegangenes Brutto": 0, Offen: 95.2, Kunde: "Kunde West KG", Baustelle: "Weiche 7", Status: "storniert", Alarm: "!", Fälligkeit: d(2026, 11, 18) })]),
    ...(v2 ? [zeile(KOPF_B, { Nummer: "26-1007", Datum: d(2026, 11, 10), Objekt: "A900001", Leistungszeitraum: "05.10.2026", Monat: "November", Jahr: 2026,
      Netto: 400, Brutto: 476, "Eingegangenes Brutto": 0, Offen: 476, Kunde: "Kunde Nord GmbH", Baustelle: "Bahnhof Testdorf", Status: "offen", Fälligkeit: d(2026, 11, 24) })] : []),
    leer(KOPF_B),
    summe(KOPF_B, 580),
  ];
  const archiv = [
    zeile(KOPF_A, { Nummer: "25-0900", Datum: d(2025, 12, 1), Objekt: "A800001", Leistungszeitraum: "10 -12.11.2025", Monat: "Dezember", Jahr: 2025,
      Netto: 700, Brutto: 833, "Eingegangenes Brutto": 833, Offen: 0, Kunde: "Kunde Ost eG", Baustelle: "Altbau Muster", Fälligkeit: d(2025, 12, 15) }),
    leer(KOPF_A),
    summe(KOPF_A, 700),
  ];
  XLSX.utils.book_append_sheet(wb, monatBlatt("Oktober 2026", KOPF_A, okt), "Oktober");
  XLSX.utils.book_append_sheet(wb, monatBlatt("November 2026", KOPF_B, nov), "November");
  XLSX.utils.book_append_sheet(wb, monatBlatt("Dezember 2026", KOPF_A, []), "Dezember");
  XLSX.utils.book_append_sheet(wb, archivBlatt(KOPF_A, archiv), "2025");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([["Hilfsdaten"], ["Nummer", "Netto", "Objekt"], ["H-1", 5, "A0"]]), "Hilfsdaten");
  // Comme un vrai fichier : écrit puis relu (dates Excel, valeurs en cache).
  return leseWorkbook(XLSX.write(wb, { type: "array", bookType: "xlsx" }));
}

const nachNr = (rows) => Object.fromEntries(rows.map((r) => [r.nr, r]));

// ------------------------------------------------------------
describe("① le lecteur v5", () => {
  const wb = klasseur();
  it("reconnaît le classeur v5 ; l'en-tête est trouvé par « Nummer » en colonne A (ligne 7 et ligne 3)", () => {
    expect(V5.istRegisterV5(wb)).toBe(true);
    expect(V5.kopfZeile(wb.Sheets.Oktober)).toBe(6);
    expect(V5.kopfZeile(wb.Sheets["2025"])).toBe(2);
  });
  it("lit les mois et « 2025 », ignore tableaux de bord, Hilfsdaten, lignes vides et SUMME", () => {
    const rows = V5.registerZeilen(wb, parseRegister, true);
    expect(rows.map((r) => r.nr).sort()).toEqual(["25-0900", "26-1001", "26-1002", "26-1003", "26-1004", "26-1005", "26-1006"]);
    expect(rows.find((r) => /UEB|H-1|SUMME/i.test(r.nr))).toBeUndefined();
  });
  it("tire toute la ligne : Datum, Objekt, Leistungszeitraum (texte), Netto, Brutto, Eingegangen, Offen, Kunde, Baustelle, Bestellnummer, Fälligkeit", () => {
    const r = nachNr(V5.registerZeilen(wb, parseRegister, true))["26-1001"];
    expect(r).toMatchObject({ anr: "A900001", zeitraumText: "14 -24.09.2026", netto: 1000, brutto: 1190, eingB: 0, offen: 1190,
      kunde: "Kunde Nord GmbH", baustelle: "Bahnhof Testdorf", bestellnr: "BEST-11", blatt: "Oktober", jahr: 2026, info: ["Teil 1", "x4"] });
    const felder = Object.fromEntries(V5.rechnungFelder(r, euro));
    expect(Object.keys(felder)).toEqual(["Datum", "Objekt", "Leistungszeitraum", "Netto", "Brutto", "Eingegangen", "Offen",
      "Kunde", "Baustelle", "Bestellnummer", "Fälligkeit", "Status"]);
    expect(felder.Datum).toBe("05.10.2026");
    expect(felder["Fälligkeit"]).toBe("19.10.2026");
    expect(felder.Leistungszeitraum).toBe("14 -24.09.2026");
    expect(felder.Status).toBe("offen");
  });
  it("Storno : par la colonne Status (26-1006) et par l'onglet Stornobearbeitung (26-1003, Ersatz 26-1004)", () => {
    const m = nachNr(V5.registerZeilen(wb, parseRegister, true));
    expect(m["26-1006"].status).toBe("storniert");
    expect(m["26-1003"].status).toBe("storniert");
    expect(m["26-1003"].ersatzNr).toBe("26-1004");
    expect(m["26-1004"].status).toBe("offen");
    expect(Object.fromEntries(V5.rechnungFelder(m["26-1003"], euro)).Status).toBe("storniert (Ersatz 26-1004)");
  });
  it("Storno : en-têtes du VRAI classeur (propriétaire 22:20Z) — Stornobearbeitung l.10, Ersatz-Zuordnung l.9 « Nr. | Storno-Nr. | … | Ersatz-Nr. 1…4 »", () => {
    // Faux contenu, vrais en-têtes (lus par position : Datum / Brutto (€) / Status reviennent 4 fois).
    const echt = klasseur();
    const KOPF_SB = ["Nr.", "Datum", "Monat", "Kunde", "Baustelle", "Netto (€)", "Brutto (€)", "Eingeg. (€)",
      "Ersatz 1", "Datum", "Brutto (€)", "Status", "Ersatz 2", "Datum", "Brutto (€)", "Status", "Ersatz 3", "Datum", "Brutto (€)", "Status",
      "Ersatz 4", "Datum", "Brutto (€)", "Status", "Anzahl Ersatz", "Ersatz Netto (€)", "Ersatz Brutto (€)", "Ersatz Eingeg. (€)",
      "Differenz (€)", "Ergebnis", null, "Storno-Index", "Idx Ersatz 1", "Idx Ersatz 2", "Idx Ersatz 3", "Idx Ersatz 4"];
    const KOPF_EZ = ["Nr.", "Storno-Nr.", "Datum", "Kunde", "Baustelle", "Storno Brutto (€)", "Ersatz-Nr. 1", "Ersatz-Nr. 2", "Ersatz-Nr. 3",
      "Ersatz-Nr. 4", "Anzahl Ersatz", "Ersatz Brutto (€)", "Differenz (€)", "Ergebnis", "Hinweis", "Bemerkung", null,
      "Idx Storno", "Idx Ersatz 1", "Idx Ersatz 2", "Idx Ersatz 3", "Idx Ersatz 4", "Hinweis roh"];
    const kacheln = ["STORNIERT (ANZAHL)", 1, "STORNO BRUTTO", 119, "ERSETZTE STORNOS", 1, "ERSATZ BRUTTO", 119];
    const sb = [["Stornobearbeitung"], ["Stand: 13.11.2026"], [], kacheln, [], [], [], [], [], KOPF_SB,
      ["26-1003", d(2026, 10, 20), "Oktober", "Kunde Süd (erfunden)", "Ort (erfunden)", 100, 119, 0, "26-1004", d(2026, 10, 21), 119, "offen", null, null, null, null,
       null, null, null, null, null, null, null, null, 1, 100, 119, 0, 0, "ersetzt", null, 3, 4, null, null, null]];
    const ez = [["Ersatz-Zuordnung"], ["Stand: 13.11.2026"], [], ["ZUORDNUNGEN", 1, "STORNOS OHNE ERSATZ", 0], [], [], [], [], KOPF_EZ,
      ["1", "26-1002", d(2026, 10, 7), "Kunde Nord (erfunden)", "Ort (erfunden)", 238, "26-1005", "26-1001", null, null, 2, 238, 0, "ersetzt", null, null, null, 2, 5, 1, null, null, null]];
    for (const n of ["Stornobearbeitung", "Ersatz-Zuordnung"]) { echt.SheetNames.splice(echt.SheetNames.indexOf(n), 1); delete echt.Sheets[n]; }
    XLSX.utils.book_append_sheet(echt, XLSX.utils.aoa_to_sheet(sb, { cellDates: true }), "Stornobearbeitung");
    XLSX.utils.book_append_sheet(echt, XLSX.utils.aoa_to_sheet(ez, { cellDates: true }), "Ersatz-Zuordnung");
    const m = nachNr(V5.registerZeilen(echt, parseRegister, true));
    expect(m["26-1003"].status).toBe("storniert");                       // Stornobearbeitung : colonne 1 « Nr. »
    expect(m["26-1003"].ersatzNr).toBe("26-1004");                       // « Ersatz 1 », pas « Ersatz Brutto (€) »
    expect(m["26-1002"].status).toBe("storniert");                       // Ersatz-Zuordnung : « Storno-Nr. », pas « Nr. » (n° de ligne « 1 »)
    expect(m["26-1002"].ersatzNrs).toEqual(["26-1005", "26-1001"]);       // Ersatz-Nr. 1 et 2
    expect(m["26-1005"].status).not.toBe("storniert");
    expect(Object.keys(m)).not.toContain("1");
  });
  it("propose les numéros dont l'Objekt porte l'A-Nr. de la Schicht (Storno et déjà posés exclus)", () => {
    const reg = { rows: V5.registerZeilen(wb, parseRegister, true) };
    expect(V5.vorschlaegeFuerSchicht(reg, "A900001", ["26-1002"]).map((r) => r.nr)).toEqual(["26-1005", "26-1001"]);
    expect(V5.vorschlaegeFuerSchicht(reg, "A900002").map((r) => r.nr)).toEqual(["26-1004"]);
    expect(V5.rechnungZuNr(reg, " 26-1005 ").nr).toBe("26-1005");
  });
});

// ------------------------------------------------------------
describe("② deux chargements successifs : rien ne se perd, le bilan est juste", () => {
  it("fusion par numéro : 1 neu, 2 aktualisiert (historique), 4 unverändert, 1 behalten ; la valeur d'avant reste", () => {
    const r1 = V5.registerNachImport({ stand: "", rows: [] }, V5.registerZeilen(klasseur(), parseRegister, true), true, "2026-11-01T08:00:00.000Z");
    expect(r1.bilanz).toMatchObject({ neu: 7, aktualisiert: 0, unveraendert: 0, behalten: 0 });
    const r2 = V5.registerNachImport(r1, V5.registerZeilen(klasseur({ v2: true }), parseRegister, true), true, "2026-11-13T08:00:00.000Z");
    expect(r2.bilanz).toMatchObject({ neu: 1, aktualisiert: 1, unveraendert: 5, behalten: 1, neuNr: ["26-1007"], aktualisiertNr: ["26-1001"], behaltenNr: ["26-1006"] });
    const m = nachNr(r2.rows);
    expect(r2.rows).toHaveLength(8);
    expect(m["26-1006"]).toMatchObject({ status: "storniert", nichtMehrImRegister: "2026-11-13T08:00:00.000Z" });
    expect(m["26-1001"]).toMatchObject({ eingB: 1190, offen: 0, erstGesehen: "2026-11-01T08:00:00.000Z" });
    expect(m["26-1001"].historie).toEqual([{ von: "2026-11-01T08:00:00.000Z", bis: "2026-11-13T08:00:00.000Z",
      alt: { eingB: 0, eingNetto: 0, offen: 1190 } }]);
    expect(m["26-1007"].erstGesehen).toBe("2026-11-13T08:00:00.000Z");
    // Troisième chargement identique : tout unverändert, 26-1006 toujours là, l'historique gardé.
    const r3 = V5.registerNachImport(r2, V5.registerZeilen(klasseur({ v2: true }), parseRegister, true), true, "2026-11-14T08:00:00.000Z");
    expect(r3.bilanz).toMatchObject({ neu: 0, aktualisiert: 0, unveraendert: 7, behalten: 1 });
    expect(nachNr(r3.rows)["26-1001"].historie).toHaveLength(1);
    expect(nachNr(r3.rows)["26-1006"].nichtMehrImRegister).toBe("2026-11-13T08:00:00.000Z");
  });
  it("la question avant l'écriture dit le bilan, sans « ersetzen » ni mot de danger", () => {
    const alt = V5.registerZeilen(klasseur(), parseRegister, true);
    const neu = V5.registerZeilen(klasseur({ v2: true }), parseRegister, true);
    const f = registerErsatzFrage(registerVergleich(alt, neu, { weeks: [] }, true));
    expect(f.titel).toBe("Rechnungsausgang aktualisieren?");
    expect(f.gefahr).toBe(false);
    expect(f.wort).toBeUndefined();
    expect(f.details).toContain("1 neu");
    expect(f.details).toContain("1 aktualisiert: 26-1001");
    expect(f.details).toContain("5 unverändert");
    expect(f.details).toContain("1 nicht mehr im Register (behalten): 26-1006");
    expect(V5.registerImportMeldung(V5.registerNachImport({ rows: alt }, neu, true), alt.length, euro)).toMatch(/^Register aktualisiert: 1 neu · 1 aktualisiert/);
  });
  it("un registre de l'ancien format, rechargé en v5 : les colonnes nouvelles ne comptent pas comme changement", () => {
    const NEU = ["zeitraumText", "bestellnr", "info", "monat", "einheit", "alarm", "kuerzung", "skonto", "skontoProzent", "tage", "quelle"];
    const alt = V5.registerZeilen(klasseur(), parseRegister, true).map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !NEU.includes(k))));
    const f = V5.registerZusammenfuehren(alt, V5.registerZeilen(klasseur(), parseRegister, true));
    expect(f.bilanz).toMatchObject({ neu: 0, aktualisiert: 0, unveraendert: 7, behalten: 0 });
  });
});

// ------------------------------------------------------------
const TAG = "05.10-11.10.26";
const MONTAG = new Date(2026, 9, 5);
function plan() {
  const kasten = (titel, anr, tage) => {
    const b = emptyBlock();
    b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    tage.forEach((t) => {
      b.titles[t] = titel;
      b.days[t] = { ...b.days[t], uhrzeit: "07:00-15:00", kunde: "Kunde Nord GmbH", anr };
      b.pers[0].perDay[t] = { funktion: "100 SI", gemeldet: "Testkraft Eins", abgerechnet: "", auto: "" };
    });
    return b;
  };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Testkraft Eins", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: MONTAG.toISOString(), blocks: [kasten("Bahnhof Testdorf", "A900001", [0, 1, 2]), kasten("Strecke Probe", "A900002", [0])] }],
  };
}
const key = (bi, t) => `${TAG}|${bi}|${t}`;
// Registre SANS A-Nr. ni Baustelle : seule la Zuordnung amène l'argent.
const RE = (nr, eingNetto, extra = {}) => ({ nr, anr: "", baustelle: "", netto: 1000, brutto: 1190, eingNetto, offen: 0, status: "bez.", ...extra });
const REG = { stand: "x", rows: [RE("R-1", 100), RE("R-2", 200), RE("R-3", 300), RE("R-4", 50, { status: "storniert" })] };
const zeileVon = (g, name) => g.zeilen.find((z) => z.baustelle === name);

describe("③ plusieurs Rechnungen par Schicht et par Baustelle", () => {
  it("3 Rechnungen sur une Baustelle : Geldeingang = 100 + 200 + 300, chaque facture une seule fois", () => {
    const zuordnung = {
      [key(0, 0)]: { nr: "R-1", nrs: ["R-1", "R-2"] },            // 2 factures sur une Schicht
      [key(0, 1)]: { nr: "R-2", nrs: ["R-2", "R-3"] },            // R-2 sur deux Schichten : comptée une fois
      [key(0, 2)]: { nr: "R-3" },
    };
    const g = ES.geldeingangJeBaustelle({ data: plan(), rechnreg: REG, zuordnung, week: plan().weeks[0], an: true });
    const z = zeileVon(g, "Bahnhof Testdorf");
    expect(z.geldeingang).toBe(600);
    expect(z.rechnungen.map((r) => r.nr)).toEqual(["R-1", "R-2", "R-3"]);
    expect(z.schichtenMitNr).toBe(3);
    expect(zeileVon(g, "Strecke Probe").geldeingang).toBe(0);
    expect(g.gesamt).toBe(600);
  });
  it("une facture posée sur deux Baustelles se partage, la somme reste la facture", () => {
    const zuordnung = { [key(0, 0)]: { nr: "R-1", nrs: ["R-1", "R-3"] }, [key(1, 0)]: { nr: "R-3" } };
    const g = ES.geldeingangJeBaustelle({ data: plan(), rechnreg: REG, zuordnung, week: plan().weeks[0], an: true });
    expect(g.gesamt).toBe(400);
    expect(zeileVon(g, "Bahnhof Testdorf").geldeingang + zeileVon(g, "Strecke Probe").geldeingang).toBe(400);
  });
  it("buildGeld (Statistik, Cockpit) lit les mêmes numéros : même euro", () => {
    const karte = ES.schichtRechnungKarte({ [key(0, 0)]: { nr: "R-1", nrs: ["R-1", "R-2", "R-3"] } }, true);
    expect(Object.entries(karte)).toEqual([[key(0, 0), "R-1"]]);   // les autres lecteurs voient la carte d'avant
    const geld = buildGeld(plan(), null, { rechnreg: REG, nurErloes: true, schichtRechnung: karte });
    const sum = geld.valid.filter((e) => e.baustelle === "Bahnhof Testdorf").reduce((s, e) => s + (geld.erloes[e.id] || 0), 0);
    expect(Math.round(sum * 100) / 100).toBe(600);
  });
});

describe("③ bis — le magasin state:erloeszuordnung (EIN : la Nr. s'ajoute)", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  it("zuordnen ajoute, une Baustelle entière d'un coup ; entfernen retire UN numéro", async () => {
    const { erloesSchichtRepository: R } = await import("../erloesSchichtRepository.js");
    setVerlaufAkteur({ name: "Statistik-Test", rolle: "Statistiker", drole: "statistiker" });
    await R.zuordnen({ keys: [key(0, 0)], nr: "R-1", rechnreg: REG, mehrere: true });
    await R.zuordnen({ keys: [key(0, 0)], nr: "R-2", rechnreg: REG, mehrere: true });
    expect((await R.zuordnen({ keys: [key(0, 0)], nr: "R-2", rechnreg: REG, mehrere: true })).geaendert).toBe(0);
    expect((await R.zuordnen({ keys: [key(0, 0), key(0, 1), key(0, 2)], nr: "R-3", rechnreg: REG, mehrere: true })).geaendert).toBe(3);
    let z = await sGet(ES.ERLOES_SCHICHT_KEY, {});
    expect(z[key(0, 0)]).toMatchObject({ nr: "R-1", nrs: ["R-1", "R-2", "R-3"] });
    expect(ES.schichtNummern(z[key(0, 1)])).toEqual(["R-3"]);
    await R.entfernen({ keys: [key(0, 0)], nr: "R-1", grund: "falsche Nummer" });
    z = await sGet(ES.ERLOES_SCHICHT_KEY, {});
    expect(z[key(0, 0)]).toMatchObject({ nr: "R-2", nrs: ["R-2", "R-3"] });
    await R.entfernen({ keys: [key(0, 2)], nr: "R-3", grund: "falsche Schicht" });
    expect((await sGet(ES.ERLOES_SCHICHT_KEY, {}))[key(0, 2)]).toBeUndefined();
  });
});

// ------------------------------------------------------------
describe("④ Rechnung stornée", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  it("ne se pose pas ; posée avant son Storno, elle ne compte plus en Geldeingang mais reste visible « storniert »", async () => {
    expect(ES.zuordnungPruefen(REG, "R-4")).toMatchObject({ ok: false });
    const { erloesSchichtRepository: R } = await import("../erloesSchichtRepository.js");
    setVerlaufAkteur({ name: "Statistik-Test", rolle: "Statistiker", drole: "statistiker" });
    await expect(R.zuordnen({ keys: [key(0, 0)], nr: "R-4", rechnreg: REG, mehrere: true })).rejects.toThrow(/storniert/);
    const zuordnung = { [key(0, 0)]: { nr: "R-1", nrs: ["R-1", "R-4"] } };
    const g = ES.geldeingangJeBaustelle({ data: plan(), rechnreg: REG, zuordnung, week: plan().weeks[0], an: true });
    const z = zeileVon(g, "Bahnhof Testdorf");
    expect(z.geldeingang).toBe(100);
    expect(z.rechnungen.find((r) => r.nr === "R-4")).toMatchObject({ storniert: true });
  });
  it("le Storno arrivé par une nouvelle version du tableau : bilan « neu storniert », la ligne reste", () => {
    const alt = [RE("R-1", 100)];
    const f = V5.registerZusammenfuehren(alt, [RE("R-1", 100, { status: "storniert" })], "t2");
    expect(f.bilanz).toMatchObject({ aktualisiert: 1, neuStorniert: ["R-1"] });
    expect(f.rows[0]).toMatchObject({ status: "storniert", historie: [{ alt: { status: "bez." } }] });
  });
});

// ------------------------------------------------------------
describe("⑤ AUS : tout comme avant", () => {
  it("l'interrupteur est AUS par défaut", () => {
    expect(V5.REGISTER_V5_SCHALTER).toBe("rechnung.register_v5");
    expect(V5.registerV5An()).toBe(false);
  });
  it("registerZeilen = parseRegister ; registerNachImport = { stand, rows } ; le toast d'avant mot pour mot", () => {
    const wb = klasseur();
    expect(V5.registerZeilen(wb, parseRegister, false)).toEqual(parseRegister(wb));
    const rows = [RE("R-1", 100)];
    expect(V5.registerNachImport({ rows: [RE("R-9", 1)] }, rows, false, "s")).toEqual({ stand: "s", rows });
    expect(V5.registerImportMeldung({ stand: "s", rows }, 3, euro)).toBe(`Register geladen: 1 Rechnungen (vorher 3) · Eingegangen netto gesamt ${euro(100)}`);
  });
  it("la question reste « ersetzen » ; la carte ignore les numéros en plus ; le magasin remplace", async () => {
    const f = registerErsatzFrage(registerVergleich([RE("R-1", 100)], [RE("R-2", 100)], { weeks: [] }, false));
    expect(f.titel).toBe("Rechnungsausgang ersetzen?");
    const karte = ES.schichtRechnungKarte({ [key(0, 0)]: { nr: "R-1", nrs: ["R-1", "R-2"] } }, false);
    expect(karte[Symbol.for("josan.erloes.weitereNr")]).toBeUndefined();
    for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true);
    const { erloesSchichtRepository: R } = await import("../erloesSchichtRepository.js");
    setVerlaufAkteur({ name: "Statistik-Test", rolle: "Statistiker", drole: "statistiker" });
    await R.zuordnen({ keys: [key(0, 0)], nr: "R-1", rechnreg: REG, mehrere: false });
    await R.zuordnen({ keys: [key(0, 0)], nr: "R-2", rechnreg: REG, mehrere: false });
    expect((await sGet(ES.ERLOES_SCHICHT_KEY, {}))[key(0, 0)]).toMatchObject({ nr: "R-2" });
    expect((await sGet(ES.ERLOES_SCHICHT_KEY, {}))[key(0, 0)].nrs).toBeUndefined();
  });
  it("App.jsx : upReg passe par registerZeilen / registerNachImport / registerImportMeldung (3 lignes remplacées)", () => {
    const app = readFileSync(join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
    const i = app.indexOf("const upReg=");
    const bloc = app.slice(i, i + 2500);
    expect(bloc).toContain("RV5.registerZeilen(wb,parseRegister)");
    expect(bloc).toContain("RV5.registerNachImport(rechnreg,rows)");
    expect(bloc).toContain("RV5.registerImportMeldung(neuReg,alt,euro)");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
