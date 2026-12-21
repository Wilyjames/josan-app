// ============================================================
//  AUDIT A2 (30.11.2026) · soupçon 6c — fuhrpark/fotoAnhang.js#fotosAblegen : une photo de PV ou de panne
//  était ABANDONNÉE quand le réseau tombait EN COURS d'envoi (navigateur encore « en ligne » : `saveFile` ne
//  mettait en file que l'appareil qui se savait hors ligne au départ). Elle entre maintenant dans la même file
//  IndexedDB que `saveFile` hors ligne (même id), et part au retour du réseau. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const w = vi.hoisted(() => ({ server: new Map(), netz: true, sets: [] }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  DEMO: false, istTeamModus: () => true,
  sSeriell: async (_k, fn) => { await Promise.resolve(); return fn(); },
  sGet: async (k, d) => (w.netz && w.server.has(k) ? w.server.get(k) : d),
  sKopf: async (k) => (w.netz ? { da: w.server.has(k) && w.server.get(k) != null } : null),
  sSet: async (k, v) => { w.sets.push(k); if (!w.netz) throw new TypeError("Failed to fetch"); w.server.set(k, v); return { ok: true }; } }));
vi.mock("../../lib/leseFehler.js", async (orig) => ({ ...(await orig()), leseFehlerFuer: () => false }));

const ls = new Map();
const memLager = () => { const m = new Map(); return { m, get: async (k) => m.get(k), set: async (k, v) => { m.set(k, v); }, del: async (k) => { m.delete(k); }, keys: async () => [...m.keys()] }; };
const FOTO = (n) => ({ name: `foto-${n}.jpg`, type: "image/jpeg", data: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP" + n });
let F, A;

beforeEach(async () => {
  vi.resetModules(); w.server = new Map([["state:fileindex", []]]); w.netz = true; w.sets = []; ls.clear();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k) });
  vi.stubGlobal("navigator", { onLine: true });   // le navigateur se croit en ligne : le réseau tombe pendant l'envoi
  vi.spyOn(console, "warn").mockImplementation(() => {});
  F = await import("../../lib/files.js");
  A = await import("../../modules/fuhrpark/fotoAnhang.js");
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("Fuhrpark · photo du PV / de la panne : le réseau qui tombe pendant l'envoi ne la perd plus", () => {
  it("la 1re part, le réseau tombe : la 2e et la 3e attendent sur l'appareil, sous leur id, et partent au retour", async () => {
    const l = memLager(); F._dateiWarteschlangeSetzen(l);
    const r1 = await A.fotosAblegen([FOTO(1)]);
    expect(r1).toEqual({ ids: [expect.any(String)], ohneNetz: false });
    w.netz = false;   // le réseau tombe : le navigateur, lui, se croit toujours en ligne
    const r = await A.fotosAblegen([FOTO(2), FOTO(3)], "PV");
    expect(r.ohneNetz, "la photo n'est pas abandonnée").toBe(false);
    expect(r.wartend).toBe(2);
    expect(r.ids.length).toBe(2);
    expect([...l.m.keys()].sort()).toEqual([...r.ids].sort());
    expect((await F.getFile(r.ids[0])).data).toBe(FOTO(2).data);   // lisible sur l'appareil
    // retour du réseau : les deux partent une fois, sous la même id
    w.netz = true;
    expect(await F.dateiWarteschlangeNachholen()).toEqual([]);
    for (const id of r.ids) expect(w.server.get("file:" + id).data).toMatch(/^data:image\/jpeg/);
    expect(l.m.size).toBe(0);
  });

  it("sans file hors ligne (pas d'IndexedDB) : comme avant, ohneNetz et rien de gardé", async () => {
    F._dateiWarteschlangeSetzen(null); vi.stubGlobal("indexedDB", undefined);
    w.netz = false;
    const r = await A.fotosAblegen([FOTO(4)]);
    expect(r).toEqual({ ids: [], ohneNetz: true });
  });
});
