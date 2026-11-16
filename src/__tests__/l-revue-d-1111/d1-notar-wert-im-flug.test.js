// ============================================================
//  l-revue-d — D-1 (part schreibfile.js ; garde de planung.js posée par A.l-f19,
//  a/l-f19-1111 @430cf931db). Au DERNIER SOUFFLE, le notaire ne déposait que
//  les valeurs EN ATTENTE : une valeur déjà EN VOL (retirée de `wartend` avant
//  l'écriture réseau, p. ex. pendant la relecture de writeWeekZusammengefuehrt)
//  n'était déposée nulle part — page fermée = cellule perdue (famille S10).
//  Maintenant le notaire la dépose aussi ; c'est la garde de vormerkenWeek
//  (A.l-f19) qui s'abstient si sSet a déjà déposé la semaine fusionnée.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { schreibFile } from "../../lib/schreibfile.js";

afterEach(() => { vi.useRealTimers(); });

describe("D-1 · le notaire du dernier souffle couvre la valeur en vol", () => {
  it("valeur en vol (réseau pendant) : déposée au dernier souffle", async () => {
    vi.useFakeTimers();
    const vormerken = vi.fn();
    const f = schreibFile({ schreiben: () => new Promise(() => {}), verzoegerung: 400, vormerken });
    f.plane("plan:week:x", { a: 1 });
    await vi.advanceTimersByTimeAsync(400);          // l'écriture part et reste en vol
    expect(f.hatOffene("plan:week:x")).toBe(false);
    f.spuelen(null, { letzterAtem: true });           // synchrone jusqu'au premier await
    expect(vormerken).toHaveBeenCalledWith("plan:week:x", { a: 1 });
  });
  it("valeur en vol ET frappe plus neuve en attente : la plus neuve seule est déposée", async () => {
    vi.useFakeTimers();
    const vormerken = vi.fn();
    const f = schreibFile({ schreiben: () => new Promise(() => {}), verzoegerung: 400, vormerken });
    f.plane("k", 1);
    await vi.advanceTimersByTimeAsync(400);
    f.plane("k", 2);
    f.spuelen(null, { letzterAtem: true });
    expect(vormerken.mock.calls).toEqual([["k", 2]]);
  });
  it("TÉMOIN : écriture finie → rien à déposer", async () => {
    vi.useFakeTimers();
    const vormerken = vi.fn();
    const f = schreibFile({ schreiben: async () => {}, verzoegerung: 400, vormerken });
    f.plane("k", 1);
    await vi.advanceTimersByTimeAsync(400);
    await f.spuelen(null, { letzterAtem: true });
    expect(vormerken).not.toHaveBeenCalled();
  });
  it("TÉMOIN : clé nommée — le notaire ne touche que cette clé", async () => {
    vi.useFakeTimers();
    const vormerken = vi.fn();
    const f = schreibFile({ schreiben: () => new Promise(() => {}), verzoegerung: 400, vormerken });
    f.plane("a", 1); f.plane("b", 2);
    await vi.advanceTimersByTimeAsync(400);
    f.spuelen("a", { letzterAtem: true });
    expect(vormerken.mock.calls).toEqual([["a", 1]]);
  });
});
