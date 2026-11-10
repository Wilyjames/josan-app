// ============================================================
//  REVUE 11.11 · notifications — UN GESTE DE LA CLOCHE À LA FOIS, ET UN
//  REFUS DE LA PORTE SE DIT (gesteWache.js, branché dans NotificationBell).
//
//  Avant : `bestaetigen(n.id)` / `ablehnen` / `erinnern` / `markAlleGelesen`
//  partaient sans `await` ni `catch` — une porte qui refusait (droit
//  « meldungen », « Bereits bestätigt », réseau) laissait une promesse
//  rejetée sans écouteur, et l'écran ne disait rien ; et un double tap
//  jouait deux fois le geste (deux Bestätigungen chez l'hôte).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { gesteWache } from "../gesteWache.js";

describe("gesteWache — un geste par cloche tant qu'il court", () => {
  it("double tap : le second appel ne rejoue pas le geste", async () => {
    const wache = gesteWache();
    let fertig;
    const tun = vi.fn(() => new Promise((r) => { fertig = r; }));
    const a = wache("n1", tun);
    const b = wache("n1", tun);
    expect(await b).toBe(false);
    fertig();
    expect(await a).toBe(true);
    expect(tun).toHaveBeenCalledTimes(1);
    // le geste fini, un nouveau geste repasse
    expect(await wache("n1", async () => {})).toBe(true);
  });

  it("deux cloches différentes ne se bloquent pas", async () => {
    const wache = gesteWache();
    let fertig;
    const lent = () => new Promise((r) => { fertig = r; });
    const a = wache("n1", lent);
    expect(await wache("n2", async () => {})).toBe(true);
    fertig(); await a;
  });

  it("un refus de la porte est attrapé ET dit par toast (rouge), plus de rejet sans écouteur", async () => {
    const wache = gesteWache();
    const toast = vi.fn();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const r = await wache("n1", async () => { throw new Error("Bereits bestätigt"); }, toast);
    expect(r).toBe(false);
    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast.mock.calls[0][0]).toContain("Bereits bestätigt");
    expect(toast.mock.calls[0][1]).toBe("err");
    // la clé est libérée après l'échec
    expect(await wache("n1", async () => {}, toast)).toBe(true);
    warn.mockRestore();
  });
});
