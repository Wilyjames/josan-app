// ROUGE VOULU (audit transverse 11.11) : src/data/backendFlag.js ~l.69 (ladeKonfig → lesen).
// La carte `read_from` est relue toutes les 5 min. Sur un raté réseau / 5xx, supabase-js
// RENVOIE { data:null, error } (il ne jette pas) et la branche
// `if (error || !Array.isArray(data)) { konfigSetzen(null); … }` EFFACE la carte déjà lue :
// pendant 5 min, backendFuer/modusFuer/schreibZeile… repassent en « kv » en pleine session
// (lecture ET écriture changent de chemin). Seul le Verlauf est protégé (konfigZuletzt).
// Le `catch` (exception) garde la carte ; seul le cas réel « erreur renvoyée » l'efface.
// À verdir : sur erreur, garder la carte déjà lue.
import { describe, it, expect, vi, afterEach } from "vitest";

const antworten = [];
vi.mock("../../supabase.js", () => ({
  supabase: {
    auth: {
      getSession: async () => ({ data: { session: { access_token: "x" } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    from: () => ({ select: () => ({ in: async () => antworten.shift() }) }),
  },
}));

afterEach(() => { vi.useRealTimers(); delete globalThis.window; });

describe("T-03 · backendFlag : une relecture tombée garde la carte read_from", () => {
  it("raté réseau au 2e tour : la décision d'équipe reste « tables »", async () => {
    vi.useFakeTimers();
    globalThis.window = { storage: {} };
    antworten.push(
      { data: [{ key: "read_from", value: { chat: "tables", "schreib_zeile.plan": "ein" } }], error: null, status: 200 },
      { data: null, error: { message: "TypeError: Failed to fetch" }, status: 0 },
    );
    const bf = await import("../../data/backendFlag.js");
    bf.backendFuer("chat");
    await vi.advanceTimersByTimeAsync(10);
    expect(bf.backendFuer("chat")).toBe("tables");
    expect(bf.schreibZeile("plan")).toBe(true);
    await vi.advanceTimersByTimeAsync(5 * 60 * 1000 + 10);
    expect(bf.backendFuer("chat"), "la décision d'équipe reste « tables »").toBe("tables");
    expect(bf.schreibZeile("plan"), "l'écriture par ligne reste allumée").toBe(true);
  });
});
