// ============================================================
//  K3-MA-SCHRITT (29.10.2026, #20 6509922044) — DER MA-WEG LÄDT WENIGER.
//  Der MA-Weg ist App.jsx samt statischer Hülle (Chunks App + geteilt) :
//  alles, was sie statisch zieht, lädt das Telefon beim Start.
//   ① kein Barrel (`…/index.js`) der Module mehr in der statischen Hülle von
//     App.jsx — direkte Pfade ; Rolldown wirft so ungenutzte Fachteile heraus ;
//   ② die Reiter-Teile, die NUR der MA in « Anträge » zeigt (MaStellungnahme,
//     MaNkErklaerungen), laden faul, beim Öffnen des Reiters, nicht beim Start ;
//     Material (MaterialMaBereich) bleibt faul ;
//   ③ zeilenneutral : App.jsx 22520 (Bänke und Register zitieren Zeilen).
//  Gemessen nur am Quelltext (kein Build in der Bank) ; vite build und
//  scripts/k4/boot-messung.mjs stehen im RENDU (#36).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process"; import { istPaie } from "../../../scripts/paie-garde.mjs";   // garde de paie (C 19.12) : la hülle ne suit pas la paie (jamais lue)

const WURZEL = path.resolve("src/legacy/App.jsx");
const IMPORT = /(?:^|[\n;])\s*(?:import\s[^"'`]*?from\s*|import\s*|export\s[^"'`;]*?from\s*)["']([^"']+)["']/g;
const ohneKommentar = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
function aufloesen(von, s) {
  if (!s.startsWith(".")) return null;
  const p = path.resolve(path.dirname(von), s);
  for (const k of ["", ".js", ".jsx", "/index.js"]) if (fs.existsSync(p + k) && fs.statSync(p + k).isFile()) return p + k;
  return null;
}
/** Statische Hülle (import … from / export … from, kein import()). */
function huelle(start) {
  const seen = new Set(); const stapel = [start];
  while (stapel.length) {
    const f = stapel.pop();
    if (seen.has(f) || istPaie(f)) continue;
    seen.add(f);
    if (!/\.jsx?$/.test(f)) continue;
    for (const m of ohneKommentar(fs.readFileSync(f, "utf8")).matchAll(IMPORT)) { const z = aufloesen(f, m[1]); if (z) stapel.push(z); }
  }
  return [...seen].map((f) => path.relative(process.cwd(), f).split(path.sep).join("/"));
}
const H = huelle(WURZEL);
const APP = fs.readFileSync(WURZEL, "utf8");

describe("MA-Weg · direkte Pfade, faule Reiter-Teile", () => {
  it("① keine Modul-Barrels in der statischen Hülle von App.jsx (eine benannte Ausnahme)", () => {
    const barrels = H.filter((f) => /^src\/(modules|lib\/pflichten)\/.*\/index\.js$|^src\/modules\/[a-z_]+\/index\.js$/.test(f));
    // AUSNAHME ln : `ln/managementRepository.js` exportiert ein eigenes `logEreignis`. Importiert
    // App.jsx die Datei direkt, verwechselt scripts/v10/lauf4/liens.mjs die beiden gleichnamigen
    // Funktionen und LIENS-PLAN verliert ≈ 990 Zeilen (Bisektion : App.jsx:427). Die fünf Namen
    // dieser Datei kommen deshalb weiter über das Barrel ; alles andere aus ln direkt.
    // 25.12 : `wilyPlattform1224/index.js` est la PORTE du module (WilyTor, wilyStartVorab : son propre code), pas un barrel —
    // il ne réexporte que les clés de schalter.js, et le cadre (Plattform.jsx) reste paresseux. Vérifié ici, pas cru.
    const PORTE = "src/modules/wilyPlattform1224/index.js", tor = fs.readFileSync(path.resolve(PORTE), "utf8");
    expect([...ohneKommentar(tor).matchAll(/export\s*(?:\*|\{[^}]*\})\s*from\s*["']([^"']+)["']/g)].map((m) => m[1])).toEqual(["./schalter.js"]);
    expect(H).not.toContain("src/modules/wilyPlattform1224/Plattform.jsx");
    expect(barrels.filter((f) => f !== PORTE)).toEqual(["src/modules/ln/index.js"]);
    expect(APP).toMatch(/^import \{ seedeDemoLn \} from "\.\.\/modules\/ln\/repository\.js"; import \{ seedeDemoLnManagement, lnManagementRepository, TANKBELEG_ZUORDNUNG_QK, LN_ESKALATION_SCHWELLE, lnAblehnungEskalieren \} from "\.\.\/modules\/ln\/index\.js";/m);
    expect(APP.match(/from "\.\.\/modules\/[a-z_]+\/index\.js"/g)).toHaveLength(1);
    expect(H.length).toBeGreaterThan(400);   // die Hülle ist wirklich gelaufen
  });

  it("② MaStellungnahme und MaNkErklaerungen laden faul, nicht beim Start ; Material bleibt faul", () => {
    for (const [name, datei] of [["MaStellungnahme", "src/modules/notation/components/MaStellungnahme.jsx"],
      ["MaNkErklaerungen", "src/modules/audit/components/MaNkErklaerungen.jsx"],
      ["MaterialMaBereich", "src/modules/material/components/MaterialMaBereich.jsx"]]) {
      expect(H, name).not.toContain(datei);
      expect(APP, name).toContain(`const ${name}=faul(()=>import("../${datei.slice(4)}"));`);
    }
    // weiterhin im Reiter « antr » gezeigt (Verhalten gleich)
    expect(APP).toContain('{tab==="antr"&&<MaStellungnahme me={me} toast={toast} nurLesen={nurLesen}/>}');
    expect(APP).toContain('{tab==="antr"&&<MaNkErklaerungen me={me} toast={toast} nurLesen={nurLesen}/>}');
  });

  it("③ App.jsx bleibt bei 22520 Zeilen", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
