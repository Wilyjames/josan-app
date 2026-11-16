// 29.10.2026 · EGRESS-WEITERE — fuhrpark, fuelreq, koordination, conf,
// verwaltung : N passes sans changement = 0 lecture pleine ; une écriture
// d'AILLEURS (version ou seule heure) = une lecture.
import { describe, it, expect, afterEach, vi } from "vitest";

function teamWelt() {
  const lager = new Map(); const n = { get: [], kopf: [], set: [], viele: [] }; let uhr = Date.parse("2026-10-29T12:00:00Z");
  const z = (k) => lager.get(k) || null;
  const st = {
    kontoId() { return null; },
    async get(k) { n.get.push(k); const r = z(k); return r ? { value: r.value, version: r.version, am: r.am, da: true } : null; },
    async getViele(ks) { const aus = {}; for (const k of ks) { n.viele.push(k); const r = z(k); if (r) aus[k] = { value: r.value, version: r.version, am: r.am, da: true }; } return aus; },   // EGRESS-NOTIF-2
    async set(k, v) { n.set.push(k); const r = z(k); const version = (r ? r.version : 0) + 1; lager.set(k, { value: v, version, am: new Date(++uhr).toISOString() }); return { version }; },
    async kopf(k) { n.kopf.push(k); const r = z(k); return r && r.value != null ? { version: r.version, am: r.am, da: true } : { version: null, am: null, da: false }; },
    subscribe() { return () => {}; },
  };
  return { st, n,
    legen: (k, w) => lager.set(k, { value: JSON.stringify(w), version: (z(k)?.version || 0) + 1, am: new Date(++uhr).toISOString() }),
    ohneVersion: (k, w) => lager.set(k, { ...z(k), value: JSON.stringify(w), am: new Date(++uhr).toISOString() }) };
}
function ls() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; }
let welt, S;
async function aufbauen() {
  welt = teamWelt(); vi.stubGlobal("window", { storage: welt.st }); vi.stubGlobal("localStorage", ls());
  vi.resetModules(); S = await import("../storage.js"); S.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {});
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });
const KEYS = ["state:fuhrpark", "state:fuelreq", "state:koordination", "state:conf", "state:verwaltung", "state:notifv2", "state:conf2"];   // EGRESS-NOTIF-2 : + notifv2, conf2

describe("EGRESS-WEITERE — lire seulement ce qui a changé", () => {
  it.each(KEYS)("%s : 10 passes sans changement → 0 lecture pleine après la première", async (k) => {
    await aufbauen(); welt.legen(k, { a: 1 });
    expect(await S.sGet(k, null)).toEqual({ a: 1 });
    for (let i = 0; i < 10; i++) expect(await S.sGet(k, null)).toEqual({ a: 1 });
    expect(welt.n.get.filter((x) => x === k)).toHaveLength(1);
  });
  it.each(KEYS)("%s : changé ailleurs (version, puis heure seule) → relu, valeur neuve", async (k) => {
    await aufbauen(); welt.legen(k, { a: 1 }); await S.sGet(k, null);
    welt.legen(k, { a: 2 }); expect(await S.sGet(k, null)).toEqual({ a: 2 });
    welt.ohneVersion(k, { a: 3 }); expect(await S.sGet(k, null)).toEqual({ a: 3 });
    expect(welt.n.get.filter((x) => x === k)).toHaveLength(3);
  });
  it.each(KEYS)("%s : lecture GROUPÉE (sGetViele), 10 passes sans changement → 0 lecture pleine après la première (EGRESS-NOTIF-2)", async (k) => {
    await aufbauen(); welt.legen(k, { a: 1 }); welt.legen("state:x", { b: 1 });
    expect(await S.sGetViele([k, "state:x"], null)).toEqual({ [k]: { a: 1 }, "state:x": { b: 1 } });
    for (let i = 0; i < 10; i++) expect(await S.sGetViele([k, "state:x"], null)).toEqual({ [k]: { a: 1 }, "state:x": { b: 1 } });
    expect(welt.n.viele.filter((x) => x === k)).toHaveLength(1);
    expect(welt.n.viele.filter((x) => x === "state:x"), "une autre clef : relue à chaque passe").toHaveLength(11);
    welt.legen(k, { a: 2 }); expect((await S.sGetViele([k], null))[k]).toEqual({ a: 2 });
    welt.ohneVersion(k, { a: 3 }); expect((await S.sGetViele([k], null))[k]).toEqual({ a: 3 });
    expect(welt.n.viele.filter((x) => x === k)).toHaveLength(3);
    expect(await S.sGet(k, null)).toEqual({ a: 3 });
    expect(welt.n.get.filter((x) => x === k), "gardée par la lecture groupée, sGet ne relit pas").toHaveLength(0);
  });
  it("une valeur gardée rendue n'est pas le magasin (copie neuve)", async () => {
    await aufbauen(); welt.legen("state:conf", { a: { b: 1 } }); await S.sGet("state:conf", null);
    const v = await S.sGet("state:conf", null); v.a.b = 9;
    expect(await S.sGet("state:conf", null)).toEqual({ a: { b: 1 } });
  });
  it("propre écriture puis lecture : la valeur écrite, jamais l'ancienne", async () => {
    await aufbauen(); welt.legen("state:fuhrpark", { a: 1 }); await S.sGet("state:fuhrpark", null);
    await S.sSet("state:fuhrpark", { a: 2 });
    expect(await S.sGet("state:fuhrpark", null)).toEqual({ a: 2 });
  });
  it("une autre clef n'est pas concernée (lecture pleine à chaque fois)", async () => {
    await aufbauen(); welt.legen("state:x", { a: 1 });
    for (let i = 0; i < 3; i++) await S.sGet("state:x", null);
    expect(welt.n.get.filter((x) => x === "state:x")).toHaveLength(3);
  });
  it("verwaltung : réécrite à l'identique → aucune écriture, et l'autre poste ne relit pas", async () => {
    await aufbauen(); welt.legen("state:verwaltung", { maDokumente: [{ id: 1 }] });
    const V = await S.sGet("state:verwaltung", null);
    await S.sSet("state:verwaltung", { ...V });
    expect(welt.n.set.filter((x) => x === "state:verwaltung")).toHaveLength(0);
    expect(await S.sGet("state:verwaltung", null)).toEqual({ maDokumente: [{ id: 1 }] });
    expect(welt.n.get.filter((x) => x === "state:verwaltung")).toHaveLength(1);
  });
  it("verwaltung : un vrai changement part, et se relit une fois", async () => {
    await aufbauen(); welt.legen("state:verwaltung", { maDokumente: [] }); await S.sGet("state:verwaltung", null);
    await S.sSet("state:verwaltung", { maDokumente: [{ id: 2 }] });
    expect(welt.n.set.filter((x) => x === "state:verwaltung")).toHaveLength(1);
    expect(await S.sGet("state:verwaltung", null)).toEqual({ maDokumente: [{ id: 2 }] });
    await S.sSet("state:verwaltung", { maDokumente: [] });   // retour à l'ancienne valeur : doit partir aussi
    expect(welt.n.set.filter((x) => x === "state:verwaltung")).toHaveLength(2);
    expect(await S.sGet("state:verwaltung", null)).toEqual({ maDokumente: [] });
  });
});
