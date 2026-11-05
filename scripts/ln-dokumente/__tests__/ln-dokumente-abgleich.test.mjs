// LN-Dokumente · Phase D — Export lesen, Verträge normieren, Namen zuordnen, DATEV-Zeilen lesen.
// NUR ERFUNDENE DATEN (Namen, Nummern, Beträge sind fiktiv).
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { exportKeys, jsonWert, abgleichZeilen, pnrListe } from "../../ln-parameter-abgleich.mjs";
import { pnrListeLesen, pnrVorschau } from "../../../src/modules/lohn/datevPnrUebernahme.js";
import { normName, nameVergleich, zuordnen, vertragKlasse, zusammenfuehren } from "../personen.mjs";
import { zahlCent, zahlKomma, mindestlohnZeile, mindestlohnSeite, lohnjournalEintrag, lohnjournalSeite, lohnartZeile, grundlohnAusLohnarten, abrechnungSeite, datevText } from "../datev.mjs";

const HIER = dirname(fileURLToPath(import.meta.url));
const sp = (n) => " ".repeat(n);

describe("① Export : app_state-Werte als JSON-Text", () => {
  const stamm = { mitarbeiter: [{ id: "m1", name: "Erika Beispiel", vertrag: "teilzeit_80" }] };
  it("Sicherung { typ:'backup', keys } mit JSON-Texten wird gelesen", () => {
    const k = exportKeys({ typ: "backup", keys: { "app:stammdaten": JSON.stringify(stamm), "state:nachweis": "{}", notiz: "kein json", kaputt: "{nicht" } });
    expect(k["app:stammdaten"].mitarbeiter[0].name).toBe("Erika Beispiel");
    expect(k["state:nachweis"]).toEqual({});
    expect(k.notiz).toBe("kein json");
    expect(k.kaputt).toBe("{nicht");
  });
  it("flaches Objekt und app_state-Zeilen [{key,value}]", () => {
    expect(exportKeys({ "app:stammdaten": JSON.stringify(stamm) })["app:stammdaten"].mitarbeiter).toHaveLength(1);
    expect(exportKeys({ "app:stammdaten": stamm })["app:stammdaten"]).toBe(stamm);
    expect(exportKeys([{ key: "app:stammdaten", value: JSON.stringify(stamm) }])["app:stammdaten"].mitarbeiter[0].id).toBe("m1");
    expect(jsonWert(" [1,2] ")).toEqual([1, 2]);
    expect(jsonWert(42)).toBe(42);
  });
});

describe("② Vertrag : Klasse + Stunden", () => {
  it("prod- und Dokument-Formen", () => {
    expect(vertragKlasse("geringfuegig_40")).toMatchObject({ klasse: "geringfuegig", stunden: 40 });
    expect(vertragKlasse("vollzeit_168")).toMatchObject({ klasse: "vollzeit", stunden: 168 });
    expect(vertragKlasse("teilzeit_100")).toMatchObject({ klasse: "teilzeit", stunden: 100 });
    expect(vertragKlasse("werkstudent_80")).toMatchObject({ klasse: "werkstudent", stunden: 80 });
    expect(vertragKlasse("Geringfügig Beschäftigt (Sipo 40 h, Sakra 36 h)")).toEqual({ klasse: "geringfuegig", stunden: null, stundenAlle: [40, 36] });
    expect(vertragKlasse("Vollzeit")).toMatchObject({ klasse: "vollzeit", stunden: null });
    expect(vertragKlasse("Teilzeit Beschäftigt")).toMatchObject({ klasse: "teilzeit" });
    expect(vertragKlasse("Werksstudent mit 80 (168) Stunden/Monat")).toEqual({ klasse: "werkstudent", stunden: null, stundenAlle: [80, 168] });
  });
  it("gleiche Klasse, andere Stunden : Abweichung « stunden », nicht « vertrag »", () => {
    const keys = { "app:stammdaten": { mitarbeiter: [{ id: "m1", name: "Erika Beispiel", vertrag: "geringfuegig_40" }, { id: "m2", name: "Max Muster", vertrag: "vollzeit_168" }] } };
    const doks = [
      { quelle_art: "nachweis", name: "Beispiel Erika", monat: "2026-02", vertrag: "Geringfügig Beschäftigt (Sipo 40 h, Sakra 36 h)", soll: 36 },
      { quelle_art: "nachweis", name: "Max Muster", monat: "2026-02", vertrag: "Teilzeit Beschäftigt", soll: 168 },
    ];
    const { zeilen } = abgleichZeilen(keys, doks);
    const e = zeilen.find((z) => z.ma_id === "m1"), m = zeilen.find((z) => z.ma_id === "m2");
    expect(e).toMatchObject({ vertrag_gleich: "true", stunden_prod: 40, stunden_dok: 36, stunden_gleich: "false", abweichungen: "stunden" });
    expect(m).toMatchObject({ vertrag_klasse_prod: "vollzeit", vertrag_klasse_dok: "teilzeit", vertrag_gleich: "false", stunden_gleich: "true", abweichungen: "vertrag" });
  });
});

describe("③ Zuordnung der Namen", () => {
  const ma = [
    { id: "a", name: "José-Luis Fernández García" },
    { id: "b", name: "Anna Probe" }, { id: "c", name: "Anna Probe-Weiss" },
    { id: "d", name: "Karl Otto Testmann", datevPersonalnr: "123" },
    { id: "e", name: "Lena Sonder" },
  ];
  it("Akzente, Bindestriche, Groß/klein, vertauscht : exact", () => {
    expect(normName("JOSÉ-LUIS  Fernández")).toBe("jose luis fernandez");
    expect(zuordnen({ name: "Fernandez Garcia, Jose Luis" }, ma)).toMatchObject({ match: "exact", score: 1 });
    expect(zuordnen({ name: "sonder lena" }, ma).ma.id).toBe("e");
  });
  it("Wortmenge : ≥ 2 gemeinsame Wörter, DATEV-Kürzung als Wortanfang", () => {
    const z = zuordnen({ name: "Testmann, Karl" }, ma.map((m) => ({ ...m, datevPersonalnr: undefined })));
    expect(z).toMatchObject({ match: "token" }); expect(z.ma.id).toBe("d");
    expect(nameVergleich("Fernández García, José Lu", "José-Luis Fernández García").art).toBe("token");
    expect(nameVergleich("Lena", "Lena Sonder").art).toBe(null);   // ein einziges Wort reicht nie
  });
  it("PNr. der DATEV = datevPersonalnr der Fiche (führende Nullen egal)", () => {
    expect(zuordnen({ name: "ganz anders", pnr: "00123" }, ma)).toMatchObject({ match: "pnr", score: 1 });
  });
  it("zwei gleich gute Kandidaten : mehrdeutig, nie zusammengeführt", () => {
    const z = zuordnen({ name: "Anna Probe", namen: [] }, [{ id: "x", name: "Probe Anna" }, { id: "y", name: "Anna Probe" }]);
    expect(z).toMatchObject({ ma: null, match: "mehrdeutig", kandidaten: 2 });
    expect(zuordnen({ name: "Unbekannt Niemand" }, ma)).toMatchObject({ ma: null, match: "none" });
  });
  it("zwei Dokument-Personen auf derselben Fiche : beide mehrdeutig", () => {
    const keys = { "app:stammdaten": { mitarbeiter: [{ id: "f", name: "Paul Fiktiv Beispiel", vertrag: "vollzeit_168" }] } };
    const { zeilen } = abgleichZeilen(keys, [{ quelle_art: "nachweis", name: "Paul Fiktiv", monat: "2026-01" }, { quelle_art: "nachweis", name: "Fiktiv Beispiel", monat: "2026-01" }]);
    expect(zeilen.filter((z) => z.name_dokument).map((z) => z.match)).toEqual(["mehrdeutig", "mehrdeutig"]);
    expect(zeilen.find((z) => z.nicht_zugeordnet === "nur prod").ma_id).toBe("f");
  });
});

describe("④ DATEV-Zeilen (pdftotext -layout, erfundene Werte)", () => {
  it("Zahlenformen", () => {
    expect(zahlKomma("1.521,00")).toBe(1521); expect(zahlKomma("10,00-")).toBe(-10); expect(zahlKomma("(1)")).toBe(null);
    expect(zahlCent("3.30000")).toBe(3300); expect(zahlCent("55600")).toBe(556); expect(zahlCent("53813-")).toBe(-538.13);
  });
  const ml = (pnr, name, ...w) => `${sp(7)}${pnr}${sp(11)}${name.padEnd(28)}${w.map((x) => x.padStart(10)).join(sp(4))}`;
  const seite = (titel, abschnitt, zeilen) => ["Berater:    1    Firma Fiktiv", `Prüfhilfe Mindestlohn - ${titel}     für Juli 2026`, "", abschnitt, "  PGS: 109",
    "    PNr     Name                                   Entgelt    bezahlte     wöchentliche", ...zeilen].join("\n");
  it("Mindestlohn-Zeile", () => {
    expect(mindestlohnZeile(ml("00901", "Fiktiv , Hans", "520,00", "40,00", "10,00", "13,90", "13,00"))).toEqual(
      { pnr: "00901", name: "Fiktiv, Hans", entgelt: 520, bezahlte_stunden: 40, wochenstunden: 10, mindestlohn: 13.9, stundenlohn_ermittelt: 13 });
    expect(mindestlohnZeile(ml("00902", "Probe, Eva", "0,00", "46,00", "10,00", "13,90", "(1)")).stundenlohn_ermittelt).toBe(null);
  });
  it("Gehaltsempfänger (Pauschale) : kein Grundlohn ; Stundenlohnempfänger stimmig : Grundlohn", () => {
    const g = mindestlohnSeite(seite("geringfügig Beschäftigte", "Gehaltsempfänger", [ml("00901", "Fiktiv, Hans", "556,00", "46,00", "10,00", "13,90", "12,09")]));
    expect(g).toEqual([expect.objectContaining({ quelle_art: "datev-mindestlohn", monat: "2026-07", entlohnung: "gehalt", beschaeftigung: "geringfuegig", grundlohn: null })]);
    const s = mindestlohnSeite(seite("Normalbeschäftigte", "Stundenlohnempfänger", [ml("00903", "Muster, Kai", "1.521,00", "117,00", "40,00", "13,90", "13,00")]));
    expect(s[0]).toMatchObject({ entlohnung: "stundenlohn", liste: "normal", beschaeftigung: null, grundlohn: 13 });
  });
  it("Lohnjournal : drei Zeilen je Person, Beträge in Cent", () => {
    const kopf = `${sp(10)}Kl. Faktor   Name${sp(150)}Gesamtbrutto`;
    const z1 = `00904 1${sp(28)}Beispiel, Otto${sp(80)}3.30000${sp(14)}3.30000${sp(30)}3.30000`;
    const z2 = `${sp(6)}1${sp(25)}30${sp(6)}3.30000${sp(8)}36158`;
    const z3 = `${sp(14)}1111${sp(10)}1 30${sp(100)}30195`;
    const r = lohnjournalEintrag(z1, z2, z3, kopf.indexOf("Gesamtbrutto") + 12);
    expect(r).toMatchObject({ pnr: "00904", stkl: 1, name: "Beispiel, Otto", steuerbrutto: 3300, bgrs: "1111", beschaeftigung: null, pausch_bezuege: null });
    const m1 = `00905${sp(30)}ev Probe , Mini${sp(80)}55600${sp(30)}55600`;
    const m2 = `${sp(12)}4${sp(24)}30${sp(150)}122`;
    const m3 = `${sp(14)}6500${sp(19)}30   55600         1112`;
    const t = ["Lohnjournal                    Juli 2026", kopf, m1, m2, m3].join("\n");
    const [mini] = lohnjournalSeite(t);
    expect(mini).toMatchObject({ quelle_art: "datev-lohnjournal", monat: "2026-07", pnr: "00905", name: "Probe, Mini", steuerbrutto: null, pausch_bezuege: 556, bgrs: "6500", beschaeftigung: "geringfuegig" });
    expect(lohnjournalSeite("Lohnjournal                    Jahreswerte bis einschließlich Juli 2026\n" + m1)).toEqual([]);
  });
  it("Entgeltabrechnung : Lohnarten, Grundlohn nach Regel", () => {
    const la = (nr, bez, rest) => `${nr} ${bez.padEnd(88)}${rest}`;
    expect(lohnartZeile(la("1002", "Stundenlohn 150-SA", "Std          100,00                        18,50        L      L      J        1.850,00")))
      .toEqual({ la: "1002", bez: "Stundenlohn 150-SA", einheit: "Std", menge: 100, faktor: 18.5, betrag: 1850 });
    expect(lohnartZeile(la("2201", "Aushilfslohn, Betr.", "                                     P        P      J          556,00"))).toMatchObject({ einheit: null, faktor: null, betrag: 556 });
    expect(grundlohnAusLohnarten([{ la: "1002", einheit: "Std", faktor: 18.5 }, { la: "1200", einheit: "Std", faktor: 16 }, { la: "1900", einheit: "Std", faktor: 16 }])).toBe(16);
    expect(grundlohnAusLohnarten([{ la: "1200", einheit: "Std", faktor: 16 }, { la: "1600", einheit: "Std", faktor: 17 }])).toBe(null);
    expect(grundlohnAusLohnarten([{ la: "1000", einheit: "Std", faktor: 15 }, { la: "1200", einheit: "Std", faktor: 16 }])).toBe(15);
    expect(grundlohnAusLohnarten([{ la: "1002", einheit: "Std", faktor: 18.5 }])).toBe(null);
    const seite = ["Abrechnung der Brutto/Netto-Bezüge          für Juli 2026            01.08.2026 Blatt: 1",
      "SV-Nummer                         Krankenkasse            KK % 8 PGRS             BGRS           Um. SV-Tg.",
      `${sp(100)}101 1111${sp(20)}30`, `${sp(42)}*Pers.-Nr. 00906*`, `${sp(125)}AZK-Std.        12,50`, "", `${sp(10)}Ida Fiktiv`, `${sp(10)}Musterweg 1`,
      "Brutto-Bezüge", la("1002", "Stundenlohn 150-SA", "Std   100,00   18,50   L  L  J   1.850,00"), la("1200", "Überstundenzuschlag, 25%", "Std   4,00   16,00 25,00 L  L  J   16,00"),
      `${sp(200)}Gesamt-Brutto`, `Steuer/Sozialversicherung${sp(80)}1.866,00`].join("\n");
    expect(abrechnungSeite(seite)).toMatchObject({ quelle_art: "datev-abrechnung", monat: "2026-07", pnr: "00906", name: "Ida Fiktiv", bgrs: "1111",
      beschaeftigung: null, gesamtbrutto: 1866, azk_std: 12.5, bezahlte_stunden: 100, grundlohn: 16 });
    expect(datevText(seite + "\f" + seite)).toHaveLength(2);
  });
});

describe("⑤ Zusammenführen : jüngster verlässlicher Wert je Feld", () => {
  it("Nachweis Februar + DATEV Juni/Juli, an die Person gehängt (Name), PNr. übernommen", () => {
    const P = zusammenfuehren([
      { quelle_art: "nachweis", name: "Hans Fiktiv", monat: "2026-02", vertrag: "Geringfügig Beschäftigt", grundlohn: 14, soll: 40, zusaetze: { 150: 1 } },
      { quelle_art: "datev-abrechnung", name: "Hans Fiktiv", pnr: "00901", monat: "2026-06", grundlohn: 15, gesamtbrutto: 556, beschaeftigung: "geringfuegig" },
      { quelle_art: "datev-mindestlohn", name: "Fiktiv, Hans", pnr: "00901", monat: "2026-07", grundlohn: null, entgelt: 600, wochenstunden: 10, beschaeftigung: "geringfuegig" },
    ]);
    expect(P).toHaveLength(1);
    expect(P[0]).toMatchObject({ pnr: "901", grundlohn: 15, grundlohn_quelle: "datev-abrechnung:2026-06", brutto: 600, brutto_quelle: "datev-mindestlohn:2026-07",
      soll: 40, soll_quelle: "nachweis:2026-02", wochenstunden: 10, vertrag: "Geringfügig Beschäftigt", monat: "2026-07" });
    expect(P[0].match_dok).toMatch(/^exact/);
  });
  it("kein Wert → null, nichts erfunden", () => {
    const [p] = zusammenfuehren([{ quelle_art: "datev-lohnjournal", name: "Probe, Eva", pnr: "00902", monat: "2026-06", gesamtbrutto: null }]);
    expect(p).toMatchObject({ grundlohn: null, grundlohn_quelle: "", brutto: null, match_dok: "none" });
  });
});

describe("⑥ Monat eines Nachweis-Blatts (extract.py)", () => {
  it("M2 falsch, Blattname richtig (Wochentag des 1.) ; Jahr ±1 ; ohne Wochentag unsicher", () => {
    const py = `import sys, json; sys.path.insert(0, ${JSON.stringify(HIER + "/..")}); import extract as e
print(json.dumps([e.monat_bestimmen("Januar", 2026, "02", "x.xlsx", ".", "SO"), e.monat_bestimmen("Januar", 2025, "01", "2026 x.xlsx", ".", "DO"),
  e.monat_bestimmen(None, None, "März", "x.xlsx", "Ordner 2025", None), e.monat_bestimmen(None, None, "Tabelle", "x.xlsx", ".", "MO")]))`;
    const r = JSON.parse(execFileSync("python3", ["-I", "-B", "-c", py], { encoding: "utf8" }));
    expect(r[0]).toEqual({ monat_iso: "2026-02", monat_quelle: "blatt", monat_unsicher: false });
    expect(r[1]).toEqual({ monat_iso: "2026-01", monat_quelle: "M2+jahr", monat_unsicher: false });
    expect(r[2]).toEqual({ monat_iso: "2025-03", monat_quelle: "blatt", monat_unsicher: true });
    expect(r[3]).toEqual({ monat_iso: null, monat_quelle: null, monat_unsicher: true });
  });
});

describe("⑦ --pnr-liste : Einfügeliste für « DATEV-PNr. übernehmen »", () => {
  const keys = { "app:stammdaten": { mitarbeiter: [
    { id: "a", name: "Erika Beispiel" }, { id: "b", name: "Karl Otto Testmann" },
    { id: "x", name: "Anna Probe" }, { id: "y", name: "Probe Anna" },
  ] } };
  const doks = [
    { quelle_art: "datev-abrechnung", name: "Beispiel, Erika", pnr: "101", monat: "2026-06" },
    { quelle_art: "datev-abrechnung", name: "Testmann, Karl", pnr: "102", monat: "2026-06" },
    { quelle_art: "datev-abrechnung", name: "Probe, Anna", pnr: "103", monat: "2026-06" },
    { quelle_art: "datev-abrechnung", name: "Niemand, Nobody", pnr: "104", monat: "2026-06" },
  ];
  it("nur exact/token, Name der Fiche ; mehrdeutig und nicht gefunden als « # »-Kommentar", () => {
    const l = pnrListe(keys, abgleichZeilen(keys, doks).zeilen).trim().split("\n");
    expect(l.filter((x) => !x.startsWith("#"))).toEqual(["Name;PNr", "Erika Beispiel;101", "Karl Otto Testmann;102"]);
    const m = l.find((x) => x.startsWith("# mehrdeutig:"));
    expect(m).toMatch(/^# mehrdeutig: Probe, Anna;103 \(/);
    expect(m).toContain("Anna Probe"); expect(m).toContain("Probe Anna");
    expect(l).toContain("# nicht gefunden: Niemand, Nobody;104");
  });
  it("die App liest die Liste : Kommentare überlesen, alles eindeutig", () => {
    const t = pnrListe(keys, abgleichZeilen(keys, doks).zeilen);
    expect(pnrListeLesen(t).map((z) => z.name)).toEqual(["Erika Beispiel", "Karl Otto Testmann"]);
    expect(pnrVorschau(keys["app:stammdaten"], t, { heute: "2026-11-05" }).map((z) => z.status)).toEqual(["eindeutig", "eindeutig"]);
  });
  it("dieselbe PNr in zwei Zeilen : keine geht in die Liste", () => {
    const zeilen = [{ name_dokument: "Beispiel, Erika", match: "exact", ma_id: "a", pnr_dok: "101" },
      { name_dokument: "Testmann, Karl", match: "token", ma_id: "b", pnr_dok: "0101" }];
    const l = pnrListe(keys, zeilen).trim().split("\n");
    expect(l.filter((x) => !x.startsWith("#"))).toEqual(["Name;PNr"]);
    expect(l.filter((x) => x.startsWith("# doppelt:"))).toHaveLength(2);
  });
});
