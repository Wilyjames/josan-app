// V2 · C2-MODELL (compte 2, 19.12.2026) — clé concept:v2_modell_ebenen_1219 (concept 3.2, 5.1, 5.2) : AUS = app identique à
// l'octet. Aucun fichier de l'app n'importe les nouveaux moteurs ; dossier/index.js et modell/index.js (aktiviert) ne les
// réexportent pas : la sortie de dossier et de modell est la même qu'avant.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_MODELL_EBENEN, v2ModellEbenenAn } from "../schalterEbenen.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
const readdirSync = __ohnePaie;

afterEach(() => schalterLeserSetzen(null));
const SRC = resolve(__dirname, "../../../..");
const NEU = /(modell\/ebenen|fuenfGruende|warumSchema|schalterEbenen)(\.js)?["']/;
const NEU_IN_MODELL = /["']\.\/ebenen(\.js)?["']/;              // un import relatif depuis v2/modell même
function alle(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") alle(p, out); }
    else if (/\.(js|jsx|mjs)$/.test(n) && !/\.test\./.test(n)) out.push(p);
  }
  return out;
}

describe("concept 5.1 · clé AUS", () => {
  it("absente, « aus », « ja » → AUS ; seulement « an » → AN", () => {
    for (const v of [undefined, "aus", "ja", true]) {
      schalterLeserSetzen(() => (v === undefined ? {} : { [V2_MODELL_EBENEN]: v }));
      expect(v2ModellEbenenAn()).toBe(false);
    }
    schalterLeserSetzen(() => ({ [V2_MODELL_EBENEN]: "an" }));
    expect(v2ModellEbenenAn()).toBe(true);
  });
  it("aucun fichier de l'app n'importe les nouveaux moteurs (hors eux-mêmes) → app identique à l'octet", () => {
    const eigene = ["modell/ebenen.js", "modell/fuenfGruende.js", "dossier/warumSchema.js", "modell/schalterEbenen.js"];
    const treffer = alle(SRC).filter((p) => !eigene.some((e) => p.endsWith(e))).filter((p) => readFileSync(p, "utf8").split("\n").some((l) => /^\s*(import|export)\b/.test(l) && (NEU.test(l) || (/v2\/modell\/[^/]+$/.test(p) && NEU_IN_MODELL.test(l)))));
    expect(treffer).toEqual([]);
  });
  it("dossier/index.js et modell/index.js inchangés : ils ne réexportent pas les ajouts", () => {
    for (const f of ["../../dossier/index.js", "../index.js"]) { const t = readFileSync(resolve(__dirname, f), "utf8"); expect(t).not.toMatch(NEU); expect(t).not.toMatch(NEU_IN_MODELL); }
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les parcours de ce banc ne voient aucun fichier de paie", () => {
  it("le filtre retire, AVANT toute lecture, les fichiers de paie présents (des NOMS seulement, rien n'est ouvert)", () => {
    const vus = ["src/components", "src/lib", "src/__tests__"].flatMap((d) => __ohnePaie(__join(__paieWurzel, d)).map((n) => `${d}/${n}`));
    expect(vus.filter((f) => __istPaie(f))).toEqual([]);
    expect(process.getBuiltinModule("node:fs").existsSync(__join(__paieWurzel, "src/components/LohnAusgleichHinweis.jsx")) && !vus.includes("src/components/LohnAusgleichHinweis.jsx")).toBe(true);   // contre-épreuve : le fichier de paie existe (nom seulement, jamais ouvert) et le parcours ne le voit pas — vrai avec setup-paie-wache (C) comme sans
    expect(vus.length).toBeGreaterThan(50);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js", "src/lib/lohn.js"]) expect(__istPaie(f), f).toBe(true);
  });
});
