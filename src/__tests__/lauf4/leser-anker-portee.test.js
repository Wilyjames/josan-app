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
//  rend (§13.8 : « 9 → 4 en V3, 2 → 1 en K7 », unité non nommée là-bas).
//
//  LE CORRECTIF. Le parcours se termine de lui-même (chaque composant n'est vu
//  qu'une fois) : la borne est RETIRÉE. Le tour 1 la gardait en option avec un
//  signal `tronque` ; aucun appelant ne passait de borne ni ne lisait le
//  signal (relecture, m-1) : borne et signal sont partis ensemble.
//  Unités (m-2) : 7 écrans sur 218 coupés à 501 COMPOSANTS au lieu de 714 ;
//  lohn-nachweis-azk-korrektur en PAIRES (nom, écran) V3 27 → 38, K7 5 → 6.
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

describe("LAUF 4 · portee() ne tronque plus", () => {
  it("① une chaîne de 600 composants est parcourue ENTIÈRE (l'ancienne borne coupait à 501)", () => {
    const p = portee(kette(600), [["src/kette.jsx", "K0"]]);
    expect(p).toHaveLength(600);
    expect(p[599]).toEqual({ datei: "src/kette.jsx", von: 1798, bis: 1800 });
  });

  it("② aucune borne n'est acceptée : un troisième argument ne coupe rien", () => {
    expect(portee.length, "portee(baum, wurzeln)").toBe(2);
    expect(portee(kette(10), [["src/kette.jsx", "K0"]], 3)).toHaveLength(10);
  });

  it("③ plus de signal mort : le résultat est un tableau nu", () => {
    const p = portee(kette(10), [["src/kette.jsx", "K0"]]);
    expect(Object.getOwnPropertyNames(p).filter((n) => !/^\d+$/.test(n))).toEqual(["length"]);
  });

  it("④ l'arbre réel n'est plus coupé (ma:heute › menue, 714 composants > 501)", () => {
    const B = leseBaum();
    const w = schirmWurzeln("ma:heute › menue", "mitarbeiter", schirmKontext());
    expect(w.wurzeln.length).toBeGreaterThan(0);
    expect(portee(B, w.wurzeln).length).toBeGreaterThan(501);
  });
});
