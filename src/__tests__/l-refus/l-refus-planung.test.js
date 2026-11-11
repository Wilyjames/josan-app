// ============================================================
//  L-REFUS (11.11.2026) — planung.js:131 (app_config read_from) et :637
//  (plan_wochen) : app_config 15 et plan_wochen 6 refus 42501 en prod.
//  Sans session, backendFlag ne lit plus (K1-ABGEMELDET-POLL) → la lecture
//  groupée rend undefined → la planung relisait app_config ELLE-MÊME, avec la
//  clé anon (ROUGE AVANT). listWeeks lance listWeeksTables en parallèle, quel
//  que soit le mode : plan_wochen partait aussi sans session (ROUGE AVANT).
//  Contre-preuve : connecté, les deux lectures partent comme avant.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ session: null, anfragen: [] }));
vi.mock("../../supabase.js", () => {
  const kette = (t) => { const api = {
    select: () => api, not: () => api, is: () => api, order: () => api, eq: () => api,
    in: async () => { faux.anfragen.push(t); return { data: [{ key: "read_from", value: { planung: "tables" } }], error: null, status: 200 }; },
    maybeSingle: async () => { faux.anfragen.push(t); return { data: { value: { planung: "tables" } }, error: null, status: 200 }; },
    then: (res, rej) => { faux.anfragen.push(t); return Promise.resolve({ data: [{ tag: "2026-W46", monday: "2026-11-09" }], error: null }).then(res, rej); },
  }; return api; };
  return { supabase: {
    from: (t) => kette(t),
    auth: { getSession: async () => ({ data: { session: faux.session } }), onAuthStateChange: () => ({ data: { subscription: {} } }) },
  } };
});

async function frisch() {
  vi.resetModules();
  globalThis.window = { storage: {} };
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const S = await import("../../lib/storage.js"); S.setDemo(false);
  return import("../../data/repositories/planung.js");
}
afterEach(() => { delete globalThis.window; vi.restoreAllMocks(); faux.session = null; faux.anfragen = []; });

describe("L-REFUS · planung.js:131 — app_config sans session", () => {
  it("planungBackendBereit sans session : aucune requête app_config, le standard d'équipe vaut", async () => {
    const P = await frisch();
    const v = await P.planungBackendBereit(500);
    expect(faux.anfragen.filter((t) => t === "app_config")).toEqual([]);
    expect(typeof v).toBe("string");
    expect(P.planungKonfigGrund()).toMatch(/Sitzung/);
  });
  it("contre-preuve : connecté, read_from est lu et décide (tables)", async () => {
    faux.session = { user: { id: "u-1" } };
    const P = await frisch();
    expect(await P.planungBackendBereit(500)).toBe("tables");
    expect(faux.anfragen).toContain("app_config");
  });
});

describe("L-REFUS · planung.js:637 — plan_wochen sans session", () => {
  it("listWeeksTables sans session : aucune requête plan_wochen", async () => {
    const P = await frisch();
    expect(await P._listWeeksTablesBanc()).toBe(null);
    expect(faux.anfragen.filter((t) => t === "plan_wochen")).toEqual([]);
  });
  it("contre-preuve : connecté, plan_wochen est lu", async () => {
    faux.session = { user: { id: "u-1" } };
    const P = await frisch();
    expect(await P._listWeeksTablesBanc()).toEqual(["2026-W46"]);
    expect(faux.anfragen).toContain("plan_wochen");
  });
});
