// A6 (23.12.2026) — lohn:vorschuss_neue_faelligkeit_1223 : un Vorschuss repris puis accordé de nouveau a une nouvelle échéance. Monde inventé.
import { beforeEach, afterAll, afterEach, describe, expect, it, vi } from "vitest";
const lager = vi.hoisted(() => ({ w: {} }));
vi.mock("../../../lib/storage.js", async (echt) => ({ ...(await echt()),
  sGet: async (k, fb) => (k in lager.w ? structuredClone(lager.w[k]) : fb),
  sGetStand: async (k, fb) => ({ wert: k in lager.w ? structuredClone(lager.w[k]) : fb, gefallen: null }),
  sSet: async (k, v) => { lager.w[k] = structuredClone(v); return true; } }));
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { sonstigeAntraegeRepository as R } from "../repository.js";

const AN = { "lohn:vorschuss_neue_faelligkeit_1223": "an" };
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); lager.w = { "state:sonstige_antraege": { antraege: [{ id: "v1", typ: "vorschuss", status: "beantragt", betrag: 300, name: "Emil Probemann", mitarbeiterId: "m1", createdAt: "2026-10-05T08:00:00Z" }] } }; });
afterEach(() => vi.useRealTimers()); afterAll(() => _readFromFuerBank({}));
const am = (t) => vi.setSystemTime(new Date(`${t}T10:00:00Z`)), ja = () => R.antragBearbeiten({ id: "v1", status: "genehmigt", bearbeitetVon: "master" });
const hin = async () => { am("2026-10-06"); expect((await ja()).abzugFaellig).toBe("2026-10-15"); am("2026-10-08"); await R.genehmigungZuruecknehmen({ id: "v1", grund: "Betrag prüfen", akteur: "master", rolle: "master" }); };

describe("accordé le 06.10., repris le 08.10., accordé de nouveau le 20.11.", () => {
  it("AUS : l'échéance reste le 15.10., déjà passée ; AN : le 15.12.", async () => {
    _readFromFuerBank({}); await hin(); am("2026-11-20"); expect((await ja()).abzugFaellig).toBe("2026-10-15");
  });
  it("AN : la nouvelle décision porte sa propre échéance", async () => {
    _readFromFuerBank(AN); await hin(); am("2026-11-20");
    const v = await ja(); expect(v.abzugFaellig).toBe("2026-12-15"); expect(v.entschiedenAm.slice(0, 10)).toBe("2026-11-20");
  });
  it("AN : un premier accord et une échéance déjà posée sans reprise ne bougent pas", async () => {
    _readFromFuerBank(AN); lager.w["state:sonstige_antraege"].antraege[0].abzugFaellig = "2026-10-15"; am("2026-11-20"); expect((await ja()).abzugFaellig).toBe("2026-10-15");
  });
});
