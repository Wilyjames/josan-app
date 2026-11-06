// ============================================================
//  H2 · grappe « fusion » (06.11.2026) — la doublure des bancs de fusion.
//  Un magasin EN MÉMOIRE qui se comporte comme supabase.js, formes RÉELLES :
//   · get  → { value, version, am, da }        (supabase.js:232, `am` = updated_at)
//   · set  → CAS sur `erw.v` ; collision = { kollision, serverStand:{ value, version, updated_at } }
//            (supabase.js:373-389, `kollisionsFehler`)
//  Chaque écriture porte l'heure du serveur (`am`). Aucun réseau, aucune base.
// ============================================================
import { vi } from "vitest";

export const NETZ = () => new TypeError("Failed to fetch");

export function welt() {
  const lager = new Map(); const sets = []; let fehler = null; let haengt = false;
  const iso = (t) => new Date(t).toISOString();
  const teamSpeicher = {
    async get(k) {
      if (fehler) throw fehler;
      const e = lager.get(k);
      return e ? { value: e.value, version: e.version, am: e.am || null, da: true } : null;
    },
    async set(k, v, erw) {
      sets.push({ k, v, erw });
      if (haengt) return new Promise(() => {});              // la page meurt pendant la requête
      if (fehler) throw fehler;
      const e = lager.get(k);
      if (erw && erw.da && erw.v != null && (!e || e.version !== erw.v))
        throw Object.assign(new Error("Kollision: " + k), { kollision: true,
          serverStand: e ? { value: e.value, version: e.version, updated_at: e.am || null } : undefined });
      const version = (e ? e.version : 0) + 1;
      lager.set(k, { value: v, version, am: iso(Date.now()) });
      return { version };
    },
    sitzungBeenden() {}, subscribe() { return () => {}; },
  };
  return {
    lager, teamSpeicher,
    setsAuf: (k) => sets.filter((s) => s.k === k),
    wert: (k) => JSON.parse(lager.get(k).value),
    legeAn: (k, obj, am = Date.now()) => lager.set(k, { value: JSON.stringify(obj), version: 1, am: iso(am) }),
    /** un collègue écrit, à l'heure du serveur `am` (ms) */
    fremdSchreibt: (k, obj, am = Date.now()) => { const e = lager.get(k); lager.set(k, { value: JSON.stringify(obj), version: (e ? e.version : 0) + 1, am: iso(am) }); },
    wirf: (f) => { fehler = f; }, heile: () => { fehler = null; haengt = false; }, haenge: () => { haengt = true; },
  };
}

/** localStorage en mémoire ; `voll(k)` fait refuser l'écriture d'une clé (quota). */
export function platte() {
  const m = new Map(); const voll = new Set();
  return {
    m, voll: (k) => voll.add(k),
    ls: { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { if (voll.has(k)) throw new Error("QuotaExceededError"); m.set(k, String(v)); }, removeItem: (k) => m.delete(k) },
  };
}

/** Charge storage.js à neuf sur ce disque et ce magasin (= un rechargement de page). */
export async function ladeStorage(W, P) {
  vi.stubGlobal("window", { storage: W.teamSpeicher });
  vi.stubGlobal("localStorage", P.ls);
  vi.resetModules();
  vi.doMock("../../lib/verlauf.js", () => ({ logEreignis: async () => {} }));
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  window.storage = W.teamSpeicher;
  return S;
}
