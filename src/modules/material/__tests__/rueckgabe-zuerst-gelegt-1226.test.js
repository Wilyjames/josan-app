// Z3 26.12.2026 (netz:nicht_warten_1226) — die Material-Rückgabe liegt auf dem Gerät, BEVOR sie losgeht, samt ihrer Meldung. Erfundene Daten.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const RG = { id: "rg-1", artikelId: "a1", baustelle: "Musterstadt", menge: 2 }, M = { verlauf: { aktion: "rueckgabe_eingereicht" }, notiz: { menge: 2 } };
let T, ls, wert, antwort, rufe, gemeldet;
const client = { rpc: () => { rufe++; return antwort(); } };
const laden = async () => { vi.resetModules(); T = await import("../rueckgabeTuer.js"); await import("../../../data/backendFlag.js"); (await import("../../../lib/schalterKarte.js")).schalterLeserSetzen(() => ({ "netz:nicht_warten_1226": wert })); T.rueckgabeNachSendenSetzen(async (m, r) => { gemeldet.push([m.verlauf.aktion, r.id]); }); };
const los = () => T.rueckgabeZuerstGelegt({ rueckgabe: RG, audit: { id: "z" }, meldung: M, client });
const nachholen = () => T.ausstehendeSenden({ senden: (a) => T.rueckgabeTuerSenden({ ...a, client }) });
beforeEach(async () => { vi.useFakeTimers(); ls = new Map(); wert = "an"; rufe = 0; gemeldet = []; vi.stubGlobal("localStorage", { getItem: (k) => ls.get(k) ?? null, setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k) }); await laden(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });
const ja = async () => ({ data: { schon: false }, error: null });
describe("Rückgabe · zuerst auf dem Gerät", () => {
  it("das Netz schweigt, App zu : sie liegt mit ihrer Meldung da und geht beim Öffnen einmal raus, mit Verlauf und Glocke", async () => {
    antwort = () => new Promise(() => {}); let r = null; los().then((x) => { r = x; }); await vi.advanceTimersByTimeAsync(5); expect(T.ausstehendeRueckgaben()).toHaveLength(1);
    await nachholen(); expect(rufe).toBe(1);   // ihr eigener Flug läuft
    await vi.advanceTimersByTimeAsync(2600); expect(r).toEqual({ netz: true });
    await laden(); antwort = async () => ({ data: { schon: true }, error: null }); await nachholen(); expect(T.ausstehendeRueckgaben()).toEqual([]); expect(gemeldet).toEqual([["rueckgabe_eingereicht", "rg-1"]]);
  });
  it("schnelle Antwort : nichts bleibt liegen, der Schirm meldet selbst ; späte Antwort : die Meldung geht einmal nach", async () => {
    antwort = ja; expect(await los()).toMatchObject({ gesendet: true }); expect(T.ausstehendeRueckgaben()).toEqual([]); expect(gemeldet).toEqual([]);
    let ok; antwort = () => new Promise((x) => { ok = x; }); const gesagt = vi.fn(); T.ausstandBeobachten(gesagt); const p = los(); await vi.advanceTimersByTimeAsync(2600); await p; ok(await ja()); await vi.advanceTimersByTimeAsync(1); expect(T.ausstehendeRueckgaben()).toEqual([]); expect(gemeldet).toHaveLength(1); expect(gesagt).toHaveBeenCalled();   // der Schirm sagt nicht mehr « wartet auf Netz »
   
    await vi.advanceTimersByTimeAsync(31000); expect(rufe).toBe(2);
  });
  it("Absage : schnell kommt sie zurück wie bisher ; spät steht sie mit Grund auf dem Gerät", async () => {
    const nein = { data: null, error: { code: "42501", message: "Kein Recht" } }; antwort = async () => nein; await expect(los()).rejects.toThrow("Kein Recht"); expect(T.ausstehendeRueckgaben()).toEqual([]);
    let ok; antwort = () => new Promise((x) => { ok = x; }); const p = los(); await vi.advanceTimersByTimeAsync(2600); await p; ok(nein); await vi.advanceTimersByTimeAsync(1); expect(T.abgelehnteAusstehende()).toMatchObject([{ id: "rg-1", grund: "Kein Recht" }]);
  });
  it("AUS : der Ruf von gestern, nichts liegt vorab", async () => { wert = "aus"; await laden(); antwort = () => new Promise(() => {}); los(); await vi.advanceTimersByTimeAsync(5000); expect(T.ausstehendeRueckgaben()).toEqual([]); });
});
