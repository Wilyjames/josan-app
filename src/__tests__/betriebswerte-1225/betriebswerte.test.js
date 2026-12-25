// REGLER-100 n° 4 (25.12.2026) — les délais de l'entreprise : une valeur lue, la même partout. DONNÉES INVENTÉES.
import { afterEach, describe, expect, it } from "vitest";
import { betriebswert, betriebswerteMerken, betriebswerteVergessen, vorAbfahrt } from "../../lib/betriebswerte1225.js";
import { BESTAETIGUNG_FRIST_H } from "../../modules/bestaetigung/rueck.js";
import { RELANCE_REGELN_STANDARD, relanceStufe } from "../../modules/bestaetigung/versionierung.js";
import { LN_ESKALATION_SCHWELLE } from "../../modules/ln/managementRepository.js";
afterEach(betriebswerteVergessen);
describe("betriebswerte", () => {
  it("rien de lu : exactement les constantes d'avant", () => {
    expect(betriebswert("deadline_bestaetigung_h")).toBe(BESTAETIGUNG_FRIST_H); expect(betriebswert("ln_eskalation_ablehnungen")).toBe(LN_ESKALATION_SCHWELLE); expect(vorAbfahrt()).toEqual(RELANCE_REGELN_STANDARD);
  });
  it("lu : la valeur vaut, texte ou nombre ; hors des bornes ou illisible : le standard ; clé étrangère ignorée", () => {
    betriebswerteMerken([{ key: "deadline_bestaetigung_h", value: 36 }, { key: "ln_eskalation_ablehnungen", value: "3" }, { key: "pausenregeln", value: 5 }]);
    expect([betriebswert("deadline_bestaetigung_h"), betriebswert("ln_eskalation_ablehnungen"), betriebswert("pausenregeln")]).toEqual([36, 3, null]);
    expect([BESTAETIGUNG_FRIST_H, LN_ESKALATION_SCHWELLE]).toEqual([36, 3]);   // les constantes exportées suivent : leurs lecteurs aussi
    for (const value of [0, 1000, "x", null, {}]) { betriebswerteMerken([{ key: "deadline_bestaetigung_h", value }]); expect(betriebswert("deadline_bestaetigung_h")).toBe(24); }
  });
  it("les rappels avant le départ suivent ; un ordre faux en base ne casse pas l'échelle", () => {
    const stufe = (h) => relanceStufe({ stundenBisStart: h }).stufe;
    expect(stufe(30)).toBe("prioritaer"); betriebswerteMerken([{ key: "vorabfahrt_alarm_h", value: 36 }]); expect(stufe(30)).toBe("el_alarm");
    betriebswerteMerken([{ key: "vorabfahrt_alarm_h", value: 90 }]); expect(stufe(30)).toBe("prioritaer");
  });
});
