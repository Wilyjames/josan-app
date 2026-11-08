// FIX-TEAM · perf/ma-weg-direkt ① (inventaire A) : le module Team importe ses dépôts par leur chemin DIRECT, jamais par un
//  `…/index.js`. TeamMaB1 est chargé paresseusement, donc la sonde de la coque statique d'App.jsx (src/__tests__/perf/
//  ma-weg-direkt.test.js) ne voit pas ses fichiers : ce banc les garde. Mutant W-teamLeser (teamLeser.js revient à
//  anforderungen/index.js) ROUGE ; W-fuerdich (useTeamFuerDich.js idem) ROUGE.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const ohneKommentar = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const IMPORT = /(?:^|[\n;])\s*(?:import\s[^"'`]*?from\s*|import\s*|export\s[^"'`;]*?from\s*)["']([^"']+)["']/g;

describe("Team MA · chemins directs, pas de barrel", () => {
  it("aucun fichier de maTeamB1 n'importe un …/index.js (ni un dossier nu)", () => {
    const funde = [];
    for (const f of readdirSync(M).filter((x) => /\.jsx?$/.test(x))) {
      for (const m of ohneKommentar(readFileSync(join(M, f), "utf8")).matchAll(IMPORT)) {
        const s = m[1];
        if (s.startsWith(".") && (/\/index(\.jsx?)?$/.test(s) || !/\.[a-z]+$/.test(s))) funde.push(`${f} → ${s}`);
      }
    }
    expect(funde).toEqual([]);
  });
  it("les deux lecteurs de l'inventaire lisent anforderungen.js en direct", () => {
    for (const f of ["teamLeser.js", "useTeamFuerDich.js"]) expect(readFileSync(join(M, f), "utf8"), f).toContain('from "../anforderungen/anforderungen.js"');
  });
});
