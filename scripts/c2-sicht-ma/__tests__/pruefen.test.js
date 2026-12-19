// C2-SICHT-MA (compte 2, lot interne I26) · banc de scripts/c2-sicht-ma/pruefen.mjs — l'inventaire de la vue Mitarbeiter.
// ① un fichier de paie n'est JAMAIS lu (reconnu par son chemin), et ses imports ne sont jamais suivis ;
// ② la fermeture part des écrans MA, rend la chaîne, et ne traverse jamais App.jsx ;
// ③ gardes, RPC et champs sensibles sont relevés dans le CODE (pas dans les commentaires) ;
// ④ classement « MA-erreichbar » / « lecteur selbst » / « gardé » / « hors MA » et `--check` (probleme) ;
// ⑤ sur le dépôt réel (HEAD) : le terrain MA est atteint, les lecteurs innen sont « lecteur selbst ».
import { describe, it, expect } from "vitest";
import { estPaie, importsDe, aufloesen, erreichbar, kette, analyse, inventar, probleme, markdown, ohneKommentare, GEPRUEFT } from "../pruefen.mjs";

function leserAus(dateien) {
  const gelesen = [];
  return {
    gelesen,
    existe: (rel) => Object.prototype.hasOwnProperty.call(dateien, rel),
    lire: (rel) => { if (estPaie(rel)) throw new Error(`paie lue : ${rel}`); gelesen.push(rel); return dateien[rel] ?? null; },
  };
}

const WELT = {
  "src/ma/MaSchlank.jsx": `import { a } from "../modules/x/a.js";\nconst App = () => import("../legacy/App.jsx");`,
  "src/legacy/App.jsx": `import { buero } from "../modules/x/buero.js";`,
  "src/modules/x/a.js": `import { b } from "./b.js";\nimport { lohn } from "../lohn/lohnRechner.js";\nexport const a = 1;`,
  "src/modules/x/b.js": `// .grund dans un commentaire ne compte pas\nexport const b = (s) => s.grund; rpc("zwilling_x_lesen");`,
  "src/modules/x/buero.js": `export const PROFILE = Object.freeze(["chefin"]);`,
  "src/modules/x/innen.js": `export function lesen(q, { profil = null, selbst = null } = {}) { return darfInnen(1, 2); }`,
  "src/modules/lohn/lohnRechner.js": `SECRET`,
};

describe("C2-SICHT-MA · pruefen.mjs", () => {
  it("① la paie est reconnue par chemin et n'est jamais lue", () => {
    for (const p of ["src/modules/lohn/x.js", "src/lib/woche.js", "src/lib/lohnsaetze.js", "src/x/AbwesenheitenView.jsx", "src/a/vertretungQuelle.js", "src/a/lohnPruefung.js"]) expect(estPaie(p)).toBe(true);
    expect(estPaie("src/modules/v2/ansicht/terrain/V2TerrainMa.jsx")).toBe(false);
    const L = leserAus(WELT);
    const parent = erreichbar(["src/ma/MaSchlank.jsx"], L);
    expect(parent.has("src/modules/lohn/lohnRechner.js")).toBe(true);          // atteint, signalé…
    expect(L.gelesen).not.toContain("src/modules/lohn/lohnRechner.js");        // …mais jamais lu
  });

  it("② fermeture depuis l'app MA, chaîne rendue, App.jsx jamais traversé", () => {
    const L = leserAus(WELT);
    const parent = erreichbar(["src/ma/MaSchlank.jsx"], L);
    expect(kette(parent, "src/modules/x/b.js")).toEqual(["src/ma/MaSchlank.jsx", "src/modules/x/a.js", "src/modules/x/b.js"]);
    expect(parent.has("src/legacy/App.jsx")).toBe(false);
    expect(parent.has("src/modules/x/buero.js")).toBe(false);
    expect(L.gelesen).not.toContain("src/legacy/App.jsx");
    expect(importsDe(`import x from "./a.js";\nconst y = import("./b.jsx");\nimport "./c.css";`)).toEqual(["./a.js", "./b.jsx", "./c.css"]);
    expect(aufloesen("src/m/a.js", "./b", (x) => x === "src/m/b.jsx")).toBe("src/m/b.jsx");
    expect(aufloesen("src/m/a.js", "react", () => true)).toBe(null);
  });

  it("③ gardes, RPC et champs sensibles relevés dans le code seulement", () => {
    expect(ohneKommentare(`a // .grund\n/* .wohnort */ b`)).not.toMatch(/grund|wohnort/);
    expect(analyse(WELT["src/modules/x/b.js"])).toEqual({ garden: [], sensibel: ["motif"], rpcs: ["zwilling_x_lesen"] });
    expect(analyse(`if (role === "mitarbeiter") return null; x.wohnort; y.stundenlohn;`)).toEqual({ garden: ["refusMa"], sensibel: ["ville", "montant"], rpcs: [] });
    expect(analyse(WELT["src/modules/x/innen.js"]).garden).toEqual(["selbst", "darfSehen"]);
    expect(analyse(`const NICHT_BUERO = new Set(["mitarbeiter"]); sichtbarFuer(k, p); nurLesen;`).garden).toEqual(["nichtBuero", "nurLesen", "sichtbarFuer"]);
  });

  it("④ classement et --check", () => {
    const L = leserAus(WELT);
    const inv = inventar({ leser: L, dateien: Object.keys(WELT), wurzeln: ["src/ma/MaSchlank.jsx"] });
    const k = Object.fromEntries(inv.zeilen.map((z) => [z.datei, z.klasse]));
    expect(k).toEqual({
      "src/legacy/App.jsx": "hors MA", "src/ma/MaSchlank.jsx": "MA-erreichbar", "src/modules/x/a.js": "MA-erreichbar",
      "src/modules/x/b.js": "MA-erreichbar", "src/modules/x/buero.js": "gardé", "src/modules/x/innen.js": "lecteur selbst",
      "src/modules/lohn/lohnRechner.js": "paie (non lu)",
    });
    expect(probleme(inv, {}).map((z) => z.datei)).toEqual(["src/modules/x/b.js"]);
    expect(probleme(inv, { "src/modules/x/b.js": "contrôlé" })).toEqual([]);
    expect(markdown(inv)).toContain("| `src/modules/x/b.js` | MA-erreichbar | — | zwilling_x_lesen | motif | MaSchlank.jsx → a.js → b.js |");
    expect(L.gelesen).not.toContain("src/modules/lohn/lohnRechner.js");
  });

  it("⑤ dépôt réel (HEAD) : terrain MA atteint, lecteurs innen « lecteur selbst », chaque GEPRUEFT a sa raison", () => {
    const inv = inventar({ ref: "HEAD", dateien: [
      "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx", "src/modules/planspiel1215/lesen/innen/antraege.js",
      "src/modules/planspiel1215/lesen/innen/wochenplan.js", "src/modules/v2/ansicht/zwilling/echt.js"] });
    const k = Object.fromEntries(inv.zeilen.map((z) => [z.datei, z]));
    expect(k["src/modules/v2/ansicht/terrain/V2TerrainMa.jsx"].klasse).toBe("MA-erreichbar");
    expect(k["src/modules/v2/ansicht/terrain/V2TerrainMa.jsx"].kette[0]).toBe("src/modules/ma-design/MaHeute.jsx");
    expect(k["src/modules/planspiel1215/lesen/innen/antraege.js"].klasse).toBe("lecteur selbst");
    expect(k["src/modules/planspiel1215/lesen/innen/wochenplan.js"].klasse).toBe("lecteur selbst");
    expect(k["src/modules/v2/ansicht/zwilling/echt.js"].garden).toContain("nichtBuero");
    for (const [f, grund] of Object.entries(GEPRUEFT)) { expect(f).toMatch(/^src\//); expect(grund.length).toBeGreaterThan(20); }
  });
});
