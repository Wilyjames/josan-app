// ============================================================
//  LAUF 4 · OUTILLAGE · LA PORTÉE NE TRONQUE PLUS EN SILENCE (06.11.2026).
//
//  LA FAUTE (UEBERGABE-KOORDINATOR.md §13.8, point 7). `portee()`
//  (scripts/v10/lauf4/leser-anker.mjs) bornait le parcours de l'arbre de rendu
//  à 500 composants (501 en fait : `size > grenze`), et au-delà elle rendait
//  une portée COUPÉE sans rien dire. Mesuré sur 0da52d588, les six lots du
//  Drehbuch : 7 écrans sur 218 dépassent (menue, ma:heute › menue, mobbar,
//  nav-favoriten, wochenplan-zelle-zusatz, wochenplan-material,
//  stammdaten-kombinationen), tous 501 composants au lieu de 714. Une portée
//  coupée SOUS-COUVRE : elle fait déclarer « absente » une ancre que l'écran
//  rend (lohn-nachweis-azk-korrektur : 9 → 4 en V3, 2 → 1 en K7).
//
//  LE CORRECTIF. Le parcours se termine de lui-même (chaque composant n'est vu
//  qu'une fois) : la borne par défaut tombe. Une borne explicite reste
//  possible, mais elle est EXACTE et la troncature est SIGNALÉE sur le
//  résultat (`tronque`, non énumérable : la portée reste un tableau).
// ============================================================
import { describe, it, expect } from "vitest";
import { leseBaum, portee, schirmWurzeln, schirmKontext } from "../../../scripts/v10/lauf4/leser-anker.mjs";

/** Un arbre fabriqué : un fichier, une chaîne K0 → K1 → … → K(n-1). */
function kette(n) {
  const zeilen = [];
  const defs = [];
  for (let i = 0; i < n; i++) {
    zeilen.push(`function K${i}() {`, i + 1 < n ? `  return <K${i + 1} />;` : "  return null;", "}");
    defs.push({ nom: `K${i}`, von: 3 * i + 1, bis: 3 * i + 3 });
  }
  const dateien = new Map([["src/kette.jsx", { zeilen, defs, imports: new Map(), reexports: new Map(), dir: "src" }]]);
  return { dateien, aufl: () => null };
}

describe("LAUF 4 · portee() ne tronque plus en silence", () => {
  it("① une borne atteinte est SIGNALÉE, avec ce qu'elle a laissé", () => {
    const p = portee(kette(10), [["src/kette.jsx", "K0"]], 3);
    expect(p.tronque, "la portée coupée doit le dire").toBeTruthy();
    expect(p.tronque.grenze).toBe(3);
    expect(p.tronque.composants, "K3 est le premier composant laissé de côté").toBeGreaterThanOrEqual(1);
  });

  it("② la borne est exacte : 3 veut dire 3 composants, pas 4", () => {
    const p = portee(kette(10), [["src/kette.jsx", "K0"]], 3);
    expect(p.map((x) => `${x.von}-${x.bis}`)).toEqual(["1-3", "4-6", "7-9"]);
  });

  it("③ sans troncature, rien n'est signalé et la portée est entière", () => {
    const p = portee(kette(10), [["src/kette.jsx", "K0"]]);
    expect(p).toHaveLength(10);
    expect(p.tronque).toBeUndefined();
    const juste = portee(kette(3), [["src/kette.jsx", "K0"]], 3);
    expect(juste).toHaveLength(3);
    expect(juste.tronque, "atteindre la borne sans rien laisser n'est pas tronquer").toBeUndefined();
  });

  it("④ par défaut, l'arbre réel n'est plus coupé (ma:heute › menue, 714 > 500)", () => {
    const B = leseBaum();
    const w = schirmWurzeln("ma:heute › menue", "mitarbeiter", schirmKontext());
    expect(w.wurzeln.length).toBeGreaterThan(0);
    const p = portee(B, w.wurzeln);
    expect(p.tronque).toBeUndefined();
    expect(p.length, "l'écran rend plus de 500 composants").toBeGreaterThan(501);
    expect(p.length).toBe(portee(B, w.wurzeln, Infinity).length);
  });
});
