// ============================================================
//  A.l-perf · C1 · 11.11.2026 — UN ÉCRAN MONTÉ SANS GESTE NE TIRE PAS « geteilt-spaet ».
//
//  MESURÉ (RAPPORT-a-l-perf-1111.md, « avant » sur 2b8611932f) : au démarrage
//  de l'Einsatzleitung et de la Lohn, `geteilt-spaet` (380 Ko gz, 11 % exécuté)
//  et `vendor` (20 Ko gz) partent AVANT « utilisable », à ~4,1 s — une vague de
//  plus. La cause n'est pas un geste de l'utilisateur : la coque d'App rend
//  `ZentraleBand` (App.jsx:5683) et `DispoTeamLeiste` (App.jsx:5719) hors de
//  tout `view===…`. Ces deux écrans paresseux sont donc du DÉMARRAGE, et leur
//  enveloppe statique appartient à la Hülle (scripts/lib/chunk-plan.mjs,
//  HUELLE_DAZU) — sinon le partagé qu'ils touchent reste dans `geteilt-spaet`
//  et le démarrage télécharge tout ce chunk pour en exécuter un neuvième.
//
//  Ce banc tient la RÈGLE, pas un temps : aucune borne de durée, aucun seuil
//  d'octets. Il échoue dès qu'un module monté sans geste sort de la Hülle.
//  La mesure du gain est à part (scripts/l-perf/demarrage-mesure.mjs).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "rolldown";
import config from "../../../vite.config.js";
import { bootPlan, HUELLE_DAZU } from "../../../scripts/lib/chunk-plan.mjs";

const REPO = fileURLToPath(new URL("../../..", import.meta.url));

/** Les écrans que la coque d'App rend SANS geste (App.jsx hors de tout `view===…`). */
const OHNE_GESTE = [
  "/src/modules/gemeinsam/ZentraleBand.jsx",
  "/src/modules/dispoteam/components/DispoTeamLeiste.jsx",
];
/** C1c · ce que le DÉMARRAGE précharge de lui-même (mes fichiers de src/lib). Même règle :
 *  un module que personne n'a demandé ne doit pas tirer `geteilt-spaet` derrière lui.
 *  MESURÉ : préchargé, `KraftstoffLeitstand` (34 Ko gz) tirait 400 Ko gz (geteilt-spaet 380
 *  + vendor 20). Dans la Hülle, son partagé coûte 11 Ko gz à `geteilt`, une fois pour toutes. */
const VORGELADEN = ["/src/modules/kraftstoff/components/KraftstoffLeitstand.jsx"];

// ---------- ① la règle, sur un graphe à la forme de l'app ----------
//  entrée --dyn--> App --dyn--> ZentraleBand --stat--> partage <--stat-- écran à la demande
const G = {
  "/src/main.jsx": { isEntry: true, importedIds: ["/src/supabase.js"], dynamicallyImportedIds: ["/src/legacy/App.jsx"] },
  "/src/supabase.js": { importedIds: [], dynamicallyImportedIds: [] },
  "/src/legacy/App.jsx": { importedIds: [], dynamicallyImportedIds: OHNE_GESTE.concat(["/src/screens/AufGeste.jsx"]) },
  "/src/modules/gemeinsam/ZentraleBand.jsx": { importedIds: ["/src/lib/partage.js"], dynamicallyImportedIds: [] },
  "/src/modules/dispoteam/components/DispoTeamLeiste.jsx": { importedIds: ["/src/lib/partage.js"], dynamicallyImportedIds: [] },
  "/src/modules/kraftstoff/components/KraftstoffLeitstand.jsx": { importedIds: ["/src/lib/partage.js"], dynamicallyImportedIds: [] },
  "/src/screens/AufGeste.jsx": { importedIds: ["/src/lib/partage.js", "/src/lib/nurAufGeste.js"], dynamicallyImportedIds: [] },
  "/src/lib/partage.js": { importedIds: [], dynamicallyImportedIds: [] },
  "/src/lib/nurAufGeste.js": { importedIds: [], dynamicallyImportedIds: [] },
};

describe("C1 · la Hülle du démarrage porte les écrans montés sans geste", () => {
  it("① l'enveloppe statique de ZentraleBand et DispoTeamLeiste est dans la Hülle, celle d'un écran sur geste non", () => {
    const { huelle } = bootPlan(Object.keys(G), (id) => G[id]);
    for (const m of OHNE_GESTE.concat(VORGELADEN)) {
      expect(HUELLE_DAZU, `HUELLE_DAZU doit nommer ${m} (monté sans geste, App.jsx)`).toContain(m);
      expect(huelle.has(m), `${m} dans la Hülle`).toBe(true);
    }
    expect(huelle.has("/src/lib/partage.js"), "le partagé que touche un écran sans geste est du démarrage").toBe(true);
    expect(huelle.has("/src/screens/AufGeste.jsx"), "un écran qui attend un geste n'est pas du démarrage").toBe(false);
    expect(huelle.has("/src/lib/nurAufGeste.js"), "ce que seul un écran sur geste touche n'est pas du démarrage").toBe(false);
  });
});

// ---------- ② le même arbre, au vrai bundler, avec les groupes de vite.config.js ----------
let tmp;
const BAUM = {
  "src/main.jsx": `import React from "react"; import { C } from "./styles/tokens.js"; import { sb } from "./supabase.js";
console.log(React.version, C, sb); import("./legacy/App.jsx").then((m) => m.default());`,
  "src/supabase.js": `export const sb = "sb"; console.log("sb");`,
  "src/styles/tokens.js": `export const C = { gold: "#c90" }; console.log("tokens");`,
  "src/styles.js": `import { C } from "./styles/tokens.js"; export const CSS = ".x{color:" + C.gold + "}"; console.log("styles");`,
  "src/lib/partage.js": `export const partage = "partage"; console.log("partage");`,
  "src/lib/nurAufGeste.js": `import { partage } from "./partage.js"; export const nur = "nur" + partage; console.log("nurAufGeste");`,
  "src/legacy/App.jsx": `import { CSS } from "../styles.js";
export default function App() { console.log(CSS, "APP");
  import("../modules/gemeinsam/ZentraleBand.jsx").then((m) => m.band());
  import("../modules/dispoteam/components/DispoTeamLeiste.jsx").then((m) => m.leiste());
  import("../screens/AufGeste.jsx").then((m) => m.auf());
  import("../modules/kraftstoff/components/KraftstoffLeitstand.jsx").then((m) => m.leit()); }`,
  // les deux écrans de la coque : rendus sans geste, ils partagent `partage.js` avec un écran sur geste
  "src/modules/gemeinsam/ZentraleBand.jsx": `import { partage } from "../../lib/partage.js"; export const band = () => console.log(partage);`,
  "src/modules/dispoteam/components/DispoTeamLeiste.jsx": `import { partage } from "../../../lib/partage.js"; export const leiste = () => console.log(partage);`,
  "src/screens/AufGeste.jsx": `import { partage } from "../lib/partage.js"; import { nur } from "../lib/nurAufGeste.js"; export const auf = () => console.log(partage, nur);`,
  // le préchargé (C1c) : même forme que le vrai — il partage `partage.js` avec un écran sur geste
  "src/modules/kraftstoff/components/KraftstoffLeitstand.jsx": `import { partage } from "../../../lib/partage.js"; export const leit = () => console.log(partage);`,
};
const schreiben = () => { for (const [f, t] of Object.entries(BAUM)) { fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), t); } };
const gruppen = () => config.build.rolldownOptions.output.codeSplitting.groups;
const plugins = () => (config.plugins || []).flat().filter((p) => p && /^k4-chunk-plan$/.test(p.name)).map(({ apply, ...p }) => p);   // eslint-disable-line no-unused-vars

beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lperf-c1-"));
  fs.symlinkSync(path.join(REPO, "node_modules"), path.join(tmp, "node_modules"));
  schreiben();
});
afterAll(() => { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

describe("C1 · au vrai bundler : le démarrage ne porte pas geteilt-spaet", () => {
  it("② le partagé d'un écran sans geste va dans `geteilt`, et le graphe statique du démarrage ignore `geteilt-spaet`", async () => {
    const r = await build({ input: path.join(tmp, "src/main.jsx"), cwd: tmp, write: false, logLevel: "silent", plugins: plugins(),
      output: { dir: path.join(tmp, "out"), codeSplitting: { groups: gruppen() } } });
    const chunks = r.output.filter((c) => c.type === "chunk");
    const wo = (fin) => { const c = chunks.find((x) => Object.keys(x.modules).some((m) => m.split("\\").join("/").endsWith(fin))); return c ? c.fileName : null; };
    const by = Object.fromEntries(chunks.map((c) => [c.fileName, c]));
    const statisch = (starts) => { const s = new Set(starts); const st = [...starts]; while (st.length) { const a = st.pop(); for (const b of (by[a] && by[a].imports) || []) if (!s.has(b)) { s.add(b); st.push(b); } } return s; };
    const entry = chunks.find((c) => c.isEntry);

    // le partagé que touche un écran de la coque : dans la Hülle, donc jamais « spät »
    expect(wo("/src/lib/partage.js"), "partage.js (touché sans geste)").not.toMatch(/^geteilt-spaet-/);
    // le démarrage = entrée + App + les deux écrans de la coque, statiquement
    const demarrage = statisch([entry.fileName, wo("/src/legacy/App.jsx")].concat(OHNE_GESTE.map((m) => wo(m))).filter(Boolean));
    for (const c of demarrage) expect(c, "le démarrage ne porte aucun chunk « geteilt-spaet »").not.toMatch(/^geteilt-spaet-/);
  });
});

describe("C1c · ce que le démarrage précharge de lui-même suit la même règle", () => {
  it("③ le module que kraftstoffVorladen.js précharge est nommé dans HUELLE_DAZU", async () => {
    const fs2 = await import("node:fs"); const path2 = await import("node:path");
    const SRC = fs2.readFileSync(path2.join(REPO, "src/lib/kraftstoffVorladen.js"), "utf8");
    const m = /import\("\.\.(\/modules\/[^"]+)"\)/.exec(SRC);
    expect(m, "kraftstoffVorladen.js doit précharger un module de src/modules").toBeTruthy();
    const ziel = "/src" + m[1];
    expect(VORGELADEN, "le banc et le fichier parlent du même module").toContain(ziel);
    expect(HUELLE_DAZU, `HUELLE_DAZU doit nommer ${ziel} (préchargé par le démarrage)`).toContain(ziel);
  });

  it("④ au vrai bundler : le chunk préchargé n'importe pas `geteilt-spaet`", async () => {
    const r = await build({ input: path.join(tmp, "src/main.jsx"), cwd: tmp, write: false, logLevel: "silent", plugins: plugins(),
      output: { dir: path.join(tmp, "out"), codeSplitting: { groups: gruppen() } } });
    const chunks = r.output.filter((c) => c.type === "chunk");
    const wo = (fin) => { const c = chunks.find((x) => Object.keys(x.modules).some((mm) => mm.split("\\").join("/").endsWith(fin))); return c ? c.fileName : null; };
    const by = Object.fromEntries(chunks.map((c) => [c.fileName, c]));
    const k = wo(VORGELADEN[0]);
    expect(k, "le module préchargé a son chunk").toBeTruthy();
    for (const i of (by[k] && by[k].imports) || []) expect(i, "le chunk préchargé n'importe pas geteilt-spaet").not.toMatch(/^geteilt-spaet-/);
  });
});
