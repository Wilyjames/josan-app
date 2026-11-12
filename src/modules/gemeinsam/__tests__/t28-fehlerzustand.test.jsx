// ============================================================
//  12.11.2026 · T28 (M3.t28) — UNE PANNE NE S'AFFICHE PLUS COMME « RIEN À FAIRE ».
//  Panne simulée : `window.storage.get` jette « Failed to fetch » ; la VRAIE
//  lecture `sGet` tombe, la bibliothèque la note (lib/leseFehler.js).
//  ① AUS (standard) : l'écran rend EXACTEMENT ce qu'il rendait (état vide).
//  ② EIN : l'écran dit « Konnte nicht geladen werden » avec « Erneut laden ».
//  ③ EIN, lecture passée : l'état vide d'aujourd'hui, mot pour mot.
//  ④ `fehler` (q.isError) suffit, sans clé.
//  Rouge sans le correctif (② : l'écran disait « Keine Ziele … »), vert avec.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const LEER = "Keine Ziele für deine Abteilung in diesem Zeitraum.";
const FEHLER = "Konnte nicht geladen werden";

let M;
async function lade({ schalter, panne }) {
  vi.resetModules();
  const daten = { "state:koordination": JSON.stringify({ ziele: [] }) };
  vi.stubGlobal("window", {
    storage: {
      get: async (k) => { if (panne) throw new TypeError("Failed to fetch"); return daten[k] != null ? { value: daten[k], version: 1 } : null; },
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
  await S.sGet("state:koordination", null);
  M = await import("../../koordination/components/MeineZiele.jsx");
  return { Z: await import("../FehlerZustand.jsx") };
}
const tafel = () => renderToStaticMarkup(h(M.MeineZieleTafel, { drole: "bauleiter", ziele: [] }));

beforeEach(() => { vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "info").mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.doUnmock("../../../lib/verlauf.js"); vi.resetModules(); vi.restoreAllMocks(); });

describe("T28 · la panne n'est pas « rien à faire »", () => {
  it("① AUS (standard), panne : l'écran d'aujourd'hui à l'identique (état vide, aucun mot d'erreur)", async () => {
    const { Z } = await lade({ schalter: false, panne: true });
    expect(Z.fehlerzustandAn()).toBe(false);
    const html = tafel();
    expect(html).toContain(LEER);
    expect(html).not.toContain(FEHLER);
  });
  it("② EIN, panne simulée : le message d'erreur et « Erneut laden » à la place de « Keine Ziele »", async () => {
    const { Z } = await lade({ schalter: true, panne: true });
    expect(Z.fehlerzustandAn()).toBe(true);
    const html = tafel();
    expect(html).toContain(FEHLER);
    expect(html).toContain("Erneut laden");
    expect(html).toContain('role="alert"');
    expect(html).not.toContain(LEER);
  });
  it("③ EIN, lecture passée : l'état vide d'aujourd'hui, mot pour mot", async () => {
    await lade({ schalter: true, panne: false });
    const html = tafel();
    expect(html).toContain(LEER);
    expect(html).not.toContain(FEHLER);
  });
  it("④ EIN, `fehler` (q.isError) sans clé : le message ; AUS : les enfants tels quels", async () => {
    const { Z } = await lade({ schalter: true, panne: false });
    const kind = h("div", { className: "empty" }, "leer");
    expect(renderToStaticMarkup(h(Z.LeerOderFehlerSchalter, { fehler: true }, kind))).toContain(FEHLER);
    expect(renderToStaticMarkup(h(Z.LeerOderFehlerSchalter, { fehler: false }, kind))).toBe('<div class="empty">leer</div>');
    const F = await import("../../../data/backendFlag.js");
    F._readFromFuerBank({});
    expect(renderToStaticMarkup(h(Z.LeerOderFehlerSchalter, { fehler: true }, kind))).toBe('<div class="empty">leer</div>');
  });
});
