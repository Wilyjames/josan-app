// ============================================================
//  c-stat 03 (11.11.2026) — S-INDEX-15 (M2.s-index) : À L'ÉCRAN WIRTSCHAFT,
//  « QUELS MOIS DES BEFUNDE SONT CLOS ? » RELISAIT LA MÊME CLÉ UNE FOIS PAR MOIS.
//
//  `Wirtschaft.jsx` (⑧ les Befunde) appelait `abschlussRepository.istGeschlossen(m)`
//  pour chaque mois affiché, en série. Chaque appel relit `state:abschluss`
//  ENTIER (abschluss/repository.js, `fuerMonat` → `sGet`) : douze mois de
//  Befunde, douze allers-retours pour la même ligne.
//  Désormais une seule lecture (`list()`), puis les statuts en mémoire — la
//  même règle que `istGeschlossen` (status « geschlossen », clé du mois sans
//  espaces). Une lecture en échec : tous ouverts, comme avant (« Inconnu = ouvert »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { befundMonateZu } from "../befundRueckwege.js";

const repo = (S, fehler = null) => {
  const n = { list: 0, ist: 0, fuer: 0 };
  return { n, list: async () => { n.list++; if (fehler) throw fehler; return S; },
    istGeschlossen: async () => { n.ist++; throw new Error("ne doit plus être appelé"); },
    fuerMonat: async () => { n.fuer++; throw new Error("ne doit plus être appelé"); } };
};

describe("c-stat 03 · les mois clos des Befunde en une lecture", () => {
  it("① douze mois : une seule lecture de state:abschluss, aucun istGeschlossen", async () => {
    const monate = Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, "0")}`);
    const r = repo({ "2026-03": { status: "geschlossen" }, "2026-04": { status: "offen" }, "2026-09": { status: "geschlossen" } });
    const zu = await befundMonateZu(monate, r);
    expect(r.n).toEqual({ list: 1, ist: 0, fuer: 0 });
    expect(Object.keys(zu)).toEqual(monate);
    expect(Object.entries(zu).filter(([, v]) => v).map(([k]) => k)).toEqual(["2026-03", "2026-09"]);
  });
  it("② même règle que istGeschlossen : seul « geschlossen » est clos ; clé entourée d'espaces = le même mois (mod-abschluss F3)", async () => {
    const zu = await befundMonateZu(["2026-05", "2026-06", "2026-07"], repo({ " 2026-05 ": { status: "geschlossen" }, "2026-06": { status: "in_pruefung" }, "2026-07": null }));
    expect(zu).toEqual({ "2026-05": true, "2026-06": false, "2026-07": false });
  });
  it("③ lecture en échec ou magasin vide : tous ouverts (« Inconnu = ouvert »), jamais une exception", async () => {
    expect(await befundMonateZu(["2026-01", "2026-02"], repo(null, new Error("offline")))).toEqual({ "2026-01": false, "2026-02": false });
    expect(await befundMonateZu(["2026-01"], repo(null))).toEqual({ "2026-01": false });
    expect(await befundMonateZu([], repo({}))).toEqual({});
  });
  it("④ l'écran passe par elle : plus d'istGeschlossen en boucle dans Wirtschaft.jsx", () => {
    const src = readFileSync(new URL("../components/Wirtschaft.jsx", import.meta.url), "utf8");
    expect(src).not.toMatch(/for\s*\(const m of befundMonate\)[^\n]*istGeschlossen/);
    expect(src).toMatch(/befundMonateZu\(befundMonate, abschlussRepository\)/);
  });
});
