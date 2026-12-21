// AUDIT2-1113 · A2-gestes-15 (mineure) — « Wochenplan bestätigen » : un échec PARTIEL relit le magasin.
// La semaine a pu être écrite avant qu'une Schicht « geändert » soit refusée : remettre seulement l'écran
// d'avant le clic remontrait « offen » ce qui est confirmé. Le hook relit donc la semaine (invalidate).
// Même décor que bestaetigung/__tests__/ba10-wochenplan-bestaetigen-optimistisch.test.js.
import { it, expect, vi, beforeEach } from "vitest";

vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, default: R, useRef: (v) => ({ current: v }), useState: (v) => [typeof v === "function" ? v() : v, () => {}],
    useEffect: () => {}, useMemo: (fn) => fn() };
});
const zustand = { daten: undefined };
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: zustand.daten, isLoading: false }) }));
vi.mock("../../../modules/bestaetigung/wochenplanBestaetigen.js", () => ({
  wochenplanListe: () => ({ faellige: [EINSATZ], aktualisiert: [] }),
  wochenplanBestaetigen: async () => { throw new Error("Teilweise abgelehnt"); },
}));
vi.mock("../../../modules/bestaetigung/befehle.js", () => ({ schichtBestaetigen: async () => ({}), wocheBestaetigen: async () => ({}), projektionAus: () => null }));

import { queryClient } from "../../../data/queryClient.js";
import { useBestaetigung } from "../../../modules/bestaetigung/hooks.js";

const WEEK = { tag: "16.11-22.11.26", monday: "2026-11-16", blocks: [] };
const NAME = "MA A";
const EINSATZ = { id: "b0:t0:p0", block: 0, tag: 0, pi: 0, name: NAME, baustelle: "B", von: "07:00", bis: "15:00" };
const QK = ["bestaetigung", WEEK.tag];
let inval;
beforeEach(() => { queryClient.clear(); zustand.daten = undefined; inval = vi.spyOn(queryClient, "invalidateQueries").mockImplementation(() => Promise.resolve()); });

it("A2-gestes-15 · après un refus, la semaine est relue au magasin", async () => {
  const vorher = { conf: {}, conf2: {} };
  zustand.daten = vorher; queryClient.setQueryData(QK, vorher);
  await expect(useBestaetigung(WEEK, NAME).wocheBestaetigen()).rejects.toThrow("Teilweise abgelehnt");
  expect(inval.mock.calls.some(([o]) => o && JSON.stringify(o.queryKey) === JSON.stringify(QK))).toBe(true);
});
