// C2-EINSTELLEN-A (lot 22) — concept 9.3 : la référence des plans est « eingestellt » (§2bis).
// Prouve : (1) valeur par défaut = sa source ; (2) donnée à la main = l'ancien résultat exact (P0 320 €, +145, +225) ;
// (3) une référence donnée n'est jamais remplacée ; (4) clé AUS : aucun fichier de l'app n'importe voreinstellung.js.
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { VOREINSTELLUNG, planeVergleichenEingestellt } from "../voreinstellung.js";
import { guenstigsterPlan, planBild, planeVergleichen } from "../krise.js";
import { welt09, OPTIONEN, PLAENE } from "./_welt09.js";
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

const SRC = resolve(__dirname, "../../../..");
const lies = (p) => readFileSync(join(SRC, p), "utf8");   // 22.12 (C2-GARDES-RETRAIT-4, point 4) : motif dans le fichier, plus de numéro de ligne
const plaene = (w) => Object.entries(PLAENE).map(([id, p]) => planBild(id, guenstigsterPlan(w, { ...p, optionen: OPTIONEN }), p.engagements));

describe("concept 9.3 — source de la valeur par défaut (szenario)", () => {
  it("Referenz P0 = stresstest (krise.js:123)", () => {
    expect(lies("modules/v2/szenario/krise.js")).toMatch(/referenz = "P0"/);
    expect(VOREINSTELLUNG.referenz.wert).toBe("P0");
  });
  it("bereits gesetzt: Frist = Schichtbeginn (nachweis.js:64), wochenende = false (neueBaustelle.js:23)", () => {
    expect(lies("modules/v2/szenario/nachweis.js")).toMatch(/: x\.segment\.von;/);
    expect(lies("modules/v2/szenario/neueBaustelle.js")).toMatch(/wochenende = false/);
  });
});

describe("concept 9.3 — planeVergleichen eingestellt", () => {
  const p = plaene(welt09());
  it("vorher ohne Referenz: kein Abstand berechnet", () => {
    expect(planeVergleichen(p).zeilen.map((z) => z.gegenReferenz)).toEqual([null, null, null]);
  });
  it("eingestellt = von Hand P0 = altes Ergebnis exakt (0, +145, +225)", () => {
    const { voreingestellt, ...r } = planeVergleichenEingestellt(p);
    expect(voreingestellt).toEqual(["referenz"]);
    expect(r).toEqual(planeVergleichen(p, { referenz: "P0" }));
    expect(r.zeilen.map((z) => z.gegenReferenz)).toEqual([0, 145, 225]);
  });
  it("gegebene Referenz bleibt", () => {
    expect(planeVergleichenEingestellt(p, { referenz: "P1" })).toEqual({ ...planeVergleichen(p, { referenz: "P1" }), voreingestellt: [] });
  });
});

describe("Schlüssel AUS — App identisch", () => {
  const dateien = [];
  const lauf = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (f === "__tests__" || f === "node_modules") continue; const s = statSync(p); if (s.isDirectory()) lauf(p); else if (/\.(jsx?|mjs)$/.test(f)) dateien.push(p); } };
  lauf(SRC);
  it("kein Quellfile importiert szenario/voreinstellung.js", () => {
    const hier = join(SRC, "modules/v2/szenario");
    const treffer = dateien.filter((p) => p !== join(hier, "voreinstellung.js")).filter((p) => {
      const t = readFileSync(p, "utf8");
      return /szenario\/voreinstellung(\.js)?["']/.test(t) || (p.startsWith(hier + "/") && /\.\/voreinstellung(\.js)?["']/.test(t));
    });
    expect(treffer).toEqual([]);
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
