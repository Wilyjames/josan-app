// ============================================================
//  K-NATIF-GARDE — banc de l'outil scripts/natif-ausschluss-1219.mjs (liste des bancs qui assemblent en natif).
//  (1) le .json versionné = le calcul (aucun chiffre figé ici) ; (2) dépôt git JETABLE (os.tmpdir()), fichiers SYNTHÉTIQUES au
//  contenu banal : le compte de paie se fait par le NOM, sans lire le fichier (la wache refuserait : journal sans ligne de ce pid).
//  Le dossier jetable est effacé par ses entrées connues, jamais par un listage.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import cp from "node:child_process";
import { berechnen, WURZEL, LISTE_JSON, NATIF_GREP, PAIE_NAME } from "../../scripts/natif-ausschluss-1219.mjs";

describe("(1) le .json versionné est exactement le calcul", () => {
  it("JSON.stringify(berechnen()) = scripts/natif-ausschluss-1219.json", () => {
    const ist = fs.readFileSync(path.join(WURZEL, LISTE_JSON), "utf8");
    expect(ist).toBe(`${JSON.stringify(berechnen(), null, 1)}\n`);
  }, 120000);
  it("chaque SORTI est non protégé et a un compte > 0, aucune entrée ou une entrée calculée ; chaque ii-0 a des entrées littérales et 0 paie", () => {
    const r = JSON.parse(fs.readFileSync(path.join(WURZEL, LISTE_JSON), "utf8"));
    for (const b of r.baenke) {
      if (b.urteil === "SORTI") expect(!b.geschuetzt && (b.paieGesamt > 0 || b.eintraege === 0 || b.dyn)).toBe(true);
      if (b.urteil === "ii-0") expect(b.eintraege > 0 && !b.dyn && b.paieGesamt === 0).toBe(true);
    }
    expect(r.sorti).toEqual(r.baenke.filter((b) => b.urteil === "SORTI").map((b) => b.banc));
  });
});

const T = fs.mkdtempSync(path.join(os.tmpdir(), "natif-ausschluss-"));
const DATEIEN = {
  "src/lib/lohn.js": "export const a = 1;\n",                                     // paie par le NOM — jamais lu par l'outil
  "src/mitte.js": 'import { a } from "./lib/lohn.js";\nexport const m = a;\n',
  "src/neutral.js": "export const n = 1;\n",
  "src/__tests__/a.test.js": 'import { rolldown } from "rolldown";\nconst Q = `import { m } from "src/mitte.js";`;\n',
  "src/__tests__/b.test.js": 'import { rolldown } from "rolldown";\nconst Q = `import { n } from "src/neutral.js";`;\n',
  "src/__tests__/c.test.js": 'import esbuild from "esbuild";\nesbuild.buildSync({ stdin: { contents: `import { m } from "src/mitte.js";` } });\n',
  "src/__tests__/d.test.js": 'import { n } from "../neutral.js";\nexport const x = n;\n',
  // D1 : 1 entrée littérale + 1 entrée CALCULÉE → « dyn », jamais ii-0
  "src/__tests__/e.test.js": 'import { rolldown } from "rolldown";\nimport path from "node:path";\nconst L = "src/neutral.js";\nfor (const x of ["a"]) rolldown({ input: path.join("src", x) });\n',
  // D2 : « esbuild » dans un COMMENTAIRE seulement, et deno bundle → non protégé
  // D4 : serveur vite avec découverte → scan ; avec noDiscovery + entries [] → pas de scan
  "src/__tests__/g.test.js": 'import { createServer } from "vite";\nawait createServer({ root: "x" });\n',
  "src/__tests__/h.test.js": 'import { createServer } from "vite";\nawait createServer({ optimizeDeps: { noDiscovery: true, entries: [] } });\n',
  // D3 : CLI vite lancé avec path.join(…) (la « ) » avant la virgule)
  "src/__tests__/i.test.js": 'import cp from "node:child_process";\nimport path from "node:path";\ncp.execFileSync(process.execPath, [path.join(W, "node_modules/vite/bin/vite.js"), "build"]);\n',
  "src/__tests__/f.test.js": '// esbuild : ancien commentaire\nimport cp from "node:child_process";\ncp.spawnSync("deno", ["bundle", "src/neutral.js"]);\n',
};
for (const [rel, text] of Object.entries(DATEIEN)) { const p = path.join(T, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); }
const git = (...a) => cp.execFileSync("git", ["-C", T, "-c", "user.name=banc", "-c", "user.email=banc@local", ...a], { encoding: "utf8" });
git("init", "-q"); git("add", "--", ...Object.keys(DATEIEN).filter((f) => !f.includes("/lib/")));   // le fichier « paie » reste hors index (nommé, jamais donné à git) git("commit", "-q", "-m", "synthetique");

afterAll(() => {
  for (const rel of Object.keys(DATEIEN)) try { fs.unlinkSync(path.join(T, rel)); } catch { /* absent */ }
  for (const d of ["src/lib", "src/__tests__", "src"]) try { fs.rmdirSync(path.join(T, d)); } catch { /* non vide */ }
  try { fs.rmSync(path.join(T, ".git"), { recursive: true, force: true }); fs.rmdirSync(T); } catch { /* reste dans tmp */ }
});

describe("(2) dépôt synthétique : compte par le NOM, verdicts", () => {
  const journalVorher = () => { const j = process.env.PAIE_GARDE_JOURNAL; return j && fs.existsSync(j) ? fs.readFileSync(j, "utf8").split("\n").filter(Boolean).length : 0; };
  it("a (rolldown → mitte → lib/lohn.js) : 1 paie, i-garde ; b (neutre) : ii-0 ; c (buildSync) : SORTI ; d (pas natif) : absent", () => {
    const vor = journalVorher();
    const r = berechnen(T);
    const by = Object.fromEntries(r.baenke.map((b) => [b.banc, b]));
    expect(by["src/__tests__/a.test.js"]).toMatchObject({ paieStatisch: 1, paieGesamt: 1, geschuetzt: true, urteil: "i-garde", bouchonMoeglich: true });
    expect(by["src/__tests__/b.test.js"]).toMatchObject({ paieGesamt: 0, urteil: "ii-0", bouchonMoeglich: false });
    expect(by["src/__tests__/c.test.js"]).toMatchObject({ paieGesamt: 1, geschuetzt: false, urteil: "SORTI", bouchonMoeglich: false });
    expect(by["src/__tests__/d.test.js"]).toBe(undefined);
    expect(by["src/__tests__/e.test.js"]).toMatchObject({ dyn: true, paieGesamt: 0, geschuetzt: true, urteil: "i-garde" });
    expect(by["src/__tests__/f.test.js"]).toMatchObject({ dyn: true, geschuetzt: false, urteil: "SORTI" });
    expect(by["src/__tests__/f.test.js"].gruende.join(" ")).toMatch(/deno/);
    expect(by["src/__tests__/g.test.js"]).toMatchObject({ scan: true, geschuetzt: true, urteil: "i-garde" });
    expect(by["src/__tests__/h.test.js"]).toMatchObject({ scan: false });
    expect(by["src/__tests__/i.test.js"]).toMatchObject({ dyn: true, geschuetzt: true });
    expect(r.sorti).toEqual(["src/__tests__/c.test.js", "src/__tests__/f.test.js"]);
    expect(JSON.stringify(r)).not.toMatch(/lohn/i);   // le NOM du module de paie n'est jamais écrit
    expect(journalVorher()).toBe(vor);                // aucune lecture de paie tentée (la wache aurait écrit un refus)
  });
});

describe("(3) R9 : « bin/vite » borné ; (4) classe A de la liste serveur entièrement dans le .json", () => {
  it("R9 : bin/vite en fin de ligne, suivi d'un guillemet, bin/vite-node → pris ; .bin/vitest → pas pris", () => {
    for (const t of ["node ./bin/vite", 'x("./bin/vite")', "npx bin/vite-node x"]) expect(NATIF_GREP.test(t), t).toBe(true);
    expect(NATIF_GREP.test("node node_modules/.bin/vitest run x")).toBe(false);
  });
  // R3 (K-REVUE-3, 00:46Z) : la liste est lue D'ABORD dans l'ARBRE ; la réf. nommée n'est qu'un repli ; ni l'un ni l'autre → ROUGE.
  const LISTE = "docs/c3/serveur-bouchon-1219-bancs.txt";
  const klasseAText = (wurzel, ref) => {
    const p = path.join(wurzel, LISTE);
    if (fs.existsSync(p)) return { quelle: "arbre", text: fs.readFileSync(p, "utf8") };
    try { return { quelle: `réf ${ref}`, text: cp.execFileSync("git", ["show", `${ref}:${LISTE}`], { cwd: wurzel, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }) }; }
    catch { throw new Error(`classe A introuvable : ni ${LISTE} dans l'arbre, ni la réf ${ref} — ROUGE`); }
  };
  it("R3 contre-épreuves : (a) fichier dans l'arbre, réf absente → lu par l'arbre ; (b) ni fichier ni réf → ROUGE", () => {
    const REF_ABSENTE = "refs/heads/n-existe-pas-1219";
    expect(() => klasseAText(T, REF_ABSENTE)).toThrow(/introuvable.*ROUGE/);   // (b)
    const p = path.join(T, LISTE); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, "## A\nsrc/__tests__/a.test.js\n");
    try { expect(klasseAText(T, REF_ABSENTE)).toEqual({ quelle: "arbre", text: "## A\nsrc/__tests__/a.test.js\n" }); }   // (a)
    finally { fs.unlinkSync(p); for (const d of ["docs/c3", "docs"]) try { fs.rmdirSync(path.join(T, d)); } catch { /* non vide */ } }
  });
  it("chaque banc de la classe A (docs/c3/serveur-bouchon-1219-bancs.txt : arbre, sinon réf. git NOMMÉE) présent ici figure dans le .json, sinon ROUGE avec son nom", () => {
    const { text } = klasseAText(WURZEL, process.env.NATIF_SERVEUR_REF || "origin/c3/serveur-bouchon-1219");
    const a = []; let inA = false;
    for (const l of text.split("\n")) { if (l.startsWith("## ")) inA = l.trim() === "## A"; else if (inA && l.trim() && !l.startsWith("#")) a.push(l.trim().split(/\s/)[0]); }
    expect(a.length, "classe A vide : liste illisible").toBeGreaterThan(200);
    const json = new Set(JSON.parse(fs.readFileSync(path.join(WURZEL, LISTE_JSON), "utf8")).baenke.map((b) => b.banc));
    const paie = a.filter((b) => PAIE_NAME(b)).length;   // un banc nommé paie n'est jamais au .json (compte seul, nom jamais écrit)
    const hier = a.filter((b) => !PAIE_NAME(b) && fs.existsSync(path.join(WURZEL, b)));
    const fehlt = hier.filter((b) => !json.has(b));
    expect(fehlt, `classe A absente du .json (paie exclue par le nom : ${paie})`).toEqual([]);
  });
});
