// 30.10.2026 · K3-FIX-W1C-VERSIONEN (Audit Business, GESAMT-K3 « Muster A », W1-c) —
// state:dokumente (4,4–11,9 MB), state:material, app:stammdaten et
// state:personalakte se relisaient EN ENTIER à chaque passe, inchangés. Ils
// rejoignent VERSIONS_GEPRUEFT (lib/storage.js) : N passes sans changement =
// 0 lecture pleine ; une écriture d'AILLEURS (version ou seule heure) = une lecture.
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
    async entfernen(k, ids) { n.set.push(k); const r = z(k); const alt = JSON.parse(r.value); lager.set(k, { value: JSON.stringify(alt.filter((d) => !ids.includes(d.id))), version: r.version + 1, am: new Date(++uhr).toISOString() }); return { ok: true, entfernt: ids }; },   // dokumente_entfernen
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
const KEYS = ["state:dokumente", "state:material", "app:stammdaten", "state:personalakte"];
const WERT = { "state:dokumente": [{ id: "d1", art: "ln" }], "state:material": { a: 1 }, "app:stammdaten": { a: 1 }, "state:personalakte": { a: 1 } };
const NEU = (k, n) => (Array.isArray(WERT[k]) ? [{ id: "d" + n, art: "ln" }] : { a: n });

describe("W1-c — Versionsprüfung für dokumente, material, stammdaten, personalakte", () => {
  it.each(KEYS)("%s : 10 Durchgänge ohne Änderung → nach dem ersten 0 volle Lesungen", async (k) => {
    await aufbauen(); welt.legen(k, WERT[k]);
    expect(await S.sGet(k, null)).toEqual(WERT[k]);
    for (let i = 0; i < 10; i++) expect(await S.sGet(k, null)).toEqual(WERT[k]);
    expect(welt.n.get.filter((x) => x === k)).toHaveLength(1);
    expect(welt.n.kopf.filter((x) => x === k)).toHaveLength(10);
  });
  it.each(KEYS)("%s : anderswo geändert (Version, dann nur Uhrzeit) → neu gelesen, neuer Wert", async (k) => {
    await aufbauen(); welt.legen(k, WERT[k]); await S.sGet(k, null);
    welt.legen(k, NEU(k, 2)); expect(await S.sGet(k, null)).toEqual(NEU(k, 2));
    welt.ohneVersion(k, NEU(k, 3)); expect(await S.sGet(k, null)).toEqual(NEU(k, 3));
    expect(welt.n.get.filter((x) => x === k)).toHaveLength(3);
  });
  it.each(KEYS)("%s : Sammel-Lesung (sGetViele), ohne Änderung → nach der ersten 0 volle Lesungen", async (k) => {
    await aufbauen(); welt.legen(k, WERT[k]); welt.legen("state:x", { b: 1 });
    for (let i = 0; i < 6; i++) expect(await S.sGetViele([k, "state:x"], null)).toEqual({ [k]: WERT[k], "state:x": { b: 1 } });
    expect(welt.n.viele.filter((x) => x === k)).toHaveLength(1);
    welt.legen(k, NEU(k, 2)); expect((await S.sGetViele([k], null))[k]).toEqual(NEU(k, 2));
    expect(welt.n.viele.filter((x) => x === k)).toHaveLength(2);
  });
  it.each(KEYS)("%s : eigene Schreibung, danach Lesung → der geschriebene Wert, nie der alte", async (k) => {
    await aufbauen(); welt.legen(k, WERT[k]); await S.sGet(k, null);
    await S.sSet(k, NEU(k, 7));
    expect(await S.sGet(k, null)).toEqual(NEU(k, 7));
  });
  it.each(KEYS)("%s : nach eigener Schreibung kein Kopf-Rundweg (Version schon anders) — gleich die volle Lesung", async (k) => {
    await aufbauen(); welt.legen(k, WERT[k]); await S.sGet(k, null);
    await S.sSet(k, NEU(k, 7)); const kopfVor = welt.n.kopf.filter((x) => x === k).length;
    expect(await S.sGet(k, null)).toEqual(NEU(k, 7));
    expect(welt.n.kopf.filter((x) => x === k).length - kopfVor).toBe(0);
    expect(await S.sGet(k, null)).toEqual(NEU(k, 7));
    expect(welt.n.kopf.filter((x) => x === k).length - kopfVor, "danach wieder nur der Kopf").toBe(1);
  });
  it("dokumente : gelöschte Fiche (sEntfernen) → neu gelesen, die Fiche ist weg", async () => {
    await aufbauen(); const k = "state:dokumente"; welt.legen(k, [{ id: "d1" }, { id: "d2" }]); await S.sGet(k, []);
    await S.sEntfernen(k, ["d1"]);
    expect(await S.sGet(k, [])).toEqual([{ id: "d2" }]);
  });
  it("dokumente : ein gelesener Wert ist eine Kopie, nicht der gemerkte Stand", async () => {
    await aufbauen(); const k = "state:dokumente"; welt.legen(k, [{ id: "d1", s: 1 }]); await S.sGet(k, []);
    const v = await S.sGet(k, []); v[0].s = 9; v.push({ id: "x" });
    expect(await S.sGet(k, [])).toEqual([{ id: "d1", s: 1 }]);
  });
  it("dokumente : Kontowechsel vergisst den gemerkten Stand (kontoWerteVergessen)", async () => {
    await aufbauen(); const k = "state:dokumente"; welt.legen(k, [{ id: "d1" }]); await S.sGet(k, []);
    S.kontoWerteVergessen(); await S.sGet(k, []);
    expect(welt.n.get.filter((x) => x === k)).toHaveLength(2);
  });
});
