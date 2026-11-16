// ============================================================
//  LOT H2 · grappe « file-comptes » — la doublure commune des bancs.
//  Tout en mémoire : un magasin d'équipe piloté (KV + identité de session),
//  un localStorage feint, et le module storage.js monté à neuf. Aucun réseau.
// ============================================================
import { vi } from "vitest";

export const TUNNEL = () => new TypeError("Failed to fetch");
export const RLS = () => Object.assign(new Error("new row violates row-level security policy"), { code: "42501", status: 403 });
export const A = "u-aaaa-h2";
export const B = "u-bbbb-h2";

/** Un magasin d'équipe : `kontoId()` dit qui est connecté, `set` note sous QUEL compte il écrit. */
export function stubWelt() {
  const lager = new Map();
  const schreibungen = [];
  let wirft = null;
  let konto = null;
  let rls = null;
  const teamSpeicher = {
    kontoId() { return konto; },
    async get(k) { if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v, erw) {
      if (wirft) throw wirft;
      if (rls && rls(k, konto)) throw RLS();
      schreibungen.push({ k, v, erw, von: konto }); lager.set(k, v); return { version: 2 };
    },
    async sitzungBeenden() { konto = null; },
    subscribe() { return () => {}; },
  };
  return {
    lager, schreibungen, teamSpeicher,
    wirf: (e) => { wirft = e; }, heile: () => { wirft = null; },
    anmelden: (id) => { konto = id; },
    /** fn(key, konto) → true = le serveur refuse (RLS). null = tout passe. */
    rlsSetzen: (fn) => { rls = fn; },
  };
}

export function stubLocalStorage() {
  const m = new Map();
  let voll = false;
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (voll) throw new Error("QuotaExceededError"); m.set(k, String(v)); },
    removeItem: (k) => m.delete(k),
    voll: (b = true) => { voll = b; },
    _m: m,
  };
}

/** Monte storage.js à neuf sur ce disque et ce magasin. */
export async function montieren(welt, ls, fenster = {}) {
  vi.stubGlobal("window", fenster); vi.stubGlobal("localStorage", ls);
  vi.resetModules();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  window.storage = welt.teamSpeicher;
  return S;
}

export const platte = (ls, k = "ausstand:schreiben") => JSON.parse(ls.getItem(k) || "{}");
