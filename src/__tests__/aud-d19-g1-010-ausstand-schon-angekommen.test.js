// ============================================================
//  04.11.2026 · Business-Audit, lot C — AUD-D19-G1-010.
//  Master › Ziele › « Ziel anlegen » : PATCH state:koordination 200, puis au
//  rechargement le Verlauf porte « ausstand_automatisch_zusammengefuehrt »
//  (konflikte 0, mitAusgangsstand true). La saisie ÉTAIT arrivée : la page
//  s'est rechargée avant que la file ne l'efface, et le rejeu la renvoyait
//  une seconde fois sous le nom d'une FUSION qui n'a pas eu lieu. Quand le
//  serveur porte déjà exactement la saisie en file, la file se vide sans
//  renvoi et sans ligne de fusion.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const NETZ = () => new TypeError("Failed to fetch");
const VERBOTEN = () => Object.assign(new Error("new row violates row-level security policy"), { status: 403, code: "42501" });

/** Un magasin qui se comporte comme `app_state` : une version par clé, et un
 *  envoi conditionnel refusé si la version a bougé. */
function welt() {
  const lager = new Map(); const sets = []; let fehler = null; const verboten = new Set();
  const teamSpeicher = {
    async get(k) {
      if (fehler) throw fehler;
      const e = lager.get(k);
      return e ? { value: e.value, version: e.version, da: true } : null;
    },
    async set(k, v, erw) {
      sets.push({ k, v, erw });
      if (fehler) throw fehler;
      if (verboten.has(k)) throw VERBOTEN();
      const e = lager.get(k);
      if (erw && erw.da && erw.v != null && (!e || e.version !== erw.v))   // comme supabase.js `kollisionsFehler`
        throw Object.assign(new Error("conflict"), { kollision: true,
          serverStand: e ? { value: e.value, version: e.version, updated_at: e.updated_at || null } : undefined });
      const version = (e ? e.version : 0) + 1;
      lager.set(k, { value: v, version });
      return { version };
    },
    sitzungBeenden() {}, subscribe() { return () => {}; },
  };
  return {
    lager, teamSpeicher,
    setsAuf: (k) => sets.filter((s) => s.k === k),
    wert: (k) => JSON.parse(lager.get(k).value),
    legeAn: (k, obj) => lager.set(k, { value: JSON.stringify(obj), version: 1 }),
    fremdSchreibt: (k, obj, um = null) => { const e = lager.get(k); lager.set(k, { value: JSON.stringify(obj), version: (e ? e.version : 0) + 1, updated_at: um }); },
    wirf: (f) => { fehler = f; }, heile: () => { fehler = null; }, verbiete: (k) => verboten.add(k),
  };
}

let W, S;
beforeEach(async () => {
  W = welt();
  const m = new Map();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) });
  vi.resetModules();
  S = await import("../lib/storage.js");
  S.setDemo(false);
  window.storage = W.teamSpeicher;
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const K = "state:koordination";

describe("AUD-D19-G1-010 · une saisie déjà arrivée ne se « fusionne » pas au rejeu", () => {
  it("le serveur porte déjà la saisie : file vidée, aucun second envoi, aucune ligne de fusion", async () => {
    const zeilen = [];
    vi.doMock("../lib/verlauf.js", () => ({ logEreignis: (z) => { zeilen.push(z); return Promise.resolve(); } }));
    vi.resetModules();
    S = await import("../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
    W.legeAn(K, { ziele: [] });
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, { ziele: [{ id: "z1", titel: "AUDIT-Ziel" }] });   // la réponse se perd (rechargement)
    W.heile();
    W.fremdSchreibt(K, { ziele: [{ id: "z1", titel: "AUDIT-Ziel" }] });   // …mais l'écriture était arrivée
    const vorher = W.setsAuf(K).length;
    const r = await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen(), "la file est vide").toEqual([]);
    expect(r.zurueckgehalten || 0).toBe(0);
    expect(W.setsAuf(K).length - vorher, "la saisie arrivée repart une seconde fois").toBeLessThanOrEqual(1);
    expect(W.wert(K)).toEqual({ ziele: [{ id: "z1", titel: "AUDIT-Ziel" }] });
    await new Promise((res) => setTimeout(res, 0));
    expect(zeilen.map((z) => z.aktion), "une fusion annoncée qui n'a pas eu lieu").not.toContain("ausstand_automatisch_zusammengefuehrt");
    vi.doUnmock("../lib/verlauf.js");
  });

  it("le témoin : une vraie divergence se fusionne toujours, avec sa ligne", async () => {
    const zeilen = [];
    vi.doMock("../lib/verlauf.js", () => ({ logEreignis: (z) => { zeilen.push(z); return Promise.resolve(); } }));
    vi.resetModules();
    S = await import("../lib/storage.js"); S.setDemo(false); window.storage = W.teamSpeicher;
    W.legeAn(K, { a: 1, b: 1 });
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, { a: 2, b: 1 });
    W.heile();
    W.fremdSchreibt(K, { a: 1, b: 3 });
    await S.ausstandSenden();
    expect(W.wert(K)).toEqual({ a: 2, b: 3 });
    await new Promise((res) => setTimeout(res, 0));
    expect(zeilen.map((z) => z.aktion)).toContain("ausstand_automatisch_zusammengefuehrt");
    vi.doUnmock("../lib/verlauf.js");
  });
});
