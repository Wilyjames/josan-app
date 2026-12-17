// ============================================================
//  VERNETZUNG V6.netz.3 (17.12.2026, LOT 32) — clé vernetzung:autonomie_beleg_1217 (AUS). Monde INVENTÉ.
//   ① AUS : le clic de navigation est déclaré sauf sous hotfix:lesbar_1215 — la règle d'avant (!lesbarAn())
//   ② AN : le clic n'est jamais déclaré, lesbar ou non
//   ③ source : Leitstand.jsx et LeitstandPremium.jsx déclarent seulement si autonomieKlickMelden() ; plus de !lesbarAn() là
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
const KARTE = { an: new Set() };
vi.mock("../../../lib/schalterKarte.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
import { autonomieKlickMelden, AUTONOMIE_BELEG_SCHALTER } from "../leitstand/autonomieBeleg.js";
import { HF_LESBAR_SCHALTER, lesbarAn } from "../../../lib/hotfixLesbar1215.js";

beforeEach(() => KARTE.an.clear());

describe("autonomie.beleg (vernetzung:autonomie_beleg_1217)", () => {
  it("① AUS : la règle d'avant", () => {
    expect(autonomieKlickMelden()).toBe(true);
    expect(autonomieKlickMelden()).toBe(!lesbarAn());
    KARTE.an.add(HF_LESBAR_SCHALTER);
    expect(autonomieKlickMelden()).toBe(false);
    expect(autonomieKlickMelden()).toBe(!lesbarAn());
  });
  it("② AN : jamais déclaré", () => {
    KARTE.an.add(AUTONOMIE_BELEG_SCHALTER);
    expect(autonomieKlickMelden()).toBe(false);
    KARTE.an.add(HF_LESBAR_SCHALTER);
    expect(autonomieKlickMelden()).toBe(false);
  });
  it("③ source : les deux options passent par autonomieKlickMelden()", () => {
    for (const f of ["../leitstand/Leitstand.jsx", "../leitstandPremium/LeitstandPremium.jsx"]) {
      const src = readFileSync(new URL(f, import.meta.url), "utf8");
      const zeile = src.split("\n").find((l) => l.includes("P.autonomieMelden("));
      expect(zeile).toContain("autonomieKlickMelden()");
      expect(zeile).not.toContain("!lesbarAn()");
    }
  });
});
