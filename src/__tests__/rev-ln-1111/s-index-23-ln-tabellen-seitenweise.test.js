// REV-LN 1111 · S-INDEX-23 (M2.s-index, basse) — `listeAusTabellen` lisait `leistungsnachweise` d'un
// seul select, sans ordre ni plage : PostgREST coupe à 1000 lignes SANS erreur, la 1001e disparaissait
// de l'écran LN. Ici la fausse base coupe comme PostgREST ; le lecteur doit tout rendre, page par page,
// sur un ordre stable (id).
import { describe, it, expect, vi } from "vitest";

const N = 2345;
const ZEILEN = Array.from({ length: N }, (_, i) => ({
  id: String(i).padStart(8, "0"), status: "eingereicht", eingereicht_am: null,
  v2kv: { st: "hochgeladen", n: i }, source_key: `ln:${i}`,
  schichten: { source_key: `plan:01.09-07.09.26:b${i}:t0` },
}));
const aufrufe = [];

vi.mock("../../supabase.js", () => ({
  supabase: {
    from() {
      const q = { ord: null, von: 0, bis: 999 };
      const api = {
        select() { return api; },
        order(f) { q.ord = f; return api; },
        range(a, b) { q.von = a; q.bis = Math.min(b, a + 999); return api; },
        then(res) {
          aufrufe.push({ ...q });
          const z = q.ord ? [...ZEILEN].sort((x, y) => (x[q.ord] < y[q.ord] ? -1 : 1)) : ZEILEN;
          return Promise.resolve({ data: z.slice(q.von, q.bis + 1), error: null }).then(res);
        },
      };
      return api;
    },
  },
}));

describe("S-INDEX-23 — la lecture « tables » ne perd pas la 1001e ligne", () => {
  it("rend toutes les lignes, page par page, sur un ordre stable", async () => {
    const { listeAusTabellen } = await import("../../modules/ln/repository.js");
    const out = await listeAusTabellen();
    expect(Object.keys(out).length).toBe(N);
    expect(out[`01.09-07.09.26|${N - 1}|0`].n).toBe(N - 1);
    expect(aufrufe.length).toBe(3);
    for (const a of aufrufe) expect(a.ord).toBe("id");
  });
});
