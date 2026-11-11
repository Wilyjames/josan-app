// 11.11.2026 · PR-lohn-c-02 (M2.p-lohn-c) — course Freigabe × Monatsabschluss.
// La clôture passe PENDANT les lectures de `freigeben` / `freigabeZuruecknehmen` :
// rien ne doit être écrit dans le mois clos. Monde fictif, magasin en mémoire.
import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { lohnRepository, LOHN_FREIGABE_KEY, freigabeSchluessel } from "../repository.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const MONAT = "2026-08", MA = "ma-test-1";
const frei = () => lohnRepository.freigeben({ monat: MONAT, mitarbeiterId: MA, name: "Testa Muster", akteur: "Büro A", drole: "lohn" });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setActiveLang("de"); queryClient.clear(); });
afterEach(() => vi.restoreAllMocks());

// La 1re question « clos ? » répond non ; la clôture tombe juste après.
const clotureApresPremiereQuestion = () => {
  let n = 0;
  vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async () => (n++ > 0));
};

describe("PR-lohn-c-02 : rien de libéré ni de repris après la clôture", () => {
  it("freigeben : la clôture arrive pendant les lectures → refus, rien d'écrit", async () => {
    clotureApresPremiereQuestion();
    await expect(frei()).rejects.toThrow(/geschlossen/);
    const alle = (await sGet(LOHN_FREIGABE_KEY)) || {};
    expect(alle[freigabeSchluessel(MONAT, MA)]).toBeUndefined();
  });
  it("freigabeZuruecknehmen : même course → refus, la Freigabe reste", async () => {
    await frei();
    clotureApresPremiereQuestion();
    await expect(lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA, akteur: "Büro A", grund: "Test", drole: "lohn" })).rejects.toThrow(/geschlossen/);
    const alle = (await sGet(LOHN_FREIGABE_KEY)) || {};
    expect(alle[freigabeSchluessel(MONAT, MA)].status).toBe("freigegeben");
  });
  it("freigeben : la clôture arrive PENDANT l'écriture (après la 2e question) → l'état d'avant revient, refus", async () => {
    let n = 0;
    vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async () => (n++ > 1));
    await expect(frei()).rejects.toThrow(/geschlossen/);
    const alle = (await sGet(LOHN_FREIGABE_KEY)) || {};
    expect(alle[freigabeSchluessel(MONAT, MA)]).toBeUndefined();
  });
  it("freigabeZuruecknehmen : clôture pendant l'écriture → la Freigabe revient", async () => {
    await frei();
    let n = 0;
    vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async () => (n++ > 1));
    await expect(lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA, akteur: "Büro A", grund: "Test", drole: "lohn" })).rejects.toThrow(/geschlossen/);
    const alle = (await sGet(LOHN_FREIGABE_KEY)) || {};
    expect(alle[freigabeSchluessel(MONAT, MA)].status).toBe("freigegeben");
  });
  it("témoin : mois ouvert → la Freigabe s'écrit", async () => {
    const r = await frei();
    expect(r.status).toBe("freigegeben");
  });
});
