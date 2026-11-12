// ============================================================
//  L-REFUS-7 · E03 (12.11.2026) — une fiche NEUVE (pas d'ancien nom) qui
//  reçoit le nom d'un collègue : `umbenennenPlan` rendait `{ nichts: true }`
//  sans avertissement. L'écran avertit sur `geteilt` (App.jsx, toast « der
//  Name wird von mehreren Personen getragen ») : le plan doit le dire.
//   E1  fiche neuve, nom d'un collègue → geteilt, avec la fiche collègue ;
//   E2  la casse et les espaces ne cachent pas le collègue ;
//   E3  contre-preuves : nom libre → { nichts: true } seul ; même nom sur la
//       même fiche (casse) sans collègue → { nichts: true } seul ;
//   E4  rien n'est écrit : pas de carte, pas de semaine rendue.
// ============================================================
import { describe, it, expect } from "vitest";
import { umbenennenPlan } from "../../lib/bugs947/umbenennen.js";

const MA = () => [{ id: "m1", name: "Kollege Eins" }, { id: "m2", name: "Kollege Zwei" }, { id: "neu", name: "" }];

describe("E1 · fiche neuve au nom d'un collègue", () => {
  it("geteilt, et le collègue est nommé", () => {
    const p = umbenennenPlan({ mitarbeiter: MA(), weeks: [], id: "neu", alt: "", neu: "Kollege Eins" });
    expect(p.geteilt).toBe(true);
    expect(p.namensgleich).toEqual([{ id: "m1", name: "Kollege Eins" }]);
  });
});

describe("E2 · casse et espaces", () => {
  it("« kollege  zwei » trouve Kollege Zwei", () => {
    const p = umbenennenPlan({ mitarbeiter: MA(), weeks: [], id: "neu", alt: "", neu: "  kollege  zwei " });
    expect(p.geteilt).toBe(true);
    expect(p.namensgleich.map((x) => x.id)).toEqual(["m2"]);
  });
});

describe("E3 · contre-preuves", () => {
  it("nom libre → rien à dire", () => {
    expect(umbenennenPlan({ mitarbeiter: MA(), weeks: [], id: "neu", alt: "", neu: "Ganz Neu" })).toEqual({ nichts: true });
  });
  it("casse changée sur sa propre fiche, sans collègue → rien à dire", () => {
    expect(umbenennenPlan({ mitarbeiter: MA(), weeks: [], id: "m1", alt: "Kollege Eins", neu: "kollege eins" })).toEqual({ nichts: true });
  });
});

describe("E4 · rien n'est écrit", () => {
  it("pas de carte ni de semaine dans le plan rendu", () => {
    const p = umbenennenPlan({ mitarbeiter: MA(), weeks: [{ tag: "09.11-15.11.26", blocks: [] }], conf: { x: 1 }, id: "neu", alt: "", neu: "Kollege Eins" });
    expect(p.nichts).toBe(true);
    expect(p.wochen).toBeUndefined();
    expect(p.conf).toBeUndefined();
  });
});
