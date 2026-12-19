// ============================================================
//  C2-BUEHNE-KERN (I158h) — _buehneKern.js : copie exacte des aides pures de _buehne.jsx, 0 import de l'app, 0 paie.
//  _buehne.jsx n'est PAS importé ici (il atteint la paie) : il est LU comme texte (pas un fichier de paie).
//  Preuve « 0 paie » : ce banc tourne sous scripts/paie-garde.wache.mjs (reprise/c-paie-scripts-1219) ; il vérifie en plus que
//  _buehneKern.js n'importe que node:fs et node:path, donc qu'aucun module de src/ n'est chargé par son import.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it, expect } from "vitest";
import * as KERN from "./_buehneKern.js";

const HIER = path.join(process.cwd(), "src/__tests__/c2-echt-r-serie-1219");
const BUEHNE = fs.readFileSync(path.join(HIER, "_buehne.jsx"), "utf8");
const KERN_SRC = fs.readFileSync(path.join(HIER, "_buehneKern.js"), "utf8");
const zeilen = (t) => t.split("\n");
/** Le bloc d'une déclaration exportée (de `export const X` jusqu'à la ligne qui la ferme par « ; »). */
function block(t, name) {
  const z = zeilen(t);
  const i = z.findIndex((l) => l.startsWith(`export const ${name} =`));
  if (i < 0) return null;
  let j = i;
  while (j < z.length && !z[j].trimEnd().endsWith(";")) j += 1;
  return z.slice(i, j + 1).join("\n");
}

describe("_buehneKern.js · copie exacte de _buehne.jsx", () => {
  for (const name of ["ECHT", "KOPIE_SPUR", "text", "kopieMarken"]) {
    it(`${name} : même texte, octet pour octet, que _buehne.jsx`, () => {
      const a = block(BUEHNE, name), b = block(KERN_SRC, name);
      expect(a, `${name} dans _buehne.jsx`).toBeTruthy();
      expect(b).toBe(a);
    });
  }
  it("les valeurs exportées se comportent comme écrites (texte HTML, marques)", () => {
    expect(KERN.text("<p>a&nbsp;<b>b</b></p><style>x{}</style> &amp; &quot;c&quot;")).toBe("a b & \"c\"");
    expect(KERN.kopieMarken('<div data-v2-kopie="">Baustelle A</div>')).toEqual(["data-v2-kopie", "Baustelle A"]);
    expect(KERN.kopieMarken("<div>echt</div>")).toEqual([]);
    expect(KERN.ECHT).toBe("concept:v2_echte_daten_1217");
  });
});

describe("_buehneKern.js · aucun import de l'app", () => {
  it("imports : node:fs et node:path seulement (aucun chemin relatif, aucun paquet)", () => {
    const imp = [...KERN_SRC.matchAll(/(?:^|\n)\s*(?:import|export)[^"'\n;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)].map((m) => m[1] || m[2]);
    expect(imp.sort()).toEqual(["node:fs", "node:path"]);
  });
  it("le seul fichier lu est components/FaulerBildschirm.jsx (pas la paie)", () => {
    const gelesen = [...KERN_SRC.matchAll(/"(src\/[^"]+)"/g)].map((m) => m[1]);
    expect(gelesen).toEqual(["src/components/FaulerBildschirm.jsx"]);
  });
});

describe("a61AusText · porte A61 lue sur le texte", () => {
  it("sur le dépôt : faul exporté et déposé dans la porte → « function » (même verdict que _buehne.jsx A61)", () => {
    const { A61, faulImTor } = KERN.a61AusText();
    expect(A61.faul).toBe("function");
    expect(faulImTor()).toBe("function");
  });
  it("contre-épreuve : un FaulerBildschirm sans faul ni dépôt → « fehlt » (le contrôle sait rougir)", () => {
    const w = fs.mkdtempSync(path.join(os.tmpdir(), "buehne-kern-"));
    fs.mkdirSync(path.join(w, "src/components"), { recursive: true });
    fs.writeFileSync(path.join(w, "src/components/FaulerBildschirm.jsx"), "export function andere() {}\n");
    const { A61, faulImTor } = KERN.a61AusText(w);
    expect(A61.faul).toBe("fehlt");
    expect(faulImTor()).toBe("fehlt");
    fs.rmSync(w, { recursive: true, force: true });
  });
});
