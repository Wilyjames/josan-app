// ============================================================
//  REV-DATENCENTER 1111 · parcours 086 P086-1 (part datencenter) — le
//  crochet de la veille se laisse ÉTEINDRE : `{ aktiv: false }` ne lit
//  aucune des trois sources ; sans option, il lit comme avant (GF-Cockpit).
//  La part App.jsx (poser la source `dokumentAuffaelligkeiten` dans la
//  coque avec `aktiv: brauchtQuelle(drole, [...])`) est au lot C : le banc
//  navigateur du parcours ne verdira qu'avec elle.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const welt = vi.hoisted(() => ({ rufe: [], daten: {} }));
vi.mock("react", async (orig) => ({ ...(await orig()), useMemo: (f) => f(), useState: (v) => [v, () => {}], useEffect: () => {} }));   // Z4 23.12 : useSpaeter (clé AUS = useMemo) a aussi un état et un effet
vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: (o) => { welt.rufe.push({ key: o.queryKey.join("/"), enabled: o.enabled }); return { data: o.enabled === false ? undefined : welt.daten[o.queryKey.join("/")] }; },
}));
const { useDokumentAuffaelligkeiten } = await import("../../modules/datencenter/veilleQuelle.js");

beforeEach(() => { welt.rufe = []; welt.daten = {}; });

describe("086 P086-1 · useDokumentAuffaelligkeiten({ aktiv })", () => {
  it("aktiv: false → les trois lectures sont éteintes, le résultat reste « nicht gemessen » (undefined)", () => {
    expect(useDokumentAuffaelligkeiten([], { aktiv: false })).toBe(undefined);
    expect(welt.rufe).toHaveLength(3);
    expect(welt.rufe.every((r) => r.enabled === false)).toBe(true);
  });

  it("sans option (GF-Cockpit) → les trois lectures sont allumées, comme avant", () => {
    useDokumentAuffaelligkeiten([]);
    expect(welt.rufe.map((r) => r.enabled)).toEqual([true, true, true]);
  });

  it("allumé avec des sources lues → une mesure (pas undefined)", () => {
    welt.daten = { "datencenter/quellen": { _stand: { gelesenAm: "x", fehlendeQuellen: [] }, mitarbeiter: [] },
      dokumentregister: [], "dokumentregister/zeiger": [] };
    const r = useDokumentAuffaelligkeiten([], { aktiv: true });
    expect(r).not.toBe(undefined);
  });
});
