// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — l'INTERFACE du lecteur unique, côté client (lib/autopilot/autopilot.js).
//   ① clé AUS, domaine inconnu, lohn, niveaux non lus ou illisibles : null / faux (le comportement d'aujourd'hui)
//   ② clé AN + domaine AN + niveaux lus : autopilotStufe = le niveau ; autopilotDarf(d, 3|4) suit la règle (≤2 / 3 / ≥4)
//   ③ autopilotStufenLaden : lit autopilot_stufen_lesen ; réponse vide ou erreur → null
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { autopilotLeserSetzen, autopilotStufenSetzen, autopilotStufenLaden, autopilotStufe, autopilotDarf, AUTOPILOT_REGEL } from "../autopilot.js";

afterEach(() => { autopilotLeserSetzen(null); autopilotStufenSetzen(null); });
const karte = (k) => autopilotLeserSetzen((x) => k[x] === true);
const STUFEN = { netz: 4, plan: 3, terrain: 2, ln: 4, geld: 4, res: 5, verw: 4, komm: 1 };

describe("AUTO-1214 · interface du lecteur unique (client)", () => {
  it("① AUS ou non lu : null / faux", () => {
    autopilotStufenSetzen(STUFEN);
    for (const d of ["netz", "plan", "lohn", "paie", "x", null]) { expect(autopilotStufe(d)).toBeNull(); expect(autopilotDarf(d, 1)).toBe(false); }
    karte({ "zwilling:autopilot_1214": true, "autopilot:plan_1214": true });
    autopilotStufenSetzen(null);
    expect(autopilotStufe("plan")).toBeNull();
    autopilotStufenSetzen({ plan: "4" });
    expect(autopilotStufe("plan")).toBeNull();
    autopilotStufenSetzen(STUFEN);
    expect(autopilotStufe("geld")).toBeNull();        // la clé du domaine geld n'est pas « an »
  });
  it("② la règle : ≤ 2 propose · 3 attend un Ja · ≥ 4 agit seul", () => {
    karte({ "zwilling:autopilot_1214": true, "autopilot:plan_1214": true, "autopilot:terrain_1214": true, "autopilot:res_1214": true });
    autopilotStufenSetzen(STUFEN);
    expect(AUTOPILOT_REGEL).toEqual({ VORSCHLAG: 2, NACH_JA: 3, ALLEIN: 4 });
    expect([autopilotStufe("netz"), autopilotStufe("plan"), autopilotStufe("terrain"), autopilotStufe("res")]).toEqual([4, 3, 2, 5]);
    expect([autopilotDarf("netz"), autopilotDarf("plan"), autopilotDarf("plan", AUTOPILOT_REGEL.NACH_JA), autopilotDarf("terrain", 3), autopilotDarf("res")])
      .toEqual([true, false, true, false, true]);
    expect(autopilotDarf("plan", 0)).toBe(false);
    expect(autopilotDarf("plan", 6)).toBe(false);
  });
  it("③ autopilotStufenLaden : la RPC, puis null sur vide ou erreur", async () => {
    const rufe = [];
    expect(await autopilotStufenLaden(async (n) => { rufe.push(n); return STUFEN; })).toEqual(STUFEN);
    expect(rufe).toEqual(["autopilot_stufen_lesen"]);
    expect(await autopilotStufenLaden(async () => ({}))).toBeNull();
    expect(await autopilotStufenLaden(async () => { throw new Error("x"); })).toBeNull();
  });
});
