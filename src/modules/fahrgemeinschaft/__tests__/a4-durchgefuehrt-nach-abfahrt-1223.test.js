// A4 (23.12.2026, DECISIONS-1223) : « durchgeführt » se dit le jour même, mais seulement après le départ prévu.
import { describe, it, expect } from "vitest";
import { fgDurchfuehrungFehler as f, berlinUhr } from "../logic.js";

const FG = { datum: "2026-12-23", abfahrtZeit: "22:00" };
describe("« durchgeführt » après le départ", () => {
  it("à midi pour 22 h : refusé, avec l'heure ; à 22 h : permis", () => {
    expect(f(FG, "2026-12-23", "12:00")).toMatch(/22:00 Uhr/);
    expect(f(FG, "2026-12-23", "21:59")).toMatch(/erst danach/);
    expect(f(FG, "2026-12-23", "22:00")).toBe(null);
  });
  it("« 7:00 » s'écrit 07:00 ; le lendemain : permis ; la veille : la phrase d'avant", () => {
    expect(f({ ...FG, abfahrtZeit: "7:00" }, "2026-12-23", "06:30")).toMatch(/07:00 Uhr/);
    expect(f(FG, "2026-12-24", "01:00")).toBe(null);
    expect(f(FG, "2026-12-22", "23:00")).toMatch(/Zukunft/);
  });
  it("sans départ noté : le jour seul", () => {
    expect(f({ datum: "2026-12-23" }, "2026-12-23", "00:01")).toBe(null);
  });
  it("l'heure est celle de Berlin", () => {
    expect(berlinUhr(new Date("2026-12-23T11:05:00Z"))).toBe("12:05");
    expect(berlinUhr(new Date("2026-07-01T04:00:00Z"))).toBe("06:00");
  });
});
