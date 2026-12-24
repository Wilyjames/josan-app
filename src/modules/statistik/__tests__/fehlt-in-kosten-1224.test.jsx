// 24.12.2026 — « In diesen Kosten fehlt … » et les Arbeitgeberanteile : ce qui manque est dit, ce qui est là ne l'est pas, et le taux entre une fois partout.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { fehltInKosten, fehltSatz, materialErfassung } from "../fehltInKosten1224.js";
import { arbeitgeberProzent, arbeitgeberProzentSetzen, mitArbeitgeber } from "../arbeitgeberAnteil1224.js";
import { mitFirmenSeaue } from "../firmenkosten.js";
import { mitLohnkosten } from "../lohnkosten.js";
import { kostenAusMaterial } from "../sammler.js";
import { ansichtenVon } from "../../../lib/roles.js";
import FehltInKosten from "../components/FehltInKosten.jsx";

/** Les boutons de la ligne : { mot: clic }. */
const knoepfe = (n, o = {}) => { for (const x of [n].flat(9)) if (x && x.props) { if (x.type === "button") o[x.props.children] = x.props.onClick; knoepfe(x.props.children, o); } return o; };
const P = { periode: "monat", anker: "2026-11-15", heute: "2026-12-24", sd: { arbeitgeberProzent: 21 } };
const POS = [{ id: "a", kategorie: "unterkunft", betrag: 900, datum: "2026-11-03", quelle: "unterkunft" }, { id: "b", kategorie: "frei", betrag: 50, datum: "2026-11-04", quelle: "fuhrpark_kosten" },
  { id: "c", kategorie: "steuern", betrag: 80, datum: "2026-11-05", quelle: "fuhrpark_versicherung" }, { id: "d", kategorie: "verpflegung", betrag: 20, datum: "2026-11-06" }];
const mat = (m) => ({ material: materialErfassung(m, kostenAusMaterial(m, { nurMitPreis: false })) });
const M0 = { inventar: [{ id: "i", name: "Kegel" }], bewegungen: [{ id: "1", typ: "ausgabe", artikelId: "i", menge: 2, baustelle: "A", ts: "2026-11-03T08:00:00Z" }, { id: "2", typ: "ausgabe", artikelId: "i", menge: 1, baustelle: "B", ts: "2026-11-04T08:00:00Z" }] };
const satz = (x) => fehltSatz(fehltInKosten({ ...P, ...x }));

describe("was in den Kosten fehlt", () => {
  it("alles da : nichts wird gesagt", () => { expect(satz({ st: { alleKosten: POS, erfassung: mat({ bewegungen: [{ id: "x", typ: "ausgabe", artikelId: "i", menge: 1, baustelle: "A", ts: "2026-11-03", preis: 4 }], inventar: [] }) } })).toBe(""); });
  it("nichts erfasst, Ausgaben ohne Preis, kein Aufschlag : in einem Satz", () => {
    expect(satz({ sd: {}, st: { alleKosten: [POS[2]], erfassung: mat(M0) } })).toBe("In diesen Kosten fehlt: Arbeitgeberanteile (nicht enthalten), Material (2 Ausgaben ohne Preis), Unterkunft (nichts erfasst), Fuhrpark (nichts erfasst), Weitere Ausgaben (nichts erfasst).");
  });
  it("wieder zurück im Lager : kostet nichts, fehlt also nicht", () => {
    const m = { ...M0, bewegungen: [...M0.bewegungen, { id: "3", typ: "rueckgabe", artikelId: "i", menge: 2, baustelle: "A", ts: "2026-11-20T08:00:00Z" }] };
    expect(satz({ st: { alleKosten: POS, erfassung: mat(m) } })).toBe("In diesen Kosten fehlt: Material (1 Ausgabe ohne Preis).");
  });
  it("anderer Zeitraum : gesagt für Monat und Jahr, nicht für einen Tag", () => {
    const st = { alleKosten: POS, erfassung: mat({ bewegungen: [{ preis: 1 }] }) };
    expect(satz({ st, anker: "2026-10-10" })).toContain("Unterkunft (in diesem Zeitraum nichts erfasst)"); expect(satz({ st, anker: "2026-10-10", periode: "tag" })).toBe("");
  });
  it("nicht gelesen ist nicht « nichts erfasst »", () => {
    const s = satz({ st: { alleKosten: [], erfassung: mat({}), ungelesen: { material: true, unterkunft: true } } }); expect(s).toContain("Material (nicht gelesen)"); expect(s).toContain("Unterkunft (nicht gelesen)"); expect(s).toContain("Fuhrpark (nichts erfasst)");
  });
  it("der Lohn : alte Summe mit Datum, von heute ohne Wort, keine Summe, Personen ohne Satz", () => {
    const st = { alleKosten: POS };
    expect(satz({ st, agregatTs: "2026-12-16T22:13:00Z" })).toBe("In diesen Kosten fehlt: Lohn (Stand 16.12.2026)."); expect(satz({ st, agregatTs: "2026-12-24T05:00:00Z" })).toBe("");
    expect(satz({ st, lohnFehlt: true })).toContain("Lohn (für diesen Zeitraum keine Summe da)"); expect(satz({ st, ohneSatz: 2 })).toContain("Lohnsätze (2 Personen ohne Satz)");
    expect(satz({ st, quellenUngelesen: ["Abwesenheiten"] })).toContain("Abwesenheiten (nicht gelesen)");
  });
  it("Kraftstoff : die gefahrene Woche ohne Rechnung, nicht die Baustelle mit Belegen", () => {
    const e = (x) => ({ wi: 0, auto: "XX-YY 1", wirk: { fuel: true }, baustelle: "A", date: new Date(2026, 10, 4), ...x }), weeks = [{ tag: "w1" }], st = { alleKosten: POS };
    expect(satz({ st, weeks, geld: { all: [e({}), e({ baustelle: "C" })] }, fuelwk: {} })).toContain("Kraftstoff (1 Woche nicht berechnet)");
    expect(satz({ st, weeks, geld: { all: [e({})] }, fuelwk: { w1: { eur: 0 } } })).toBe(""); expect(satz({ st, weeks, geld: { all: [e({})] }, fuelwk: {}, heute: "2026-11-03" })).toBe(""); expect(satz({ st: { ...st, echterKraftstoff: new Set(["A"]) }, weeks, geld: { all: [e({})] }, fuelwk: {} })).toBe("");
  });
  it("jedes Wort öffnet seinen Schirm ; wer ihn nicht hat, liest das Wort ohne Knopf", () => {
    const liste = fehltInKosten({ ...P, sd: {}, st: { alleKosten: [], erfassung: mat({}) } }), goto = vi.fn(), k = knoepfe(FehltInKosten({ liste, drole: "chefin", goto }));
    for (const x of liste) expect(ansichtenVon("master"), x.wort).toContain(x.view);
    k.Arbeitgeberanteile(); expect(goto).toHaveBeenLastCalledWith("lohnauto", { tab: "konditionen" }); k.Unterkunft(); expect(goto).toHaveBeenLastCalledWith("unterkunft", undefined);
    expect(Object.keys(knoepfe(FehltInKosten({ liste, drole: "statistiker", goto })))).toEqual(["Weitere Ausgaben"]);
    expect(renderToStaticMarkup(<FehltInKosten liste={liste} drole="statistiker" goto={goto} />)).toContain("<span>Unterkunft</span> (nichts erfasst)"); expect(renderToStaticMarkup(<FehltInKosten liste={[]} />)).toBe("");
  });
});

describe("die Arbeitgeberanteile", () => {
  const Z = (b, lohn, erloes) => ({ baustelle: b, lohn, kosten: lohn + 10, erloes, gewinn: erloes - lohn - 10, marge: null, defizit: false, anzahl: 1 });
  const res = () => ({ zeilen: [Z("A", 100, 125), Z("B", 0, 50)], summe: { lohn: 100, kosten: 120, erloes: 175, gewinn: 55, defizitaer: 0 }, pauschal: {} });
  it("der Satz : leer, Komma, Prozentzeichen, Grenzen", () => {
    expect(arbeitgeberProzent({})).toBeNull(); expect(arbeitgeberProzentSetzen({ a: 1 }, "21,5 %")).toEqual({ a: 1, arbeitgeberProzent: 21.5 }); expect(arbeitgeberProzentSetzen({ arbeitgeberProzent: 3 }, "")).toEqual({});
    for (const v of ["x", "-1", "61"]) expect(arbeitgeberProzentSetzen({}, v), v).toBeNull(); expect(arbeitgeberProzent(arbeitgeberProzentSetzen({}, "0"))).toBe(0);
  });
  it("leer : dasselbe Objekt ; 20 % : Lohn, Kosten, Gewinn, Marge und Urteil folgen, nie zweimal", () => {
    const r = res(); expect(mitArbeitgeber(r, null)).toBe(r); const n = mitArbeitgeber(r, 20);
    expect(n.zeilen[0]).toMatchObject({ lohn: 120, kosten: 130, gewinn: -5, marge: -4, defizit: true }); expect(n.zeilen[1]).toBe(r.zeilen[1]);
    expect(n.summe).toMatchObject({ lohn: 120, kosten: 140, gewinn: 35, marge: 20, defizitaer: 1, arbeitgeber: 20 }); expect(mitArbeitgeber(n, 20)).toBe(n);
  });
  it("auch Büro und Abwesenheiten tragen ihn ; die abgelegte Summe bleibt der reine Lohn", () => {
    const q = { geld: null, quellen: { buero: [{ id: "b", maId: "m", datum: "2026-11-03", stunden: 5, geprueft: true, von: "08:00", bis: "13:00" }] }, periode: "monat", anker: "2026-11-15" }, sd = { mitarbeiter: [{ id: "m", name: "M" }], loehne: { m: { std: 20 } } };
    const ohne = mitFirmenSeaue(res(), { ...q, sd }), mit = mitFirmenSeaue(res(), { ...q, sd: { ...sd, arbeitgeberProzent: 20 } });
    expect(ohne.lohnSeaue.buero).toBe(100); expect(mit.lohnSeaue).toEqual(ohne.lohnSeaue); expect(mit.res.summe.lohn).toBe(1.2 * ohne.res.summe.lohn); expect(mit.res.summe.kosten - ohne.res.summe.kosten).toBeCloseTo(40, 5);
  });
  it("wer die Summe liest, sieht denselben Lohn ; eine Baustelle ohne Schicht fehlt nicht", () => {
    const roh = { zeilen: [{ baustelle: "A", anzahl: 2, _ct: { erloes: 12500 } }, { baustelle: "Nur Miete", anzahl: 0, _ct: { kosten: 500 } }], summe: {} }, { res: r, fehlend } = mitLohnkosten(roh, { A: 10000 });
    expect(fehlend).toBe(0); expect(mitArbeitgeber(r, 20).zeilen[0].lohn).toBe(120);
  });
});
