// C2 1219e (ordre COORD2 13:30Z / 13:38Z) — « lohn » AU MILIEU DU NOM = paie : la règle de lecture couvre le chemin ENTIER.
// Avant : seul un nom qui COMMENCE par lohn était refusé ; bLohnC.js, x-lohn-y.md, austrittLohnGlocke.js passaient (lecture possible).
// Ce banc ne lit AUCUN fichier de paie du dépôt : il fabrique un faux arbre dans un dossier temporaire (hors dépôt) et prouve que
// les gardes ne l'ouvrent pas. Contre-épreuves : les deux faux positifs « …lOhne… » (liste fermée, chemins exacts), un nom
// « …lOhne… » hors liste (refusé), une migration *lohn* (reste à istPaieMigration), l'exemption étroite du setup.
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
import { istPaie, istPaieEng, istPaieMigration, istPaieStreng, gardeFs, OHNE_AUSNAHMEN, PAIE_REGEL_ENG, PAIE_REGEL } from "../../scripts/paie-garde.mjs";
import { paieBouchonVite } from "../../scripts/paie-garde.vite.mjs";
import { paieNamen, istPaie as istPaieNoms } from "../../scripts/paie-attrappe/noms.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const MITTE = ["src/modules/x/bLohnC.js", "docs/x-lohn-y.md", "src/modules/stammdaten/austrittLohnGlocke.js",
  "docs/schalter/statistik-lohnkosten-server.md", "src/modules/statistik/__tests__/r33-lohn-sieht-urlaub-und-krank.test.js",
  "src/x/vielOhneBar.js", "src/X/BLOHNC.JS"];

function baum() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "c2-breit-"));
  const w = (rel, txt) => { const p = path.join(d, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, txt); return p; };
  w("src/a.js", 'import { glocke, ABZUG } from "./modules/stammdaten/austrittLohnGlocke.js";\nimport b from "./x/bLohnC.js";\nexport const y = [glocke, ABZUG, b];\n');
  w("src/modules/stammdaten/austrittLohnGlocke.js", 'throw new Error("PAIE LUE");\n');
  w("src/x/bLohnC.js", 'throw new Error("PAIE LUE");\n');
  w("src/x/importeur-lohn-mitte.js", 'import { geheim } from "../a.js";\n');   // un IMPORTEUR dont le nom contient lohn : jamais lu non plus
  w("src/modules/ln/digitalOhneDokument.js", 'import { ok } from "../../x/bLohnC.js";\nexport const z = ok;\n');   // faux positif : lu (importeur non-paie)
  return d;
}

afterEach(() => vi.restoreAllMocks());

describe("règle large : « lohn » n'importe où dans le chemin", () => {
  it("refuse bLohnC.js, x-lohn-y.md, austrittLohnGlocke.js… (relatif et absolu, toute casse)", () => {
    for (const f of MITTE) {
      expect(istPaie(f), f).toBe(true);
      expect(istPaie(path.join(WURZEL, f)), f).toBe(true);
      expect(istPaieStreng(f), f).toBe(true);
      expect(istPaieNoms(f), f).toBe(true);
    }
    // l'ancienne règle les laissait passer : c'est le trou bouché
    for (const f of ["src/modules/x/bLohnC.js", "docs/x-lohn-y.md", "src/modules/stammdaten/austrittLohnGlocke.js"]) expect(PAIE_REGEL.test(f), f).toBe(false);
  });
  it("faux positifs « …lOhne… » : liste FERMÉE de chemins exacts, et seulement sans autre « lohn » dans le chemin", () => {
    expect([...OHNE_AUSNAHMEN]).toEqual(["src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"]);
    for (const a of OHNE_AUSNAHMEN) { expect(istPaie(a), a).toBe(false); expect(istPaie(path.join(WURZEL, a)), a).toBe(false); }
    expect(istPaie(`${WURZEL}/src//modules/ln/digitalOhneDokument.js`)).toBe(false);   // double barre (n124 construit ainsi ses chemins)
    // K-GARDE 1219 : chemin EXACT relatif à la racine — un préfixe, une autre racine ou un « .. » ne passent plus
    expect(istPaie("/r/src//modules/ln/digitalOhneDokument.js")).toBe(true);
    expect(istPaie("/r/src/x/../modules/ln/digitalOhneDokument.js")).toBe(true);
    expect(istPaie(`${WURZEL}/src/x/../modules/ln/digitalOhneDokument.js`)).toBe(true);
    expect(istPaie("x/src/modules/ln/digitalOhneDokument.js")).toBe(true);
    expect(istPaie("/r/lohn/../src/modules/ln/digitalOhneDokument.js")).toBe(true);   // un « lohn » dans le chemin, même effacé par « .. » : paie
    expect(istPaie("/r/lohnapp/src/modules/ln/digitalOhneDokument.js")).toBe(true);
    expect(istPaie("src/modules/ln/digitalOhneDokument2.js")).toBe(true);
    expect(istPaie("src/modules/ln/kapitalOhneDokument.js")).toBe(true);
    expect(istPaie("src/modules/ln/lohn/digitalOhneDokument.js")).toBe(true);
  });
  it("une migration *lohn* reste à istPaieMigration (anwendenOhneLesen), un fichier hors migrations non", () => {
    expect(istPaie("supabase/migrations/20261201000000_x_lohn_y.sql")).toBe(false);
    expect(istPaieMigration("supabase/migrations/20261201000000_x_lohn_y.sql")).toBe(true);
    expect(istPaie("supabase/functions/x-lohn-y/index.ts")).toBe(true);
    expect(istPaie("supabase/migrations/sous/x_lohn.sql")).toBe(true);
  });
  it("l'exemption « banc de paie » du setup reste sur l'ANCIENNE règle étroite (pas d'affaiblissement)", () => {
    expect(PAIE_REGEL_ENG).toBe(PAIE_REGEL);
    expect(istPaieEng("src/modules/statistik/__tests__/r33-lohn-sieht-urlaub-und-krank.test.js")).toBe(false);
    expect(istPaieEng("src/modules/lohn/__tests__/x.test.js")).toBe(true);
    const setup = fs.readFileSync(path.join(WURZEL, "src/__tests__/setup-paie-wache.mjs"), "utf8");
    expect(setup).toMatch(/const aktiv = \(\) => !istPaieEng\(datei\(\)\);/);
  });
  it("gardeFs : un fichier « …lohn… » est invisible au parcours et sa lecture lève", () => {
    const d = baum(); const g = gardeFs(fs);
    expect(g.readdirSync(path.join(d, "src/x"))).toEqual([]);
    expect(g.existsSync(path.join(d, "src/x/bLohnC.js"))).toBe(false);
    expect(() => g.readFileSync(path.join(d, "src/x/bLohnC.js"), "utf8")).toThrow(/garde de paie/);
    expect(() => g.readFileSync(path.join(d, "src/modules/ln/digitalOhneDokument.js"), "utf8")).toThrow(/garde de paie/);   // K-GARDE 1219 : hors racine = refusé
  });
});

describe("paie-garde.vite.mjs : indexBauen ne lit aucun « …lohn… » ; le module est bouchonné", () => {
  it("bouchon par les noms des importeurs non-paie ; aucune lecture de paie", async () => {
    const d = baum(); const lu = [];
    const orig = fs.readFileSync;
    vi.spyOn(fs, "readFileSync").mockImplementation(function (p, ...r) { lu.push(String(p)); return orig.call(this, p, ...r); });
    const pl = paieBouchonVite({ wurzel: d });
    const code = pl.load("\0paie-bouchon:" + path.join(d, "src/modules/stammdaten/austrittLohnGlocke.js"));
    expect(code).toMatch(/export const glocke = /);
    expect(code).toMatch(/export const ABZUG = Object\.freeze\(\[\]\);/);
    const b = pl.load("\0paie-bouchon:" + path.join(d, "src/x/bLohnC.js"));
    expect(b).not.toMatch(/export const ok = /);   // K-GARDE 1219 : digitalOhneDokument.js HORS racine n'est plus l'exception : jamais lu
    expect(b).toMatch(/export default /);          // le nom vient de src/a.js
    expect(lu.filter((p) => /lohn/i.test(path.relative(d, p))).map((p) => path.relative(d, p))).toEqual([]);
    expect(lu.some((p) => p.endsWith("digitalOhneDokument.js"))).toBe(false);
    expect(lu.some((p) => p.endsWith(path.join("src", "a.js")))).toBe(true);
  });
  it("resolveId : un import vers « …lohn… » part au bouchon (contre-épreuve : un module ordinaire non)", async () => {
    const pl = paieBouchonVite({ wurzel: "/r" });
    const ctx = { resolve: async (s) => ({ id: s, external: false }) };
    expect(await pl.resolveId.call(ctx, "/r/src/x/bLohnC.js", "/r/src/a.js", {})).toBe("\0paie-bouchon:/r/src/x/bLohnC.js");
    expect(await pl.resolveId.call(ctx, "/r/src/x/b.js", "/r/src/a.js", {})).toBe(null);
    // un IMPORTEUR « …lohn… » (banc r33-lohn-…) garde ses bouchons : l'exemption « paie entre elle » reste ÉTROITE
    expect(await pl.resolveId.call(ctx, "/r/src/lib/lohnKontoProfile.js", "/r/src/m/__tests__/r33-lohn-x.test.js", {})).toBe("\0paie-bouchon:/r/src/lib/lohnKontoProfile.js");
    expect(await pl.resolveId.call(ctx, "/r/src/lib/lohnKontoProfile.js", "/r/src/modules/lohn/a.js", {})).toBe(null);
  });
});

describe("paie-attrappe/noms.mjs : paieNamen ne lit aucun « …lohn… »", () => {
  it("les noms viennent des importeurs non-paie, aucun fichier *lohn* dans `gelesen`", () => {
    const d = baum(); const gelesen = [];
    const t = paieNamen({ wurzel: d, gelesen });
    expect(t.get("src/modules/stammdaten/austrittLohnGlocke.js").namen).toEqual(["ABZUG", "glocke"]);
    expect(t.get("src/x/bLohnC.js").default).toBe(true);
    expect(gelesen.filter((p) => /lohn/i.test(path.relative(d, p))).map((p) => path.relative(d, p))).toEqual(["src/modules/ln/digitalOhneDokument.js"]);
    expect(gelesen.some((p) => p.endsWith("digitalOhneDokument.js"))).toBe(true);
  });
});

describe("processus séparé : surveillant et hooks de chargement", () => {
  const node = (args, env = {}) => { try { return { rc: 0, out: execFileSync(process.execPath, args, { cwd: WURZEL, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NODE_OPTIONS: "", ...env } }) }; } catch (e) { return { rc: e.status, out: String(e.stdout) + String(e.stderr) }; } };
  const WACHE = path.join(WURZEL, "scripts/paie-garde.wache.mjs");
  it("wache : lire x-lohn-y.md / bLohnC.js lève ; digitalOhneDokument.js HORS racine lève aussi (K-GARDE 1219)", () => {
    const d = baum(); fs.writeFileSync(path.join(d, "x-lohn-y.md"), "PAIE");
    for (const f of ["x-lohn-y.md", "src/x/bLohnC.js", "src/modules/stammdaten/austrittLohnGlocke.js"]) {
      const r = node(["--import", WACHE, "-e", `require("node:fs").readFileSync(${JSON.stringify(path.join(d, f))})`]);
      expect(r.rc, f).not.toBe(0); expect(r.out, f).toMatch(/garde de paie : lecture refusée/); expect(r.out, f).not.toMatch(/PAIE LUE/);
    }
    const ok = node(["--import", WACHE, "-e", `require("node:fs").readFileSync(${JSON.stringify(path.join(d, "src/modules/ln/digitalOhneDokument.js"))})`]);
    expect(ok.rc).not.toBe(0); expect(ok.out).toMatch(/garde de paie : lecture refusée \(digitalOhneDokument\.js\)/);
  });
  it("hooks (importOhnePaie) : un import vers austrittLohnGlocke.js est bouchonné, jamais exécuté", () => {
    const d = baum();
    fs.writeFileSync(path.join(d, "src/a.mjs"), 'import { glocke } from "./modules/stammdaten/austrittLohnGlocke.js";\nexport const art = typeof glocke;\n');
    const skript = `const { importOhnePaie } = await import(${JSON.stringify(pathToFileURL(path.join(WURZEL, "scripts/paie-garde.mjs")).href)}); const m = await importOhnePaie(${JSON.stringify(pathToFileURL(path.join(d, "src/a.mjs")).href)}); console.log("ART=" + m.art);`;
    const r = node(["--import", WACHE, "--input-type=module", "-e", skript]);
    expect(r.out).toMatch(/ART=function/); expect(r.out).not.toMatch(/PAIE LUE/); expect(r.rc).toBe(0);
  });
});
