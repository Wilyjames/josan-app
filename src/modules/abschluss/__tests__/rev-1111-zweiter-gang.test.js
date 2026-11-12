// ============================================================
//  REVUE 11.11.2026 · second tour (délégation de le propriétaire du 10.11, via le
//  chef de groupe 2) — trois points tranchés, un banc de comportement chacun.
//
//  T2 · Le mois courant se lit à BERLIN dans le dépôt, comme à l'écran. Le
//       31.10 à 23 h 30 UTC, Berlin est déjà le 1er novembre : fermer
//       « 2026-11 » refusait (« in der Zukunft ») sur un appareil réglé en UTC.
//       Q15 tient : le mois COURANT se ferme au dépôt, le futur non.
//  T3 · Un journal injoignable ne défait pas le geste (F4 de l'audit), mais
//       le dépôt RENVOIE la panne et l'écran la dit ; rien n'est écrit au magasin.
//  F4 (partie écran) · après un refus, le motif est dit ET l'état relu.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const journal = vi.hoisted(() => ({ panne: false }));
vi.mock("../../../lib/verlauf.js", async (echt) => {
  const m = await echt();
  return { ...m, logEreignis: (...a) => (journal.panne
    ? Promise.reject(new Error("Verlauf nicht erreichbar")) : m.logEreignis(...a)) };
});

import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../repository.js";
import { verlaufWarnung, nachRefus } from "../dialogTexte.js";

const FOTO = { lohn: { mitarbeiter: 3, netMin: 600, brutto: 1234.5, auszahlung: 1100 }, offenBeimSchliessen: 0 };
const tz = globalThis.process.env.TZ;

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  journal.panne = false;
});
afterEach(() => {
  vi.useRealTimers();
  if (tz === undefined) delete globalThis.process.env.TZ; else globalThis.process.env.TZ = tz;
});

describe("T2 · le mois courant du dépôt est celui de Berlin", () => {
  it("31.10 23 h 30 UTC (= 1er novembre à Berlin), appareil en UTC : « 2026-11 » se ferme", async () => {
    globalThis.process.env.TZ = "UTC";
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-10-31T23:30:00Z"));
    const r = await abschlussRepository.schliessen({ monat: "2026-11", rolle: "master", akteur: "GF", schnappschuss: FOTO, hintergrund: true });
    expect(r.status).toBe("geschlossen");
  });
  it("même instant : « 2026-12 » reste un mois futur (refusé)", async () => {
    globalThis.process.env.TZ = "UTC";
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-10-31T23:30:00Z"));
    await expect(abschlussRepository.schliessen({ monat: "2026-12", rolle: "master", akteur: "GF" }))
      .rejects.toThrow("Ein Monat in der Zukunft wird nicht geschlossen");
  });
});

describe("T3 · le journal injoignable se dit, sans rien retenir", () => {
  it("fermer : le geste réussit, `verlaufFehler` est rendu, le magasin ne le garde pas", async () => {
    journal.panne = true;
    const r = await abschlussRepository.schliessen({ monat: "2026-08", rolle: "master", akteur: "GF", schnappschuss: FOTO, hintergrund: true });
    expect(r.status).toBe("geschlossen");
    expect(r.verlaufFehler).toContain("Verlauf nicht erreichbar");
    expect(verlaufWarnung(r)).toMatch(/nicht im Verlauf/);
    const S = await sGet(ABSCHLUSS_KEY, {});
    expect(S["2026-08"].verlaufFehler).toBeUndefined();
  });
  it("rouvrir : idem", async () => {
    await abschlussRepository.schliessen({ monat: "2026-08", rolle: "master", akteur: "GF", schnappschuss: FOTO, hintergrund: true });
    journal.panne = true;
    const r = await abschlussRepository.oeffnen({ monat: "2026-08", grund: "Abzug", rolle: "master", akteur: "GF" });
    expect(r.status).toBe("offen");
    expect(verlaufWarnung(r)).toMatch(/nicht im Verlauf/);
    expect((await sGet(ABSCHLUSS_KEY, {}))["2026-08"].verlaufFehler).toBeUndefined();
  });
  it("sans panne : aucune alerte", async () => {
    const r = await abschlussRepository.schliessen({ monat: "2026-08", rolle: "master", akteur: "GF", schnappschuss: FOTO, hintergrund: true });
    expect(r.verlaufFehler).toBeUndefined();
    expect(verlaufWarnung(r)).toBeNull();
  });
});

describe("F4 (écran) · après un refus, on dit et on relit", () => {
  it("un second « schliessen » sur un mois fermé ailleurs : le motif est dit, l'état est relu", async () => {
    await abschlussRepository.schliessen({ monat: "2026-08", rolle: "master", akteur: "GF", schnappschuss: FOTO, hintergrund: true });
    const toasts = []; let relu = 0;
    try { await abschlussRepository.schliessen({ monat: "2026-08", rolle: "master", akteur: "GF", schnappschuss: FOTO }); }
    catch (e) { nachRefus(e, { toast: (t, k) => toasts.push([t, k]), laden: () => { relu += 1; }, text: (x) => x.message }); }
    expect(toasts).toEqual([["Monat ist bereits geschlossen", "err"]]);
    expect(relu).toBe(1);
  });
});
