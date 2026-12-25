// 25.12.2026 (COORD, 03:34) — zählt ein Posten der Statistik nie zweimal, nie zu wenig, und liegt zurückgekommenes Geld dort, wo die Kosten liegen ? VMA, Kraftstoff, Bußgeld, Vorschuss, Pfändung. Alles erfunden.
import "../../../__tests__/_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest"; import { renderToStaticMarkup } from "react-dom/server";
import { buildGeld, normFin } from "../../../lib/geld.js"; import { normSd } from "../../../lib/lohn.js"; import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js"; import { dayDate } from "../../../lib/dates.js";
import { berechneLohnMonat } from "../../lohn/logic.js"; import { rentabilitaetJeBaustelle, kostenZuordnungListe } from "../logic.js"; import { kostenAusKraftstoff } from "../sammler.js"; import { lohnabzugPositionen } from "../lohnabzugNetto1224.js";
import { fahrzeugKostenAnteilig } from "../../fuhrpark/kostenAnteil.js"; import { zuordnungVon } from "../kostenFolgt1225.js"; import { LOHN_SERVER_QUELLEN } from "../lohnServer1224.js"; import { ohneSatzDinge, ohneSatzSatz } from "../ohneSatz1225.js"; import { ohneSatzLoch, loecherVon } from "../zahlLoch1225.js";
import OhneSatz from "../components/OhneSatz.jsx";

const summe = (l) => Math.round(l.reduce((a, p) => a + p.betrag * 100, 0)) / 100;
describe("VMA : in den Kosten derselbe wie im Lohn-Monat", () => {
  const SD = (x = {}) => normSd({ mitarbeiter: [{ id: "a", name: "Probe Eins", vertrag: "vollzeit_168" }, { id: "b", name: "Probe Zwei", vertrag: "vollzeit_168" }], loehne: { a: { std: 15 }, b: { std: 15 } }, ...x });
  const block = (bau, zeit, leute) => { const b = emptyBlock(); b.titles[0] = bau; b.days[0] = { ...b.days[0], uhrzeit: zeit }; b.pers = leute.map((n) => ({ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d ? "" : "100 SI", gemeldet: d ? "" : n, abgerechnet: "", auto: "" })) })); return b; };
  const beide = (blocks, sd = SD()) => {
    const w = { tag: "07.12-13.12.26", monday: new Date(2026, 11, 7).toISOString(), blocks }, geld = buildGeld({ weeks: [w], stammdaten: sd }, normFin(null), { fuelwk: {}, rechnreg: { rows: [] }, ist: {} });
    const einsaetze = weekEinsaetze(w).map((e) => ({ ...e, date: dayDate(w.monday, e.tag) })), lohn = berechneLohnMonat({ einsaetze, sd, konfig: { nurBestaetigt: false }, monat: "2026-12" });
    return { lohn: lohn.summe.vma, kosten: Math.round(Object.values(geld.lohnTeileBy).reduce((a, t) => a + (t.vma || 0), 0) * 100) / 100, geld };
  };
  it("zwei kurze Schichten an einem Tag sind zusammen ein Tag : ein VMA, je Baustelle ihr Teil", () => {
    const r = beide([block("Nord", "06:00-11:00", ["Probe Eins"]), block("Süd", "13:00-18:00", ["Probe Eins"])]);
    expect(r.lohn).toBe(8); expect(r.kosten).toBe(8); expect(Object.values(r.geld.lohnTeileBy).map((t) => t.vma)).toEqual([4, 4]);
  });
  it("zwei lange Schichten : ein VMA, nicht zwei", () => { const r = beide([block("Nord", "00:00-09:00", ["Probe Eins"]), block("Süd", "10:00-19:00", ["Probe Eins"])]); expect(r.lohn).toBe(8); expect(r.kosten).toBe(8); });
  it("eine Nachtschicht : VMA und Nachtzuschlag (nicht die Überstunde) kommen als beitragsfrei bis in die Baustelle", () => {
    const { geld } = beide([block("Nord", "21:00-07:00", ["Probe Eins"])]), t = Object.values(geld.lohnTeileBy)[0]; expect(t.frei).toBe(22.5); expect(t.zu.reduce((s, x) => s + x.eur, 0)).toBe(26.25);   // 6 h Nacht × 15 € × 25 % ; die Überstunde (3,75 €) trägt den Anteil
   
    const z = rentabilitaetJeBaustelle({ einsaetze: geld.all, lohnBy: geld.lohnBy, lohnTeile: geld.lohnTeileBy, periode: "monat", ankerIso: "2026-12-07" }).zeilen.find((x) => x.baustelle === "Nord"); expect(z.lohnFrei).toBe(30.5); expect(z.lohn).toBeGreaterThan(z.lohnFrei);
  });
  it("zwei Personen, je eine Schicht : zwei VMA ; eine zu kurze Schicht : keiner", () => { expect(beide([block("Nord", "07:00-16:30", ["Probe Eins", "Probe Zwei"])])).toMatchObject({ lohn: 16, kosten: 16 }); expect(beide([block("Nord", "07:00-11:00", ["Probe Eins"])])).toMatchObject({ lohn: 0, kosten: 0 }); });
});

describe("Kraftstoff : zurückgezahltes Geld zählt nie wieder als Kosten", () => {
  const A = { id: "t1", maId: "a", name: "Probe Eins", status: "angenommen", betragFreigegeben: 60, betragGeschaetzt: 60, createdAt: "2026-10-05T08:00:00Z", fahrzeugId: "f1", schichtInfo: { baustelle: "Nord" } };
  const mit = (rz) => kostenAusKraftstoff({ anfragen: [A], belege: [], transaktionen: [], rueckzahlungen: rz ? [{ id: "r1", anfrageId: "t1", createdAt: "2026-10-08T08:00:00Z", ...rz }] : [] });
  it("ein Teil, ein zweiter Teil offen, dann beide", () => {
    const voll = summe(mit(null)); expect(voll).toBe(60);
    expect(summe(mit({ status: "erledigt", betrag: 20, erledigtAm: "2026-10-10T08:00:00Z" }))).toBe(40);
    const teil = [{ betrag: 20, am: "2026-10-10T08:00:00Z" }];
    expect(summe(mit({ status: "offen", betrag: 20, teilErledigt: teil }))).toBe(40);   // vorher wieder 60
    const l = mit({ status: "erledigt", betrag: 20, erledigtAm: "2026-11-02T08:00:00Z", teilErledigt: teil }); expect(summe(l)).toBe(20);   // vorher 40
    expect(l.filter((p) => p.betrag < 0).map((p) => [p.id, p.datum, p.betrag])).toEqual([["kraftstoff:rueckzahlung:t1", "2026-11-02", -20], ["kraftstoff:rueckzahlung:t1:teil:1", "2026-10-10", -20]]);
  });
  it("nie mehr zurück als bezahlt ; storniert zählt nicht", () => { expect(summe(mit({ status: "erledigt", betrag: 50, erledigtAm: "2026-11-02T08:00:00Z", teilErledigt: [{ betrag: 30, am: "2026-10-10T08:00:00Z" }] }))).toBe(0); expect(summe(mit({ status: "storniert", betrag: 50 }))).toBe(60); });
});

describe("Bußgeld, vom Lohn einbehalten : auf denselben Baustellen wie das Bußgeld", () => {
  const E = (baustelle, tag, id) => ({ id, name: "Probe Eins", maId: "a", auto: "x", baustelle, date: new Date(`${tag}T12:00:00`), net: 480, wirk: { zaehlt: true, lohn: true } });
  const plan = { fahrzeuge: [{ id: "f1", kennzeichen: "MU-ST 1" }], zuordnungen: [{ fahrzeugId: "f1", mitarbeiterId: "a", von: "2026-10-01", bis: null }], mitarbeiter: [{ id: "a", name: "Probe Eins" }] };
  const einsaetze = [E("Nord", "2026-10-05", 1), E("Süd", "2026-11-03", 2)], buss = { id: "ereignis:e1", quelle: "fuhrpark_ereignis", quelleId: "e1", kategorie: "frei", kategorieFrei: "Bußgeld", bezeichnung: "Bußgeld", betrag: 90, datum: "2026-10-05", fahrzeugId: "f1", baustelle: null };
  const ab = lohnabzugPositionen([{ ereignisId: "e1", art: "bussgeld", betrag: 90, tag: "2026-11-15" }], [buss]), jahr = (decisions = {}) => { const kp = fahrzeugKostenAnteilig([buss, ...ab], { ...plan, einsaetze }, { decisions }); return rentabilitaetJeBaustelle({ einsaetze, kostenPositionen: kp, decisions, periode: "jahr", ankerIso: "2026-12-01" }); };
  it("Kosten und Abzug heben sich auf derselben Baustelle auf", () => { const r = jahr(), z = Object.fromEntries(r.zeilen.map((x) => [x.baustelle, x.kosten])); expect(r.summe.kosten).toBe(0); expect(z.Nord).toBe(0); expect(z["Süd"]).toBe(0); });
  it("von Hand zugeordnet : der Abzug folgt der Entscheidung, bis er eine eigene hat", () => {
    const D = { "ereignis:e1": { status: "manuell", baustelle: "Süd" } }, r = jahr(D); expect(Object.fromEntries(r.zeilen.map((x) => [x.baustelle, x.kosten]))).toEqual({ Nord: 0, "Süd": 0 });
    expect(zuordnungVon(D, ab[0])).toBe(D["ereignis:e1"]); expect(zuordnungVon({ ...D, [ab[0].id]: { status: "abgelehnt" } }, ab[0])).toEqual({ status: "abgelehnt" }); expect(zuordnungVon({}, buss)).toBe(null);
    expect(kostenZuordnungListe({ kostenPositionen: ab, decisions: D }).map((x) => [x.status, x.zielBaustelle])).toEqual([["manuell", "Süd"]]);
  });
});

it("Vorschuss und Pfändung sind Lohn, der schon als Lohn zählt : keine Quelle der Kosten", () => { expect(LOHN_SERVER_QUELLEN.filter((k) => /vorschuss|pfaend|sonstige_antraege|lohnabzug/i.test(k))).toEqual([]); });

describe("Personen ohne Stundensatz", () => {
  const sd = normSd({ mitarbeiter: [{ id: "a", name: "Probe Eins" }, { id: "b", name: "Probe Zwei" }] }), e = (id, name, date) => ({ id, name, date });
  const geld = { all: [e(1, "Probe Eins", "2026-11-04"), e(2, "Probe Eins", "2026-10-09"), e(3, "Probe Fremd", "2026-10-09"), e(4, "Probe Zwei", "2026-10-09")], netBy: { 1: 60, 2: 60, 3: 60, 4: 60 }, rateBy: { 4: 15 } }, q = { geld, sd, periode: "jahr", anker: "2026-12-01" };
  it("jede Person mit dem Monat, seit dem er fehlt ; Namen nur für wen die Löhne pflegt oder sieht", () => {
    expect(ohneSatzDinge({ ...q, drole: "lohn" }).map((d) => [d.id, d.hinweis])).toEqual([["lohnschritt:satz:a:2026-10-01", "seit Oktober 2026"], [expect.stringMatching(/^lohnschritt:satzperson:/), "nie im Personal angelegt"]]);
    expect(ohneSatzDinge({ ...q, drole: "statistiker" })).toBe(null); expect(ohneSatzDinge({ ...q, geld: { all: [] }, drole: "lohn" })).toBe(null);
  });
  it("der Satz, ohne Namen für andere Profile", () => {
    expect(ohneSatzSatz(8)).toBe("8 Personen ohne Stundensatz: Kosten zu niedrig"); expect(ohneSatzSatz(1)).toBe("1 Person ohne Stundensatz: Kosten zu niedrig");
    expect(renderToStaticMarkup(<OhneSatz n={8} dinge={null} />)).toContain("8 Personen ohne Stundensatz: Kosten zu niedrig"); expect(renderToStaticMarkup(<OhneSatz n={0} />)).toBe("");
    const h = renderToStaticMarkup(<OhneSatz n={2} dinge={ohneSatzDinge({ ...q, drole: "lohn" })} />); expect(h).toContain("<button"); expect(h).not.toContain("Probe Eins");
  });
  it("die offene Zahl nennt dieselben Personen", () => { const dinge = ohneSatzDinge({ ...q, drole: "lohn" }); expect(loecherVon({ k: "#summe", s: "lohn" }, { res: { zeilen: [] }, ohneSatz: 2, satzDinge: dinge, periode: "jahr" })).toEqual(expect.any(Array)); expect(ohneSatzLoch(2, dinge)).toMatchObject({ n: 2, dinge, jeZeile: true }); expect(ohneSatzLoch(8).dinge[0].id).toBe("lohnschritt:pruefung"); });
});

describe("nach einem neuen Stundensatz rechnet auch dieses Gerät neu", () => {
  it("die Hörer werden gerufen, wenn sich die Liste ändert, und nur dann", async () => {
    const { konditionenAnwenden, aufKonditionen } = await import("../../lohn/konditionen.js"); let n = 0; const ab = aufKonditionen(() => { n += 1; }), warte = () => new Promise((r) => setTimeout(r, 0));
    const k = { id: "k1", art: "grundlohn", mitarbeiterId: "m1", wert: 18.5, gueltigAb: "2026-07-01", gesetztAm: "2026-07-01T08:00:00.000Z" };
    try {
      konditionenAnwenden([]); await warte(); expect(n).toBe(0);
      konditionenAnwenden([k]); await warte(); expect(n).toBe(1);
      konditionenAnwenden([{ ...k }]); await warte(); expect(n).toBe(1);
      konditionenAnwenden([]); await warte(); expect(n).toBe(2);
      ab(); konditionenAnwenden([k]); await warte(); expect(n).toBe(2);
    } finally { ab(); konditionenAnwenden(null); }
  });
});

describe("Arbeitgeberanteil : nur auf dem, was ihn trägt, und für jedes Profil gleich", () => {
  const regeln = [{ name: "NZ", typ: "nacht", proz: 25, aktiv: true }, { name: "SZ", typ: "tag", tage: [6], proz: 50, aktiv: true }, { name: "SaZ", typ: "tag", tage: [5], proz: 20, aktiv: true }, { name: "FZ", typ: "feiertag", proz: 125, aktiv: true }];
  it("Nacht, Sonntag und Feiertag sind frei ; Samstag, Überstunden und was über 25 € liegt nicht", async () => {
    const { beitragsfreiVon: f } = await import("../../../lib/beitragsfrei1225.js"), z = (name, h, eur, x = {}) => [{ name, h, eur, ...x }];
    expect(f(z("NZ", 8, 40), { regeln, rate: 20 })).toBe(40);
    expect(f(z("SZ", 8, 80), { regeln, rate: 20 })).toBe(80);
    expect(f(z("SaZ", 8, 32), { regeln, rate: 20 })).toBe(0);
    expect(f(z("ÜZ", 2, 10, { typ: "ueberstunden" }), { regeln, rate: 20 })).toBe(0);
    expect(f(z("NZ", 8, 60), { regeln, rate: 30 })).toBe(50);                                        // 8 h × 25 € × 25 %
    expect(f(z("FZ", 8, 320), { regeln, rate: 20, datum: new Date(2026, 9, 3) })).toBe(200);         // 200 % gezahlt, 125 % frei
    expect(f(z("FZ", 8, 320), { regeln, rate: 20, datum: new Date(2026, 11, 25) })).toBe(240);       // 25.12. : 150 %
  });
  it("aus der hinterlegten Summe gelesen : auf den Cent dieselben Kosten, auch für den Lohn ohne Baustelle", async () => {
    const { agregatVon, mitLohnkosten } = await import("../lohnkosten.js"), { mitArbeitgeber, seauMitArbeitgeber } = await import("../arbeitgeberAnteil1224.js");
    const zeile = (lohn, x = {}) => ({ baustelle: "Bau A", anzahl: 3, lohn, kosten: lohn, erloes: 500, gewinn: 500 - lohn, ...x, _ct: { lohn: lohn * 100, kosten: lohn * 100, erloes: 50000, gewinn: 50000 - lohn * 100 } }), S = (l) => ({ lohn: l, kosten: l, erloes: 500, gewinn: 500 - l });
    const mit = { zeilen: [zeile(200, { lohnFrei: 60 })], summe: S(200) }, ohne = { zeilen: [zeile(0)], summe: S(0) }, ag = agregatVon(mit.zeilen, { buero: 1000, kategorien: 50 });
    expect(ag["Bau A"]).toBe(20000);
    const a = mitArbeitgeber(mit, 20), b = mitArbeitgeber(mitLohnkosten(ohne, ag).res, 20);
    expect(a.zeilen[0].lohn).toBe(228); expect(b.zeilen[0].lohn).toBe(228); expect(b.zeilen[0].kosten).toBe(a.zeilen[0].kosten);
    expect(b.summe.lohn).toBe(a.summe.lohn + seauMitArbeitgeber(1000, 20) + seauMitArbeitgeber(50, 20)); expect(b.summe.kosten).toBe(1488); expect(b.summe.gewinn).toBe(-988);
    expect(b.summe.seaueSumme).toBe(1260); expect(b.summe.kostenJeBaustelle).toBe(228);
  });
});

describe("ein Name im Plan, den das Personal nicht kennt : der wahre Grund", () => {
  const sd = { mitarbeiter: [{ id: "a", name: "Max Mustermann" }, { id: "b", name: "Ida Fantasius" }, { id: "c", name: "Jan Beispiel" }, { id: "d", name: "Tom Beispiel" }], austritte: { z: { name: "Oda Skizze", datum: "2026-09-30" } } };
  it.each([["Mustermann, Max", null, "schreibweise", "Max Mustermann"], ["Max Musterman", null, "schreibweise", "Max Mustermann"], ["Fantasius", null, "schreibweise", "Ida Fantasius"], ["Oda Skize", null, "schreibweise", "Oda Skizze"],
    ["Beispiel", null, "unbekannt", null], ["Bruno Fremder", "x9", "geloescht", null], ["Bruno Fremder", null, "unbekannt", null], ["Gleisbau Probe GmbH", null, "firma", null], ["Sub 2", null, "firma", null], ["Bruno Fremd", null, "unbekannt", null], ["Eva Leihmann", null, "unbekannt", null], ["N.N.", null, "platzhalter", null], ["?", null, "platzhalter", null], ["Jon Beispiel", null, "unbekannt", null]])("%s (%s) → %s", async (name, id, grund, wie) => {
    const { namenGrund } = await import("../namenGrund1225.js"); expect(namenGrund(sd, name, id)).toEqual({ grund, wie });
  });
  it("die Stadt : im Haus Lohn « Stundensatz eintragen » mit dem Recht, sonst die Aufgabe", async () => {
    const { knoepfeFuer } = await import("../../../lib/zwilling/loesen/register.js"), k = (drole) => knoepfeFuer("lohn", [{ id: "lohnschritt:pruefung", name: "Dezember", grund: "1 Person ohne Stundensatz" }], { drole, name: "x" }).knoepfe.map((b) => b.id);
    expect(k("lohn")).toContain("lohn-satz"); expect(k("chefin")).toContain("lohn-satz"); expect(k("statistiker")).toEqual(["aufgabe-lohn"]);
  });
});
