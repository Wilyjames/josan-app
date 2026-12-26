// S2 26.12.2026 (COORD) — DIE GELDFRAGEN BEHALTEN IHREN LESER. Eine Zusammenführung ließ « Gewinn dieses Jahr » still den Dezember nennen und den Sprit eine andere Zahl als der Schirm.
// Dieselben 63 Fragen misst scripts/josan-handeln-1223/geld-schirm.mjs in der App, auf den Cent. Hier, ohne Browser : jede Frage kommt bei dem Leser an, dessen Zahl auf dem Schirm steht, und verliert unterwegs weder Zeit noch Haus noch Person.
import { beforeAll, describe, expect, it } from "vitest"; import fs from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { KARTE, laden, lauf } from "../ma2-sprache-1224/_lauf.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js";
import { frag, id, text, mit } from "../../lib/assistent/wissen/fragen/__tests__/hilfe-neu-1224.js"; import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
const FRAGEN = JSON.parse(fs.readFileSync(new URL("../../../scripts/josan-handeln-1223/geld-schirm-fragen.json", import.meta.url), "utf8")), blk = (t) => ({ titles: Array(7).fill(t) }), jetzt = new Date("2026-12-25T18:00:00+01:00");
const W = { fragen: {}, wissen: { r_fuhrpark: { fahrzeuge: [["Kombi 3", "XX-UE 103"], ["Bus 6", "XX-UE 105"]].map(([name, kennzeichen], i) => ({ id: `f${i}`, name, kennzeichen })) }, r_material: { inventar: [], bewegungen: [] } }, file: {},
  data: { stammdaten: { mitarbeiter: ["Alba Testmann", "Bruno Probst-Probe", "Enno Sandmark"].map((name, i) => ({ id: `m${i}`, name })), kunden: [{ id: "k1", name: "Kunde Drei" }] }, weeks: ["2026-12-28", "2026-12-21"].map((monday, i) => ({ monday, tag: `W${1 - i}`, blocks: [blk("Musterstadt Gbf"), blk("Übungstal Tunnel")] })) } };
const HAELT = /dieses Jahr|diesen Monat|Januar|November|Dezember|Pension Probe|Haus Übungsblick|Enno Sandmark|Bus 6|Kunde Drei|Musterstadt Gbf|Übungstal Tunnel/gu;
beforeAll(async () => { schalterLeserSetzen(() => KARTE); await laden(); });
describe("der Weg jeder Geldfrage", () => {
  it.each(FRAGEN.map((x) => [x.drole, x.satz, x]))("%s : %s", (drole, satz, x) => {
    const e = lauf(satz, drole, W), u = unterwegs(satz, { welt: W, kontext: { drole, person: { name: "Muster" } }, faden: [], jetzt }), s = (u && u.satz) || satz; expect(e.ziel[0]).toBe(x.weg); expect(e.art === "refus").toBe(!!x.darfNicht);
    for (const wort of satz.match(HAELT) || []) expect(s, `« ${wort} » ging unterwegs verloren`).toContain(wort);
  });
});
describe("dieselbe Zahl in jeder Antwort", () => {
  const unt = () => { const m = structuredClone(welt().fragen.unterkunft.wert), h = m.liste[0]; for (const [n, kostenMonat, plaetze] of [["Zwei", 620, 2], ["Drei", 3100, 4]]) m.liste.push({ ...structuredClone(h), id: `haus-${n}`, name: `Pension ${n}`, kostenMonat, plaetze, belegungen: [] }); return mit("unterkunft", m); }, jeBett = (s) => (/([\d.,]+ €) je Bett/u.exec(text(frag("unterkunft", s, unt()))) || [])[1];
  it("ein Bett in der genannten Pension : nicht der Schnitt aller Häuser", () => { const e = frag("unterkunft", "⇢unt-f17 nacht : Was kostet ein Bett in der Pension Zwei pro Nacht?", unt()); expect(id(e)).toBe("unt-f17"); expect(e.antwort.kopf).toMatch(/^Pension Zwei: .*10,00 € je Bett/u); expect(text(e)).not.toContain("Pension Drei"); });
  it("der Preis je Nacht ist überall derselbe", () => { expect(jeBett("⇢unt-f20 Was kostet Pension Zwei im Monat?")).toBe("10,00 €"); expect(jeBett("⇢unt-f17 nacht : Pension Zwei")).toBe("10,00 €"); });
  it("der Sprit : die genehmigten Anfragen, mit einer Summe", () => { const e = frag("chefin", "⇢fuel-f4 Was haben wir im Dezember für Sprit ausgegeben?"); expect(id(e)).toBe("fuel-f4"); expect(e.antwort.kopf).toMatch(/^Dezember 2026: .*(?:Kraftstoff|genehmigt)/u); });
  it("zwei Beträge für denselben Sprit : Wily sagt, welcher es ist", () => { expect(text(frag("chefin", "⇢fuel-f4 Was haben wir im Dezember für Sprit ausgegeben?"))).toMatch(/keine Tankanfrage|Betrag vom Schirm Kraftstoff/u); expect(text(frag("statistiker", "⇢wi-f35 Kraftstoffkosten Dezember"))).toContain("Das ist der Betrag der Statistik"); });
  it("der Gewinn eines Jahres nennt das Jahr", () => { const e = frag("chefin", "⇢wi-f35 Gewinn dieses Jahr"); expect(id(e)).toBe("wi-f35"); expect(`${text(e)}`).toContain("2026"); expect(text(e)).not.toMatch(/^Dezember 2026/u); });
});
