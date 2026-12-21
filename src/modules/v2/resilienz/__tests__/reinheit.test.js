// V2 · T-C · Pureté : aucun moteur du lot n'importe supabase, même transitivement ; aucun écran n'importe le lot (clé AUS = à l'octet).
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { SCHALTER } from "../index.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
const readdirSync = __ohnePaie;

const DIR = resolve(__dirname, "..");
const motoren = readdirSync(DIR).filter((f) => f.endsWith(".js"));

describe("pureté des moteurs L5", () => {
  for (const f of motoren) {
    it(`${f} : aucune chaîne vers supabase, réseau ou stockage`, () => {
      const r = reinheit(join(DIR, f));
      expect(r.verboten).toEqual([]);
    });
  }
  it("aucun moteur n'importe lesen/ ni externeSuche", () => {
    for (const f of motoren) {
      const s = readFileSync(join(DIR, f), "utf8");
      expect(s).not.toMatch(/from\s+["']\.\/lesen\//);
      expect(s.replace(/\/\/.*$/gm, "")).not.toMatch(/externeSuche/);
    }
  });
});

describe("clé AUS = app identique", () => {
  it(`la clé s'appelle ${SCHALTER}`, () => expect(SCHALTER).toBe("concept:v2_resilienz_1216"));
  it("aucun fichier hors de v2/resilienz n'importe le lot", () => {
    const src = resolve(DIR, "../../..");
    const treffer = [];
    const lauf = (d) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (p.startsWith(DIR)) continue;
        if (statSync(p).isDirectory()) { if (n !== "node_modules" && n !== "__tests__") lauf(p); continue; }   // DOSSIER (19.12) : les bancs ne sont pas l'app (même règle que dossier/reinheit, validée COORD)
        if (!/\.(jsx?|mjs)$/.test(n)) continue;
        if (/v2\/resilienz/.test(readFileSync(p, "utf8")) && !p.endsWith("planspiel1215/host/konzeptInverseModell1221.js")) treffer.push(p);   // + C2-PS-KONZEPT-KRISE P3 (21.12, clé planspiel:konzept_inverse_1221 AUS) : 8.3 Einzelpunkte dans le Planspiel
      }
    };
    lauf(src);
    expect(treffer).toEqual([]);
  });
  it("aucun .jsx dans le lot (aucune UI)", () => {
    const alle = [];
    const lauf = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) lauf(p); else alle.push(n); } };
    lauf(DIR);
    expect(alle.filter((n) => n.endsWith(".jsx"))).toEqual([]);
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les parcours de ce banc ne voient aucun fichier de paie", () => {
  it("le filtre retire, AVANT toute lecture, les fichiers de paie présents (des NOMS seulement, rien n'est ouvert)", () => {
    const vus = ["src/components", "src/lib", "src/__tests__"].flatMap((d) => __ohnePaie(__join(__paieWurzel, d)).map((n) => `${d}/${n}`));
    expect(vus.filter((f) => __istPaie(f))).toEqual([]);
    // I170e (COORD2 10:41Z) : la PREUVE devient prouvable sous le surveillant (qui cache les vrais noms de paie) — des NOMS
    // fabriqués passés au même prédicat que __ohnePaie (__istPaie), AVANT toute lecture : fs espionné, 0 appel. La garde reste.
    { const __spione = ["readFileSync", "openSync", "statSync", "readdirSync"].map((m) => vi.spyOn(__fsStandard, m));
      try {
        const __namen = ["LohnX.jsx", "lohnY.js", "AbwesenheitenView.jsx", "Normal.jsx"];
        expect(__namen.filter((n) => !__istPaie(__join(__paieWurzel, "src/components", n)))).toEqual(["Normal.jsx"]);
        expect(__spione.map((s) => s.mock.calls.length)).toEqual([0, 0, 0, 0]);
      } finally { __spione.forEach((s) => s.mockRestore()); } }
    expect(vus.length).toBeGreaterThan(50);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js", "src/lib/lohn.js"]) expect(__istPaie(f), f).toBe(true);
  });
});
