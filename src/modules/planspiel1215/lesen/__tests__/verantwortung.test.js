// ============================================================
//  ABL 16.12 — banc du lecteur « verantwortung » (contrat des lecteurs : lesenVerantwortung(quellen, { profil, heute })).
//  Le détail (droit vérifié, suppléant, signaux) est dans ablaeufe-v2-1216.test.js ⑥. En TZ=UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect } from "vitest";
import KAT from "../ablaeufeV2_1216.gen.json";
import { lesenVerantwortung } from "../verantwortung.js";

describe("lesenVerantwortung", () => {
  it("sans Träger lus : nicht gemessen, jamais 0 ; aucun id en sortie", () => {
    const r = lesenVerantwortung({ katalog: KAT }, { profil: null, heute: "2026-12-16" });
    expect(r.stand.ok).toBe(null);
    expect(r.nichtGemessen.map((x) => x.id)).toContain("traeger");
    expect(r.eintraege.every((x) => !("kontoIds" in x))).toBe(true);
  });
  it("un profil : seulement ses Schritte, comptés", () => {
    const r = lesenVerantwortung({ katalog: KAT, traeger: { profile: [{ profil: "kraftstoff", konten: ["k-1"] }] }, regler: { matrix: [] } }, { profil: "kraftstoff", heute: "2026-12-16" });
    expect(r.stand.meine).toBeGreaterThan(0);
    expect(r.eintraege.every((x) => x.profil === "kraftstoff" && x.konten === 1 && x.stand === "ok")).toBe(true);
  });
  it("sans catalogue : vide, sans erreur", () => {
    expect(lesenVerantwortung({}, {}).eintraege).toEqual([]);
  });
});
