// ============================================================
//  L-REFUS (11.11.2026) — backendFlag.js:62 (lecture groupée, toutes les
//  5 min) et :178 (leseReadFrom, System-Health).
//   :62 — déjà gardée par sitzungsPoll (K1-ABGEMELDET-POLL, 30.10) : ce banc
//         la TIENT (vert avant, vert après : pas de défaut, pas de rouge) ;
//   :178 — partait sans demander la session (ROUGE AVANT) : sans session,
//         elle tombe en « keine Sitzung » sans requête.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ session: null, anfragen: [], auth: null }));
vi.mock("../../supabase.js", () => {
  const kette = (t) => { const api = {
    select: () => api, eq: () => api,
    in: async () => { faux.anfragen.push(t); return { data: [{ key: "read_from", value: {} }], error: null, status: 200 }; },
    maybeSingle: async () => { faux.anfragen.push(t); return { data: { value: { planung: "kv" } }, error: null, status: 200 }; },
  }; return api; };
  return { supabase: {
    from: (t) => kette(t),
    auth: { getSession: async () => ({ data: { session: faux.session } }), onAuthStateChange: (cb) => { faux.auth = cb; return { data: { subscription: {} } }; } },
  } };
});
const ruhe = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 0)); };
async function frisch() {
  vi.resetModules();
  globalThis.window = { storage: {} };
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const S = await import("../../lib/storage.js"); S.setDemo(false);
  return import("../../data/backendFlag.js");
}
afterEach(() => { delete globalThis.window; vi.restoreAllMocks(); faux.session = null; faux.anfragen = []; faux.auth = null; });

describe("L-REFUS · backendFlag.js:178 — leseReadFrom", () => {
  it("sans session : aucune requête, erreur claire", async () => {
    const F = await frisch();
    await expect(F.leseReadFrom()).rejects.toThrow(/keine Sitzung/);
    expect(faux.anfragen).toEqual([]);
  });
  it("contre-preuve : connecté, la carte est lue", async () => {
    faux.session = { user: { id: "u-1" } };
    const F = await frisch();
    expect(await F.leseReadFrom()).toEqual({ planung: "kv" });
    expect(faux.anfragen).toEqual(["app_config"]);
  });
});

describe("L-REFUS · backendFlag.js:62 — lecture groupée (garde tenue)", () => {
  it("sans session : la lecture du démarrage n'émet rien", async () => {
    const F = await frisch();
    F.schalterAn("x"); await ruhe();
    expect(faux.anfragen).toEqual([]);
  });
  it("connecté puis SIGNED_OUT : plus aucune requête", async () => {
    faux.session = { user: { id: "u-1" } };
    const F = await frisch();
    F.schalterAn("x"); await ruhe();
    expect(faux.anfragen).toEqual(["app_config"]);
    faux.session = null; faux.auth && faux.auth("SIGNED_OUT", null);
    await F.appConfigZeilen(); F.schalterAn("y");   // la lecture du démarrage se rend une fois, depuis la mémoire
    await ruhe();
    expect(faux.anfragen).toEqual(["app_config"]);
  });
  it("Z1 24.12 : le paquet d'ouverture attend la lecture sans la prendre ; la planung la reprend, une seule requête", async () => {
    faux.session = { user: { id: "u-1" } };
    const F = await frisch();
    await Promise.all([F.appConfigAbwarten(), F.appConfigAbwarten()]);
    expect(Array.isArray(await F.appConfigZeilen())).toBe(true); expect(await F.appConfigZeilen()).toBe(undefined);
    await F.appConfigAbwarten(); await ruhe();
    expect(faux.anfragen).toEqual(["app_config"]);
  });
});
