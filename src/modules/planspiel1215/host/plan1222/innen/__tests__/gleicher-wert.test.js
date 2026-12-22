// C2-PLAN-QUELLEN 1222 — §13.5 : « Beauftragt » au Planspiel, dans la Lage et dans la Zwilling-Steuerung.
// Même lecture, même semaine → même valeur. La Steuerung compte la semaine passée ET la semaine en cours : sa somme, et son écran l'écrit.
// DONNÉES INVENTÉES (hotfix-kette-1213.welt.js, kette-im-leitstand-1214.welt.js).
import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("../../../../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import * as W from "../../../../../zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import { daten } from "../../../../../zwillingRegler/__tests__/kette-im-leitstand-1214.welt.js";
import { schalterLeserSetzen } from "../../../../../../lib/schalterKarte.js";
import { setBestaetigungsTor, setDurchfuehrung } from "../../../../../../lib/woche.js";
import { leitstandRechnen } from "../../../../../zwillingRegler/leitstandPremium/modell.js";
import { ketteBerechnen, zeitraum } from "../../../../../zwillingRegler/kettePremium/wahrheit.js";
import { quellenFuer } from "../../../quellenLeser.js";

const KARTE = { "zwilling:leitstand_voll_1213": "an", "zwilling:stundenkette_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "zwilling:messung_alles_1213": "an" };
afterEach(() => schalterLeserSetzen(null));
const eins = (k) => k.glieder.find((g) => g.nr === 1).wirksam;

describe("§13.5 : Beauftragt", () => {
  it("Planspiel = Lage pour la même semaine ; Zwilling-Steuerung = semaine passée + semaine en cours", () => {
    schalterLeserSetzen(() => KARTE);
    setBestaetigungsTor(W.bestaetigungsTor()); setDurchfuehrung({});
    const d = daten(), h = W.HEUTE;
    const lage = eins(leitstandRechnen(d, [], h, "woche").kette), vor = eins(leitstandRechnen(d, [], h, "vorwoche").kette);
    const plan = quellenFuer({ leitstand: d }, { heute: h, zeitraum: "woche" }).regelkreis;
    const steuer = eins(ketteBerechnen(d, [], h).kette);
    expect(lage).toBeGreaterThan(0); expect(vor).toBeGreaterThan(0);
    expect(eins(plan.kette)).toBe(lage);
    expect(steuer).toBeCloseTo(vor + lage, 5);
    expect(zeitraum(h).text).toMatch(/^KW \d+–\d+ · /);
  });
});
