// ============================================================
//  03.11.2026 · PERF-0311 Zusatz ⑤ — UNE ÉCRITURE DU JOURNAL MISE EN FILE
//  AVANT `read_from.verlauf = "tables"` NE REPART PLUS VERS LE KV.
//
//  Hôte doublé (window.storage) : il compte les `set` (le KV). Le client
//  Supabase est doublé pour la RPC `verlauf_anhaengen` (idempotente par l'id :
//  une entrée déjà en table compte « bereits »).
//   ① la file porte state:eventlog (2 entrées, dont une déjà en table) et
//      state:eventlog_stand (compteur) ; le mode passe à « tables » ; le
//      rejeu : 0 `set` vers le KV, les deux entrées partent par
//      verlauf_anhaengen (1 neue, 1 bereits), la file est vide ;
//   ② en « kv » (rien n'a changé) : le rejeu d'aujourd'hui, vers le KV.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
vi.setConfig({ testTimeout: 90_000, hookTimeout: 90_000 });

const W = vi.hoisted(() => ({ modus: "kv", rpc: [], inTabelle: new Set() }));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const m = await orig();
  return { ...m, modusFuer: (d) => (d === "verlauf" ? W.modus : m.modusFuer(d)) };
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (name, args) => {
      W.rpc.push({ name, args });
      if (name !== "verlauf_anhaengen") return { data: null, error: { code: "PGRST202", message: "not found" } };
      let neu = 0, bereits = 0;
      for (const e of args.p_eintraege) { if (W.inTabelle.has(e.id)) bereits++; else { W.inTabelle.add(e.id); neu++; } }
      return { data: { neu, bereits, konflikt: 0 }, error: null };
    },
    from: () => ({ select: () => ({ in: async () => ({ data: [], error: null }) }) }),
    auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
  },
}));

const lagerVon = (m) => ({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k),
  key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } });
const eintrag = (id) => ({ id, ts: new Date().toISOString(), domaene: "planung", aktion: "schicht_bestaetigt", akteur: "Test", vorher: null, nachher: "ok", ref: "w1" });

let S, sets, offline;
beforeEach(async () => {
  W.rpc.length = 0; W.inTabelle.clear(); W.modus = "kv"; sets = []; offline = true;
  vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; } });
  vi.stubGlobal("localStorage", lagerVon(new Map()));
  vi.stubGlobal("sessionStorage", lagerVon(new Map()));
  vi.stubGlobal("navigator", { onLine: true });
  vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {});
  vi.resetModules();
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  window.storage = {
    async get() { return null; },
    async set(k, v) { if (offline) throw new TypeError("Failed to fetch"); sets.push(k); return { version: 1 }; },
    subscribe() { return () => {}; }, sitzungBeenden() {},
  };
  // hors ligne, en « kv » : deux écritures du journal partent en file
  await S.sSet("state:eventlog", [eintrag("e-alt-0001"), eintrag("e-neu-0002")]).catch(() => {});
  await S.sSet("state:eventlog_stand", { n: 2 }).catch(() => {});
  W.inTabelle.add("e-alt-0001");   // déjà en table (écrite par un autre poste)
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("Zusatz ⑤ — le rejeu du journal en mode tables", () => {
  it("① « tables » : rien vers le KV, les entrées par verlauf_anhaengen (sans doublon), la file vide", async () => {
    expect(S.ausstehendeSchreibungen().map((x) => x.key).sort()).toEqual(["state:eventlog", "state:eventlog_stand"]);
    W.modus = "tables"; offline = false;
    await S.ausstandSenden();
    expect(sets).toEqual([]);
    const an = W.rpc.filter((x) => x.name === "verlauf_anhaengen");
    expect(an.flatMap((x) => x.args.p_eintraege.map((e) => e.id)).sort()).toEqual(["e-alt-0001", "e-neu-0002"]);
    expect([...W.inTabelle].sort()).toEqual(["e-alt-0001", "e-neu-0002"]);
    expect(S.ausstehendeSchreibungen()).toEqual([]);
  });

  it("② « kv » : le rejeu d'aujourd'hui, vers le KV", async () => {
    offline = false;
    await S.ausstandSenden();
    expect(sets.sort()).toEqual(["state:eventlog", "state:eventlog_stand"]);
    expect(W.rpc.filter((x) => x.name === "verlauf_anhaengen")).toEqual([]);
  });
});
