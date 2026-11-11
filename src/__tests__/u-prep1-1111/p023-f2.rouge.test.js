// P023-F2 (PATCHS-APPJSX/P023-F2.md) — Stammdaten › Parameter : « → Kraftstoff » seulement pour qui a la vue.
import { describe, it, expect } from "vitest";
import { zeile, klammerAb, jsxAusfuehren, elemente, texte } from "./_app.js";
import { ansichtenVon } from "../../lib/roles.js";

const z = zeile('data-anker="stamm.kraftstoff-parameter-lesend"');
const stueck = klammerAb(z, z.indexOf("{onZiel&&")).slice(1, -1);
async function link(drole, onZiel = () => {}) {
  const el = await jsxAusfuehren(stueck, { onZiel, drole, ansichtenVon, tt: (s) => s });
  return elemente(el, (x) => x.typ === "button");
}
describe("A.u-prep1 · P023-F2 — le lien « → Kraftstoff » des Parameter", () => {
  it("témoin : l'Einsatzleitung n'a pas la vue Kraftstoff, le Kraftstoff-Manager oui", () => {
    expect(ansichtenVon("einsatzleiter").includes("fuel")).toBe(false);
    expect(ansichtenVon("kraftstoff").includes("fuel")).toBe(true);
  });
  it("Einsatzleitung, Verwaltung : pas de lien mort", async () => {
    expect(await link("einsatzleiter")).toEqual([]);
    expect(await link("verwaltung")).toEqual([]);
  });
  it("avec la vue : le lien reste et mène à Kraftstoff", async () => {
    const ziele = [];
    const b = await link("kraftstoff", (zl) => ziele.push(zl));
    expect(b.length).toBe(1);
    expect(texte(b[0])).toBe("→ Kraftstoff");
    b[0].props.onClick();
    expect(ziele).toEqual([{ view: "fuel" }]);
  });
  it("sans `onZiel` : rien (inchangé)", async () => {
    expect(await link("kraftstoff", null)).toEqual([]);
  });
});
