// M3 10.12 — planung:audit_fix_1208 an : le rendu du Wochenplan plantait
// (ReferenceError « … before initialization ») car `monatZuUngelesen` était lu
// à la déclaration de planLeseFehler, 60 lignes AVANT son useState.
// Ce banc garde l'ordre : déclaration d'abord, lecture ensuite — pour chaque
// lecture gardée par auditFix1208An() d'un état local du même composant.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const src = readFileSync(fileURLToPath(new URL("../App.jsx", import.meta.url)), "utf8");
const zeilen = src.split("\n");
const zeileVon = (i) => src.slice(0, i).split("\n").length;

describe("planung:audit_fix_1208 — pas de lecture avant déclaration", () => {
  it("monatZuUngelesen est déclaré avant d'être lu", () => {
    const decl = src.indexOf("const[monatZuUngelesen,setMonatZuUngelesen]=useState(");
    expect(decl).toBeGreaterThan(0);
    const lese = [...src.matchAll(/auditFix1208An\(\)&&monatZuUngelesen\)/g)].map((m) => m.index);
    expect(lese.length).toBe(1);
    for (const i of lese) expect(i).toBeGreaterThan(decl);
  });
  it("planLeseFehler est déclaré avant le push Monatsabschluss", () => {
    const decl = src.indexOf("const planLeseFehler=");
    const push = src.indexOf('planLeseFehler.push("Monatsabschluss")');
    expect(decl).toBeGreaterThan(0);
    expect(push).toBeGreaterThan(decl);
  });
  it("chaque useState lu sous auditFix1208An() est déclaré plus haut", () => {
    const decls = new Map();
    for (const m of src.matchAll(/const\[(\w+),set\w+\]=useState\(/g)) if (!decls.has(m[1])) decls.set(m[1], m.index);
    const fautes = [];
    for (const m of src.matchAll(/auditFix1208An\(\)&&(\w+)/g)) {
      const d = decls.get(m[1]);
      if (d != null && d > m.index && zeileVon(d) - zeileVon(m.index) < 400) fautes.push(m[1] + " @" + zeileVon(m.index));
    }
    expect(fautes).toEqual([]);
    expect(zeilen.length).toBeGreaterThan(1000);
  });
});
