// ============================================================
//  AUDIT 05.11.2026 · LOT E2 · AUD-D11-410 (côté Verbrauch) — « Meine Woche »
//  lisait les semaines du plan UNE PAR UNE, de la plus ancienne à la plus
//  récente (les étiquettes « 02.11-08.11.26 » échappaient au tri `nachKw`),
//  jusqu'à trouver celle d'aujourd'hui : 13 semaines au plan = 13 lectures
//  (plan_woche_lesen ×13 mesuré sur staging). Mesure ici : lectures de
//  semaine pour 13 semaines au plan, aujourd'hui dans la dernière : 13 → 1.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const erfasst = [];
vi.mock("@tanstack/react-query", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt, useQuery: (opts) => { erfasst.push(opts); return { data: undefined, isLoading: true, isSuccess: false, error: null }; } };
});
const gelesen = [];
let TAGS = [];
vi.mock("../../data/repositories/planung.js", () => ({
  planungRepository: {
    listWeeks: async () => TAGS,
    readWeek: async (tag) => { gelesen.push(tag); return { tag, monday: tag.__montag || null, blocks: [] }; },
  },
}));
vi.mock("../../modules/kraftstoff/hooks.js", () => ({
  useKraftstoff: () => ({ laedt: true, anfragen: [] }),
  useVerbrauchsWochen: () => ({ wochen: null, laedt: true, fehler: null }),
}));
vi.mock("../../modules/kraftstoff/verbrauchSchaetzung.js", async (importOriginal) => {
  const echt = await importOriginal();
  // la semaine « contient aujourd'hui » quand son étiquette est celle du jour
  return { ...echt, wochenTage: (w) => (w && w.tag === HEUTE_TAG ? [HEUTE] : []) };
});
vi.mock("../../lib/dates.js", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt, heuteIso: () => HEUTE };
});

const HEUTE = "2026-11-05";
const HEUTE_TAG = "02.11-08.11.26";
const { weekTagFor } = await import("../../lib/dates.js");
const { default: VerbrauchMeineWoche } = await import("../../modules/kraftstoff/components/VerbrauchMeineWoche.jsx");
const { heuteZuerst } = await import("../../modules/kraftstoff/meineWocheReihenfolge.js");

beforeEach(() => {
  erfasst.length = 0; gelesen.length = 0;
  // 13 semaines au plan, dans l'ordre de plan:index (la plus ancienne d'abord)
  TAGS = [];
  for (let i = 12; i >= 0; i--) { const d = new Date(2026, 10, 2); d.setDate(d.getDate() - 7 * i); TAGS.push(weekTagFor(d)); }
});

describe("AUD-D11-410 · Meine Woche : une lecture pour la semaine du jour", () => {
  it("13 semaines au plan, aujourd'hui dans la dernière : UNE seule lecture de semaine", async () => {
    expect(TAGS[12]).toBe(HEUTE_TAG);
    renderToStaticMarkup(<VerbrauchMeineWoche me={{ id: "ma-1", name: "AUDIT-E2 MA" }} name="AUDIT-E2 MA" />);
    const q = erfasst.find((o) => Array.isArray(o.queryKey) && o.queryKey[1] === "meine-woche");
    expect(q, "la requête de la semaine existe").toBeTruthy();
    const w = await q.queryFn();
    expect(w && w.tag).toBe(HEUTE_TAG);
    expect(gelesen, "une lecture, pas treize").toEqual([HEUTE_TAG]);
  });
  it("le tri : la semaine du jour, puis les datées de la plus récente, puis le reste (ordre gardé)", () => {
    expect(heuteZuerst(["26.10-01.11.26", "bizarre", "09.11-15.11.26", "02.11-08.11.26", "KW41-2026"], HEUTE))
      .toEqual(["02.11-08.11.26", "09.11-15.11.26", "26.10-01.11.26", "bizarre", "KW41-2026"]);
    expect(heuteZuerst([], HEUTE)).toEqual([]);
    expect(heuteZuerst(["29.12-04.01.27"], "2027-01-03")).toEqual(["29.12-04.01.27"]);
  });
  it("aucune semaine ne contient aujourd'hui : toutes restent lues (rien n'est deviné)", async () => {
    TAGS = TAGS.slice(0, 5);
    renderToStaticMarkup(<VerbrauchMeineWoche me={{ id: "ma-1", name: "X" }} name="X" />);
    const q = erfasst.find((o) => Array.isArray(o.queryKey) && o.queryKey[1] === "meine-woche");
    expect(await q.queryFn()).toBe(null);
    expect(gelesen.length).toBe(5);
  });
});
