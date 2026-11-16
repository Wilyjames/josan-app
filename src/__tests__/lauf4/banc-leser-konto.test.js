// ============================================================
//  LAUF 4 · banc · la relecture nomme le bon homme (05.11.2026).
//  Le Stundenzettel de novembre de M14 (16.12, woche3) se relisait chez un
//  autre : l'eingabe porte `mitarbeiterId` (la signature de nachweisErzeugt),
//  que zielVon ne lisait pas, et la cloche ignorait le `konto` de la lecture.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zielVon } from "../../../scripts/v10/lauf4/banc/leser.mjs";

describe("banc · leser · le bon homme", () => {
  it("zielVon lit mitarbeiterId", () => {
    expect(zielVon({}, { geste: { eingabe: { mitarbeiterId: "m14" } }, tag: "2026-12-16" }).maId).toBe("m14");
  });
  it("la cloche du Mitarbeiter se lit chez le compte nommé", () => {
    const src = readFileSync(new URL("../../../scripts/v10/lauf4/banc/leser.mjs", import.meta.url), "utf8");
    expect(src).toMatch(/p-vt2609-\(m\\d\+\)/);
  });
  it("le geste M14 du 16.12 relit la cloche nachweis_erzeugt chez p-vt2609-m14", () => {
    const d = JSON.parse(readFileSync(new URL("../../../docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-12-16.woche3.json", import.meta.url), "utf8"));
    const g = d.gesten.find((x) => x.id === "2026-12-16|lohn|stundenzettel-november|M14#woche3");
    expect(g.eingabe.mitarbeiterId).toBe("m14");
    expect(g.lesen.find((l) => l.profil === "mitarbeiter")).toMatchObject({ konto: "p-vt2609-m14", wert: "nachweis_erzeugt" });
  });
});
