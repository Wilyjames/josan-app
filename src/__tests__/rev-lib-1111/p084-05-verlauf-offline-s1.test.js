// revue 11.11 (P084-05) : compte au journal KV fermé (S1), HORS LIGNE — la trace gardée sur le disque ne fait pas
// échouer le geste ; jamais le texte interne « journal KV fermé à ce compte (S1) » ; sans disque, l'erreur reste.
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()),
  istTeamModus: () => true, DEMO: false, frischGelesen: () => true,
  sGet: async (_k, d) => d, sSeriell: async (_k, fn) => fn(), sSet: async () => ({ ok: true }) }));
vi.mock("../../lib/verlaufTabelle.js", async (orig) => ({ ...(await orig()),
  verlaufModus: () => "kv", verlaufNurEinfuegen: () => false, kvJournalOffen: async () => false,
  tabelleAnhaengen: async () => { throw new TypeError("Failed to fetch"); } }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), konfigAusstehend: () => false, konfigZuletzt: () => ({ verlauf: "kv" }), verlaufKvAus: () => false }));

function speicher(kaputt = false) {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { if (kaputt) throw new Error("QuotaExceeded"); m.set(k, String(v)); },
    removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, _m: m };
}
beforeEach(() => { globalThis.window = globalThis.window || { storage: {} }; });

describe("P084-05 · hors ligne, compte S1", () => {
  it("la trace part en file : logEreignis rend l'entrée, sans texte interne", async () => {
    const ls = speicher(); vi.stubGlobal("localStorage", ls);
    const { logEreignis } = await import("../../lib/verlauf.js");
    const ev = await logEreignis({ aktion: "miete_erfasst", akteur: "Bank Person", rolle: "material", domaene: "material", ref: "m1" });
    expect(ev && ev.aktion).toBe("miete_erfasst");
    expect([...ls._m.values()].join(""), "la ligne reste sur le disque pour être rejouée").toContain("miete_erfasst");
    vi.unstubAllGlobals();
  });
  it("sans disque, l'échec reste dit — et c'est l'erreur réseau, pas le refus S1", async () => {
    vi.stubGlobal("localStorage", speicher(true));
    const { logEreignis } = await import("../../lib/verlauf.js");
    const err = await logEreignis({ aktion: "miete_erfasst", akteur: "Bank Person", rolle: "material", domaene: "material", ref: "m2" }).then(() => null, (e) => e);
    expect(err).toBeTruthy();
    expect(String(err.message)).not.toMatch(/journal KV|S1/);
    vi.unstubAllGlobals();
  });
});
