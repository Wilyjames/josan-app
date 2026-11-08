// B3 · fx90 : in « Meine Anfragen » (Tank) bricht der Kartentitel um, statt unter der Statuspille abgeschnitten zu werden (320–480 px).
// Mutant : der alte nowrap + overflow:hidden muss ROT sein.
import { describe, it, expect } from "vitest";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

const ok = (css) => {
  const regeln = [...css.matchAll(/\.maapp \.mx-tkc \.mx-l1 b\{([^}]*)\}/g)].map((m) => m[1]);
  const letzte = regeln[regeln.length - 1] || "";   // die letzte Regel gewinnt
  return /white-space:normal/.test(letzte) && /overflow-wrap:anywhere/.test(letzte) && !/white-space:nowrap/.test(letzte);
};
describe("fx90 · Titel der Anfrage-Karte", () => {
  it("die wirksame Regel bricht um", () => { expect(ok(MA_APP_CSS)).toBe(true); });
  it("Mutant : nowrap als letzte Regel ist ROT", () => {
    expect(ok(MA_APP_CSS + "\n.maapp .mx-tkc .mx-l1 b{white-space:nowrap;overflow:hidden}")).toBe(false);
  });
});
