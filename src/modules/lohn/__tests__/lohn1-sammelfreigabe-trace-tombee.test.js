// 11.11.2026 · c-lohn1 — sammelfreigabe.js:196 : une trace (logEreignis) en échec faisait lever toute la
// Sammel-Freigabe APRÈS l'écriture (l'écran dit « échec », la Freigabe est pourtant posée, les cloches sautent).
// Comme à l'unité : la trace ne défait pas une écriture déjà vraie. Monde fictif.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { berechneLohnMonat } from "../logic.js";

const glocken = vi.hoisted(() => []);
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => { glocken.push(n); return n; },
    sendeAlle: async (l) => { glocken.push(...l); return l; }, zurueckziehen: async () => {} } };
});
vi.mock("../../../lib/verlauf.js", async (orig) => {
  const echt = await orig();
  return { ...echt, logEreignis: (e) => (e && e.aktion === "lohn_freigegeben" ? Promise.reject(new Error("journal tombé")) : echt.logEreignis(e)) };
});
const { lohnRepository } = await import("../repository.js");
const { lohnSammelRepository } = await import("../sammelfreigabe.js");

const MONAT = "2026-09";
const MA = { id: "ma-tr", name: "P-TRACE-ERFUNDEN", vertrag: "vollzeit_168" };
const SD = { mitarbeiter: [MA], loehne: { [MA.id]: { std: 20 } } };
const schicht = (tag) => ({ id: `tr-${tag}`, date: new Date(2026, 8, tag), name: MA.name, funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, uhrzeit: "07:00-15:00", status: "", wirk: statusWirkung("") });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; glocken.length = 0; setActiveLang("de"); queryClient.clear(); });

describe("Sammel-Freigabe · trace tombée", () => {
  it("la Freigabe posée ne se dit pas en échec, et la cloche part", async () => {
    const lohnRes = berechneLohnMonat({ einsaetze: [schicht(8)], sd: SD, konfig: {}, monat: MONAT });
    await expect(lohnSammelRepository.sammelFreigeben({ monat: MONAT, kandidaten: [{ name: MA.name, mitarbeiterId: MA.id }],
      akteur: "GF", drole: "chefin", stammdaten: SD, lohnRes })).resolves.toBeTruthy();
    expect(Object.values(await lohnRepository.freigaben())[0].status).toBe("freigegeben");
    expect(glocken.length).toBeGreaterThan(0);
  });
});
