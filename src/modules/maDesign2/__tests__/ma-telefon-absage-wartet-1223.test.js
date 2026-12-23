// MA-TELEFON 23.12.2026 — « Kann nicht » et « Notfall-Standort » sans réseau : l'écran ne dit jamais que quelqu'un l'a reçu.
import { it, expect, vi, beforeEach, afterAll } from "vitest";
const Q = { offen: [] };
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), ausstehendeSchreibungen: () => Q.offen }));
vi.mock("../../../lib/frage.js", async (o) => ({ ...(await o()), frage: async () => ({ ok: true, text: "krank" }), eingabe: async () => ({ ok: true, text: "krank" }) }));
const { kannNicht, standortSenden, ABSAGE_WARTET, STANDORT_WARTET } = await import("../plan/planGesten.js");
beforeEach(() => { Q.offen = []; }); afterAll(() => vi.unstubAllGlobals());
const e = { baustelle: "Musterstadt", tag: 2 }, me = { id: "m1" };
const lauf = async (f) => { const t = []; await f((x, art) => t.push([x, art])); await new Promise((r) => setTimeout(r, 30)); return t; };
it("Absage : en file → « weiß noch nichts » ; partie → le mot d'avant", async () => {
  Q.offen = [{ key: "state:msgs" }];
  expect(await lauf((toast) => kannNicht({ e, dd: null, name: "A", me, setMsgs: async () => true, toast }))).toEqual([[ABSAGE_WARTET, "warn"]]);
  Q.offen = []; const t = await lauf((toast) => kannNicht({ e, dd: null, name: "A", me, setMsgs: async () => true, toast }));
  expect(t).toHaveLength(1); expect(t[0][0]).not.toBe(ABSAGE_WARTET);
});
it("Standort : en file → « NICHT angekommen … 112 »", async () => {
  vi.stubGlobal("navigator", { geolocation: { getCurrentPosition: (ok) => ok({ coords: { latitude: 1, longitude: 2 } }) } });
  Q.offen = [{ key: "state:msgs" }]; const t = await lauf((toast) => standortSenden({ name: "A", me, setMsgs: async () => true, toast }));
  expect(t).toEqual([[STANDORT_WARTET, "err"]]); expect(STANDORT_WARTET).toMatch(/NICHT angekommen.*112/);
});
