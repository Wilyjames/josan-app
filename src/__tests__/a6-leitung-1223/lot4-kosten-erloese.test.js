// A6-LEITUNG · lot 4 (23.12.) : onglets de Kosten & Erlöse. L'écran vit dans App.jsx ; ici, ses lignes exactes.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
describe("Kosten & Erlöse : le Bericht et les onglets disent ce qu'ils savent", () => {
  it("die Stunden heißen « laut Plan », nicht « geleistet »", () => {
    expect(APP).toContain("t+=`Netto-Stunden laut Plan: ");
    expect(APP).not.toContain("t+=`Geleistet: ");
    expect(APP).not.toContain('sub="Geleistete Netto-Stunden');
    expect(APP).toContain("Der Zeitraum läuft noch: Stunden und Lohn enthalten auch geplante Schichten");
  });
  it("eine Baustelle im Minus ist nie die stärkste ; alle im Minus werden gezählt", () => {
    expect(APP).toContain("const best=topB[0]&&+topB[0].gewinn>0?topB[0]:null;");
    expect(APP).toContain("`VERLUSTBAUSTELLEN: ${minusN}, am stärksten ");
  });
  it("ohne Lohn kein Selbstkostenpreis ; ein Teil ohne Lohn wird genannt", () => {
    expect(APP).toContain('tt("nicht berechenbar — Lohn fehlt")');
    expect(APP).toContain('{tt("Lohn fehlt für")} {stunden(o.ohne)}');
  });
  it("Lohn oben und Lohn in der Tabelle : der Unterschied steht darunter", () => {
    expect(APP).toContain('data-anker="finanzen.lohn-ohne-einsatz"');
  });
});

describe("Verlauf und Wirtschaft", () => {
  it("die Rolle steht in Worten, nie als Name des Servers", async () => {
    const { ROLLEN_WORT: w } = await import("../../modules/verlauf/wer.js");
    expect([w.administrator, w.geschaeftsfuehrung, w.chefin, w.mitarbeiter])
      .toEqual(["Administrator", "Geschäftsführung", "Geschäftsführung", "Mitarbeiter"]);
  });
  it("ein Budget von 0 ist kein Budget : keine Abweichung, der Grund steht da", async () => {
    const { budgetAbweichung } = await import("../../modules/statistik/wirtschaft.js");
    const lage = (g) => budgetAbweichung({ zeilen: [{ baustelle: "Musterstadt", kosten: 100 }], projekte: [{ id: "p", titel: "Muster", baustellen: ["Musterstadt"], budget: { gesamt: g } }] })[0];
    expect(lage(0)).toMatchObject({ zustand: "regel_fehlt", budget: null, abweichung: null });
    expect(lage(80)).toMatchObject({ zustand: "gemessen", budget: 80, abweichung: 20 });
  });
});
