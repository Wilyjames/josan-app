// VERT depuis le wagon m2/zero-pr-gf-l-01-1111 (mappeQuellen.js lit les semaines par wochenLesen) ; ROUGE sur la prod 32b @59df7dbdb8 et 32c @145305cc56 (readWeek ×25). Banc profil m2/p-gf-l-1111, assertions inchangées.
// ============================================================
//  PROFILS-1111 · M2.p-gf-l · PR-gf-l-01 (lenteur, N+1).
//  Écran : Qualität › Audit-Mappe (GF / Admin / QM), à l'ouverture.
//  Mesuré (scripts/profils-1111/gf-l-sonde.mjs, candidate du train 30, monde de
//  banc à 25 semaines) : 45 requêtes à l'ouverture, dont 25 × rpc/plan_woche_lesen
//  et 16 lectures KV plan:week:* — deux allers-retours PAR semaine.
//  Cause : src/modules/audit/mappeQuellen.js:217-228 appelle
//  planungRepository.readWeek(tag) pour chaque semaine (par lots de MAPPE_PARALLEL),
//  alors que src/data/repositories/planung.js:1300 `wochenLesen(tags, { basis })`
//  rend exactement la même liste en UNE lecture plan_wochen_lesen + UNE lecture
//  groupée des copies KV (son en-tête le dit, l.1269-1280).
//  Banc sans borne de temps : on COMPTE les lectures par semaine.
//  Rouge aujourd'hui (25 appels à readWeek) ; vert quand la Mappe passe par le
//  lecteur groupé (0 ou 1 appel à readWeek, mêmes semaines, même ordre).
// ============================================================
import { describe, it, expect, vi } from "vitest";

const TAGS = Array.from({ length: 25 }, (_, i) => `KW${String(i + 1).padStart(2, "0")}`);
const einzeln = vi.fn(async (tag) => ({ tag, blocks: [] }));
const gruppe = vi.fn(async (tags) => tags.map((tag) => ({ tag, blocks: [] })));

vi.mock("../../data/repositories/planung.js", () => ({
  planungRepository: { listWeeks: async () => TAGS, readWeek: einzeln, wochenLesen: gruppe },
  wochenLesen: gruppe,
}));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async (k, d) => d }));

const { mappeQuellenLaden } = await import("../../modules/audit/mappeQuellen.js");

describe("PR-gf-l-01 · Audit-Mappe : les semaines en une lecture groupée, pas une par semaine", () => {
  it("25 semaines : au plus 1 lecture « par semaine » (readWeek), mêmes semaines, même ordre", async () => {
    const q = await mappeQuellenLaden();
    expect(q.weeks.map((w) => w.tag)).toEqual(TAGS);
    expect(einzeln.mock.calls.length, `readWeek appelé ${einzeln.mock.calls.length} fois pour ${TAGS.length} semaines (2 requêtes chacune en 'tables')`).toBeLessThanOrEqual(1);
  });
});
