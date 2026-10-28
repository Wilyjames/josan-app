// ============================================================
//  R3.5.5 · EXT-52 (28.10.2026) — der echte Warmstart : der SW legt die
//  MA-Start-Chunks beim Install in seinen Cache (scripts/lib/sw-vorladen.mjs).
//  ① die Liste : Eingang + statische Importe, App, MA-Einstieg, MA-Start-Chunks,
//     CSS ; KEINE anderen Bildschirme ; ② sw.js trägt die Marke und lädt beim
//     Install vor ; index.html bleibt draußen (Versionsprüfung).
//  Gemessen : scripts/r355/ma-boot-bank.mjs (warm = boot-zeit --warm sw).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { vorladeListe, MARKE } from "../../../../scripts/lib/sw-vorladen.mjs";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const ch = (fileName, o = {}) => ({ type: "chunk", fileName, imports: [], ...o });

describe("R3.5.5 · SW-Vorladen", () => {
  it("① Eingang, App, MA-Einstieg und MA-Start-Chunks mit ihren statischen Importen — nichts sonst", () => {
    const bundle = {
      a: ch("assets/index-1.js", { isEntry: true, imports: ["assets/vendor-1.js"], viteMetadata: { importedCss: new Set(["assets/index-1.css"]) } }),
      b: ch("assets/vendor-1.js"),
      c: ch("assets/App-1.js", { facadeModuleId: "/r/src/legacy/App.jsx", imports: ["assets/geteilt-1.js", "assets/vendor-1.js"] }),
      d: ch("assets/geteilt-1.js"),
      e: ch("assets/MaSchlank-1.js", { facadeModuleId: "/r/src/ma/MaSchlank.jsx", imports: ["assets/index-1.js"] }),
      f: ch("assets/SakraMappe-1.js", { facadeModuleId: "/r/src/components/SakraMappe.jsx", imports: ["assets/geteilt-1.js"] }),
      g: ch("assets/LohnBereich-1.js", { facadeModuleId: "/r/src/modules/lohn/LohnBereich.jsx", imports: ["assets/lohnnur-1.js"] }),
      h: ch("assets/lohnnur-1.js"),
      i: { type: "asset", fileName: "index.html" },
    };
    expect(vorladeListe(bundle)).toEqual(["/assets/App-1.js", "/assets/MaSchlank-1.js", "/assets/SakraMappe-1.js", "/assets/geteilt-1.js", "/assets/index-1.css", "/assets/index-1.js", "/assets/vendor-1.js"]);
  });

  it("② sw.js : Marke, Vorladen beim Update im Install, beim Erst-Install nach der Ruhe ; nur /assets/", () => {
    const sw = fs.readFileSync(path.join(RACINE, "public/sw.js"), "utf8");
    expect(sw.includes(MARKE)).toBe(true);
    expect(/kernVorladen\(\);\s*if \(istUpdate\) await chunksVorladen\(\);/.test(sw)).toBe(true);
    // Erst-Install : erst wenn die Seite ruht, aus einem fetch-Ereignis (waitUntil), sonst +7 s am ersten Start ;
    // NIE in activate : dort warteten alle Abrufe der Seite auf das Ende der Aktivierung
    expect(/addEventListener\("fetch", \(e\) => \{\s*letzterAbruf = Date\.now\(\);\s*if \(!vorladenGeprueft && VORLADEN\.length\) \{ vorladenGeprueft = true; e\.waitUntil\(ruhig\(\)\.then\(chunksVorladen\)\); \}/.test(sw)).toBe(true);
    const aktivieren = sw.slice(sw.indexOf('addEventListener("activate"'), sw.indexOf('addEventListener("message"'));
    expect(/ruhig|chunksVorladen/.test(aktivieren)).toBe(false);
    expect(/const VORLADEN = \["__VORLADEN__"\]\.filter\(\(u\) => u\.startsWith\("\/assets\/"\)\)/.test(sw)).toBe(true);
    expect(fs.readFileSync(path.join(RACINE, "vite.config.js"), "utf8")).toMatch(/swVorladenPlugin\(\)/);
  });
});
