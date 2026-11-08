// ============================================================
//  AUDIT G4b · 04.11.2026 — AUD-D15-009 (S2). La Audit-Mappe s'ouvrait en
//  8,5 s (34 requêtes, staging, profil qm). Cause : mappeQuellenLaden lisait
//  les semaines UNE PAR UNE, puis seulement les quatre magasins. Banc : 30
//  semaines à 50 ms + 4 magasins à 50 ms (latence simulée). Avant : ≥ 1 550 ms
//  (31 × 50 + 50), concurrence 1. Après : ≤ 6 lectures de semaine à la fois,
//  magasins en parallèle, ≈ 300 ms ; même résultat, même ordre.
// ============================================================
import { describe, it, expect, vi } from "vitest";

const LAT = 50;
let offen = 0, maxOffen = 0;
const warte = async (v) => { offen++; maxOffen = Math.max(maxOffen, offen); await new Promise((r) => setTimeout(r, LAT)); offen--; return v; };
const TAGS = Array.from({ length: 30 }, (_, i) => `KW${String(i + 1).padStart(2, "0")}`);

vi.mock("../../data/repositories/planung.js", () => ({
  planungRepository: {
    listWeeks: async () => TAGS,
    readWeek: async (tag) => warte({ tag, blocks: [] }),
  },
}));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => warte(d) }));

const { mappeQuellenLaden } = await import("../../modules/audit/mappeQuellen.js");

describe("AUD-D15-009 · les sources de la Mappe se lisent en parallèle", () => {
  it("30 semaines + 4 magasins : < 600 ms simulés, au plus 6 semaines à la fois, ordre gardé", async () => {
    await mappeQuellenLaden();            // échauffement : les import() dynamiques du chargeur
    maxOffen = 0;
    const t0 = Date.now();
    const q = await mappeQuellenLaden();
    const dauer = Date.now() - t0;
    expect(q.weeks.map((w) => w.tag)).toEqual(TAGS);
    expect(dauer, `ouverture ${dauer} ms (série : ≥ ${31 * LAT + LAT} ms)`).toBeLessThan(600);
    expect(maxOffen).toBeGreaterThan(1);
    // AUD-D15-009 (05.11.2026, lot E2) : un cinquième magasin (state:qualis, la Befähigung) part avec les quatre autres.
    expect(maxOffen).toBeLessThanOrEqual(6 + 5);
  });
});
