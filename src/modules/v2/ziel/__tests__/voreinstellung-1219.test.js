// C2-EINSTELLEN-A (lot 22) — concept 8.1 · 8.5 · 9.4 : le mandat du jumeau inversé est « eingestellt » (§2bis).
// Prouve : (1) chaque valeur par défaut = celle de sa source ; (2) donner la valeur par défaut à la main = l'ancien résultat
// exact ; (3) une valeur donnée par l'appelant n'est jamais remplacée ; (4) le plafond de coût reste manuel ;
// (5) clé AUS : aucun fichier de l'app n'importe voreinstellung.js → app identique à l'octet.
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { VOREINSTELLUNG, standardStoerungen, mandatVoreinstellen, mandatLesenEingestellt, zielSucheEingestellt } from "../voreinstellung.js";
import { mandatLesen } from "../mandat.js";
import { zielSuche } from "../varianten.js";
import { zustand09, mandat09 } from "./_kapitel09.js";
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
const ohne = (m) => { const x = { ...m }; delete x.robustheit; delete x.empfaenger; return x; };

describe("concept 8.1 · 8.5 — sources des valeurs par défaut (ziel)", () => {
  it("Entscheider = Geschäftsführung (realZustand.js:86)", () => {
    expect(lies("modules/v2/ziel/lesen/realZustand.js")).toMatch(/entscheider: "Geschäftsführung"/);
    expect(VOREINSTELLUNG.entscheider.wert).toBe("Geschäftsführung");
    expect(VOREINSTELLUNG.betraegeSehen.wert).toEqual(["Geschäftsführung"]);
  });
  it("Beispiel-Störung « eine Verstärkung sagt ab » (mandat.js:56)", () => {
    expect(lies("modules/v2/ziel/mandat.js")).toMatch(/eine Verstärkung sagt ab/);
  });
  it("Kostengrenze bleibt manuell (null, Freigabe)", () => {
    expect(VOREINSTELLUNG.kostenObergrenze.wert).toBeNull();
    expect(VOREINSTELLUNG.kostenObergrenze.quelle).toMatch(/manuell/);
  });
});

describe("concept 9.4 — Standard-Störungen", () => {
  it("je eine Absage pro externe Verstärkung (E-A, E-B), sortiert", () => {
    expect(standardStoerungen(zustand09())).toEqual([
      { id: "absage:E-A", art: "ressource_weg", ids: ["E-A"], text: "Verstärkung E-A sagt ab" },
      { id: "absage:E-B", art: "ressource_weg", ids: ["E-B"], text: "Verstärkung E-B sagt ab" },
    ]);
  });
  it("keine Verstärkung → keine Störung erfunden, Mandat ohne Robustheit wie vorher", () => {
    const z = { ...zustand09(), ressourcen: zustand09().ressourcen.filter((r) => r.eigenschaften.hebel !== "verstaerkung") };
    const { mandat, voreingestellt } = mandatVoreinstellen(ohne(mandat09()), z);
    expect(mandat.robustheit).toBeUndefined();
    expect(voreingestellt).toEqual(["entscheider", "bestaetiger", "betraegeSehen"]);
  });
});

describe("concept 8.1 — mandat eingestellt", () => {
  const z = zustand09();
  it("leeres Feld → Voreinstellung ; Frage « Wer entscheidet » und Annahme « keine Störung » verschwinden", () => {
    const vorher = mandatLesen(ohne(mandat09()), z);
    expect(vorher.fragen.map((f) => f.feld)).toEqual(expect.arrayContaining(["robustheit", "empfaenger"]));
    const r = mandatLesenEingestellt(ohne(mandat09()), z);
    expect(r.voreingestellt).toEqual(["robustheit", "entscheider", "bestaetiger", "betraegeSehen"]);
    expect(r.fragen.map((f) => f.feld)).not.toContain("robustheit");
    expect(r.fragen.map((f) => f.feld)).not.toContain("empfaenger");
    expect(r.empfaenger).toEqual({ entscheider: "Geschäftsführung", bestaetiger: ["Disposition"], betraegeSehen: ["Geschäftsführung"] });
    expect(r.robustheit.map((s) => s.id)).toEqual(["absage:E-A", "absage:E-B"]);
  });
  it("von Hand gegebene Voreinstellung = altes Ergebnis exakt (mandatLesen und zielSuche)", () => {
    const hand = { ...ohne(mandat09()), robustheit: standardStoerungen(z), empfaenger: { entscheider: "Geschäftsführung", bestaetiger: ["Disposition"], betraegeSehen: ["Geschäftsführung"] } };
    const { voreingestellt: v1, ...m } = mandatLesenEingestellt(ohne(mandat09()), z);
    expect(v1.length).toBe(4);
    expect(m).toEqual({ ...mandatLesen(hand, z) });
    const { voreingestellt: v2, ...s } = zielSucheEingestellt(ohne(mandat09()), z);
    expect(v2.length).toBe(4);
    expect(s).toEqual({ ...zielSuche(hand, z) });
  });
  it("gegebene Felder bleiben: mandat09 vollständig → Ergebnis = Motor, nur fehlende Empfänger ergänzt", () => {
    const m = { ...mandat09(), empfaenger: { entscheider: "Disposition", bestaetiger: ["Einsatzleitung"], betraegeSehen: ["Disposition"] } };
    const { voreingestellt, ...s } = zielSucheEingestellt(m, z);
    expect(voreingestellt).toEqual([]);
    expect(s).toEqual({ ...zielSuche(m, z) });
  });
});

describe("Schlüssel AUS — App identisch", () => {
  const dateien = [];
  const lauf = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (f === "__tests__" || f === "node_modules") continue; const s = statSync(p); if (s.isDirectory()) lauf(p); else if (/\.(jsx?|mjs)$/.test(f)) dateien.push(p); } };
  lauf(SRC);
  it("kein Quellfile importiert ziel/voreinstellung.js", () => {
    const hier = join(SRC, "modules/v2/ziel");
    const treffer = dateien.filter((p) => p !== join(hier, "voreinstellung.js")).filter((p) => {
      const t = readFileSync(p, "utf8");
      return /ziel\/voreinstellung(\.js)?["']/.test(t) || (p.startsWith(hier + "/") && /\.\/voreinstellung(\.js)?["']/.test(t));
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
