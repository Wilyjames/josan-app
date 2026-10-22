// RELECTURE ADVERSE O6 du correctif conf2 (6b994012a). Bancs seulement :
// aucune ecriture dans storage.js (O2).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const K = "state:conf2";
const EL = "KW45_Anna Berg";
const MA = "KW45_Piotr Zielinski";

/** Le magasin. `ohneVersionsspalte` imite src/supabase.js:219 — base pas
 *  encore migree : toute lecture rend `version: null`, `da: true`. */
function welt({ ohneVersionsspalte = false } = {}) {
  const tisch = new Map(); const z = { ausfall: 0, netzAusfall: 0 };
  const speicher = {
    async get(key) {
      if (z.ausfall > 0) { z.ausfall -= 1; throw new TypeError("Failed to fetch"); }
      const r = tisch.get(key);
      if (!r) return null;
      return { value: r.value, version: ohneVersionsspalte ? null : r.version, da: true };
    },
    async set(key, value, erwartung) {
      if (z.netzAusfall > 0) { z.netzAusfall -= 1; throw new TypeError("Failed to fetch"); }
      const r = tisch.get(key);
      if (erwartung && erwartung.v != null && erwartung.da) {
        if (!r || r.version !== erwartung.v) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
        tisch.set(key, { value, version: r.version + 1 }); return { version: r.version + 1 }; }
      const v = (r ? r.version : 0) + 1;      // upsert INCONDITIONNEL
      tisch.set(key, { value, version: v }); return { version: v };
    },
    subscribe() { return () => {}; },
  };
  return { speicher, z,
    saeen: (k, w) => tisch.set(k, { value: JSON.stringify(w), version: 1 }),
    lies: (k) => { const r = tisch.get(k); return r ? JSON.parse(r.value) : null; } };
}
const disqueNeuf = () => { const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const eintrag = (st) => ({ ts: "2026-11-03T08:00:00.000Z", schichten: { "0|1": { st, ts: "2026-11-03T08:00:00.000Z" } } });

describe("O6 · revue adverse du correctif conf2", () => {
  let w;
  const onglet = async () => {
    vi.resetModules(); window.storage = w.speicher;
    const d = disqueNeuf(); vi.stubGlobal("localStorage", d);
    const S = await import("../storage.js"); S.setDemo(false);
    return new Proxy(S, { get: (t, k) => (typeof t[k] === "function"
      ? (...a) => { vi.stubGlobal("localStorage", d); return t[k](...a); } : t[k]) });
  };
  const neuf = (o) => { w = welt(o); vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", disqueNeuf());
    vi.spyOn(console, "warn").mockImplementation(() => {}); vi.resetModules(); };
  beforeEach(() => neuf());
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.resetModules(); });

  it("① TEMOIN — le correctif tient : lecture tombee, l'ecriture suivante est REFUSEE", async () => {
    w.saeen(K, {});
    const A = await onglet(), B = await onglet();
    await A.sGet(K, {}); await B.sGet(K, {});
    await A.sSet(K, { [EL]: eintrag("bestaetigt") });     // version 2
    w.z.ausfall = 1;
    await B.sGet(K, {}).catch(() => {});                  // la lecture de B tombe
    await expect(B.sSet(K, { [MA]: eintrag("ja") })).rejects.toThrow(/Kollision/i);
    expect(w.lies(K)[EL], "la confirmation de l'Einsatzleitung survit").toBeTruthy();
  });

  it("② `versionVergessen` ne desarme PLUS l'attente — l'oubli ne reste pas ce qu'il dit", async () => {
    w.saeen(K, {});
    const A = await onglet(), B = await onglet();
    await A.sGet(K, {}); await B.sGet(K, {});
    await A.sSet(K, { [EL]: eintrag("bestaetigt") });
    w.z.ausfall = 1;
    await B.sGet(K, {}).catch(() => {});
    B.versionVergessen(K);     // le geste DIT : repars sans attente
    await B.sSet(K, { [MA]: eintrag("ja") });
    expect(w.lies(K)[MA], "l'oubli devrait laisser passer l'ecriture").toBeTruthy();
  });

  it("③ base SANS colonne version (supabase.js:219) — la garantie ne tient pas", async () => {
    neuf({ ohneVersionsspalte: true });
    w.saeen(K, {});
    const A = await onglet(), B = await onglet();
    await A.sGet(K, {}); await B.sGet(K, {});
    await A.sSet(K, { [EL]: eintrag("bestaetigt") });
    w.z.ausfall = 1;
    await B.sGet(K, {}).catch(() => {});
    await B.sSet(K, { [MA]: eintrag("ja") });
    expect(w.lies(K)[EL], "la confirmation de l'Einsatzleitung survit-elle ?").toBeTruthy();
  });
});
