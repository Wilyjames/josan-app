// Z1 · AUTO-1214 (14.12.2026) — le lecteur commun côté client : maîtresse ET domaine, sinon faux ; jamais la paie.
import { describe, it, expect, afterEach } from "vitest";
import { AUTOPILOT_SCHALTER, AUTOPILOT_DOMAENEN, autopilotAn, autopilotMeisterAn, autopilotLeserSetzen, autopilotDomaeneSchalter } from "../autopilot.js";

const karte = (k) => autopilotLeserSetzen((x) => (k || {})[x] === "an");
afterEach(() => autopilotLeserSetzen(null));

describe("autopilotAn(domaine)", () => {
  it("les noms : la maîtresse et les huit domaines, aucun pour la paie", () => {
    expect(AUTOPILOT_SCHALTER).toBe("zwilling:autopilot_1214");
    expect(AUTOPILOT_DOMAENEN).toEqual(["netz", "plan", "terrain", "ln", "geld", "res", "verw", "komm"]);
    expect(autopilotDomaeneSchalter("plan")).toBe("autopilot:plan_1214");
    expect(AUTOPILOT_DOMAENEN.some((d) => /lohn|paie/.test(d))).toBe(false);
  });
  it.each([
    ["carte vide", {}, "plan", false],
    ["domaine seul", { "autopilot:plan_1214": "an" }, "plan", false],
    ["maîtresse seule : netz", { [AUTOPILOT_SCHALTER]: "an" }, "netz", true],
    ["maîtresse seule : plan", { [AUTOPILOT_SCHALTER]: "an" }, "plan", false],
    ["les deux", { [AUTOPILOT_SCHALTER]: "an", "autopilot:plan_1214": "an" }, "plan", true],
    ["les deux, autre domaine", { [AUTOPILOT_SCHALTER]: "an", "autopilot:plan_1214": "an" }, "geld", false],
    ["lohn, même allumé", { [AUTOPILOT_SCHALTER]: "an", "autopilot:lohn_1214": "an" }, "lohn", false],
    ["paie, même allumée", { [AUTOPILOT_SCHALTER]: "an", "autopilot:paie_1214": "an" }, "paie", false],
  ])("%s → %s", (_n, k, d, soll) => { karte(k); expect(autopilotAn(d)).toBe(soll); });
  it("lecteur en panne : faux, sans lever", () => {
    autopilotLeserSetzen(() => { throw new Error("kaputt"); });
    expect(autopilotMeisterAn()).toBe(false);
    expect(autopilotAn("netz")).toBe(false);
  });
  it("le vrai lecteur, sans carte : faux", () => { expect(autopilotAn("netz")).toBe(false); });
});
