// C2-PAIE-GARDE (I11) · banc : scripts/c2-paie/graphe.mjs --check sur l'état de la branche.
// Déjà là (non refait) : keine-paie.test.js (v2/*.js, via kern/__tests__/reinheit.js) — ce banc ne le remplace pas.
// Ajouté : le graphe part des fichiers AJOUTÉS/MODIFIÉS par la branche (y compris .jsx, bancs, hors v2), suit les imports
// statiques et dynamiques, s'arrête au CHEMIN de paie sans jamais ouvrir le fichier, et rend la chaîne complète.
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { join, resolve, relative } from "node:path";
import { estPaie, importsDe, chaine, controler, source, dansBanc, PAIE_BANC } from "../../../../scripts/c2-paie/graphe.mjs";

const RACINE = resolve(__dirname, "../../../..");
const BASE = "origin/reprise/pose-1217-l";
const baseLa = (() => { try { execFileSync("git", ["rev-parse", "--verify", "-q", `${BASE}^{commit}`], { cwd: RACINE, stdio: "pipe" }); return true; } catch { return false; } })();

// Une source espion : toute lecture d'un chemin de paie fait échouer le banc.
const espion = (src, lus = []) => ({ ...src, lire: (rel) => { if (estPaie(rel)) throw new Error(`paie OUVERTE : ${rel}`); lus.push(rel); return src.lire(rel); } });

// Le seul cas connu, pris en charge par C2-RELECTURE (ne pas le refaire ici). Toute AUTRE chaîne fautive rend ce banc rouge.
const CONNU = ["src/modules/v2/kanal/chatEreignis.js", "src/modules/zwillingZustand/assistenten.js", "src/data/backendFlag.js", "src/lib/lohnEntscheide1111.js"];
const estConnu = (l) => JSON.stringify(l.chaine) === JSON.stringify(CONNU);

// I131b (19.12, décision C1 05:36Z) : quatre bancs C1 importent la logique de semaine EN DIRECT, et c'est voulu ; aucun relais.
// Exceptions par CHEMIN EXACT (ni motif ni glob), et seulement pour la chaîne à deux maillons « ce banc → la semaine ».
const SEMAINE = "src/lib/woche.js"; // un chemin, jamais ouvert
const EXCEPTIONS_C1 = [
  "src/__tests__/daten-offenbach/kunde-infrago-fusion-pglite.test.js", // banc C1 de la logique semaine, import direct voulu
  "src/__tests__/quellen-a15/bestaetigung-version-kette-1219.test.js", // banc C1 de la logique semaine, import direct voulu
  "src/__tests__/vitesse-1218/week-einsaetze-gemerkt.test.js", // banc C1 de la logique semaine, import direct voulu
  "src/modules/v2/ansicht/terrain/__tests__/am-datum-1219.test.jsx", // banc C1 de la logique semaine, import direct voulu
];
const estExceptionC1 = (l) => l.chaine.length === 2 && l.chaine[1] === SEMAINE && EXCEPTIONS_C1.includes(l.chaine[0]);
const resteFautif = (l) => !estConnu(l) && !estExceptionC1(l);

describe("C2-PAIE-GARDE · liste de paie (par chemin seulement)", () => {
  it("reconnaît chaque entrée de la règle, et la même expression que le banc keine-paie", () => {
    for (const f of ["src/lib/lohnEntscheide1111.js", "src/lib/lohnKontoProfile.js", "src/lohnsaetze.json", "src/modules/lohn/x/y.jsx",
      "src/components/AbwesenheitenView.jsx", "src/lib/woche.js", "src/x/vertretungQuelle.js", "src/y/lohnPruefung.js", "src/styles/refonte/lohn.js"]) {
      expect(estPaie(f), f).toBe(true);
    }
    for (const f of ["src/lib/roles.js", "src/modules/v2/kanal/chatEreignis.js", "src/modules/bestaetigung/hooks.js", "src/lib/wochenplan.js"]) {
      expect(estPaie(f), f).toBe(false);
    }
    // C 1219d : l'essai a durci PAIE_BANC (I160k : /i + maLohnSicht.js) — la référence suit le durcissement, jamais l'inverse.
    expect(PAIE_BANC.source).toBe(String.raw`(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$|maLohnSicht\.js$`);
    expect(PAIE_BANC.flags).toContain("i");
  });
  it("lit seulement les lignes d'import : statique, export from, multi-lignes, dynamique, effet de bord", () => {
    const t = [`import a from "./a.js";`, `export { b } from './b';`, `import {`, `  c,`, `} from "./c.jsx";`,
      `const L = lazy(() => import("./d.jsx"));`, `import "./e.css";`, `const s = "pas un import";`].join("\n");
    expect(importsDe(t)).toEqual(["./a.js", "./b", "./c.jsx", "./d.jsx", "./e.css"]);
  });
});

describe("C2-PAIE-GARDE · chaîne sans ouvrir la paie", () => {
  const FICHIERS = {
    "src/modules/v2/x/start.js": `import { a } from "./a";\nconst B = () => import("../../outil/b.jsx");`,
    "src/modules/v2/x/a.js": `export const a = 1;`,
    "src/modules/outil/b.jsx": `import w from "../../lib/woche.js";`,
    "src/lib/woche.js": "PAIE — ne doit jamais être lu",
    "src/modules/v2/x/propre.js": `import { a } from "./a.js";`,
  };
  const faux = { existe: (r) => r in FICHIERS, lire: (r) => FICHIERS[r] };
  it("suit l'import dynamique et .jsx, rend la chaîne complète, n'ouvre jamais le fichier de paie", () => {
    const lus = [];
    expect(chaine(espion(faux, lus), "src/modules/v2/x/start.js")).toEqual(["src/modules/v2/x/start.js", "src/modules/outil/b.jsx", "src/lib/woche.js"]);
    expect(lus.some(estPaie)).toBe(false);
    expect(chaine(espion(faux), "src/modules/v2/x/propre.js")).toBe(null);
  });
  it("périmètre du banc keine-paie : v2, .js/.mjs, hors __tests__", () => {
    expect(dansBanc("src/modules/v2/kanal/chatEreignis.js")).toBe(true);
    expect(dansBanc("src/modules/v2/ansicht/V2Krise.jsx")).toBe(false);
    expect(dansBanc("src/modules/v2/kanal/__tests__/x.test.js")).toBe(false);
    expect(dansBanc("src/modules/zwillingZustand/assistenten.js")).toBe(false);
  });
});

describe("C2-PAIE-GARDE · --check sur l'état de la branche", () => {
  it(baseLa ? `aucune chaîne fautive contre ${BASE} (hors le cas connu chatEreignis, confié à C2-RELECTURE)` : "base absente : tout src/modules/v2 (périmètre keine-paie) sans chaîne", () => {
    if (baseLa) {
      const r = controler({ base: BASE, enveloppe: espion });
      const autres = r.fautifs.filter(resteFautif).map((l) => `[${l.verdict}] ${l.chaine.join(" → ")}`);
      expect(autres).toEqual([]);
    } else {
      const src = espion(source(null));
      const V2 = join(RACINE, "src/modules/v2");
      const alle = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? alle(p) : [relative(RACINE, p)]; });
      const fautifs = alle(V2).filter(dansBanc).map((f) => chaine(src, f)).filter((c) => c && JSON.stringify(c) !== JSON.stringify(CONNU));
      expect(fautifs).toEqual([]);
    }
  }, 60000);
});

describe("C2-PAIE-GARDE · exceptions C1 de la semaine (I131b) : quatre chemins exacts, rien d'autre", () => {
  const ligne = (chaine) => ({ fichier: chaine[0], chaine, verdict: "import direct nouveau", fautif: true });
  it("les quatre bancs C1 nommés passent, par leur chemin exact", () => {
    expect(EXCEPTIONS_C1).toHaveLength(4);
    for (const f of EXCEPTIONS_C1) expect(resteFautif(ligne([f, SEMAINE])), f).toBe(false);
  });
  it("contre-épreuve : un 5e banc neuf qui importe la semaine reste ROUGE", () => {
    expect(resteFautif(ligne(["src/__tests__/vitesse-1218/week-einsaetze-gemerkt-2.test.js", SEMAINE]))).toBe(true);
    expect(resteFautif(ligne(["src/__tests__/c2-neu/semaine-pglite.test.js", SEMAINE]))).toBe(true);
  });
  it("contre-épreuve : un fichier src (hors banc) qui importe la semaine reste ROUGE, même par un banc exempté", () => {
    expect(resteFautif(ligne(["src/modules/v2/ansicht/terrain/amDatum.js", SEMAINE]))).toBe(true);
    // un banc exempté qui passe par un relais : la chaîne a trois maillons, l'exception ne s'applique pas
    expect(resteFautif(ligne([EXCEPTIONS_C1[0], "src/lib/relais.js", SEMAINE]))).toBe(true);
    // le même chemin exempté vers une AUTRE cible de paie reste rouge
    expect(resteFautif(ligne([EXCEPTIONS_C1[1], "src/lib/lohnEntscheide1111.js"]))).toBe(true);
  });
  it("contre-épreuve par le graphe : un src hors banc qui importe la semaine donne une chaîne, sans ouvrir la paie", () => {
    // la ligne d'import est assemblée en morceaux : écrite d'un bloc, ce banc deviendrait lui-même un importeur aux yeux du graphe
    const IMPORT_SEMAINE = ["import { w } fro", "m ", '"', "../../../lib/woche.js", '"', ";"].join("");
    const FICHIERS = { "src/modules/v2/x/semaine.js": IMPORT_SEMAINE, [SEMAINE]: "PAIE — ne doit jamais être lu" };
    const lus = [];
    const c = chaine(espion({ existe: (r) => r in FICHIERS, lire: (r) => FICHIERS[r] }, lus), "src/modules/v2/x/semaine.js");
    expect(c).toEqual(["src/modules/v2/x/semaine.js", SEMAINE]);
    expect(lus.some(estPaie)).toBe(false);
    expect(resteFautif(ligne(c))).toBe(true);
  });
});
