// Sentinelle de la garde de paie permanente (src/__tests__/setup-paie-wache.mjs, C 19.12.2026) : la serrure est posée et mord.
// Aucun fichier de paie n'est lu ici : chaque tentative est REFUSÉE avant l'ouverture (le nom suffit).
import { describe, it, expect } from "vitest";
import { readFileSync, promises } from "node:fs";
import { execFileSync } from "node:child_process";
import { readdirSync, existsSync } from "node:fs";
import { paieBouchonVite } from "../../scripts/paie-garde.vite.mjs";

const vider = () => globalThis.__paieWacheVersuche.splice(0);   // les refus voulus ici ne font pas rougir ce banc

describe("garde de paie de la suite", () => {
  it("lire un fichier de paie par fs est refusé (sync et promesse)", async () => {
    expect(() => readFileSync("src/modules/lohn/gibt-es-nicht.js", "utf8")).toThrow(/garde de paie/);
    expect(() => readFileSync("src/lib/lohnIrgendwas.js")).toThrow(/garde de paie/);
    await expect(promises.readFile("docs/schalter/lohn-x.md", "utf8")).rejects.toThrow(/garde de paie/);
    expect(vider().length).toBe(3);
  });
  it("git show / cat-file / grep visant la paie : refusés avant de partir", () => {
    expect(() => execFileSync("git", ["show", "HEAD:src/modules/lohn/x.js"])).toThrow(/garde de paie/);
    expect(() => execFileSync("git", ["cat-file", "-p", "HEAD:supabase/migrations/1_lohn_x.sql"])).toThrow(/garde de paie/);
    expect(() => execFileSync("grep", ["-n", "x", "src/modules/y/woche.js"])).toThrow(/garde de paie/);   // K-REVUE-4 P5 : nom SYNTHÉTIQUE, absent du dépôt
    expect(vider().length).toBeGreaterThan(0);
  });
  it("magie d'exclusion acceptée sous toutes ses formes ; un vrai chemin de paie toujours refusé (non-régression COORD 07:27Z)", () => {
    for (const x of [":(exclude,glob)**/lohn*", ":(exclude)src/modules/lohn", ":(top,exclude)src/lib/lohnKontoProfile.js", ":(glob,exclude)**/woche.js", ":!src/modules/lohn", ":^**/lohn*"])
      expect(() => execFileSync("git", ["grep", "-c", "appTorSetzen", "--", "src/supabase.js", x], { encoding: "utf8" }), x).not.toThrow();
    for (const x of ["src/modules/lohn/sonde-x.js", "src/lib/lohnSonde.js", ":(glob)**/lohn*.js", "src/modules/x/woche.js"])   // K-REVUE-4 P5 : noms SYNTHÉTIQUES, absents du dépôt
      expect(() => execFileSync("git", ["grep", "-c", "x", "--", x], { encoding: "utf8" }), x).toThrow(/garde de paie/);
    vider();
  });
  it("lire hors paie passe ; un motif « lohn… » n'est pas un chemin", () => {
    expect(readFileSync("package.json", "utf8")).toMatch(/"name"/);
    expect(execFileSync("git", ["grep", "-c", "lohnKonto", "--", "src/lib/roles.js"], { encoding: "utf8" })).toMatch(/^src\/lib\/roles\.js:\d+/);
    expect(vider()).toEqual([]);
  });
  it("parcours : la paie est CACHÉE au listage, existsSync dit vrai sur le nom, la lecture lève (COORD 07:38Z)", () => {
    expect(readdirSync("src/modules")).not.toContain("lohn");
    expect(readdirSync("src/modules", { withFileTypes: true }).map((e) => e.name)).not.toContain("lohn");
    expect(readdirSync("src/lib").some((n) => /^lohn/i.test(n))).toBe(false);
    expect(existsSync("src/modules/lohn")).toBe(true);
    expect(execFileSync("git", ["ls-files", "src/modules"], { encoding: "utf8" })).not.toMatch(/src\/modules\/lohn\//);
    vider();
  });
  it("bouchon vite : un module de paie importé hors paie devient un bouchon, jamais lu (\"\" pour une feuille de style, une fonction qui lève sinon)", async () => {
    const p = paieBouchonVite(); const PREFIX = "\0paie-bouchon:";
    const css = p.load(PREFIX + process.cwd() + "/src/styles/refonte/lohn.js");
    expect(css).toMatch(/export const REFONTE_LOHN_CSS = "";/);
    const code = p.load(PREFIX + process.cwd() + "/src/lib/lohnKontoProfile.js");
    expect(code).toMatch(/export default \(\(\) =>/);
    const m = await import("data:text/javascript," + encodeURIComponent(code));
    expect(m.default()).toBe(null);   // neutre : l'app appelle des setters de paie au chargement (backendFlag.js:413) ; C 1219d : un défaut rend null (composant rendable)
    process.env.PAIE_BOUCHON = "streng"; const streng = paieBouchonVite().load(PREFIX + process.cwd() + "/src/lib/lohnKontoProfile.js"); delete process.env.PAIE_BOUCHON;
    const ms = await import("data:text/javascript," + encodeURIComponent(streng + "//s"));
    expect(() => ms.default()).toThrow(/paie non chargée/);
    expect(p.load("/autre/module.js")).toBe(null);
    vider();
  });
  it("la règle reconnaît la paie quelle que soit la casse, et les dossiers de bancs de paie (RECETTE / COORD 09:09Z)", async () => {
    const { istPaie } = await import("../../scripts/paie-garde.mjs");
    const { PAIE_NAME } = await import("../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs");
    for (const f of ["src/components/LohnAusgleichHinweis.jsx", "src/modules/statistik/components/LohnkostenAblage.jsx", "src/modules/zeitbefund/maLohnSicht.js",
      "src/__tests__/app-audit-lohn-1128/umbenennen-mois-clos-pglite.test.js", "src/__tests__/lohnkosten-ohnegeste-netzfehler.test.js"]) {
      expect(istPaie(f), f).toBe(true);
      expect(PAIE_NAME.test(f), f).toBe(true);
    }
    for (const f of ["src/lib/roles.js", "src/lib/wochenplan.js", "src/__tests__/zeit/zeit.test.js"]) {
      expect(istPaie(f), f).toBe(false);
      expect(PAIE_NAME.test(f), f).toBe(false);
    }
    // C2 1219e (durcissement, ordre COORD2 13:30Z) : « lohn » au milieu du nom = paie pour la garde de LECTURE (istPaie) ;
    // PAIE_NAME (copie de d2-alt-spuren) ne change pas : istPaieStreng = istPaie || PAIE_NAME || …
    expect(istPaie("docs/schalter/statistik-lohnkosten-server.md")).toBe(true);
    expect(PAIE_NAME.test("docs/schalter/statistik-lohnkosten-server.md")).toBe(false);
  });
});
