// Z2 24.12 : die Geldsätze des Zwillings, das Kosten-Inventar und der Lohnabzug öffnen genau die Zahl, die dasteht. Erfundene Namen und Beträge.
import { describe, it, expect, afterEach } from "vitest"; import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { geldTeile } from "../../modules/zwillingRegler/verhalten/geldTeile1224.js";
import { wirtschaftBefund, kostenBefund, defizitBefund, zuordnungBefund, postenAusHerkunft, eur0 } from "../../modules/zwillingRegler/verhalten/geldZwilling.js";
import { kostenInventar } from "../../modules/statistik/logic.js"; import { inventarTeile, abzugTeile } from "../../modules/statistik/kostenTeile1224.js";
import { LOHNABZUG_QUELLE, lohnabzugSumme } from "../../modules/statistik/lohnabzugNetto1224.js"; import { SUMME } from "../../modules/statistik/zahlTeile1224.js";
import GeldZwillingPanel from "../../modules/zwillingRegler/verhalten/GeldZwilling.jsx"; import { LohnabzugNetto } from "../../modules/statistik/components/FinanzHinweise.jsx";

const an = (o = {}) => schalterLeserSetzen(() => ({ "statistik:zahl_oeffnet_1224": "an", "zwilling:modul_verhalten_1213": "an", ...o }));
afterEach(() => schalterLeserSetzen(null));
const summe = (x) => Math.round(x.teile.reduce((a, t) => a + Math.round(t.betrag * 100), 0)) / 100;
const zahlIn = (t) => Number(String(t).match(/-?[\d.]+(?=\u00a0€)/)[0].replace(/\./g, ""));
const E = (b, d) => ({ baustelle: b, datum: d, zaehlt: true });
const einsaetze = [E("Nord", "2026-12-01"), E("Nord", "2026-12-02"), E("Nord", "2026-12-28"), E("Nord", "2026-12-29"), E("Nord", "2026-12-30"), E("Süd", "2026-12-03"), E("Süd", "2027-01-04")];
const zeilen = [
  { baustelle: "Nord", tage: 2, erloes: 5000, kosten: 3000, lohn: 1200, gewinn: 2000, marge: 40, kostenJeTag: { "2026-12-01": 1700, "2026-12-02": 1300, "2026-12-28": 999 }, herkunft: [{ id: "a1", label: "Kabel", datum: "2026-12-01", betrag: 300, quelle: "material", kategorie: "material", spalte: "material" }] },
  { baustelle: "Süd", tage: 1, erloes: 400, kosten: 900, lohn: 0, gewinn: -500, marge: -125, defizit: true, kostenJeTag: { "2026-12-03": 900 }, herkunft: [] },
  { baustelle: "West", tage: 1, erloes: 0, kosten: 250, gewinn: -250, erloesFehlt: true, kostenJeTag: { "2026-12-05": 250 }, herkunft: [] }];
const W = { zeilen, einsaetze, heute: "2026-12-24", von: "2026-01-01", bis: "2026-12-31" };

describe("Zwilling · Geldsätze", () => {
  it("Wirtschaftlichkeit : jede Zeile und jede Kachel ist genau ihre Teile", () => {
    const b = wirtschaftBefund(W), r = geldTeile("rentab", W, { jePerson: true });
    b.zahlen.slice(0, 2).forEach((z, i) => { const x = r({ k: `kachel:${i}`, s: "n" }); expect(eur0(x.wert)).toBe(z.n); expect(summe(x)).toBe(x.wert); });
    for (const z of b.zeilen) { const x = r({ k: z.key, s: "was" }); expect(eur0(x.wert)).toBe(eur0(zahlIn(z.was.replace(/^[^:]*:/, "")))); expect(summe(x)).toBe(x.wert); }
    const p = r({ k: "Nord", s: "grund" }); expect([p.wert, summe(p)]).toEqual([3000, 3000]); expect(b.zeilen.find((z) => z.key === "Nord").grund).toContain(eur0(3000));
    expect(r({ k: "Nord", s: "kostenBis" }).teile.map((t) => t.tag)).toEqual(["2026-12-02", "2026-12-01"]);
  });
  it("ohne das Recht auf den Verdienst je Person : kein Betrag je Tag, wenn Lohn darin steckt", () => {
    const r = geldTeile("rentab", W, { jePerson: false }); expect(r({ k: "Nord", s: "kostenBis" })).toBe(null); expect(r({ k: "Nord", s: "was" }).teile.every((t) => !t.sprung || t.sprung.s !== "kostenBis")).toBe(true); expect(r({ k: "Süd", s: "kostenBis" }).wert).toBe(900);
  });
  it("Kosten je Baustelle : gemessen, Prognose, und die Position dahinter", () => {
    const d = { posten: postenAusHerkunft(zeilen, (h) => ({ kp: h, label: h.label })), einsaetze, heute: W.heute, von: W.von }, b = kostenBefund(d), r = geldTeile("statkosten", d);
    expect(eur0(r({ k: "kachel:0", s: "n" }).wert)).toBe(b.zahlen[0].n); expect(eur0(r({ k: "kachel:1", s: "n" }).wert)).toBe(b.zahlen[1].n);
    const x = r({ k: "Nord", s: "was" }, () => true); expect(x.teile[0]).toMatchObject({ wort: "Kabel", betrag: 300, ziel: { view: "material" } }); expect(r({ k: "Nord", s: "was" }, () => false).teile[0].ziel).toBe(null); expect(r({ k: "Nord", s: "grund" }).wert).toBe(450);
  });
  it("Defizite und Zuordnung", () => {
    const b = defizitBefund({ zeilen }), r = geldTeile("defizit", { zeilen }, { res: { zeilen } }); expect(eur0(Math.abs(r({ k: "kachel:1", s: "n" }).wert))).toBe(b.zahlen[1].n); expect(r({ k: "kachel:2", s: "n" }).wert).toBe(250);
    const liste = [{ id: "v1", bezeichnung: "Kran", kategorie: "sonstiges", status: "vorschlag", betrag: 80, datum: "2026-12-01", vorschlag: { offen: true } }, { id: "v2", bezeichnung: "Seil", kategorie: "material", status: "vorschlag", betrag: 20, datum: "2026-12-02", vorschlag: {} }];
    const z = geldTeile("statzuord", { liste, heute: W.heute }); expect(eur0(z({ k: "kachel:2", s: "n" }).wert)).toBe(zuordnungBefund({ liste, heute: W.heute }).zahlen[2].n); expect(z({ k: "kachel:1", s: "n" }).teile).toHaveLength(1); expect(z({ k: "v2", s: "was" }).wert).toBe(20);
  });
  it("Schalter aus : dieselben Zeichen wie gestern ; an : die Beträge sind Knöpfe", () => {
    const p = { view: "defizit", rentab: { res: { zeilen }, geld: { all: [] } } }, html = () => renderToStaticMarkup(<GeldZwillingPanel an {...p} drole="gf" goto={() => {}} />);
    an({ "statistik:zahl_oeffnet_1224": "aus" }); const aus = html(); expect(aus).not.toContain("zahl-auf"); an(); const auf = html(); expect(auf).toContain('data-anker="statistik.zahl"');
    expect(auf.replace(/<button type="button" class="zahl-auf"[^>]*>(.*?)<\/button>/g, "$1").replace(/<div class="zvh-teile"><\/div>/g, "")).toBe(aus);
  });
});

describe("Kostenmodell", () => {
  const kostenPositionen = [{ id: "k1", bezeichnung: "Miete", kategorie: "miete", betrag: 100, datum: "2026-12-01", eigen: true }, { id: "k2", bezeichnung: "Reinigung", kategorie: "miete", betrag: 50.5, datum: "2026-12-05", baustelle: "Nord" }, { id: "k3", bezeichnung: "Prämie Muster", kategorie: "lohn", betrag: 70, datum: "2026-12-06" }];
  it("Inventar : jede Summe gleich ihren Positionen ; Lohn ohne Recht nur als Summe ; ohne Bitte keine Posten", () => {
    const inv = kostenInventar({ kostenPositionen, mitPosten: true }), r = inventarTeile(inv); for (const z of inv.filter((x) => x.summe && x.kategorie !== "lohn")) expect(summe(r({ k: z.kategorie }))).toBe(z.summe);
    expect(r({ k: SUMME }).wert).toBe(220.5); expect(r({ k: "lohn" })).toBe(null); expect(inventarTeile(inv, { jePerson: true })({ k: "lohn" }).wert).toBe(70);
    expect(kostenInventar({ kostenPositionen }).some((z) => "posten" in z)).toBe(false);
  });
  it("Lohnabzug : brutto, einbehalten, netto", () => {
    const p = [{ id: "l1", quelle: LOHNABZUG_QUELLE, quelleId: "b1", bezeichnung: "Vom Lohn einbehalten: Bußgeld", betrag: -40, brutto: 90, datum: "2026-12-01" }, { id: "l2", quelle: LOHNABZUG_QUELLE, quelleId: "b1", bezeichnung: "Vom Lohn einbehalten: Bußgeld", betrag: -10, brutto: 90, datum: "2026-12-01" }, { id: "l3", quelle: LOHNABZUG_QUELLE, quelleId: "b2", bezeichnung: "Vom Lohn einbehalten: Schaden", betrag: -200, brutto: 500, datum: "2026-12-02" }], s = lohnabzugSumme(p);
    for (const k of ["brutto", "einbehalten", "netto"]) { const x = abzugTeile(p, LOHNABZUG_QUELLE, "Bußgeld")({ s: k }); expect(x.wert).toBe(s[k]); expect(summe(x)).toBe(s[k]); } expect(abzugTeile(p, LOHNABZUG_QUELLE, "x")({ s: "netto" }).teile[0].wort).toBe("Schaden");
    an(); expect(renderToStaticMarkup(<LohnabzugNetto positionen={p} />).match(/zahl-auf/g)).toHaveLength(3);
  });
});
