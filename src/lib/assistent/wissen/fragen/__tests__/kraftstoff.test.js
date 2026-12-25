// S1-FRAGEN · Kraftstoff : une vraie réponse par question, jamais le compte d'une personne. Noms inventés.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { welt } from "./welt.js";

const frag = (t, w = welt(), drole = "chefin") => fragenStellen(t, { drole, person: { name: "Muster Chefin" } }, w);
const kopf = (t, w) => frag(t, w).antwort.kopf;
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");

describe("S1-FRAGEN · Kraftstoff", () => {
  it("fuel-f1: offene Anfragen", () => { expect(text(frag("Welche Tankanfragen sind offen?"))).toContain("Max Muster: Bahnhof Muster, 16.12.2026, eingereicht am 16.12.2026"); });
  it("fuel-f2: fehlende Belege, auch je Person", () => {
    expect(text(frag("Welche Tankbelege fehlen?"))).toContain("Beispiel Ben: Gleis Beispiel, 14.12.2026"); expect(kopf("Fehlt ein Tankbeleg von Max Muster?")).toBe("Max Muster: Es fehlt kein Tankbeleg.");
  });
  it("fuel-f3: wer was schuldet, ohne Betrag", () => {
    const t = text(frag("Wer schuldet noch einen Beleg oder einen Betrag?")); expect(t).toContain("1 Person schuldet einen Beleg, 1 Person einen Betrag. Bei 1 Person ist eine Rückzahlung zu prüfen."); expect(t).toContain("Differenz zwischen Auszahlung und Beleg"); expect(t).not.toMatch(/€|Saldo|Lohnabzug/);
  });
  it("fuel-f4: « wie viel » : zuerst die Summe", () => { const e = frag("Wie viel haben wir diesen Monat getankt?"); expect(e.antwort.kopf).toMatch(/^Dezember 2026: Kraftstoff für [\d.,]+ € ist genehmigt, \d+ Anfragen? an \d+ Baustellen?\.$/); const z = (t) => Math.round(parseFloat(/([\d.]+,\d\d)/.exec(t)[1].replace(".", "").replace(",", ".")) * 100); expect(e.antwort.zeilen.reduce((s, l) => s + z(l.text), 0)).toBe(z(e.antwort.kopf)); });
  it("fuel-f4: Kosten einer Baustelle im Monat", () => {
    expect(kopf("Was haben wir für Bahnhof Muster an Diesel bezahlt?")).toBe("Bahnhof Muster, Dezember 2026: Der Kraftstoff hat 75,00 € gekostet (2 Anfragen).");
    expect(kopf("Kosten Sprit Bahnhof Muster KW 50")).toContain("50,00 €"); expect(kopf("Kosten Sprit Gleis Beispiel November")).toContain("nicht im geladenen Plan");
  });
  it("fuel-f5: Auffälliges, der Betrag nur, wer ihn auch im Kraftstoff sieht", () => { const t = text(frag("Was ist beim Kraftstoff auffällig?")); expect(t).toContain("Max Muster, Bahnhof Muster, 07.12.2026, 20,00 €: Kritisch"); });
});
