// M2.a2-durch (13.11) — FAUTE-A2-partiels-12 (mineure) : « Ja geben » posé sur une
// étape que ce profil ne peut pas donner — la porte rend `verweigert` sans
// `refus`, `refusText` ne le lisait pas : aucun toast. Même chose pour `starten`.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const H = readFileSync(new URL("../../modules/ketten/components/ErsatzKetteHost.jsx", import.meta.url), "utf8");
const body = H.slice(H.indexOf("const refusText = (r) => {"), H.indexOf("/** L identifiant du remplaçant choisi."));
// eslint-disable-next-line no-new-func
const refusText = new Function("fehlerText", "FEHLER_WORT", body.replace("const refusText = ", "return ").replace(/;\s*$/, ""))(() => "", { unbekannt: "?" });

describe("FAUTE-A2-partiels-12 · le « non » sans refus se dit", () => {
  it("verweigert (falsche_rolle), rien donné : un texte", () => {
    expect(refusText({ gegeben: [], verweigert: [{ code: "s1", grund: "falsche_rolle" }], schon: [] })).toMatch(/nicht freigeben/);
  });
  it("starten sans rien à donner : un texte", () => {
    expect(refusText({ gegeben: [], verweigert: [], schon: [], plan: { freigegeben: [] } })).toMatch(/nicht freigeben/);
  });
  it("étape déjà faite : le dit", () => {
    expect(refusText({ gegeben: [], verweigert: [{ code: "s1", grund: "schon_erledigt" }], schon: [] })).toMatch(/schon erledigt/);
  });
  it("un oui donné, ou le second clic du même oui : silence comme avant", () => {
    expect(refusText({ gegeben: ["s1"], verweigert: [], schon: [] })).toBe("");
    expect(refusText({ gegeben: [], verweigert: [], schon: ["s1"], unveraendert: true })).toBe("");
    expect(refusText({ refus: { text: "Nein" } })).toBe("Nein");
  });
});
