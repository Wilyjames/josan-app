// ============================================================
//  13.11.2026 · T28, le reste (M3.css37) — DEUX ÉCRANS DE PLUS.
//  Panne simulée : `window.storage.get` jette « Failed to fetch » ; la VRAIE
//  lecture `sGet` tombe et la bibliothèque la note (lib/leseFehler.js).
//  A. Statistik › Kosten (KostenTab) : « Noch keine eigenen Kosten erfasst. »
//     et « Keine Kosten aus den Abteilungen. » deviennent l'état d'erreur.
//  B. GfCockpit:181 (useGfZahlen) : une source de l'argent tombée met
//     `geldFehler` (l'écran dit « nicht gemessen » au lieu de « 0,00 € »).
//  Interrupteur read_from["ui:fehlerzustand"], STANDARD AUS : AUS = à l'identique.
//  Rouge sans le correctif (A② et B②), vert avec.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const FEHLER = "Konnte nicht geladen werden";
const LEER_EIGENE = "Noch keine eigenen Kosten erfasst.";
const LEER_ABT = "Keine Kosten aus den Abteilungen.";

async function lade({ schalter, panne }) {
  vi.resetModules();
  vi.stubGlobal("window", {
    storage: {
      get: async () => { if (panne) throw new TypeError("Failed to fetch"); return null; },
      set: async () => ({ ok: true }),
    },
    addEventListener() {}, removeEventListener() {},
  });
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  vi.doMock("../../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {} }));
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(schalter ? { "ui:fehlerzustand": "an" } : {});
  await S.sGet("state:statistik", null);
  await S.sGet("state:verwaltung", null);
  const { QueryClientProvider, QueryClient } = await import("@tanstack/react-query");
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
  const mit = (el) => renderToStaticMarkup(h(QueryClientProvider, { client: qc }, el));
  return { mit };
}

const ST = { eigeneKosten: [], verwaltungKosten: [], fuhrparkKosten: [], zuordnungen: {}, alleKosten: [], einstellungen: { kostenmodell: {} }, papierkorb: [] };

beforeEach(() => { vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.doUnmock("../../../lib/verlauf.js"); vi.resetModules(); vi.restoreAllMocks(); });

describe("T28 · Statistik › Kosten : la panne n'est pas « rien »", () => {
  const tab = async (o) => { const { mit } = await lade(o); const M = await import("../components/StatistikBereich.jsx"); return mit(h(M.KostenTab, { st: ST, data: { weeks: [] }, toast: () => {}, drole: "statistiker" })); };
  it("A① AUS (standard), panne : l'écran d'aujourd'hui à l'identique", async () => {
    const html = await tab({ schalter: false, panne: true });
    expect(html).toContain(LEER_EIGENE);
    expect(html).toContain(LEER_ABT);
    expect(html).not.toContain(FEHLER);
  });
  it("A② EIN, panne : le message d'erreur à la place des deux états vides", async () => {
    const html = await tab({ schalter: true, panne: true });
    expect(html).toContain(FEHLER);
    expect(html).not.toContain(LEER_EIGENE);
    expect(html).not.toContain(LEER_ABT);
  });
  it("A③ EIN, lecture passée : les états vides d'aujourd'hui, mot pour mot", async () => {
    const html = await tab({ schalter: true, panne: false });
    expect(html).toContain(LEER_EIGENE);
    expect(html).toContain(LEER_ABT);
    expect(html).not.toContain(FEHLER);
  });
});

describe("T28 · GfCockpit:181 : une source de l'argent tombée n'est pas « 0 € »", () => {
  const geldFehler = async (o) => {
    const { mit } = await lade(o);
    const G = await import("../../koordination/components/GfCockpit.jsx");
    const Sonde = () => { const z = G.useGfZahlen({ data: { weeks: [] }, fin: {}, fuelwk: {}, week: null, lnState: {}, waState: {}, mitarbeiter: [] }); return h("i", null, "geldFehler=" + String(!!z.geldFehler)); };
    return mit(h(Sonde));
  };
  it("B① AUS (standard), panne : geldFehler reste faux (comme avant)", async () => {
    expect(await geldFehler({ schalter: false, panne: true })).toContain("geldFehler=false");
  });
  it("B② EIN, panne : geldFehler vrai (« nicht gemessen »)", async () => {
    expect(await geldFehler({ schalter: true, panne: true })).toContain("geldFehler=true");
  });
  it("B③ EIN, lecture passée : geldFehler faux", async () => {
    expect(await geldFehler({ schalter: true, panne: false })).toContain("geldFehler=false");
  });
});
