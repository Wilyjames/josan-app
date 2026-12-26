// S2, 26.12.2026 — fünf Fragen der Leitung, die eine Antwort zu etwas anderem bekamen : Kennzeichen, Umsatz im Schnitt, Gewinn je Baustelle, Unfälle gegen das Vorjahr, wen man um zwei antrifft. Alles erfunden, heute ist der 16.12.2026.
import { describe, expect, it } from "vitest"; import { frag, mit, text } from "../../lib/assistent/wissen/fragen/__tests__/hilfe-neu-1224.js"; import { alltagWeg } from "../../lib/assistent/alltagWeg1226.js";
const unfall = (tag) => ({ tag, offen: false }), unfaelle = mit("unfaelle", [unfall("2026-03-02"), unfall("2025-05-01"), unfall("2025-06-01")]);
const zeile = (baustelle, erloes, kosten) => ({ baustelle, kunde: "Kunde Zwei", anr: "", erloes, kosten, gewinn: erloes - kosten, kraftstoff: 0, unterkunft: 0, kfz: 0, material: 0, lohn: kosten });
const geld = (zeilen) => { const s = (k) => zeilen.reduce((a, z) => a + z[k], 0), b = { erloes: s("erloes"), kosten: s("kosten"), gewinn: s("gewinn"), posten: [{ key: "lohn", label: "Arbeitskosten", betrag: s("kosten") }], zeilen }; return mit("statistikZahlen", { geld: new Proxy({}, { get: (_, k) => (/12|2026$/u.test(String(k)) ? b : { erloes: 0, kosten: 0, gewinn: 0, posten: [], zeilen: [] }) }), stunden: {} }); };
describe("fünf Fragen der Leitung", () => {
  it("Unfälle : das genannte Jahr zählt, und der Vergleich nennt beide Jahre", () => {
    expect(text(frag("chefin", "⇢qm-f10 Wie viele Arbeitsunfälle gab es 2025?", unfaelle))).toMatch(/Im Jahr 2025: 2 Arbeitsunfälle/u);
    expect(text(frag("chefin", "⇢qm-f10 Wie viele Arbeitsunfälle hatten wir?", unfaelle))).toMatch(/Im Jahr 2026: 1 Arbeitsunfall/u);
    for (const q of ["unfälle mehr od weniger wie 2025", "Gab es mehr Arbeitsunfälle als letztes Jahr?"]) { const t = text(frag("chefin", `⇢qm-f10 ${q}`, unfaelle)); expect(t, q).toMatch(/Weniger als 2025: 1 Arbeitsunfall im Jahr 2026, 2 Arbeitsunfälle im Jahr 2025\./u); expect(t, q).not.toContain("nicht ordnen"); }
  });
  it("Gewinn : eine Baustelle mit Kosten und ohne Umsatz wird nicht verschwiegen", () => {
    const t = text(frag("chefin", "⇢wi-f35 Welche Baustelle hat uns dieses Jahr am meisten Gewinn gebracht?", geld([zeile("Modellingen Hbf", 1, 901), zeile("Übungstal Tunnel", 0, 88)])));
    expect(t).toMatch(/Keine Baustelle macht Gewinn\. Von denen mit Umsatz hat Modellingen Hbf am wenigsten Minus, 900,00/u); expect(t).toMatch(/Übungstal Tunnel: 88,00\s€ Kosten, noch kein Umsatz zugeordnet/u);
    expect(text(frag("chefin", "⇢wi-f35 Welche Baustelle hat uns dieses Jahr am meisten Gewinn gebracht?", geld([zeile("Modellingen Hbf", 1, 901)])))).toMatch(/Am wenigsten Minus hat Modellingen Hbf mit 900,00/u);
  });
  it.each([["das kennzeichen mit der hundert eins hinten welcher wagen is das nochmal", "⇢fz-f20 "], ["ich fahr morgen so um zwei nachmittags mal raus wo treff ich denn da überhaupt wen an", "⇢plan-f50 Wer arbeitet morgen um zwei nachmittags"], ["wo treffe ich heute jemanden an", "⇢plan-f50 Wer arbeitet heute"]])("Weg : %s", (q, soll) => { expect(alltagWeg(q, { drole: "chefin" }).startsWith(soll), alltagWeg(q, { drole: "chefin" })).toBe(true); });
  it("ein Durchschnitt ist nicht die Summe", () => { expect(alltagWeg("was machen wir denn so im schnitt im monat an umsatz dieses jahr", { drole: "chefin" })).not.toMatch(/^⇢wi-f31/u); });
  it("ohne fertigen Monat steht die Zahl des laufenden da", () => {
    const w = mit("statistikZahlen", { geld: new Proxy({}, { get: (_, k) => ({ erloes: String(k) === "monat:2026-12" ? 3 : 0, kosten: 0, gewinn: 0, posten: [], zeilen: [] }) }), stunden: {} });
    expect(text(frag("chefin", "⇢wi-f35 Wie viel Umsatz im Schnitt pro Monat 2026?", w))).toMatch(/keinen Durchschnitt\. Bisher im Dezember 2026: 3,00\s€/u);
  });
});
