// 24.12.2026 — l'ombre au bas d'une boîte dit la vérité : là quand il reste des lignes, partie au bout ; et jamais d'animation liée au défilement (elle figeait Chromium).
import { describe, it, expect, vi, afterEach } from "vitest";
import { boxMessen } from "../../lib/boxMehr.js";
import { LISTEN_BOX_1224_CSS } from "../listenBox1224.js";
const box = (o) => { const a = new Set(); return { clientHeight: 500, scrollHeight: 2000, scrollTop: 0, ...o, hasAttribute: (x) => a.has(x), toggleAttribute: (x, an) => (an ? a.add(x) : a.delete(x)) }; };
afterEach(() => vi.unstubAllGlobals());
describe("boxMehr", () => {
  it("des lignes dessous → marquée ; au bout, ou sans débord, ou sans défilement → non", () => {
    let y = "auto"; vi.stubGlobal("getComputedStyle", () => ({ overflowY: y }));
    const b = box(); boxMessen(b); expect(b.hasAttribute("data-lb-mehr")).toBe(true);
    b.scrollTop = 1490; boxMessen(b); expect(b.hasAttribute("data-lb-mehr")).toBe(false);
    const k = box({ scrollHeight: 500 }); boxMessen(k); expect(k.hasAttribute("data-lb-mehr")).toBe(false);
    y = "visible"; const v = box(); boxMessen(v); expect(v.hasAttribute("data-lb-mehr")).toBe(false);
  });
  it("la feuille ne lie aucune animation au défilement", () => {
    expect(LISTEN_BOX_1224_CSS).toContain("[data-lb-mehr]::after"); expect(LISTEN_BOX_1224_CSS).not.toMatch(/animation-timeline|scroll\(/);
  });
});
