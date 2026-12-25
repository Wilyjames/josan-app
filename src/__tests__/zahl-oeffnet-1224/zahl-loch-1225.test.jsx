// Z2, 25.12.2026 — Cockpit, Koordination, Verwaltung : jede Summe öffnet ihre Teile, auf den Cent ; zeigt eine Zahl ein Loch, trägt sie den Knopf, der es schließt.
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ZahlLoch from "../../modules/statistik/components/ZahlLoch.jsx";
import { SUMME, zahlTeile } from "../../modules/statistik/zahlTeile1224.js";
import { loecherVon, ueberfaellig } from "../../modules/statistik/zahlLoch1225.js";
import { kostenPostenAus } from "../../modules/statistik/firmenkosten.js";
import { knoepfeFuer } from "../../lib/zwilling/loesen/register.js";
import { kostenTabTeile, schulungTeile } from "../../modules/verwaltung/kostenTeile1225.js";
import { abteilungTeile } from "../../modules/koordination/abteilungTeile1225.js";
import { kostenJeAbteilung, kostenPeriode } from "../../modules/koordination/kostenAbteilung.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const ct = (x) => Math.round(x * 100), summe = (x) => x.teile.reduce((a, t) => a + ct(t.betrag), 0), ja = () => true, d = (t) => new Date(`2026-12-${t}T12:00:00`);
afterEach(() => schalterLeserSetzen(null));

const zeile = (baustelle, x) => ({ baustelle, erloes: 0, lohn: 0, kraftstoff: 0, material: 0, unterkunft: 0, sonstige: 0, kfz: 0, sonstigeRest: 0, pauschalUmlage: 0, kosten: 0, gewinn: 0, herkunft: [], ...x });
const A = zeile("Musterhausen", { erloes: 500, lohn: 300, sonstige: 90, kfz: 60, sonstigeRest: 30, kosten: 390, gewinn: 110, margeBasis: "rechnung", zuKassieren: 500,
  herkunft: [{ id: "f1", spalte: "sonstige", kategorie: "frei", label: "Reifen", quelle: "fuhrpark_kosten", datum: "2026-12-02", betrag: 40 }, { id: "f2", spalte: "sonstige", kategorie: "leasing", label: "Leasing", quelle: "fuhrpark_kosten", datum: "2026-12-03", betrag: 20 }, { id: "p", spalte: "sonstige", kategorie: "frei", label: "Parken", quelle: "eigene", datum: "2026-12-04", betrag: 30 }] });
const B = zeile("Probedorf", { lohn: 200, kosten: 200, gewinn: -200 }), C = zeile("Minusstadt", { erloes: 100, lohn: 150, kosten: 150, gewinn: -50 });
const res = { zeilen: [A, B, C], pauschal: { items: [{ id: "o1", label: "Bohrer [Material-Ausgabe]", betrag: 25, schluessel: "nicht_zugeordnet" }, { id: "o2", label: "Halle", betrag: 9, schluessel: "pro_kopf_tag" }] },
  summe: { erloes: 600, lohn: 650, kraftstoff: 0, material: 0, unterkunft: 0, sonstige: 90, kfz: 60, sonstigeRest: 30, pauschalUmlage: 0, kosten: 805, gewinn: -205, marge: -34.2, zuKassieren: 500, seaue: [{ art: "offen", betrag: 25 }, { art: "gemeinkosten", betrag: 40 }] } };
const forderungen = [{ nr: "R-1", datum: "2026-12-01", faellig: "2026-12-10", offen: 119, netto: 100, brutto: 119, quelle: "register", anteile: { Musterhausen: 1 } }, { nr: "R-2", datum: "2026-12-05", faellig: "2027-01-10", offen: 400, netto: 400, brutto: 400, quelle: "register", anteile: { Musterhausen: 1 } }];
const q = { res, geld: { all: [], forderungen }, alleKosten: [{ id: "f1", kategorie: "frei", kategorieFrei: "Kfz-Reparatur", quelle: "fuhrpark_kosten" }, { id: "o1", datum: "2026-12-07", quelle: "material_ausgabe", quelleId: "o1" }], periode: "monat", anker: d("15"), ohneSatz: 2 };
const loch = (k, s, x = {}) => loecherVon({ k, s }, { ...q, ...x }, "2026-12-25");
const wer = { drole: "chefin", name: "Test" };

describe("Cockpit : jeder Posten öffnet sich", () => {
  it("Kfz-Kosten und der Rest von « Sonstige », je Baustelle auf den Cent", () => {
    for (const s of ["kfz", "sonstigeRest"]) for (const k of ["Musterhausen", SUMME]) { const x = zahlTeile({ ...q, k, s }); expect([k, s, summe(x)]).toEqual([k, s, ct(x.wert)]); }
    expect(zahlTeile({ ...q, k: "Musterhausen", s: "kfz" }).teile.map((t) => t.wort)).toEqual(["Leasing", "Reifen"]); expect(zahlTeile({ ...q, k: "Musterhausen", s: "sonstigeRest" }).teile.map((t) => t.wort)).toEqual(["Parken"]);
  });
  it("Gemeinkosten / ohne Baustelle : dieselbe Zahl wie der Posten, jede offene Position einzeln", () => {
    const x = zahlTeile({ ...q, k: SUMME, s: "ohneBaustelle" }); expect(x.wert).toBe(kostenPostenAus(res.summe).find((p) => p.key === "ohneBaustelle").betrag); expect(summe(x)).toBe(6500);
    expect(x.teile.map((t) => [t.wort, t.betrag])).toEqual([["Bohrer", 25], ["Gemeinkosten", 40]]); expect(x.teile[0].ziel).toMatchObject({ view: "material" });
    const y = zahlTeile({ ...q, k: SUMME, s: "ohneBaustelle", res: { ...res, pauschal: { ...res.pauschal, gemein: [{ id: "g1", betrag: 15, label: "Büromiete" }, { id: "g2", betrag: 25, label: "Internet" }] } } }); expect(y.teile.map((t) => [t.wort, t.betrag])).toEqual([["Bohrer", 25], ["Internet", 25], ["Büromiete", 15]]); expect(summe(y)).toBe(6500);
    expect(zahlTeile({ ...q, k: SUMME, s: "sonstige" }).teile.filter((t) => t.sprung && t.sprung.s === "ohneBaustelle").map((t) => t.betrag)).toEqual([25, 40]);
  });
});

describe("das Loch und sein Knopf", () => {
  it("Kosten ohne Baustelle : genau die offenen, mit Betrag ; « Vorschlag annehmen » steht nicht da, weil es keinen gibt", () => {
    const [l] = loch(SUMME, "ohneBaustelle"); expect(l).toMatchObject({ ursache: "zuordnung", n: 1, betrag: 25 }); expect(l.dinge).toMatchObject([{ id: "kosten:o1", name: "Bohrer", tag: "2026-12-07" }]);
    expect(knoepfeFuer(l.ursache, l.dinge, wer).knoepfe.map((k) => k.id).slice(0, 2).sort()).toEqual(["zuordnung-alle", "zuordnung-ort"]); expect(knoepfeFuer("zuordnung", [{ id: "kosten:o1" }], wer).knoepfe[0].id).toBe("zuordnung-annehmen");
    expect(loch("Musterhausen", "kosten")).toEqual([]);
  });
  it("Personen ohne Stundensatz : der Knopf der Lohnprüfung", () => {
    const [l] = loch(SUMME, "lohn"); expect(l).toMatchObject({ ursache: "lohn", n: 2 }); expect(knoepfeFuer(l.ursache, l.dinge, wer).knoepfe.map((k) => k.id)).toContain("lohn-satz");
    expect(loch(SUMME, "lohn", { lohnUnbekannt: true })).toEqual([]); expect(loch(SUMME, "lohn", { ohneSatz: 0 })).toEqual([]);
  });
  it("Rechnung fehlt, Zahlung überfällig, Baustelle im Minus", () => {
    expect(loch(SUMME, "erloes").map((l) => [l.ursache, l.dinge.map((x) => x.id)])).toEqual([["rechnung", ["baustelle:Probedorf"]], ["zahlung", ["rechnung:R-1"]]]);
    expect(loch("Musterhausen", "zuKassieren")).toMatchObject([{ ursache: "zahlung", betrag: 100 }]); expect(loch("Musterhausen", "erloes").map((l) => l.ursache)).toEqual(["zahlung"]);
    expect(loch(SUMME, "gewinn")).toMatchObject([{ ursache: "defizit", dinge: [{ id: "baustelle:Minusstadt" }] }]);   // Probedorf fehlt nur die Rechnung : kein Minus
    expect(ueberfaellig(q.geld, { k: SUMME, periode: "monat", anker: d("15"), heute: "2026-12-10" })).toEqual([]);
  });
  it("jedes Loch hat für jedes Profil der Statistik mindestens einen Knopf", () => {
    for (const drole of ["chefin", "statistiker", "teamleiter", "lohn", "verwaltung", "qm"]) for (const [k, s] of [[SUMME, "kosten"], [SUMME, "erloes"], [SUMME, "gewinn"], [SUMME, "zuKassieren"]]) for (const l of loch(k, s)) expect([drole, l.ursache, knoepfeFuer(l.ursache, l.dinge, { drole, name: "Test" }).knoepfe.length > 0]).toEqual([drole, l.ursache, true]);
  });
});

describe("am Schirm", () => {
  it("jedes Loch mit Zahl, Betrag und seinen Zeilen ; ohne Loch nichts", () => {
    const h = renderToStaticMarkup(<ZahlLoch loecher={loch(SUMME, "kosten")} />).replace(/\u00a0/g, " "); expect(h).toContain("Kosten ohne Baustelle: 1 · 25,00 €"); expect(h).toContain("Bohrer · 07.12.2026"); expect(h).toContain("Personen ohne Stundensatz: 2"); expect(renderToStaticMarkup(<ZahlLoch />)).toBe("");
  });
});

describe("Verwaltung", () => {
  const P = [{ id: "1", kategorie: "ausbildung", bezeichnung: "Kurs", betrag: 100.1, datum: "2026-12-01" }, { id: "2", kategorie: "verpflegung", bezeichnung: "", betrag: 20, datum: "2026-12-03", baustelle: "Musterhausen" }, { id: "3", kategorie: "frei", kategorieFrei: "Porto", betrag: 5.25, datum: "2026-12-02" }];
  it("Gesamt, Kategorie, Verpflegung : jede Zeile führt zu ihrer Zeile in der Tabelle", () => {
    const g = kostenTabTeile({ k: SUMME, s: "kosten" }, ja, P); expect(summe(g)).toBe(12535); expect(g.teile.map((t) => t.sprung.k)).toEqual(["kat:ausbildung", "kat:verpflegung", "kat:frei:Porto"]);
    for (const t of g.teile) { const x = kostenTabTeile(t.sprung, ja, P); expect(summe(x)).toBe(ct(t.betrag)); expect(x.teile[0].ziel.feld).toMatch(/^\[data-such-key="kosten:\d"\]$/); }
    expect(kostenTabTeile({ k: "vpf:Musterhausen", s: "kosten" }, () => false, P)).toMatchObject({ wert: 20, teile: [{ wort: "Verpflegung", name: false, ziel: null }] });
  });
  it("Schulungen : gesamt = allgemein + Baustellen", () => {
    const l = [{ id: "a", thema: "Erste Hilfe", kosten: 80, von: "2026-12-01" }, { id: "b", thema: "SiPo", kosten: 120.5, von: "2026-12-02", baustelle: "Musterhausen" }, { id: "c", thema: "gratis", kosten: 0 }], x = (k) => schulungTeile({ k }, ja, l);
    expect([x("gesamt"), x("allgemein"), x("baustellen")].map((y) => [ct(y.wert), summe(y), y.teile.length])).toEqual([[20050, 20050, 2], [8000, 8000, 1], [12050, 12050, 1]]);
  });
});

describe("Koordination : Kosten je Abteilung", () => {
  const periode = kostenPeriode("monat", "2026-12-10"), quellen = {
    kraftstoff: { anfragen: [{ id: "k1", status: "angenommen", betragFreigegeben: 30, betragVorschlag: 40, schichtInfo: { datum: "2026-12-04", baustelle: "Musterhausen" }, maName: "Vera Muster" }, { id: "k2", status: "angenommen", betragFreigegeben: 12.5, schichtInfo: { datum: "2026-12-04", baustelle: "Musterhausen" }, maName: "Udo Muster" }, { id: "k3", status: "abgelehnt", betragFreigegeben: 99, schichtInfo: { datum: "2026-12-04" } }] },
    unterkunft: { unterkuenfte: [{ id: "u1", name: "Haus Eins", mietpreis: 0 }], vertraege: [], zahlungen: [] },
    schulung: { kostenPositionen: [{ id: "s1", kategorie: "ausbildung", bezeichnung: "Kurs", betrag: 80, datum: "2026-12-09" }, { id: "s2", kategorie: "ausbildung", betrag: 7, datum: "2026-11-09" }] },
    fuhrpark: { kfzKosten: [{ id: "f1", art: "reparatur", bezeichnung: "Reifen", betrag: 200, datum: "2026-12-11" }] } };
  const t = kostenJeAbteilung({ periode, lesbar: ja, quellen });
  it("jede Abteilung und die Summe, auf den Cent, ohne Namen beim Kraftstoff", () => {
    for (const k of [SUMME, "kraftstoff", "schulung", "fuhrpark"]) { const x = abteilungTeile({ k, s: "kosten" }, ja, { t, quellen, periode }); expect([k, summe(x)]).toEqual([k, ct(x.wert)]); expect(x.teile.some((y) => y.wort === "Nicht einzeln belegt")).toBe(false); }
    const f = abteilungTeile({ k: "kraftstoff", s: "kosten" }, ja, { t, quellen, periode }); expect(f.teile).toMatchObject([{ wort: "Musterhausen", neben: { fahrten: 2 }, betrag: 42.5 }]); expect(JSON.stringify(f)).not.toMatch(/Vera|Udo/);
  });
  it("was das Profil nicht liest, öffnet nichts", () => { const zu = kostenJeAbteilung({ periode, lesbar: () => false, quellen: {} }); expect(abteilungTeile({ k: "fuhrpark", s: "kosten" }, ja, { t: zu, quellen: {}, periode })).toBeNull(); expect(abteilungTeile({ k: SUMME, s: "kosten" }, ja, { t: zu, quellen: {}, periode })).toBeNull(); });
});
