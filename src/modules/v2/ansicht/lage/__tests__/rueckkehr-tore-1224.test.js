// 24.12.2026 — Lage › Kennzahlen › « Rückkehr und Kapazität » : « Fuhrpark öffnen » führte nach /fuhrpark, eine Seite, die es nicht gibt (ABNAHME-3).
// Jedes Tor des Blocks führt auf eine Ansicht, die im Menü der App steht.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const BLOCK = readFileSync("src/modules/v2/ansicht/lage/RueckkehrBlock.jsx", "utf8");
const APP = readFileSync("src/legacy/App.jsx", "utf8");

describe("Rückkehr und Kapazität : jedes Tor führt auf eine echte Seite", () => {
  const tore = [...BLOCK.match(/const TOR = \{.*\};/)[0].matchAll(/\["\/([a-z_]+)", "([^"]+)"\]/g)].map((m) => [m[1], m[2]]);
  it("die Tore sind gelesen", () => { expect(tore.map((t) => t[1])).toEqual(["Fuhrpark öffnen", "Material öffnen"]); });
  it.each(tore)("/%s steht im Menü", (ansicht) => { expect(APP).toContain(`["${ansicht}","`); });
});
