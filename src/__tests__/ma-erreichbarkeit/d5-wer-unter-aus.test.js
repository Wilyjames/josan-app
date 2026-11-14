// ============================================================
//  D5 (train 39) · condition du chef-39 (…auih, épingle hotfix-0611) — sous
//  l'interrupteur mae:client AUS, `wer` vaut EXACTEMENT `name` (même valeur,
//  même type) : le juge du clic `wochenplanListe(week, wer, …)` reçoit donc
//  le même argument qu'au 38, et rend la même liste. Sous EIN, la session se
//  trouve par son maId ({ name, maId }).
// ============================================================
import { describe, it, expect, vi } from "vitest";
let an = false;
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => an }));
const { werFuer } = await import("../../modules/bestaetigung/hooks.js");
const { wochenplanListe } = await import("../../modules/bestaetigung/wochenplanBestaetigen.js");
const HOOK = (await import("node:fs")).readFileSync(new URL("../../modules/bestaetigung/hooks.js", import.meta.url), "utf8");

describe("D5 · wer sous mae:client", () => {
  it("AUS : wer === name, même type, quel que soit le maId", () => {
    an = false;
    for (const [n, m] of [["Anna Muster", "ma-1"], ["Anna Muster", null], ["", "ma-2"], [null, "ma-3"], ["Jon Doe", ""]]) {
      const w = werFuer(n, m);
      expect(w).toBe(n);
      expect(typeof w).toBe(typeof n);
    }
  });
  it("AUS : la liste du clic est celle du 38 (même argument, même résultat)", () => {
    an = false;
    const week = { tag: "2026-11-09", monday: "2026-11-09", blocks: [] };
    expect(wochenplanListe(week, werFuer("Anna Muster", "ma-1"), new Map(), { now: new Date("2026-11-09T08:00:00Z") }))
      .toEqual(wochenplanListe(week, "Anna Muster", new Map(), { now: new Date("2026-11-09T08:00:00Z") }));
  });
  it("EIN : la session se trouve par son maId ; sans maId, le nom", () => {
    an = true;
    expect(werFuer("Anna Muster", "ma-1")).toEqual({ name: "Anna Muster", maId: "ma-1" });
    expect(werFuer("Anna Muster", null)).toBe("Anna Muster");
    an = false;
  });
  it("le hook passe par werFuer, et le juge du clic reçoit `wer`", () => {
    expect(HOOK).toContain("const wer = werFuer(name, maId);");
    expect(HOOK).toMatch(/const liste = wochenplanListe\(week, wer, statusMap, \{ ausser, conf2: daten\.conf2 \}\);/);
  });
});
