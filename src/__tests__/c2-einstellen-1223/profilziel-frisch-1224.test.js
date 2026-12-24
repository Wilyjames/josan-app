// A4 · 24.12.2026 — le Soll d'un profil changé ailleurs arrive sans recharger la page ; une lecture tombée ne dure pas. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const lesung = (wert) => ({ darf_regeln: true, soll: [{ profil: "qm", ziel: "nk_5t", wert }] });
let M, antwort, rufe;
const porten = { profilLesen: () => { rufe += 1; return antwort(); } };
const wert = async () => (await M.profilSollHolen(porten)).get("qm:nk_5t")?.wert;

describe("la lecture du Soll des profils", () => {
  beforeEach(async () => { vi.useFakeTimers({ now: new Date("2026-12-24T09:00:00Z") }); vi.resetModules(); M = await import("../../modules/zwillingRegler/eineSeite/sollZiele.js"); rufe = 0; antwort = async () => lesung(1); });
  afterEach(() => vi.useRealTimers());

  it("une seule demande pour toutes les cartes, relue après cinq minutes", async () => {
    expect(await Promise.all([wert(), wert(), wert()])).toEqual([1, 1, 1]); expect(rufe).toBe(1);
    antwort = async () => lesung(3); vi.advanceTimersByTime(M.SOLL_FRISCH_MS - 1); expect(await wert()).toBe(1); expect(rufe).toBe(1);
    vi.advanceTimersByTime(1); expect(await wert()).toBe(3); expect(rufe).toBe(2);
  });
  it("lecture tombée : la dernière bonne reste, et on redemande après 30 s, pas à chaque appel", async () => {
    await wert(); vi.advanceTimersByTime(M.SOLL_FRISCH_MS);
    for (const nein of [async () => ({ fehler: true, code: "" }), async () => { throw new Error("weg"); }]) {
      const vor = rufe; antwort = nein; expect(await wert()).toBe(1); expect(await wert()).toBe(1); expect(rufe).toBe(vor + 1); vi.advanceTimersByTime(M.SOLL_NOCHMAL_MS); }
    antwort = async () => lesung(2); expect(await wert()).toBe(2);
  });
  it("première lecture tombée : rien de réglé, puis la vraie valeur", async () => {
    antwort = async () => ({ fehler: true }); expect(await wert()).toBeUndefined();
    antwort = async () => lesung(4); vi.advanceTimersByTime(M.SOLL_NOCHMAL_MS); expect(await wert()).toBe(4);
  });
  it("changé ici pendant une lecture : la vieille réponse n'écrase pas la nouvelle", async () => {
    let los; antwort = () => new Promise((r) => { los = () => r(lesung(1)); }); const alt = wert();
    M.profilSollNeu(); antwort = async () => lesung(5); expect(await wert()).toBe(5);
    los(); expect(await alt).toBe(5); expect(await wert()).toBe(5);
  });
});
