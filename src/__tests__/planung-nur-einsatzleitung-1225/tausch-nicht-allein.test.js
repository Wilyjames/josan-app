// Z4 (25.12.2026) : ein genehmigter Tausch trägt sich unter planung:nur_einsatzleitung_1225 nicht selbst in den Plan ein ; vorschlagen darf der Autopilot weiter.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { autopilotStufenSetzen } from "../../lib/autopilot/autopilot.js";
import { autopilotPlanungAn, NUR_VORSCHLAG_SCHALTER, planungNurVorschlag } from "../../modules/autopilotPlanung/schalter.js";
const karte = (mehr = {}) => schalterLeserSetzen(() => ({ "autopilot:plan_1214": "an", "zwilling:autopilot_1214": "an", ...mehr }));
afterEach(() => { schalterLeserSetzen(null); autopilotStufenSetzen(null); });
describe("Tausch : nie allein im Plan", () => {
  it("Schlüssel aus : wie gestern, Stufe 4 handelt allein", () => { karte(); autopilotStufenSetzen({ plan: 4 }); expect([autopilotPlanungAn({ noetig: 4 }), autopilotPlanungAn()]).toEqual([true, true]); });
  it("Schlüssel an : allein handeln nein, vorschlagen ja", () => { karte({ [NUR_VORSCHLAG_SCHALTER]: "an" }); autopilotStufenSetzen({ plan: 5 }); expect([autopilotPlanungAn({ noetig: 4 }), autopilotPlanungAn({ noetig: 3 }), autopilotPlanungAn()]).toEqual([false, true, true]); });
  it("nur « an » zählt", () => { expect(planungNurVorschlag(() => undefined)).toBe(false); expect(planungNurVorschlag(() => { throw new Error("x"); })).toBe(false); });
});
