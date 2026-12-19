// V2 · T-A · Pureté : aucun moteur du dossier n'importe supabase, même transitivement ; aucun écran n'importe le lot.
import { describe, it, expect } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
const readdirSync = __ohnePaie;

const DIR = new URL("../", import.meta.url).pathname;
const MOTOREN = ["index.js", "beziehung.js", "graph.js", "identitaet.js", "segmente.js", "vorfall.js", "entscheidung.js", "einsatzDossier.js"];

describe("Pureté des moteurs (CONTRAT §1)", () => {
  for (const f of MOTOREN) {
    it(`${f} : aucun supabase, réseau ni stockage, même transitif`, () => {
      const r = reinheit(join(DIR, f));
      expect(r.verboten).toEqual([]);
      expect(r.dateien.some((x) => /lesen\//.test(x))).toBe(false);
    });
  }
  it("aucun .jsx dans le lot (pas d'UI)", () => {
    const alle = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? alle(join(d, n)) : [join(d, n)]));
    expect(alle(DIR).filter((x) => x.endsWith(".jsx"))).toEqual([]);
  });
  it("aucun fichier hors de la V2 n'importe v2/dossier (clé AUS = app identique ; les moteurs V2 entre eux, oui)", () => {
    const SRC = new URL("../../../../", import.meta.url).pathname;
    const alle = (d) => readdirSync(d).flatMap((n) => {
      const p = join(d, n);
      // bancs exclus (hors bundle ; validé par COORD 19.12) : les bancs du compte 2 (zwei-tabs-c1 F48, relecture, c2-patchs-sql) appellent speicher.js en vrai
      if (n === "node_modules" || p.includes("/src/modules/v2/") || p.includes("/__tests__/")) return [];
      return statSync(p).isDirectory() ? alle(p) : /\.(jsx?|mjs)$/.test(n) ? [p] : [];
    });
    const treffer = alle(SRC).filter((p) => /v2\/dossier/.test(readFileSync(p, "utf8")));
    expect(treffer).toEqual([]);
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
