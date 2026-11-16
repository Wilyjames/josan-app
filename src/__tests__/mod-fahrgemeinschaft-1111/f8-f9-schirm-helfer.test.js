// F8 — double tap sur « Anlegen »/« Einsteigen ». F9 — le panneau « Nicht vorgeschlagen — und warum » d'un autre chantier.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { einmalSperre, analyseMarke, analyseGiltFuer } from "../../modules/fahrgemeinschaft/fgTueren1111.js";
describe("F8 · un geste à la fois", () => {
  it("deux taps pendant que le premier court : le geste est joué UNE fois", async () => {
    const einmal = einmalSperre(); let n = 0, los;
    const geste = () => einmal("anlegen", () => new Promise((ok) => { n += 1; los = ok; }));
    const a = geste(), b = geste();
    expect(await b).toBeUndefined();
    los("f1"); expect(await a).toBe("f1");
    expect(n).toBe(1);
  });
  it("le geste suivant passe, même après une erreur ; deux clefs ne se bloquent pas", async () => {
    const einmal = einmalSperre(); let n = 0;
    await expect(einmal("anlegen", async () => { throw new Error("nein"); })).rejects.toThrow("nein");
    await einmal("anlegen", async () => { n += 1; });
    let los; const a = einmal("einsteigen:f1", () => new Promise((ok) => { los = ok; }));
    await einmal("einsteigen:f2", async () => { n += 1; });
    los(); await a;
    expect(n).toBe(2);
  });
});
describe("F9 · le panneau « warum » appartient à UNE analyse", () => {
  const letzte = { adressePruefen: [{ name: "Cem Probe" }], fuer: analyseMarke("2026-09-07", "Worms Hbf") };
  it("même jour, même Baustelle (à la casse et aux espaces près) : il se montre", () => {
    expect(analyseGiltFuer(letzte, "2026-09-07", " worms hbf ")).toBe(true);
  });
  it("autre Baustelle, autre jour, ou pas d'analyse : il se tait", () => {
    expect(analyseGiltFuer(letzte, "2026-09-07", "Mainz Hbf")).toBe(false);
    expect(analyseGiltFuer(letzte, "2026-09-08", "Worms Hbf")).toBe(false);
    expect(analyseGiltFuer(null, "2026-09-07", "Worms Hbf")).toBe(false);
    expect(analyseGiltFuer({ adressePruefen: [] }, "2026-09-07", "Worms Hbf")).toBe(false);
  });
  it("l'écran se rend toujours, sans analyse (aucun panneau)", async () => {
    const { default: FgVorschlaege } = await import("../../modules/fahrgemeinschaft/components/FgVorschlaege.jsx");
    const html = renderToStaticMarkup(createElement(FgVorschlaege, { datum: "2026-09-07" }));
    expect(html).toContain("fg.vorschlaege");
    expect(html).not.toContain("Nicht vorgeschlagen");
  });
});
