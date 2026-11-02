// ============================================================
//  R33 · FUHRPARK — DER TÜV-WÄCHTER RÄUMTE VOR DEM LESEN AB.
//
//  `useFuhrpark()` liefert, solange `uebersicht()` noch lädt oder gescheitert
//  ist, `fahrzeuge: []` (Ersatzobjekt im Hook) — nie `undefined`. Der Garde
//  `if (!fp.fahrzeuge) return;` im FuhrparkWaechter griff deshalb NIE : der
//  Wächter lief mit einer leeren Flotte, sein Soll war leer, und
//  `raeumeAuf({ praefix: "fz-tuev:", sollIds: [] })` zog JEDE TÜV-Glocke von
//  Fuhrpark und Geschäftsführung zurück — bei jedem App-Start, und bei einem
//  Lesefehler (offline, Server) endgültig.
//
//  Der Banc spielt den ECHTEN Hook im Ladezustand (useQuery ohne Daten) und
//  den ECHTEN Wächter ; React wird auf seine Effekte reduziert, weil die
//  Maison ihre Bänke ohne DOM laufen lässt.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const zustand = vi.hoisted(() => ({ query: null, raeumeAuf: null, sendeAlle: null }));

vi.mock("react", () => ({
  useEffect: (f) => { f(); },
  useMemo: (f) => f(),
  useRef: (v) => ({ current: v }),
  useState: (i) => [typeof i === "function" ? i() : i, () => {}],
}));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => zustand.query }));
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    raeumeAuf: (...a) => zustand.raeumeAuf(...a),
    sendeAlle: (...a) => zustand.sendeAlle(...a),
  },
}));

const warte = () => new Promise((r) => setTimeout(r, 0));

describe("R33 — der TÜV-Wächter räumt nur eine GELESENE Flotte auf", () => {
  beforeEach(() => {
    zustand.raeumeAuf = vi.fn(async () => {});
    zustand.sendeAlle = vi.fn(async () => {});
  });

  it("der Hook sagt, ob gelesen ist", async () => {
    const { useFuhrpark } = await import("../hooks.js");
    zustand.query = { data: undefined, isLoading: true, isSuccess: false };
    expect(useFuhrpark().geladen).toBe(false);
    zustand.query = { data: undefined, isLoading: false, isSuccess: false, isError: true };
    expect(useFuhrpark().geladen).toBe(false);
    zustand.query = { data: { fahrzeuge: [] }, isLoading: false, isSuccess: true };
    expect(useFuhrpark().geladen).toBe(true);
  });

  it("während des Ladens wird KEINE Glocke zurückgezogen", async () => {
    const { default: FuhrparkWaechter } = await import("../components/FuhrparkWaechter.jsx");
    zustand.query = { data: undefined, isLoading: true, isSuccess: false };
    FuhrparkWaechter();
    await warte(); await warte();
    expect(zustand.raeumeAuf).not.toHaveBeenCalled();
  });

  it("nach einem Lesefehler wird KEINE Glocke zurückgezogen", async () => {
    const { default: FuhrparkWaechter } = await import("../components/FuhrparkWaechter.jsx");
    zustand.query = { data: undefined, isLoading: false, isSuccess: false, isError: true };
    FuhrparkWaechter();
    await warte(); await warte();
    expect(zustand.raeumeAuf).not.toHaveBeenCalled();
  });

  it("eine GELESENE leere Flotte räumt weiterhin auf (S136-8 bleibt)", async () => {
    const { default: FuhrparkWaechter } = await import("../components/FuhrparkWaechter.jsx");
    zustand.query = { data: { fahrzeuge: [], zuordnungen: [] }, isLoading: false, isSuccess: true };
    FuhrparkWaechter();
    await warte(); await warte();
    expect(zustand.raeumeAuf).toHaveBeenCalledTimes(1);
    expect(zustand.raeumeAuf.mock.calls[0][0]).toMatchObject({ praefix: "fz-tuev:", sollIds: [] });
  });
});
