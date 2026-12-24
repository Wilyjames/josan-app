// FONCTIONS-1, 24.12.2026 — jede Zahl der Statistik öffnet, woraus sie besteht : die Teile ergeben die Zahl auf den Cent, keine Person beim Lohn, kein Knopf zu einem Schirm, der nicht im Menü steht.
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { SUMME, ZAHL_OEFFNET_SCHALTER, positionZiel, seauTuer, vergleichTeile, verlaufTeile, zahlOeffnetAn, zahlTeile } from "../../modules/statistik/zahlTeile1224.js";
import { Zahl, ZahlTeileZeile } from "../../modules/statistik/components/ZahlAuf.jsx";
import { reihen } from "../../modules/statistik/wirtschaft.js";

const d = (t) => new Date(`2026-12-${t}T12:00:00`), ct = (x) => Math.round(x * 100), summe = (x) => x.teile.reduce((a, t) => a + ct(t.betrag), 0);
const einsatz = (id, t, block, name, b = "Musterhausen") => ({ id, wi: 0, block, name, baustelle: b, date: d(t) });
const geld = { all: [einsatz("a", "01", 0, "Eins"), einsatz("b", "01", 0, "Zwei"), einsatz("c", "02", 0, "Drei"), einsatz("d", "03", 1, "Vier"), einsatz("x", "03", 2, "Fünf", "Probedorf")],
  lohnBy: { a: 100.333, b: 100, c: 50, d: 80, x: 999 }, erloesQuellen: { a: { "R-1": 200 }, c: { "R-1": 100 } },
  forderungen: [{ nr: "R-2", datum: "2026-12-10", offen: 119, netto: 100, brutto: 119, anteile: { Musterhausen: 1 } }], rechnungen: [{ nr: "R-1", datum: "2026-12-05" }, { nr: "R-2", datum: "2026-12-10" }] };
const zeile = { baustelle: "Musterhausen", kunde: "Kunde A", erloes: 400, eingegangen: 300, zuKassieren: 100, margeBasis: "rechnung", lohn: 400.33, arbeitgeber: 70, kraftstoff: 12, material: 30, unterkunft: 0, sonstige: 5, pauschalUmlage: 10, kosten: 457.33, gewinn: -57.33, marge: -14.3,
  herkunft: [{ id: "material:aus:b7", spalte: "material", kategorie: "material", label: "Kabel", quelle: "material_ausgabe", datum: "2026-12-02", betrag: 30 }, { id: "k9", spalte: "sonstige", kategorie: "frei", label: "Parken", quelle: "eigene", datum: "2026-12-03", betrag: 5 },
    { id: "schaetzung:a", spalte: "kraftstoff", kategorie: "kraftstoff", label: "x", quelle: "schaetzung", datum: "2026-12-01", betrag: 7 }, { id: "schaetzung:c", spalte: "kraftstoff", kategorie: "kraftstoff", label: "x", quelle: "schaetzung", datum: "2026-12-02", betrag: 5 }] };
const zwei = { ...zeile, baustelle: "Probedorf", erloes: 0, eingegangen: 0, zuKassieren: 0, lohn: 999, arbeitgeber: 0, kraftstoff: 0, material: 0, sonstige: 0, pauschalUmlage: 0, kosten: 999, gewinn: -999, marge: null, herkunft: [] };
const res = { zeilen: [zeile, zwei], pauschal: { items: [{ id: "p1", label: "Halle", betrag: 25, schluessel: "pro_kopf_tag" }, { id: "p2", label: "offen", betrag: 9, schluessel: "nicht_zugeordnet" }], verteilt: 25, carburant: 0 },
  summe: { erloes: 400, lohn: 1399.33, kraftstoff: 12, material: 30, unterkunft: 0, sonstige: 5, pauschalUmlage: 10, kosten: 1526.33, gewinn: -1126.33, marge: -281.6, seaue: [{ art: "buero", betrag: 60, schluessel: "b" }, { art: "offen", betrag: 10, schluessel: "o" }] } };
const q = { res, geld, weeks: [{ tag: "30.11-06.12.26" }], alleKosten: [{ id: "material:aus:b7", quelle: "material_ausgabe", quelleId: "b7" }, { id: "k9", eigen: true }, { id: "p1", eigen: true }], periode: "monat", anker: d("15") };
const an = () => schalterLeserSetzen(() => ({ [ZAHL_OEFFNET_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));

describe("die Teile einer Zahl", () => {
  it("ergeben die Zahl auf den Cent, in jeder Spalte, für Baustelle und Summe", () => {
    for (const k of ["Musterhausen", "Probedorf", SUMME]) for (const s of ["erloes", "lohn", "kraftstoff", "material", "sonstige", "kosten", "gewinn"]) { const x = zahlTeile({ ...q, k, s, jePerson: true }); expect([k, s, summe(x)]).toEqual([k, s, ct(x.wert)]); }
  });
  it("Lohn : je Kasten mit Schichten und Personen, die Arbeitgeberanteile einzeln, nie ein Name", () => {
    const x = zahlTeile({ ...q, k: "Musterhausen", s: "lohn", jePerson: true });
    expect(x.teile.map((t) => [t.wort, t.betrag])).toEqual([["KW 49/2026", 80], ["KW 49/2026", 250.33], ["Arbeitgeberanteile", 70]]);
    expect(x.teile[1]).toMatchObject({ neben: { schichten: 3, personen: 3 }, ziel: { view: "plan", opt: { genau: true, weekTag: "30.11-06.12.26", bi: 0 } } }); expect(JSON.stringify(x)).not.toMatch(/Eins|Zwei|Vier/);
  });
  it("Lohn ohne das Recht je Person : ein Kasten mit einer Person steht nicht für sich ; ohne Lohnrecht gar nichts", () => {
    const x = zahlTeile({ ...q, k: "Musterhausen", s: "lohn" }); expect(x.teile.map((t) => t.wort)).toEqual(["KW 49/2026", "Kästen mit ein oder zwei Personen", "Arbeitgeberanteile"]); expect(x.teile[1].ziel).toBeUndefined();
    expect(zahlTeile({ ...q, k: "Musterhausen", s: "lohn", lohnUnbekannt: true })).toBeNull(); expect(zahlTeile({ ...q, k: "Musterhausen", s: "kosten", lohnUnbekannt: true }).teile.some((t) => t.wort === "Lohn")).toBe(false);
  });
  it("Erlös : je Rechnung, bezahlt oder offen (netto) ; der Klick führt zu ihrer Zeile", () => {
    const x = zahlTeile({ ...q, k: "Musterhausen", s: "erloes" }); expect(x.teile.map((t) => [t.nr, t.tag, t.neben, t.betrag])).toEqual([["R-2", "2026-12-10", "offen", 100], ["R-1", "2026-12-05", "bezahlt", 300]]);
    expect(x.teile[0].ziel).toMatchObject({ view: "ln", feld: '[data-such-key="rechnung:R-2"]' });
    expect(zahlTeile({ ...q, k: "Musterhausen", s: "eingegangen" }).teile.map((t) => t.nr)).toEqual(["R-1"]); expect(zahlTeile({ ...q, k: "Musterhausen", s: "zuKassieren" }).teile.map((t) => t.nr)).toEqual(["R-2"]);
  });
  it("Kosten : jeder Posten führt zu seinen eigenen Teilen ; der Eintrag zu seinem Feld ; ohne Menü kein Ziel", () => {
    expect(zahlTeile({ ...q, k: "Musterhausen", s: "kosten" }).teile.map((t) => t.sprung.s)).toEqual(["lohn", "kraftstoff", "material", "sonstige", "pauschalUmlage"]);
    const m = (darf) => zahlTeile({ ...q, k: "Musterhausen", s: "material", darf }).teile[0].ziel; expect(m(() => true)).toMatchObject({ view: "material" }); expect(m(() => true).feld).toContain("b7"); expect(m((v) => v === "statzuord")).toMatchObject({ view: "statzuord" }); expect(m(() => false)).toBeNull();
    expect(positionZiel({ id: "unterkunft:u4:2026-12", quelle: "unterkunft", quelleId: "u4" })).toEqual({ view: "unterkunft", haus: "u4" });
    expect(zahlTeile({ ...q, k: "Musterhausen", s: "kraftstoff" }).teile).toMatchObject([{ betrag: 12, neben: { fahrten: 2 }, ziel: { view: "fuel" } }]);
  });
  it("Umlage : die verteilten Kosten mit ganzem Betrag, der Anteil daneben ; was offen ist, gehört nicht dazu", () => {
    const x = zahlTeile({ ...q, k: "Musterhausen", s: "pauschalUmlage" }); expect(x.satz).toEqual({ art: "umlage", anteil: 10, ganz: 25 }); expect(x.teile.map((t) => t.wort)).toEqual(["Halle"]);
  });
  it("fehlt ein Teil, steht der Unterschied da", () => { const x = zahlTeile({ ...q, geld: { ...geld, erloesQuellen: {} }, k: "Musterhausen", s: "erloes" }); expect(x.teile.at(-1)).toEqual({ wort: "Nicht einzeln belegt", betrag: 300 }); });
  it("ohne Baustelle : Lohn zum Lohnmonat, der Rest zur Zuordnung, nur mit dem Schirm im Menü", () => {
    const weg = [], g = (...a) => weg.push(a); seauTuer("offen", "chefin", g)(); seauTuer("buero", "chefin", g)(); expect(weg.map((x) => x[0])).toEqual(["statzuord", "lohnauto"]); expect(seauTuer("offen", "teamleiter", g)).toBeNull(); expect(seauTuer("offen", "chefin", null)).toBeNull();
  });
});

describe("Wirtschaft", () => {
  it("Verlauf : Kosten je Tag, Rechnungen einzeln, das Ergebnis aus beiden", () => {
    const p = reihen({ achse: "monat", bewegungen: [{ datum: "2026-12-01", art: "kosten", betrag: 20, id: "kosten:2026-12-01" }, { datum: "2026-12-03", art: "kosten", betrag: 30, id: "kosten:2026-12-03" }, { datum: "2026-12-05", art: "erloes_fakturiert", betrag: 90, id: "R-1" }] }).punkte[0], o = { weeks: q.weeks, wochenIndex: () => 0 };
    expect(verlaufTeile(p, "kosten", o).teile).toMatchObject([{ tag: "2026-12-03", betrag: 30, ziel: { view: "plan" } }, { tag: "2026-12-01", betrag: 20 }]); expect(verlaufTeile(p, "fakturiert", o).teile[0]).toMatchObject({ nr: "R-1", betrag: 90, ziel: { view: "ln" } }); expect(summe(verlaufTeile(p, "ergebnis", o))).toBe(4000);
  });
  it("Median : die verglichenen Baustellen, jede wählbar", () => {
    const v = { vergleichbar: true, nennerWort: "je Einsatztag", eigen: 10, median: 8, abweichung: 2, kandidaten: [{ baustelle: "A", wert: 7 }, { baustelle: "B", wert: 9 }] };
    expect(vergleichTeile(v, "median", zeile, 5).teile.map((t) => t.wahl)).toEqual(["B", "A"]); expect(summe(vergleichTeile(v, "abweichung", zeile, 5))).toBe(200); expect(vergleichTeile({ vergleichbar: false }, "eigen", zeile, 5)).toBeNull();
  });
});

describe("am Schirm", () => {
  const za = (auf) => ({ an: zahlOeffnetAn(), auf, um: () => {}, zu: () => {} });
  it("Schalter aus : die nackte Zahl von gestern", () => { schalterLeserSetzen(() => ({})); expect(renderToStaticMarkup(<Zahl za={za(null)} k="a" s="erloes">12 €</Zahl>)).toBe("12 €"); });
  it("an : ein Knopf mit seinem Zustand ; die Liste gleich unter der Zeile, nur unter ihrer", () => {
    an(); const offen = za({ k: "Musterhausen", s: "kosten", z: "Musterhausen" });
    expect(renderToStaticMarkup(<Zahl za={offen} k="Musterhausen" s="kosten">1 €</Zahl>)).toContain('aria-expanded="true"'); expect(renderToStaticMarkup(<Zahl za={offen} k="Musterhausen" s="material" leer>0 €</Zahl>)).toBe("0 €");
    const z = (k) => renderToStaticMarkup(<table><tbody><ZahlTeileZeile za={offen} k={k} spalten={13} q={q} drole="chefin" goto={() => {}} /></tbody></table>);
    expect(z("Musterhausen")).toContain('colSpan="13"'); expect(z("Musterhausen")).toContain("Pauschal-Umlage"); expect(z("Probedorf")).not.toContain("zt-zeile");
  });
});
