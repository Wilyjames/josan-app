// LOT FRAÎCHEUR — les invalidations de la règle de A, horloge tenue (toFake ["Date"]) :
// 15 s au plus ; écriture de la même clé ; événement temps réel de la clé ; retour au premier plan après > 15 s ; changement de compte.
import { describe, it, expect, beforeEach, afterEach, afterAll, vi } from "vitest";
let an = true;
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => an && d === "lesen:frische_15s" }));
const T0 = new Date("2026-11-11T10:00:00Z").getTime();
const nach = (ms) => vi.setSystemTime(new Date(T0 + ms));
let echtesFenster, koepfe, rpcs, m, F, fetch;
let sicht = "visible"; const hoerer = [];   // un seul document pour tout le fichier : la couche s'y abonne une fois
const echtesDokument = globalThis.document, echterSpeicher = globalThis.localStorage;
const lsMap = new Map(); globalThis.localStorage = { getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null), setItem: (k, v) => lsMap.set(k, String(v)), removeItem: (k) => lsMap.delete(k), key: (i) => [...lsMap.keys()][i] ?? null, get length() { return lsMap.size; }, clear: () => lsMap.clear() };   // storage.js écoute aussi le premier plan
globalThis.document = { get visibilityState() { return sicht; }, addEventListener: (t, f) => { if (t === "visibilitychange") hoerer.push(f); } };
const API = "http://api.bank.localhost:54391/rest/v1/";
const team = () => fetch(API + "rpc/team_alle_lesen", { method: "POST", body: "{}", headers: { Authorization: "Bearer a" } }).then((r) => r.json());
beforeEach(async () => {
  an = true; vi.useFakeTimers({ toFake: ["Date"] }); nach(0);
  koepfe = 0; rpcs = 0; echtesFenster = globalThis.window; sicht = "visible";
  globalThis.window = { storage: { async get() { return null; }, async set() { return { version: 8 }; },
    async kopf() { koepfe++; return { da: true, version: 7, am: "t" }; } } };
  m = await import("../../lib/storage.js"); m.setDemo(false); m.kontoWerteVergessen();
  F = await import("../../lib/frische.js");
  fetch = F.frischeFetch(async (u) => { if (String(u).includes("/rpc/team_alle_lesen")) rpcs++; return new Response(JSON.stringify({ n: rpcs }), { status: 200 }); });
});
afterEach(() => { globalThis.window = echtesFenster; vi.useRealTimers(); });
afterAll(() => { globalThis.document = echtesDokument; globalThis.localStorage = echterSpeicher; });
const sichtbar = (s) => { sicht = s; for (const f of hoerer) f(); };
describe("frische.js — la réponse resservie et ses invalidations", () => {
  it("15 s au plus : à 15 000 ms resservie, à 15 001 ms relue (tête et porte Team)", async () => {
    await m.sKopf("state:dokumente"); await team();
    nach(15_000); await m.sKopf("state:dokumente"); await team();
    expect([koepfe, rpcs]).toEqual([1, 1]);
    nach(15_001); await m.sKopf("state:dokumente"); await team();
    expect([koepfe, rpcs]).toEqual([2, 2]);
  });
  it("écriture de la même clé : sSet(state:dokumente) → la tête est relue ; une autre clé ne l'oublie pas", async () => {
    await m.sKopf("state:dokumente");
    await m.sSet("state:autre", { a: 1 }); await m.sKopf("state:dokumente");
    expect(koepfe).toBe(1);
    await m.sSet("state:dokumente", { a: 1 }); await m.sKopf("state:dokumente");
    expect(koepfe).toBe(2);
  });
  it("écriture rpc de ce client (team_alle_senden) → les portes Team sont relues ; une lecture non", async () => {
    await team(); await fetch(API + "rpc/plan_woche_lesen", { method: "POST", body: "{}" }); await team();
    expect(rpcs).toBe(1);
    await fetch(API + "rpc/team_alle_senden", { method: "POST", body: "{}" }); await team();
    expect(rpcs).toBe(2);
    await fetch(API + "app_state?key=eq.x", { method: "PATCH", body: "{}" }); await team();
    expect(rpcs).toBe(3);
  });
  it("une écriture qui nomme state:dokumente (corps ou URL) → la tête est relue", async () => {
    await m.sKopf("state:dokumente"); await team();
    await fetch(API + "rpc/dokument_setzen", { method: "POST", body: JSON.stringify({ p_key: "state:dokumente" }) });
    await m.sKopf("state:dokumente");
    expect(koepfe).toBe(2);
  });
  it("événement temps réel de la clé → relue ; d'une autre clé → gardée ; table/broadcast → portes Team relues", async () => {
    await m.sKopf("state:dokumente"); await team();
    F.frischEreignis({ key: "state:autre" }); await m.sKopf("state:dokumente"); await team();
    expect([koepfe, rpcs]).toEqual([1, 1]);
    F.frischEreignis({ key: "state:dokumente" }); await m.sKopf("state:dokumente"); await team();
    expect([koepfe, rpcs]).toEqual([2, 1]);
    F.frischEreignis("rpc:"); await m.sKopf("state:dokumente"); await team();
    expect([koepfe, rpcs]).toEqual([2, 2]);
  });
  it("retour au premier plan après > 15 s caché → tout est relu ; après 10 s caché → resservi", async () => {
    await m.sKopf("state:dokumente"); await team();
    sichtbar("hidden"); nach(10_000); sichtbar("visible");
    await m.sKopf("state:dokumente"); await team();
    expect([koepfe, rpcs]).toEqual([1, 1]);
    F.frischEreignis(null); await m.sKopf("state:dokumente"); await team();   // relu à 10 s
    expect([koepfe, rpcs]).toEqual([2, 2]);
    sichtbar("hidden"); nach(10_000 + 15_001); sichtbar("visible");
    expect(F._frischeZustand().n).toBe(0);   // oublié au retour même, sans attendre la lecture suivante
    await m.sKopf("state:dokumente"); await team();
    expect([koepfe, rpcs]).toEqual([3, 3]);
  });
  it("changement de compte (kontoWerteVergessen) → tout est relu", async () => {
    await m.sKopf("state:dokumente"); await team();
    m.kontoWerteVergessen(); await m.sKopf("state:dokumente"); await team();
    expect([koepfe, rpcs]).toEqual([2, 2]);
  });
  it("une écriture partie pendant une lecture : la réponse de cette lecture n'est pas gardée", async () => {
    let los; const halt = new Promise((r) => { los = r; });
    const f = F.frischeFetch(async (u) => { if (String(u).includes("team_alle_lesen")) { await halt; rpcs++; } return new Response("{}", { status: 200 }); });
    const p = f(API + "rpc/team_alle_lesen", { method: "POST", body: "{}" });
    await f(API + "rpc/team_alle_senden", { method: "POST", body: "{}" });
    los(); await p;
    expect(F._frischeZustand().keys.filter((k) => k.startsWith("rpc:"))).toEqual([]);
  });
});
