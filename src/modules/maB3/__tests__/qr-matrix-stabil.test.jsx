// B3 · die QR-MATRIX von « Noch bei mir » ist bei jedem Laden dieselbe (rejet k4 : die Positions-ids waren zufällig und gehen in den Deep-Link).
// Banc : zwei frische Aussaaten + Renderings geben dasselbe SVG für alle 4 QR. Mutant : zufällige ids zurück → ROT.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { setDemo, sGet, sSet } from "../../../lib/storage.js";

let MAT = { laedt: false, inventar: [], bewegungen: [], rueckgaben: [] };
vi.mock("../../material/hooks.js", () => ({ useMaterial: () => MAT }));
vi.mock("../../material/components/MaterialMaBereich.jsx", () => ({ default: () => null }));
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T09:00:00Z")); });
afterAll(() => vi.useRealTimers());

const frisch = async () => {
  setDemo(true);
  const { MATERIAL_KEY } = await import("../../material/repository.js");
  await sSet(MATERIAL_KEY, { ...((await sGet(MATERIAL_KEY, null)) || {}), inventar: [], bewegungen: [], rueckgaben: [] });
  await (await import("../../demo/maB3Palette.js")).seedMaterial();
  const M = await sGet(MATERIAL_KEY, null);
  MAT = { laedt: false, inventar: M.inventar, bewegungen: M.bewegungen, rueckgaben: M.rueckgaben || [] };
  return M;
};
const qrs = async () => { const { default: MaterialMa } = await import("../MaterialMa.jsx");
  const h = renderToStaticMarkup(<MaterialMa maName="MA-13" maId="ma-13" weeks={[]} toast={() => {}} />);
  return [...h.matchAll(/<span class="mx-qr"[^>]*>(<svg[\s\S]*?<\/svg>)<\/span>/g)].map((m) => m[1]); };

describe("Material · QR-Matrix stabil", () => {
  it("zwei Aussaaten = dasselbe SVG für alle 4 QR, ids deterministisch", async () => {
    const M1 = await frisch(); const a = await qrs(); const M2 = await frisch(); const b = await qrs();
    expect(a.length).toBe(4); expect(a).toEqual(b);
    expect(M1.inventar.map((x) => x.id).sort()).toEqual(M2.inventar.map((x) => x.id).sort());
    expect(M1.inventar.every((x) => /^mat-palette-/.test(x.id))).toBe(true);
  });
  it("MUTANT : zufällige Positions-ids → die SVG weichen ab (ROT)", async () => {
    const rnd = () => { const M = MAT; const map = new Map(M.inventar.map((x) => [x.id, "r" + Math.random().toString(36).slice(2, 10)]));
      let t = JSON.stringify(M); for (const [o, n] of map) t = t.split(o).join(n); MAT = JSON.parse(t); };
    await frisch(); rnd(); const a = await qrs(); await frisch(); rnd(); const b = await qrs();
    expect(a).not.toEqual(b);
  });
});
