// P045-2 (PATCHS-APPJSX/P045-2.md) — « Erfasst — wartet auf Entscheidung (…) » nomme les décideurs réels,
// ceux de la carte (antragEntscheiderWort), pas une liste écrite en dur.
import { describe, it, expect } from "vitest";
import { APP, zeile, ausfuehren } from "./_app.js";
import { antragEntscheiderWort } from "../../modules/antraege/logic.js";

const z = zeile('toast(sofort?tt("Erfasst — gilt sofort und fließt in die Planung ein")');
function toastFuer(teTyp, sofort = false) {
  const t = [];
  ausfuehren(z, { toast: (x) => t.push(x), tt: (s) => s, sofort, teTyp, antragEntscheiderWort });
  return t[0];
}
describe("A.u-prep1 · P045-2 — le toast « wartet auf Entscheidung » et la carte disent la même chose", () => {
  it("témoin : la règle nomme l'Administrator pour Krank et pour Urlaub", () => {
    expect(antragEntscheiderWort("krank")).toContain("Administrator");
    expect(antragEntscheiderWort("urlaub")).toContain("Administrator");
  });
  it("Krankmeldung : les décideurs de la règle", () => {
    expect(toastFuer("krank")).toBe(`Erfasst — wartet auf Entscheidung (${antragEntscheiderWort("krank")})`);
  });
  it("Urlaub : les décideurs de la règle", () => {
    expect(toastFuer("urlaub")).toBe(`Erfasst — wartet auf Entscheidung (${antragEntscheiderWort("urlaub")})`);
  });
  it("« gilt sofort » reste tel quel", () => {
    expect(toastFuer("krank", true)).toBe("Erfasst — gilt sofort und fließt in die Planung ein");
  });
  it("l'import existe, une seule fois, depuis antraege/logic.js (A.u-app2 : posé sur la l.601 — la l.593 du même module est réécrite par le Lot C, la toucher ferait un conflit de fusion)", () => {
    const z = APP.filter((l) => /import\s*\{[^}]*\bantragEntscheiderWort\b[^}]*\}\s*from\s*"\.\.\/modules\/antraege\/logic\.js";/.test(l));
    expect(z).toHaveLength(1);
    expect(APP.join("\n").match(/[{,]\s*antragEntscheiderWort\s*[,}]/g)).toHaveLength(1);
  });
});
