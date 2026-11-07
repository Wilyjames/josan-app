// 08.11.2026 · B.ma2 · MJ-T2 — la hauteur visible de la barre d'onglets fixe, et la saisie collante.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { tabbarHoehe } from "../useTabbarHoehe.js";

const doc = (rect, position = "fixed") => ({ querySelector: () => (rect ? { getBoundingClientRect: () => rect, _p: position } : null) });
const win = (innerHeight, position = "fixed") => ({ innerHeight, getComputedStyle: () => ({ position }) });

describe("MJ-T2 · tabbarHoehe", () => {
  it("barre fixe en bas : sa hauteur visible", () => {
    expect(tabbarHoehe(doc({ top: 729, bottom: 800 }), win(800))).toBe(71);
  });
  it("pas de barre, barre non fixe, ou barre qui ne touche pas le bas : 0", () => {
    expect(tabbarHoehe(doc(null), win(800))).toBe(0);
    expect(tabbarHoehe(doc({ top: 729, bottom: 800 }), win(800, "static"))).toBe(0);
    expect(tabbarHoehe(doc({ top: 0, bottom: 60 }), win(800))).toBe(0);
  });
  it("le CSS colle la saisie MA au-dessus de la barre, et le fil la porte", () => {
    const css = readFileSync("src/styles/baustellenChat.js", "utf8");
    expect(css).toMatch(/\.ma-chat-eingabe\{position:sticky;bottom:var\(--ma-tabbar-h,0px\)/);
    const jsx = readFileSync("src/modules/chat/components/MaChatSchichten.jsx", "utf8");
    expect(jsx).toContain('className="chat-input big ma-chat-eingabe" ref={eingabeRef}');
    expect(jsx).toContain("const eingabeRef = useTabbarHoehe();");
  });
});
