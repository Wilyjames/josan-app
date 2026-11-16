// B.kosten (07.11.2026) — GF-04 (mineur) : la tuile Lohn met côte à côte les heures et les euros ;
// les euros sont l'année en cours (firmenErgebnis « jahr »), les heures l'étaient de TOUTES les semaines
// chargées. useGfZahlen n'a pas de harnais de rendu : le banc lit la boucle (source) qui remplit stundenJeName.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

describe("GF-04 — heures et euros de la même période", () => {
  it("la boucle des heures saute les Einsätze hors de l'année en cours", () => {
    const src = readFileSync(new URL("../components/GfCockpit.jsx", import.meta.url), "utf8");
    const i = src.indexOf("stundenJeName.set(e.name");
    const boucle = src.slice(src.lastIndexOf("for (const e of G.valid", i), i);
    expect(boucle).toMatch(/getFullYear\(\) !== jahrNr\) continue;/);
    expect(src.slice(src.lastIndexOf("const jahrNr", i), i)).toMatch(/const jahrNr = new Date\(\)\.getFullYear\(\)/);
  });
});
