import { describe, it, expect } from "vitest";
import { zumPult } from "../Betrieb.jsx";

describe("Einstellen → Steuerpult", () => {
  it("descend sur le Steuerpult et lui donne le focus ; mouvement réduit : sans glisse ; absent : false", () => {
    const ruf = [], h3 = { setAttribute: (a, b) => ruf.push([a, b]), focus: (o) => ruf.push(["focus", o.preventScroll]) };
    const pult = { querySelector: () => h3, scrollIntoView: (o) => ruf.push([o.block, o.behavior]) };
    expect(zumPult(pult, true)).toBe(true); expect(zumPult(pult, false)).toBe(true); expect(zumPult(null, true)).toBe(false);
    expect(ruf).toEqual([["tabindex", "-1"], ["start", "auto"], ["focus", true], ["tabindex", "-1"], ["start", "smooth"], ["focus", true]]);
  });
  it("sans Steuerpult dans la page : le geste ne fait rien", () => { expect(zumPult()).toBe(false); });
});
