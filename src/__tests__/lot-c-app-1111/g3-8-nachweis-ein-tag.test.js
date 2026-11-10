// Groupe 3 · 8 (fuhrpark, basse) — « Nachweis läuft in 1 Tagen ab » → « in 1 Tag ».
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";

const m = zeile("Nachweis ABGELAUFEN: ${qq.name}").match(/warns\.push\(\{t:(.+?),c:dl<0/);
const text = (dl) => ausfuehren(`return ${m[1]};`, { dl, qq: { name: "Führerschein" }, nm: "Testperson Eins" });

describe("LOT C · groupe 3 n°8 — le singulier", () => {
  it("1 jour → « in 1 Tag ab »", () => { expect(text(1)).toBe("Nachweis läuft in 1 Tag ab: Führerschein — Testperson Eins"); });
  it("0, 2, 14 jours → « Tagen » ; passé → ABGELAUFEN (inchangés)", () => {
    for (const n of [0, 2, 14]) expect(text(n)).toBe(`Nachweis läuft in ${n} Tagen ab: Führerschein — Testperson Eins`);
    expect(text(-1)).toBe("Nachweis ABGELAUFEN: Führerschein — Testperson Eins");
  });
});
