// P7-LOHN (23.12.2026) — lohn:vorschuss_grenze_monat_1223 : décembre est déjà validé, la coupe part sur janvier, le plafond aussi.
import { beforeEach, afterAll, describe, expect, it, vi } from "vitest";
const lager = vi.hoisted(() => ({ w: {} }));
vi.mock("../../../lib/storage.js", async (echt) => ({ ...(await echt()),
  sGet: async (k, fb) => (k in lager.w ? structuredClone(lager.w[k]) : fb),
  sGetStand: async (k, fb) => ({ wert: k in lager.w ? structuredClone(lager.w[k]) : fb, gefallen: null }),
  sSet: async (k, v) => { lager.w[k] = structuredClone(v); return true; } }));

import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { sonstigeAntraegeRepository } from "../../antraege/repository.js";
import { LOHN_FREIGABE_KEY } from "../repository.js";
import { vorschussGrenze } from "../abzugVerfuegbar.js";

const BASIS = { "lohn:audit_fix_1208": "an" }, AN = { ...BASIS, "lohn:vorschuss_grenze_monat_1223": "an" };
const traegt = { "2026-12": 1000, "2027-01": 100 };
beforeEach(() => {
  lager.w = { "state:sonstige_antraege": { antraege: [{ id: "v1", typ: "vorschuss", status: "genehmigt", betrag: 450, name: "Emil Probemann", mitarbeiterId: "m1", abzugFaellig: "2026-12-15", entschiedenAm: "2026-12-03T08:00:00Z" }] },
    [LOHN_FREIGABE_KEY]: { "2026-12|m1": { status: "freigegeben" } } };
});
afterAll(() => _readFromFuerBank({}));
const abziehen = () => sonstigeAntraegeRepository.vorschussAbziehen({ id: "v1", abgezogenVon: "Lohn", verfuegbar: vorschussGrenze((m) => traegt[String(m).slice(0, 7)], "2026-12-15") });

describe("le plafond du mois qui porte la coupe", () => {
  it("AUS : 450 € partent en janvier, qui n'en porte que 100 (le défaut)", async () => {
    _readFromFuerBank(BASIS);
    expect(await abziehen()).toMatchObject({ abzugMonat: "2027-01", abzugBetrag: 450, status: "abgezogen" });
  });
  it("AN : 100 € en janvier, le reste reste dû", async () => {
    _readFromFuerBank(AN);
    expect(await abziehen()).toMatchObject({ abzugMonat: "2027-01", abzugBetrag: 100, status: "genehmigt" });
  });
  it("AN = AUS quand le mois prévu est ouvert", async () => {
    delete lager.w[LOHN_FREIGABE_KEY];
    _readFromFuerBank(AN);
    expect(await abziehen()).toMatchObject({ abzugMonat: "2026-12", abzugBetrag: 450, status: "abgezogen" });
  });
});
