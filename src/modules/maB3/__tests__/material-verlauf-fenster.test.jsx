// B3 · « Mein Verlauf » zeigt nur die letzten 7 Tage (material.png : 02.11.–06.11.) ; « Noch bei mir » behält die Ausgabe vom 28.10. (Absperrgitter 4, BS-007).
// Reine Ansicht : meinMaterial und die Daten bleiben ganz. Uhr 09.11. 10:00 (Berlin).
// Mutanten (ROT) : Filter entfernt → 7 Zeilen ; Fenster auch auf meinMaterial → Position verloren.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { setDemo, sGet, sSet } from "../../../lib/storage.js";

let MAT = { laedt: false, inventar: [], bewegungen: [], rueckgaben: [] };
vi.mock("../../material/hooks.js", () => ({ useMaterial: () => MAT }));
vi.mock("../../material/components/MaterialMaBereich.jsx", () => ({ default: () => null }));

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T09:00:00Z"));
  setDemo(true);
  const { MATERIAL_KEY } = await import("../../material/repository.js");
  await sSet(MATERIAL_KEY, { ...((await sGet(MATERIAL_KEY, null)) || {}), inventar: [], bewegungen: [], rueckgaben: [] });
  await (await import("../../demo/maB3Palette.js")).seedMaterial();
  const M = await sGet(MATERIAL_KEY, null);
  MAT = { laedt: false, inventar: M.inventar, bewegungen: M.bewegungen, rueckgaben: M.rueckgaben || [] };
});
afterAll(() => vi.useRealTimers());

const quelle = () => readFileSync(fileURLToPath(new URL("../MaterialMa.jsx", import.meta.url)), "utf8");
const FILTER = ".filter((x) => verlaufImFenster(x.ts))";
const MEIN = "meinMaterialOhneUnterwegs(inventar, bewegungen, maName, maId)";   // rev-mab3 : la règle unique de P004-06 (même exigence : jamais filtrée par la fenêtre)

describe("Material · Verlauf-Fenster", () => {
  it("Uhr 09.11. 10:00 : « Mein Verlauf (6) », die Position Absperrgitter 4 · BS-007 · seit 28.10. bleibt", async () => {
    const { default: MaterialMa } = await import("../MaterialMa.jsx");
    const h = renderToStaticMarkup(<MaterialMa maName="MA-13" maId="ma-13" weeks={[]} toast={() => {}} />);
    expect(h).toContain("Mein Verlauf (6)");
    expect(h).toContain("Noch bei mir (4)");
    expect(h).toContain("BS-007");
    expect(h).toContain("seit 28.10.");
    const verl = h.slice(h.indexOf("Mein Verlauf"));
    expect(verl).not.toContain("28.10.");
    expect((verl.match(/class="mx-row"/g) || []).length).toBe(6);
  });
  it("das Fenster : 02.11. drin, 01.11. draußen", async () => {
    const { verlaufImFenster } = await import("../verlaufFenster.js");
    const jetzt = new Date("2026-11-09T09:00:00Z");
    expect(verlaufImFenster("2026-11-02T05:20:00Z", jetzt)).toBe(true);
    expect(verlaufImFenster("2026-11-01T22:00:00Z", jetzt)).toBe(false);   // 01.11. 23:00 Berlin
    expect(verlaufImFenster("2026-11-01T23:30:00Z", jetzt)).toBe(true);    // 02.11. 00:30 Berlin
    expect(verlaufImFenster("2026-10-28T08:00:00Z", jetzt)).toBe(false);
  });
  it("Mutant : Filter entfernt → die Quellprüfung ist ROT", () => {
    expect(quelle()).toContain(FILTER);
    expect(quelle().replace(FILTER, "")).not.toContain(FILTER);
  });
  it("Mutant : Fenster auf meinMaterial angewandt → ROT (meinMaterial bleibt ungefiltert)", () => {
    const q = quelle(); expect(q).toContain(MEIN);
    expect(q.split("\n").filter((z) => z.includes(MEIN)).every((z) => !z.includes("verlaufImFenster"))).toBe(true);
    const mut = q.replace(MEIN, "meinMaterialOhneUnterwegs(inventar, bewegungen, maName, maId).filter((m) => verlaufImFenster(m.seit))");
    expect(mut.split("\n").filter((z) => z.includes("meinMaterialOhneUnterwegs(inventar")).every((z) => !z.includes("verlaufImFenster"))).toBe(false);
  });
});
