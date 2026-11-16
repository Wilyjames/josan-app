// ============================================================
//  audit2 restes R7 (10.11.2026) — LE MONDE DE DÉMO SE CHARGE SOUS NODE NU.
//
//  scripts/r355/boot-zeit.mjs (et toute la boot-bank : scripts/r33/boot-bank/
//  welt.mjs) importe `src/lib/demoData.js` SANS Vite. `import.meta.env` y est
//  indéfini : `import.meta.env.DEV` jetait « Cannot read properties of
//  undefined (reading 'DEV') » — au chargement de ma-design/seedPalette.js
//  (ligne du glob), puis dans seedPalette() et dans kommWelt(). La bank ne
//  démarrait plus.
//
//  Le banc joue le vrai chemin dans un node NU (processus enfant, pas vitest :
//  vitest définit `import.meta.env`), et fige la forme de la garde : celle de
//  la maison (`import.meta.env && import.meta.env.DEV`, lib/pdfjsLaden.js),
//  que Vite remplace par `false` en build — la branche DEV n'entre pas dans dist/.
// ============================================================
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const pfad = (rel) => fileURLToPath(new URL("../" + rel, import.meta.url));

describe("R7 — demoData() sous node nu (le chemin de la boot-bank)", () => {
  it("le monde se construit : ni seedPalette ni kommWelt ne lisent `.DEV` sur indéfini", () => {
    const code = `
      const m = await import(${JSON.stringify(pathToFileURL(pfad("lib/demoData.js")).href)});
      const w = m.demoData();
      const p = await import(${JSON.stringify(pathToFileURL(pfad("modules/ma-design/seedPalette.js")).href)});
      const k = await import(${JSON.stringify(pathToFileURL(pfad("lib/demo/kommWelt.js")).href)});
      const basis = { x: 1 };
      console.log(JSON.stringify({ env: typeof import.meta.env, welt: !!(w && w.stammdaten), palette: p.seedPalette(basis) === basis, komm: k.kommWelt() }));`;
    const aus = execFileSync(process.execPath, ["--input-type=module", "-e", code], { encoding: "utf8", timeout: 60000 });
    const r = JSON.parse(aus.trim().split("\n").pop());
    expect(r.env, "le processus enfant est bien hors Vite").toBe("undefined");
    expect(r.welt).toBe(true);
    expect(r.palette, "hors DEV : seedPalette rend la base reçue, inchangée").toBe(true);
    expect(r.komm, "hors DEV : pas de monde komm").toBe(null);
  }, 70000);

  it("la garde est celle de la maison ; plus aucune lecture nue de `.DEV` dans ces deux modules", () => {
    for (const rel of ["modules/ma-design/seedPalette.js", "lib/demo/kommWelt.js"]) {
      const code = readFileSync(pfad(rel), "utf8").split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
      const alle = (code.match(/import\.meta\.env\.DEV/g) || []).length;
      const gedeckt = (code.match(/import\.meta\.env && import\.meta\.env\.DEV/g) || []).length;
      expect(alle, rel).toBeGreaterThan(0);
      expect(gedeckt, rel).toBe(alle);
      expect(code, rel).not.toMatch(/import\.meta\.env\?\./);   // la chaîne optionnelle ne se replie pas à coup sûr au build
    }
  });
});
