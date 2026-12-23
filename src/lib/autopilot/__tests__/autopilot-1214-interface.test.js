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

import fs from "node:fs";
import { autopilotKarteGekommen } from "../autopilot.js";
describe("④ l'appel central des niveaux, à l'arrivée de la carte des clés (DOK 14.12, AUTO-PLAN)", () => {
  it("AUS : aucun appel ; passage AN : UN appel ; carte rafraîchie AN : aucun de plus ; retour AUS : niveaux oubliés", async () => {
    const rufe = [];
    const laden = async () => { rufe.push(1); autopilotStufenSetzen(STUFEN); return STUFEN; };
    autopilotKarteGekommen(null, laden); autopilotKarteGekommen({ "zwilling:autopilot_1214": "aus" }, laden); autopilotKarteGekommen({}, laden);
    expect(rufe.length).toBe(0);
    await autopilotKarteGekommen({ "zwilling:autopilot_1214": "an" }, laden);
    autopilotKarteGekommen({ "zwilling:autopilot_1214": "an", x: "an" }, laden);
    expect(rufe.length).toBe(1);
    karte({ "zwilling:autopilot_1214": true, "autopilot:plan_1214": true });
    expect(autopilotStufe("plan")).toBe(3);
    autopilotKarteGekommen({}, laden);
    expect(autopilotStufe("plan")).toBeNull();
    await autopilotKarteGekommen({ "zwilling:autopilot_1214": "an" }, laden);
    expect(rufe.length).toBe(2);
    autopilotKarteGekommen(null, laden);
  });
  it("branché dans backendFlag.konfigSetzen (sur sa ligne, où qu'elle soit ; rien dans App.jsx)", () => {
    const z = fs.readFileSync("src/data/backendFlag.js", "utf8").split("\n");
    expect(z.find((l) => l.startsWith("function konfigSetzen("))).toMatch(/^function konfigSetzen\(neu\) \{.* autopilotKarteGekommen\(neu\); \}/);
    expect(z[17].split("//")[0]).toContain('import { autopilotKarteGekommen } from "../lib/autopilot/autopilot.js";');
    expect(fs.readFileSync("src/legacy/App.jsx", "utf8")).not.toMatch(/autopilotKarteGekommen|autopilotStufenLaden/);
  });
});
