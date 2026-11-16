// PR-dispo-c-12 (profil dispo-c, axe collisions) — « Freigeben » depuis un écran périmé.
// La porte `istSetzen` reçoit `erwartet` (les heures que l'écran a VUES) ; si la case a changé
// depuis, refus dit, rien n'est écrit. Sans `erwartet` (Präsenz-Kontrolle : correction + « ok »
// d'un profil qui libère), la porte écrit comme avant. MONDE INVENTÉ.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo, setGlobalDemo, sGet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { zeitbefundRepository, IST_INZWISCHEN_GEAENDERT } = await import("../repository.js");
const { IST_MARKE_OK } = await import("../abrechnung.js");

const FALL = { sid: "S-DC", tag: "2026-11-10", person: { name: "Testperson Erfunden" },
  ort: { weekTag: "09.11-15.11.26", bi: 0, d: 1, pi: 0 }, rolle: "einsatzleiter" };
const zelle = async () => Object.values((await sGet("state:ist", {})) || {}).filter(Boolean)[0] || null;
const A = "Einsatzleitung A (erfunden)", B = "Einsatzleitung B (erfunden)";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: A, drole: "einsatzleiter" });
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("PR-dispo-c-12 · Freigeben avec les heures vues", () => {
  it("la case a changé depuis l'écran : refus dit, la correction 17:00 reste, rien n'est libéré", async () => {
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:00", akteur: A });
    const gesehen = await zelle();
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "17:00", akteur: B });
    await expect(zeitbefundRepository.istSetzen({ ...FALL, von: gesehen.von, bis: gesehen.bis, pause: gesehen.pause ?? null,
      abgleich: IST_MARKE_OK, akteur: A, erwartet: { von: gesehen.von, bis: gesehen.bis, pause: gesehen.pause ?? null } }))
      .rejects.toThrow(IST_INZWISCHEN_GEAENDERT);
    const d = await zelle();
    expect(d.bis).toBe("17:00");
    expect(d.st).not.toBe(IST_MARKE_OK);
  });
  it("la case a été effacée depuis : refus", async () => {
    await expect(zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:00", abgleich: IST_MARKE_OK, akteur: A,
      erwartet: { von: "07:00", bis: "15:00", pause: null } })).rejects.toThrow(IST_INZWISCHEN_GEAENDERT);
    expect(await zelle()).toBe(null);
  });
  it("témoin : rien n'a changé, la libération passe ; « 7:00 » vu = « 07:00 » posé", async () => {
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:00", akteur: A });
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:00", abgleich: IST_MARKE_OK, akteur: A,
      erwartet: { von: "7:00", bis: "15:00", pause: null } });
    const d = await zelle();
    expect(d.bis).toBe("15:00");
    expect(d.st).toBe(IST_MARKE_OK);
  });
  it("sans `erwartet` (Präsenz-Kontrolle) : la porte écrit comme avant", async () => {
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "19:00", akteur: B });
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:00", abgleich: IST_MARKE_OK, akteur: A });
    expect((await zelle()).bis).toBe("15:00");
  });
});
