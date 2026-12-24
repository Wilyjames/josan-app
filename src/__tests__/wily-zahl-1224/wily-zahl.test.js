// FONCTIONS-1, 24.12.2026 — Wily sagt, woraus eine Zahl besteht, mit denselben Teilen wie der Klick in der Statistik. Alles erfunden ; heute ist der 16.12.2026.
import { describe, it, expect, beforeEach, vi } from "vitest";
const an = vi.hoisted(() => ({ wert: true }));
vi.mock("../../lib/schalterKarte.js", async (o) => { const m = await o(); return { ...m, schalterAn: (k) => (k === "statistik:zahl_oeffnet_1224" ? an.wert : m.schalterAn(k)) }; });
import { frag, mit, id, text } from "../../lib/assistent/wissen/fragen/__tests__/hilfe-neu-1224.js";
import { zahlMerken, letzteZahl, zahlPost, zahlPostHoeren } from "../../lib/navigation/zielImFeld1224.js";
import { ansichtenVon } from "../../lib/roles.js"; import { formulieren } from "../../lib/assistent/formulierung.js"; import { gliedern } from "../../lib/assistent/lesart.js";

const zeile = (baustelle, o) => ({ baustelle, erloes: 0, lohn: 0, arbeitgeber: 0, kraftstoff: 0, material: 0, unterkunft: 0, sonstige: 0, pauschalUmlage: 0, eingegangen: 0, zuKassieren: 0, margeBasis: "rechnung", herkunft: [], anzahl: 1, ...o });
const muster = zeile("Bahnhof Muster", { erloes: 1000, zuKassieren: 1000, lohn: 1200, material: 300, kosten: 1500, gewinn: -500, marge: -50, herkunft: [{ id: "k1", label: "Kabel [Material-Ausgabe]", quelle: "material_ausgabe", kategorie: "material", spalte: "material", datum: "2026-12-03", betrag: 300 }] });
const gleis = zeile("Gleis Beispiel", { material: 80, kosten: 80, gewinn: -80, marge: null, erloesFehlt: true });
const res = { zeilen: [muster, gleis], summe: { ...zeile(null, { erloes: 1000, lohn: 1200, material: 380, kosten: 1580, gewinn: -580, marge: -58 }), seaue: [] }, pauschal: {}, ankerKey: "x" };
const geld = { all: [], lohnBy: {}, erloesQuellen: {}, rechnungen: [], forderungen: [{ nr: "UE-1", baustelle: "Bahnhof Muster", datum: "2026-12-05", netto: 1000, betrag: 1190, brutto: 1190, offen: 1190 }] };
const gefragt = [], q = (periode, anker) => ({ res, geld, weeks: [], alleKosten: [{ id: "k1", quelle: "material_ausgabe", quelleId: "b1" }], periode, anker, lohnUnbekannt: false, jePerson: true, agregatTs: null });
const W = (o = {}) => mit("zahlDetail", { periode: "monat", fuer: (p, a) => { gefragt.push([p, String(a).slice(0, 10)]); return q(p, a); }, ...o }), F = (t, d = "chefin", w = W()) => frag(d, t, w);
beforeEach(() => { an.wert = true; gefragt.length = 0; zahlMerken(null); });

describe("die Sätze", () => {
  it("jede Art zu fragen landet bei ihrer Frage ; aus : wie gestern", () => {
    for (const [s, soll] of [["Woraus besteht die Zahl?", "wi-f18"], ["Woraus bestehen die Kosten von Bahnhof Muster?", "wi-f18"], ["Woher kommt diese Zahl?", "wi-f18"], ["Was steckt hinter der Zahl?", "wi-f18"], ["Woraus besteht der Lohn von Bahnhof Muster im Dezember?", "wi-f18"],
      ["Zeig mir die Rechnungen dahinter", "wi-f19"], ["Zeig mir die Rechnungen von Bahnhof Muster", "wi-f19"], ["Warum ist Bahnhof Muster im Minus?", "wi-f20"], ["Warum macht Gleis Beispiel Verlust?", "wi-f20"], ["Welche Baustellen sind im Minus?", "wi-f20"]]) expect([s, id(F(s))]).toEqual([s, soll]);
    an.wert = false; expect(id(F("Warum ist Bahnhof Muster im Minus?"))).not.toBe("wi-f20"); expect(id(F("Woraus besteht die Zahl?")) || "").not.toBe("wi-f18");
  });
});
describe("die Antworten", () => {
  it("im Minus : der Grund, die Posten, je Posten ein Knopf, der weiterfragt ; der Weg öffnet dieselbe Zahl", () => {
    const e = F("Warum ist Bahnhof Muster im Minus?"); expect(text(e)).toContain("Bahnhof Muster ist im Dezember 2026 500,00 € im Minus. Der Erlös ist 1.000,00 €, die Kosten sind 1.500,00 €. Am meisten kostet der Lohn.");
    expect(e.antwort.zeilen.map((z) => z.text)).toEqual(["Erlös: 1.000,00 €", "Lohn: 1.200,00 €, 80 % der Kosten", "Material: 300,00 €, 20 % der Kosten"]); expect(e.antwort.ziel).toEqual({ view: "rentab", zahl: { k: "Bahnhof Muster", s: "gewinn", periode: "monat", anker: "2026-12-16" } });
    for (const z of e.antwort.zeilen) expect(["wi-f18", "wi-f19"]).toContain(id(F(z.tun.frage)));
    expect(gliedern(formulieren(e, "de")).bloecke.at(-1).saetze.some((s) => s.tun)).toBe(true);
  });
  it("noch keine Rechnung : gesagt, nie als Verlust ; ohne Ort : die Liste", () => {
    expect(text(F("Warum ist Gleis Beispiel im Minus?"))).toContain("80,00 € Kosten, aber noch keine Rechnung"); const l = F("Welche Baustellen sind im Minus?"); expect(l.antwort.kopf).toBe("1 Baustelle ist im Dezember 2026 im Minus."); expect(l.antwort.zeilen).toHaveLength(1);
  });
  it("« die Zahl » : die eben genannte ; die Teile öffnen ihren Eintrag", () => {
    F("Warum ist Bahnhof Muster im Minus?"); const e = F("Zeig mir die Rechnungen dahinter"); expect(e.antwort.kopf).toBe("Bahnhof Muster: 1 Rechnung im Dezember 2026, zusammen 1.000,00 €."); expect(e.antwort.zeilen[0]).toMatchObject({ text: "Rechnung UE-1 vom 05.12.2026 (offen): 1.000,00 €", tun: { text: "Öffnen", ziel: { view: "ln", feld: '[data-such-key="rechnung:UE-1"]' } } });
    const m = F("Woraus besteht das Material von Bahnhof Muster?"); expect(m.antwort.zeilen[0].text).toContain("Kabel vom 03.12.2026"); expect(m.antwort.zeilen[0].tun.ziel.view).toBe("material"); expect(letzteZahl("chefin")).toMatchObject({ k: "Bahnhof Muster", s: "material" }); expect(F("Woraus besteht die Zahl?").antwort.kopf).toContain("Material");
  });
  it("die auf dem Schirm offene Zahl gilt, ihre Zeit auch ; ohne Zahl fragt Wily nach", () => {
    expect(F("Woraus besteht die Zahl?").antwort.kopf).toContain("Welche Zahl meinst du?"); gefragt.length = 0;
    zahlMerken({ k: "Bahnhof Muster", s: "kosten", periode: "jahr", anker: new Date("2026-12-16T12:00:00Z"), drole: "chefin", q: q("jahr", null) }); const e = F("Woraus besteht die Zahl?"); expect(e.antwort.kopf).toBe("Bahnhof Muster, Kosten im Jahr 2026: 1.500,00 €."); expect(gefragt[0][0]).toBe("jahr"); expect(letzteZahl("statistiker")).toBe(null);
  });
  it("Zeit und alle Baustellen", () => { F("Woraus bestehen die Kosten von Bahnhof Muster im November?"); expect(gefragt.at(-1)).toEqual(["monat", "2026-11-15"]); expect(F("Woraus bestehen die Kosten von allen Baustellen?").antwort.kopf).toContain("alle Baustellen zusammen, Kosten"); });
  it("die Rechte : verborgene Beträge bleiben verborgen ; wer den Schirm nicht hat, bekommt nein", () => { const e = F("Warum ist Bahnhof Muster im Minus?", "statistiker", W({ verborgen: true })); expect(text(e)).not.toMatch(/\d €/); const nein = ["projektmanager", "verwaltung", "qm", "lnb"].filter((d) => !ansichtenVon(d).includes("rentab")); expect(nein.length).toBeGreaterThan(0); for (const d of nein) expect([d, (F("Woraus bestehen die Kosten von Bahnhof Muster?", d).refus || {}).code]).toEqual([d, "kein_recht"]); });
});
describe("der Weg", () => { it("eine Zahl wartet auf ihren Schirm und kommt genau einmal an", () => { zahlPost({ k: "A", s: "kosten" }); const da = [], ab = zahlPostHoeren((z) => da.push(z.k)); zahlPost({ k: "B", s: "lohn" }); ab(); expect(da).toEqual(["A", "B"]); zahlPostHoeren((z) => da.push(z.k))(); expect(da).toHaveLength(2); }); });
