// ============================================================
//  L-REFUS-7 · ba04-6 (11.11.2026, TERRAIN) — une photo / pièce déposée HORS LIGNE par un Mitarbeiter.
//  Le binaire (file:<id>) n'avait nulle part où attendre (exclu du miroir local) : `saveFile` échouait au
//  reçu (sKopf) — BA06-T2 avait seulement différé la ligne d'index. ROUGE AVANT : ① (saveFile lève).
//  VERT : l'id rendu, le fichier lisible sur l'appareil, envoyé UNE fois sous la même id au retour du réseau.
//  Sans IndexedDB : le refus honnête. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const w = vi.hoisted(() => ({ server: new Map(), online: false, sets: [] }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  DEMO: false, istTeamModus: () => true,
  sSeriell: async (_k, fn) => { await Promise.resolve(); return fn(); },
  sGet: async (k, d) => (w.online && w.server.has(k) ? w.server.get(k) : d),
  sKopf: async (k) => (w.online ? { da: w.server.has(k) && w.server.get(k) != null } : null),
  sSet: async (k, v) => { w.sets.push(k); if (!w.online && String(k).startsWith("file:")) return { ok: true }; /* storage masque l'erreur réseau (cf. files.js l. 37) */ if (w.online) w.server.set(k, v); return { ok: true }; } }));
vi.mock("../../lib/leseFehler.js", async (orig) => ({ ...(await orig()), leseFehlerFuer: (k) => (k === "state:fileindex" ? !w.online : false) }));

const ls = new Map();
let F;
const memLager = () => { const m = new Map(); return { m, get: async (k) => m.get(k), set: async (k, v) => { m.set(k, v); }, del: async (k) => { m.delete(k); }, keys: async () => [...m.keys()] }; };
const FOTO = { name: "foto.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP" };

beforeEach(async () => {
  vi.resetModules(); w.server = new Map([["state:fileindex", ["alt-1"]]]); w.online = false; w.sets = []; ls.clear();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k) });
  vi.stubGlobal("navigator", { get onLine() { return w.online; } });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  F = await import("../../lib/files.js");
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("ba04-6 · un fichier déposé hors ligne attend sur l'appareil, puis part une fois", () => {
  it("① hors ligne : saveFile rend l'id, le fichier se lit sur l'appareil, rien n'est tenté au serveur", async () => {
    const l = memLager(); F._dateiWarteschlangeSetzen(l);
    await expect(F.saveFile("ba04-foto-1", FOTO)).resolves.toBe("ba04-foto-1");
    expect((await F.getFile("ba04-foto-1")).data).toBe(FOTO.data);
    expect((await F.getFileStand("ba04-foto-1")).stand).toBe("da");
    expect(w.sets.filter((k) => k.startsWith("file:")), "le binaire n'entre pas dans la file KV").toEqual([]);
  });
  it("② au retour du réseau : file:<id> part UNE fois sous la même id, la file se vide", async () => {
    const l = memLager(); F._dateiWarteschlangeSetzen(l);
    await F.saveFile("ba04-foto-1", FOTO);
    w.online = true;
    expect(await F.dateiWarteschlangeNachholen()).toEqual([]);
    expect(await F.dateiWarteschlangeNachholen()).toEqual([]);
    expect(w.sets.filter((k) => k === "file:ba04-foto-1").length).toBe(1);
    expect(w.server.get("file:ba04-foto-1").data).toBe(FOTO.data);
    expect(l.m.size).toBe(0);
  });
  it("③ le réseau retombe pendant l'envoi : l'entrée reste (pas de reçu, pas de retrait)", async () => {
    const l = memLager(); F._dateiWarteschlangeSetzen(l);
    await F.saveFile("ba04-foto-2", FOTO);
    w.online = true; const sKopfVorher = w.server; w.server = { has: () => false, get: () => null, set: () => {} };
    expect(await F.dateiWarteschlangeNachholen()).toEqual(["ba04-foto-2"]);
    w.server = sKopfVorher;
  });
  it("④ sans IndexedDB : le refus honnête, en clair", async () => {
    F._dateiWarteschlangeSetzen(null); vi.stubGlobal("indexedDB", undefined);
    await expect(F.saveFile("ba04-foto-3", FOTO)).rejects.toThrow(F.DATEI_OHNE_NETZ_TEXT || "Kein Netz — die Datei wird nicht gespeichert, bitte mit Netz erneut hochladen.");
  });
  it("⑤ contre-preuve : en ligne, saveFile écrit au serveur comme avant (aucune file)", async () => {
    const l = memLager(); F._dateiWarteschlangeSetzen(l); w.online = true;
    await expect(F.saveFile("ba04-foto-4", FOTO)).resolves.toBe("ba04-foto-4");
    expect(w.server.get("file:ba04-foto-4").data).toBe(FOTO.data);
    expect(l.m.size).toBe(0);
  });
});
