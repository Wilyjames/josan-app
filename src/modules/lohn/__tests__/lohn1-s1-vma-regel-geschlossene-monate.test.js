// S1 (c-lohn1, 11.11.2026) — `vmaRegelSetzen` ne comparait à la clôture que le mois de `gueltigAb` :
// une règle sans date (ou datée d'un mois ouvert ANTÉRIEUR) réécrivait des mois CLOS.
// Interrupteur lohn:vma_regel_geschlossen (AUS par défaut).
import "../../../__tests__/_ln-abgleich-aus.js";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { LOHNSAETZE_KEY } from "../../../lib/lohnsaetze.js";
import { vmaRegelAm } from "../../../lib/lohn.js";

const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { lohnRepository, VMA_GESCHLOSSEN_SCHALTER } = await import("../repository.js");

const setzen = (regel) => lohnRepository.vmaRegelSetzen({ regel, drole: "lohn", akteur: "Banc" });
const schliessen = (monat) => abschlussRepository.schliessen({ monat, akteur: "Banc", rolle: "master", erzwungen: true,
  schnappschuss: { lohn: { mitarbeiter: 1, netMin: 0, brutto: null, auszahlung: null } } });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); schalter.an = {}; });

describe("S1 · un régime VMA ne réécrit pas un mois clos", () => {
  it("interrupteur AN : datée d'août (ouvert) avec septembre clos → refus nommant 2026-09", async () => {
    schalter.an[VMA_GESCHLOSSEN_SCHALTER] = true;
    await schliessen("2026-09");
    await expect(setzen({ modus: "auszahlung", gueltigAb: "2026-08-15" })).rejects.toThrow(/2026-09/);
    expect((await sGet(LOHNSAETZE_KEY, {})).vma, "rien d'écrit").toBeUndefined();
  });
  it("interrupteur AN : sans date, mois clos → refus", async () => {
    schalter.an[VMA_GESCHLOSSEN_SCHALTER] = true;
    await schliessen("2026-09");
    await expect(setzen({ modus: "auszahlung" })).rejects.toThrow(/2026-09/);
  });
  it("interrupteur AN : datée APRÈS le mois clos → acceptée, septembre garde son régime", async () => {
    schalter.an[VMA_GESCHLOSSEN_SCHALTER] = true;
    await schliessen("2026-09");
    const neu = await setzen({ modus: "auszahlung", gueltigAb: "2026-10-01" });
    expect(neu.modus).toBe("auszahlung");
    const sd = { vma: (await sGet(LOHNSAETZE_KEY, {})).vma };
    expect(vmaRegelAm(sd, "2026-09-30").modus).toBe("hinweis");
  });
  it("interrupteur AUS : comme avant (la règle d'août passe)", async () => {
    await schliessen("2026-09");
    const neu = await setzen({ modus: "auszahlung", gueltigAb: "2026-08-15" });
    expect(neu.modus).toBe("auszahlung");
  });
});
