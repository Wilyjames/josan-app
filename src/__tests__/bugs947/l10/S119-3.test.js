// ============================================================
//  BUGS-947 / L10 · S119-3 — « ANWESEND, ABER NICHT EINGEPLANT » NE POUVAIT
//  JAMAIS SE DECLENCHER.
//
//  Le fait : le board passait le MEME tableau `personen` des deux cotes de
//  `widersprueche` — `plan: { personen }` et `ist: { ..., personen }`. La
//  seconde contradiction compare les noms du reel a ceux du plan : avec une
//  liste comparee a elle-meme, elle est toujours vide. Un remplacant qui
//  travaille sans etre au Kasten ne se signalait donc nulle part. Le plan se
//  relit du Kasten, par `effektiveZelle`, comme la section des differences.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { widersprueche } from "../../../modules/durchfuehrung/differenz.js";
import { effektiveZelle } from "../../../lib/woche.js";

const BOARD_SRC = readFileSync(
  new URL("../../../modules/durchfuehrung/components/DurchfuehrungBoard.jsx", import.meta.url), "utf8");

// Le Kasten prevoit A. Le reel porte A et un remplacant qui n'y est pas.
const KASTEN_PERS = [
  { perDay: [null, { gemeldet: "Muster Person A" }, null, null, null, null, null] },
];
const REAL = [
  { name: "Muster Person A", anwesend: true },
  { name: "Ersatz Person Z", anwesend: true },
];

const planAusKasten = (tag) => KASTEN_PERS
  .map((pp) => (pp.perDay || [])[tag])
  .map((pd) => effektiveZelle(pd).name)
  .filter(Boolean)
  .map((name) => ({ name, anwesend: true }));

describe("S119-3 · le plan vient du Kasten, pas du reel", () => {
  it("la meme liste des deux cotes : aucune contradiction possible (l'ancien etat)", () => {
    const w = widersprueche({ plan: { personen: REAL },
      ist: { von: "07:00", bis: "15:00", nachtschicht: true, personen: REAL }, status: "" });
    expect(w.filter((x) => x.typ === "nicht_geplant")).toEqual([]);
  });

  it("le plan relu du Kasten nomme le remplacant non planifie", () => {
    const w = widersprueche({ plan: { personen: planAusKasten(1) },
      ist: { von: "07:00", bis: "15:00", nachtschicht: true, personen: REAL }, status: "" });
    const nicht = w.filter((x) => x.typ === "nicht_geplant");
    expect(nicht).toHaveLength(1);
    expect(nicht[0].wer).toBe("Ersatz Person Z");
    expect(nicht[0].text).toContain("nicht eingeplant");
  });

  it("une equipe conforme au Kasten ne signale rien", () => {
    const w = widersprueche({ plan: { personen: planAusKasten(1) },
      ist: { von: "07:00", bis: "15:00", nachtschicht: true,
        personen: [{ name: "Muster Person A", anwesend: true }] }, status: "" });
    expect(w).toEqual([]);
  });

  it("`abgerechnet als` l'emporte, comme partout ailleurs dans la maison", () => {
    const kasten = [{ perDay: [null, { gemeldet: "Muster Person A", abgerechnet: "Ersatz Person Z" }] }];
    const plan = kasten.map((pp) => (pp.perDay || [])[1])
      .map((pd) => effektiveZelle(pd).name).filter(Boolean)
      .map((name) => ({ name, anwesend: true }));
    expect(plan).toEqual([{ name: "Ersatz Person Z", anwesend: true }]);
    const w = widersprueche({ plan: { personen: plan },
      ist: { von: "07:00", bis: "15:00", nachtschicht: true,
        personen: [{ name: "Ersatz Person Z", anwesend: true }] }, status: "" });
    expect(w.filter((x) => x.typ === "nicht_geplant")).toEqual([]);
  });

  it("le board construit son plan depuis le Kasten", () => {
    expect(BOARD_SRC).toContain("const geplanteNamen = (blk && blk.pers ? blk.pers : [])");
    expect(BOARD_SRC).toContain("widersprueche({ plan: { personen: geplanteNamen },");
    expect(BOARD_SRC).not.toContain("widersprueche({ plan: { personen },");
  });
});
