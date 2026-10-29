// ============================================================
//  29.10.2026 · Koordinator #36 6498012217 (H1, Analyse PRÜFER-6 6497997785) —
//  storage.js sSet, Aufruf mit `ohneGeste`, NETZFEHLER (weder 403 noch 401) :
//   ① Eröffnungs-Dépôt OHNE Dokument (lohnkosten.hinterlegen) : wirft, nichts
//     wartet, die Erinnerung kehrt zurück — kein « geschrieben » ;
//   ② Geburt eines Plan-Dokuments (planFolger → ablage.nachfuehren, `{ dok,
//     ohneGeste }`) : bleibt wie bisher — keine Ausnahme, die Fassung wartet in
//     der Warteschlange (einmalJeTab : ein Wurf käme im Tab nicht wieder) ;
//   ③ Dokument, 403 : wie bisher — wirft, nichts wartet.
//  Vor dem Fix : ① rot. ② ③ grün davor und danach.  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: { code: "PGRST202" }, status: 404 }) } }));

const NETZ = () => new TypeError("Failed to fetch");
const VERWEIGERT = () => ({ code: "42501", message: "bank: Keine Berechtigung (erfunden)", status: 403 });
const LESE = new Set(["getViele", "getPraefix", "getPraefixMit", "getBereich", "kopf", "teilVorlesen", "kontoId", "setMitEntfernen"]);

let S, schreib, fehler;
async function laden(art) {
  schreib = []; fehler = art;
  const m = new Map();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) });
  vi.resetModules();
  S = await import("../lib/storage.js");
  S.setDemo(false);
  window.storage = new Proxy({}, {
    get(_, name) {
      if (name === "then") return undefined;
      if (name === "get") return async () => null;
      if (name === "subscribe") return () => () => {};
      if (name === "sitzungBeenden") return () => {};
      if (LESE.has(name)) return undefined;
      return async (k) => { schreib.push(`${String(name)}:${k}`); throw fehler === "netz" ? NETZ() : VERWEIGERT(); };
    },
  });
}
const dok = { id: "dok-h1", vorlage: "V-TEST", version: 1, zustand: "entwurf", wurzel: null };

beforeEach(() => { vi.spyOn(console, "warn").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("H1 · ohneGeste bei Netzfehler", () => {
  it("① Eröffnungs-Dépôt ohne Dokument : wirft, Warteschlange leer, Erinnerung zurück", async () => {
    await laden("netz");
    await expect(S.sSet("state:lohnkosten", { "2026-10": { summe: 1 } }, { ohneGeste: true })).rejects.toBeTruthy();
    expect(schreib).toEqual(["set:state:lohnkosten"]);
    expect(S.ausstehendeSchreibungen()).toHaveLength(0);
    expect(await S.sGet("state:lohnkosten", null)).toBeNull();
  });
  it("② Geburt eines Plan-Dokuments : wie bisher in der Warteschlange, keine Ausnahme", async () => {
    await laden("netz");
    await expect(S.sSet("state:dokumente", [dok], { dok, ohneGeste: true })).resolves.toBeUndefined();
    expect(schreib).toEqual(["setTeil:state:dokumente"]);
    expect(S.ausstehendeSchreibungen().length).toBe(1);
  });
  it("③ Dokument, 403 : wirft, Warteschlange leer (wie bisher)", async () => {
    await laden("403");
    await expect(S.sSet("state:dokumente", [dok], { dok, ohneGeste: true })).rejects.toBeTruthy();
    expect(S.ausstehendeSchreibungen()).toHaveLength(0);
  });
});
