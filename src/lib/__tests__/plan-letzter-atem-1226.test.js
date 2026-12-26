// Z3 26.12.2026 — Tunnel, App geschlossen : die Eingabe im Wochenplan liegt MIT ihrer Basis auf dem Gerät (planFunkloch.js, netz:nicht_warten_1226). Erfundene Daten.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const karte = vi.hoisted(() => ({ k: {} }));
vi.mock("../../data/backendFlag.js", async (echt) => ({ ...(await echt()), schalterAn: (k) => karte.k[k] === "an" }));
const TAG = "21.12-27.12.26", AN = { "fix:plan_funkloch_1223": "an", "netz:nicht_warten_1226": "an" };
let F, basis, ls; const w = (x) => ({ tag: TAG, wert: x });
const laden = async () => { vi.resetModules(); F = await import("../planFunkloch.js"); (await import("../schalterKarte.js")).schalterLeserSetzen(() => karte.k); anschliessen(); };
const nachgeholt = []; const anschliessen = () => F.planFunklochAnschliessen({ basis: () => basis, konto: () => "a", packen: (x) => x, nachholen: async (t, b, m) => { nachgeholt.push([b.wert, m.wert]); return "gesendet"; } });
const lager = () => Object.values(JSON.parse(ls.get("v2:planung:funkloch") || "{}"));
beforeEach(async () => { ls = new Map(); nachgeholt.length = 0; vi.stubGlobal("localStorage", { getItem: (k) => ls.get(k) ?? null, setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k) }); karte.k = AN; basis = w("alt"); await laden(); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("der letzte Atem hält die Basis fest", () => {
  it("die Schreibung fliegt noch : Eingabe und Basis vom Abflug liegen da ; nach dem Neustart gehen sie einmal raus", async () => {
    F.mitFunkloch(TAG, w("neu"), () => new Promise(() => {})); basis = w("vom Kollegen, schon gelesen");
    expect(F.funklochLetzterAtem(TAG, w("neu"))).toBe(true); expect(lager()).toMatchObject([{ tag: TAG, konto: "a", basis: w("alt"), meins: w("neu") }]);
    expect(await F.funklochNachholen(TAG)).toBe(null);              // die Seite lebt : der eigene Flug, nicht eine zweite Sendung
    await laden(); expect(await F.funklochNachholen(TAG)).toBe("gesendet"); expect(nachgeholt).toEqual([["alt", "neu"]]); expect(lager()).toEqual([]);
  });
  it("die App war nur verdeckt : die Schreibung kommt an, nichts bleibt liegen", async () => {
    let ok; const e = w("neu"), p = F.mitFunkloch(TAG, e, () => new Promise((r) => { ok = r; })); F.funklochLetzterAtem(TAG, e); ok({}); await p; expect(lager()).toEqual([]);
  });
  it("eine neuere Eingabe wartet noch hinter dem Flug : der Flug der älteren löscht sie nicht, ihr eigener schon", async () => {
    let ok; const p = F.mitFunkloch(TAG, w("eins"), () => new Promise((r) => { ok = r; })), zwei = w("zwei"); F.funklochLetzterAtem(TAG, zwei); ok({}); await p; expect(lager()).toMatchObject([{ meins: zwei }]);
    await F.mitFunkloch(TAG, w("drei"), async () => ({})); expect(lager()).toEqual([]);
  });
  it("AUS oder ohne Basis : wie bisher (die Woche allein)", async () => {
    karte.k = { "fix:plan_funkloch_1223": "an" }; expect(F.funklochLetzterAtem(TAG, w("neu"))).toBe(false); karte.k = AN; basis = null; expect(F.funklochLetzterAtem(TAG, w("neu"))).toBe(false); expect(lager()).toEqual([]);
  });
});
