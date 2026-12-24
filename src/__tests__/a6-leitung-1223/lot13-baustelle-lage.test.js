// A6 lot 13 — « Wirtschaft » : une Baustelle, sa phrase, ses cas (clé controlling:info_standard_1223). Données inventées.
import { describe, it, expect } from "vitest";
import { baustelleLage, ZIEL_RECHNUNG } from "../../modules/statistik/baustelleLage.js";
const zeile = { baustelle: "Musterstadt", anzahl: 2, erloes: 100, kosten: 500, gewinn: -400, marge: -400, lohn: 450, kraftstoff: 50, material: 0, unterkunft: 0, sonstige: 0, pauschalUmlage: 0 };
const e = (id, date, mehr = {}) => ({ id, baustelle: "Musterstadt", name: "Probe", date: new Date(date + "T10:00:00Z"), net: 480, wirk: { zaehlt: true }, ...mehr });
const lage = (z, x = {}) => baustelleLage({ zeile: z, zeitraum: "2026", heute: "2026-12-23", periode: "jahr", anker: new Date("2026-12-23T10:00:00Z"), einsaetze: [e(1, "2026-12-01"), e(2, "2026-12-29")], ...x });
const typen = (l) => l.faelle.map((f) => f.typ), n = (s) => s.replace(/\u00a0/g, " ").replace(/−/g, "-");
describe("baustelleLage", () => {
  it("im Minus : Betrag, größter Posten und seine Liste ; die Liste macht die Kosten aus", () => {
    const l = lage(zeile), f = l.faelle[0]; expect(n(l.satz)).toBe("Musterstadt, 2026: 100,00 € Erlös, 500,00 € Kosten, Ergebnis mit Plan -400,00 €."); expect(f.typ).toBe("minus");
    expect(n(f.warum)).toBe("Größter Posten ist Lohn: 450,00 €, das sind 90 % der Kosten."); expect(f.liste.reduce((s, x) => s + x.betrag, 0)).toBe(zeile.kosten); expect(typen(l)).not.toContain("rechnung");
  });
  it("der Stand zählt nur die Schichten dieser Baustelle", () => {
    const l = lage(zeile, { einsaetze: [e(1, "2026-12-01"), e(2, "2026-12-29"), e(3, "2026-12-02", { baustelle: "Anderswo" }), e(4, "2026-12-30", { baustelle: "Anderswo" })] });
    expect(l.stand).toBe("Mit 1 geplanten Schicht bis 29.12.2026; bis heute geleistet: 1 von 2.");
  });
  it("ohne Rechnung : kein « im Minus », der Knopf führt auf dieser Seite zur Zuordnung", () => {
    const l = lage({ ...zeile, erloes: 0, gewinn: -500, marge: null }); expect(typen(l)).toContain("rechnung"); expect(typen(l)).not.toContain("minus");
    expect(l.faelle.find((f) => f.typ === "rechnung")).toMatchObject({ was: "Noch keine Rechnung zugeordnet", tun: { baustelle: ZIEL_RECHNUNG } });
  });
  it("ein Profil ohne Lohn liest nie, der Lohn sei klein : es steht « ohne Lohn » da, der Posten fehlt in der Liste", () => {
    const l = lage({ ...zeile, lohn: 450 }, { lohnUnbekannt: true }), f = l.faelle[0]; expect(l.satz).toContain("Kosten ohne Lohn"); expect(f.was).toContain("ohne Lohn"); expect(f.liste.map((x) => x.name)).toEqual(["Kraftstoff"]); expect(JSON.stringify(l)).not.toContain("Größter Posten ist Lohn");
  });
  it("Lohn nicht hinterlegt : kein Ergebnis erfunden ; keine Baustelle : keine Karte", () => {
    const l = lage({ ...zeile, lohnkostenFehlen: true }); expect(l.satz).toContain("nicht berechenbar, der Lohn fehlt"); expect(typen(l)).not.toContain("minus"); expect(baustelleLage({ zeile: null })).toBe(null);
  });
  it("offene Forderung und Doppel : ihre Beträge stehen da", () => {
    const l = lage(zeile, { forderung: 80, forderungen: [], kosten: [{ id: "a", baustelle: "Musterstadt", kategorie: "unterkunft", betrag: 7, datum: "2026-12-02" }, { id: "b", baustelle: "Musterstadt", kategorie: "unterkunft", betrag: 7, datum: "2026-12-02" }], doppel: [{ typ: "gleiche_identitaet", positionen: ["a", "b"] }] });
    expect(n(l.faelle.find((f) => f.typ === "zahlung").was)).toBe("80,00 € fakturiert, noch nicht bezahlt"); expect(l.faelle.find((f) => f.typ === "doppelt").betrag).toBe(7);
  });
});
