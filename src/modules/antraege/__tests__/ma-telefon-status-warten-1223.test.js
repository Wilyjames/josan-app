// MA-TELEFON 23.12.2026 — « Unterwegs / Vor Ort / Feierabend » sans réseau : gardé avec son heure, envoyé dans l'ordre, jamais par un autre compte.
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
const ls = new Map();
vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k) });
const rpc = vi.fn(); let konto = "A";
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a), auth: { getSession: async () => ({ data: { session: { user: { id: konto } } } }) } } }));
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()), DEMO: false }));
const { statusMelden, wartendeStatusSenden } = await import("../checkinStatus.js");
const { statusWartende, netzFehlt } = await import("../statusWarteschlange.js");
const { checkinAusfuehren } = await import("../../maHeute/checkin.js");
const TOT = { error: { message: "TypeError: Failed to fetch", code: "" } };
beforeEach(() => { ls.clear(); rpc.mockReset(); konto = "A"; });
afterAll(() => vi.unstubAllGlobals());

describe("Status sans réseau", () => {
  it("gardé avec l'heure du geste, puis envoyé dans l'ordre", async () => {
    rpc.mockResolvedValue(TOT);
    expect(await statusMelden({ ref: "w:0:2:m", status: "vorort" })).toEqual({ ok: true, wartet: true });
    expect(await statusMelden({ ref: "w:0:2:m", status: "feierabend" })).toEqual({ ok: true, wartet: true });
    const am = statusWartende().map((x) => x.am); expect(am).toHaveLength(2);
    rpc.mockReset(); rpc.mockResolvedValue({ data: {}, error: null });
    expect(await wartendeStatusSenden()).toBe(2);
    expect(rpc.mock.calls.map((c) => [c[0], c[1].p_status, c[1].p_am])).toEqual([["ma_status_nachmelden", "vor_ort", am[0]], ["ma_status_nachmelden", "feierabend", am[1]]]);
    expect(statusWartende()).toEqual([]);
  });
  it("un autre compte sur le même téléphone n'envoie rien", async () => {
    rpc.mockResolvedValue(TOT); await statusMelden({ ref: "w:0:2:m", status: "vorort" });
    konto = "B"; rpc.mockReset(); expect(await wartendeStatusSenden()).toBe(0); expect(rpc).not.toHaveBeenCalled(); expect(statusWartende()).toHaveLength(1);
  });
  it("un vrai refus se dit et ne se garde pas ; porte pas encore posée : ça attend", async () => {
    rpc.mockResolvedValue({ error: { message: "Schicht nicht im Plan", code: "22023" } });
    expect(await statusMelden({ ref: "w:0:2:m", status: "vorort" })).toEqual({ ok: false, fehler: "Diese Schicht steht nicht im Plan." });
    expect(statusWartende()).toEqual([]);
    rpc.mockResolvedValue(TOT); await statusMelden({ ref: "w:0:2:m", status: "vorort" });
    rpc.mockResolvedValue({ error: { message: "Could not find the function", code: "PGRST202" } });
    expect(await wartendeStatusSenden()).toBe(0); expect(statusWartende()).toHaveLength(1);
    expect(netzFehlt({ code: "42501", message: "timeout" }, { onLine: false })).toBe(false);
  });
  it("Heute : un seul mot juste, plus « Status nicht gespeichert »", async () => {
    rpc.mockResolvedValue(TOT); const worte = [];
    const r = await checkinAusfuehren({ sa: { checkinBuchen: async () => {} }, me: { id: "m" }, schicht: { ref: "w:0:2:m" }, toast: (t) => worte.push(t) });
    expect(r).toMatchObject({ ok: true, wartet: true });
    expect(worte).toEqual(["✓ Check-in gespeichert — du bist vor Ort", "Kein Netz — wird automatisch gesendet, sobald Netz da ist."]);
  });
});
