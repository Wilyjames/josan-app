// ============================================================
//  GATE SWEEP · DEUX DÉFAUTS DE LECTURE DU SWEEP (15.11.2026, M6.DIAG, gel 41).
//
//  Sur le 41 @1e604d3b43, ERZEUGEN=1 était refusé par la garde « aucune porte
//  ne PERD un contrôle déjà vert » : 332 verts perdus. Bisection depuis
//  f5001e8a38 : aucune garde n'a quitté l'app, l'INSTRUMENT lisait mal.
//
//  D1 · `hilfsObjekte` ne reconnaissait un objet d'aide que si sa ligne
//  d'ouverture finissait par `{`. GF-21 (ee0ba7a072) a posé une méthode sur
//  cette ligne même (`const kv = {   async faktenGesehen(a) {…},`) : l'objet
//  devenait invisible, 26 portes passaient « schreibend false » (222 pertes).
//
//  D2 · `nacktAlle` retirait les CHAÎNES avant les COMMENTAIRES. Deux
//  apostrophes françaises, l'une dans un `/* … */`, l'autre dans le `//` qui
//  suit le code de la même ligne (VW-02, 204891c606) : la paire avalait le
//  `*/`, le reste de la ligne (le `for (…) {`) et les lignes suivantes
//  passaient pour du commentaire, les accolades se décalaient (109 pertes,
//  14 portes).
//
//  ROUGE AVANT (base 1e604d3b43) : ① tombe sur D2, ③ sur D1. ② et ④ étaient
//  verts et gardent ce qui marchait déjà (chaînes, objets d'une ligne).
// ============================================================
import { describe, it, expect } from "vitest";
import { nacktAlle } from "../../scripts/v10/gardes/g8-bildschirm-je-tuer.mjs";
import { hilfsObjekte } from "../../scripts/v10/gardes/gate-sweep.mjs";

describe("Gate Sweep · lecture du code (gel 41)", () => {
  it("① D2 : une apostrophe dans un commentaire de bloc n'ouvre pas de chaîne", () => {
    const z = [
      "  f(lot);   /* au point d'envoi */ for (let i = 0; i < n; i++) { // l'envoi suit",
      "    g(i);",
      "  }",
    ];
    const nz = nacktAlle(z);
    expect(nz[0]).toContain("for (let i = 0; i < n; i++) {");
    expect(nz[1]).toContain("g(i);");
  });

  it("② D2 : une chaîne qui contient /* ou // n'ouvre pas de commentaire, un commentaire qui contient \" non plus", () => {
    const z = [
      'const a = "/* pas un bloc"; const b = 1;',
      "const c = '// pas une fin'; const d = 2; // vraie fin \"",
      'const e = 3; /* un " seul */ const f = `x`;',
    ];
    const nz = nacktAlle(z);
    expect(nz[0]).toBe('const a = ""; const b = 1;');
    expect(nz[1]).toBe("const c = ''; const d = 2; ");
    expect(nz[2]).toBe("const e = 3;  const f = ``;");
  });

  it("③ D1 : un objet d'aide dont la ligne d'ouverture porte déjà une méthode reste visible", () => {
    const text = [
      "const kv = {   async premier(a) { return a; },   /* note */",
      "  async zweiter(b) {",
      "    return b;",
      "  },",
      "};",
    ].join("\n");
    const zeilen = text.split("\n");
    const ob = hilfsObjekte(zeilen, nacktAlle(zeilen));
    expect(ob.has("kv")).toBe(true);
    expect([...ob.get("kv").keys()]).toEqual(["premier", "zweiter"]);
    expect(ob.get("kv").get("zweiter").zeile).toBe(2);
  });

  it("④ D1 : un objet sur une seule ligne sans méthode n'est pas un objet d'aide", () => {
    const zeilen = ["const t = { a, b };", "const u = {", "  x() { return 1; },", "};"];
    const ob = hilfsObjekte(zeilen, nacktAlle(zeilen));
    expect(ob.has("t")).toBe(false);
    expect([...ob.get("u").keys()]).toEqual(["x"]);
  });
});
