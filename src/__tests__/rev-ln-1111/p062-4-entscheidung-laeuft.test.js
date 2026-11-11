// REV-LN 1111 · P062-4 (parcours 062, part de l'écran LN) — une décision LN en
// cours se voit, ne se relance pas au double tap, et hors ligne se DIT tout de
// suite. La lenteur des lectures rejouées hors ligne (src/supabase.js) est
// hors de ce domaine : décrite au rapport (Revue 50 lib).
import { describe, it, expect, vi } from "vitest";
import { entscheidungMitLauf, istOffline, LN_OFFLINE_HINWEIS } from "../../modules/ln/entscheidungLauf.js";

const etat = () => { let v = null; const set = (f) => { v = typeof f === "function" ? f(v) : f; }; return { get: () => v, set, ref: { current: null } }; };

describe("P062-4 · « läuft » sur les boutons de décision LN", () => {
  it("pendant l'écriture la carte est marquée, après elle ne l'est plus", async () => {
    const s = etat(); let fin; const p = new Promise((r) => { fin = r; });
    const lauf = entscheidungMitLauf({ key: "k1", laeuft: s.ref, setLaeuft: s.set, fn: () => p, offline: false });
    expect(s.get()).toBe("k1");
    fin("ok");
    expect(await lauf).toBe("ok");
    expect(s.get()).toBeNull();
  });
  it("un second tap pendant l'écriture n'écrit pas une seconde fois", async () => {
    const s = etat(); let fin; const fn = vi.fn(() => new Promise((r) => { fin = r; }));
    const a = entscheidungMitLauf({ key: "k1", laeuft: s.ref, setLaeuft: s.set, fn, offline: false });
    const b = await entscheidungMitLauf({ key: "k1", laeuft: s.ref, setLaeuft: s.set, fn, offline: false });
    expect(b).toBeUndefined();
    fin(1); await a;
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it("hors ligne : le toast le dit AVANT l'attente", async () => {
    const s = etat(); const toast = vi.fn(); let fin;
    const a = entscheidungMitLauf({ key: "k1", laeuft: s.ref, setLaeuft: s.set, fn: () => new Promise((r) => { fin = r; }), toast, offline: true });
    expect(toast).toHaveBeenCalledWith(LN_OFFLINE_HINWEIS, "warn");
    fin(); await a;
  });
  it("une porte qui jette libère la carte (le refus se dit, la marque tombe)", async () => {
    const s = etat();
    await expect(entscheidungMitLauf({ key: "k1", laeuft: s.ref, setLaeuft: s.set, fn: async () => { throw new Error("Inzwischen entschieden"); }, offline: false })).rejects.toThrow(/Inzwischen/);
    expect(s.get()).toBeNull(); expect(s.ref.current).toBeNull();
  });
  it("istOffline lit navigator.onLine === false seulement", () => {
    expect(istOffline({ onLine: false })).toBe(true);
    expect(istOffline({ onLine: true })).toBe(false);
    expect(istOffline(null)).toBe(false);
  });
});
