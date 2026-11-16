// ma-v22-k6 — le héros « Heute » et la recherche de Team MA (parties pures).
import { describe, it, expect } from "vitest";
import { heutigeSchicht, bsKurz, trifft } from "../teamHeld.js";

describe("ma-v22-k6 · héros et recherche", () => {
  it("la Schicht d'aujourd'hui seule est choisie", () => {
    const heute = new Date("2026-11-07T10:00:00Z");
    const s = [{ id: "a", datum: new Date("2026-11-06T00:00:00") }, { id: "b", datum: new Date("2026-11-07T00:00:00") }];
    expect(heutigeSchicht(s, heute)?.id).toBe("b");
    expect(heutigeSchicht([s[0]], heute)).toBeNull();
    expect(heutigeSchicht([], heute)).toBeNull();
  });
  it("les gardes du geste existant : une Schicht annulée n'a pas de héros ; un autre jour non plus", () => {
    const heute = new Date("2026-11-07T10:00:00Z");
    const d = new Date("2026-11-07T00:00:00");
    expect(heutigeSchicht([{ id: "x", datum: d, status: "Storniert" }], heute)).toBeNull();
    expect(heutigeSchicht([{ id: "y", datum: new Date("2026-11-08T00:00:00") }], heute)).toBeNull();
    expect(heutigeSchicht([{ id: "z", datum: d, status: "" }], heute)?.id).toBe("z");
  });
  it("lecture seule (règle viewAs de A) : « Ich bin da » est ABSENT sous nurLesen, disabled seulement pour busy, et ne réécrit rien (source)", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../components/MaTeamHeld.jsx", import.meta.url), "utf8");
    // Règle viewAs de A (décision C, B1-r9 09.11) : une action impossible en Nur-Ansicht est ABSENTE, pas grisée.
    // « Ich bin da » n'est donc rendu que hors nurLesen ; `disabled` ne sert plus qu'à l'état réel `busy`.
    expect(src).toMatch(/: !nurLesen && <button type="button" className="mth-go" data-anker="ma-team\.held\.ich-bin-da" disabled=\{busy\}/);
    expect(src).not.toMatch(/disabled=\{nurLesen/);
    expect(src).toMatch(/if \(nurLesen \|\| !ref \|\| busy\) return;/);
    expect(src).toMatch(/checkinAusfuehren\(\{ sa, me, nurLesen, toast,/);
    expect(src).toMatch(/tagFehler: checkinTagFehler\(s\.datum\)/);
    expect(src).toMatch(/checkinRef\(\{ tag: s\.weekTag \}/);
    expect(src).not.toMatch(/\$\{s\.weekTag\}:/);   // m2 : plus de format de clé recopié
  });
  it("BS-Nr extraite, sinon le libellé tel quel", () => {
    expect(bsKurz("BS-014 Nordring")).toBe("BS-014");
    expect(bsKurz("bs 7 Hafen")).toBe("BS-7");
    expect(bsKurz("Hafen")).toBe("Hafen");
    expect(bsKurz("")).toBe("—");
  });
  it("la recherche ignore casse et diacritiques ; vide = tout", () => {
    expect(trifft("", "x")).toBe(true);
    expect(trifft("nord", "BS-014 Nordring")).toBe(true);
    expect(trifft("muller", "Müller")).toBe(true);
    expect(trifft("zzz", "Nordring", null)).toBe(false);
  });
});
