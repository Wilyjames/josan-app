// P045-2 (PATCHS-APPJSX/P045-2.md) — « Erfasst — wartet auf Entscheidung (…) » nomme les décideurs réels,
// ceux de la carte (antragEntscheiderWort), pas une liste écrite en dur.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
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
  it("l'import existe sur la ligne d'import d'antraege/logic.js", () => {
    expect(zeile('} from "../modules/antraege/logic.js";')).toMatch(/[{,]\s*antragEntscheiderWort\s*[,}]/);
  });
});
