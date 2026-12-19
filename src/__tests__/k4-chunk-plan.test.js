// ============================================================
//  K4-GPT-PERF-BUNDLE · 30.10.2026 (Koordinator #43 6517876057, Punkt 7 ;
//  Audit 34 Befunde 1, 3, 4) — DER SCHNITT DER MORCEAUX, AM ECHTEN BUNDLER.
//
//  Ein Mini-Baum mit der Form der App (Einstieg → supabase → import(rechte),
//  import(App) ; App → styles, Boot-Modul, zwei faule Schirme mit gemeinsamem
//  Modul) wird mit rolldown und den Gruppen + dem Plugin AUS vite.config.js
//  gebaut. Gepinnt :
//   ① rechte.js liegt im Einstieg — nicht in `geteilt` ;
//   ② der Boot-Graph (Einstieg + App, statisch) enthält das Modul nicht, das
//     nur faule Schirme teilen ; es liegt in `geteilt-spaet` ;
//   ③ react in `vendor-start`, styles.js in `stil` ; beide importieren keinen
//     App-Chunk und behalten ihren Namen, wenn sich App-Code ändert ;
//   ④ der Build bricht ab, wenn assets/ mehr Dateien hat als MAX_ASSETS (sw.js) ;
//   ⑤ K-MZ-CHUNKS (compte 3, 19.12.2026) : la porte du Tagesbericht (faule, depuis App) ne tire PAS geteilt-spaet —
//     ce qu'elle partage va dans geteilt-tb ; contre-épreuve : sans TB_DAZU, elle tire geteilt-spaet comme avant.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "rolldown";
import config from "../../vite.config.js";

const REPO = fileURLToPath(new URL("../..", import.meta.url));
let tmp;
const BAUM = {
  "src/main.jsx": `import React from "react"; import { C } from "./styles/tokens.js"; import { sb } from "./supabase.js"; import { rolle } from "./lib/roles.js";
console.log(React.version, C, sb, rolle); import("./legacy/App.jsx").then((m) => m.default());`,
  "src/supabase.js": `export const sb = "sb"; console.log("sb"); import("./lib/rechte.js").then((m) => m.starteRechte());`,
  "src/lib/roles.js": `export const rolle = "r"; console.log("roles");`,
  "src/lib/rechte.js": `import { katalog } from "./rechteKatalog.js"; import { rolle } from "./roles.js"; export const starteRechte = () => console.log(katalog, rolle);`,
  "src/lib/rechteKatalog.js": `export const katalog = "k"; console.log("katalog");`,
  "src/styles/tokens.js": `export const C = { gold: "#c90" }; console.log("tokens");`,
  "src/styles.js": `import { C } from "./styles/tokens.js"; export const CSS = ".x{color:" + C.gold + "}"; console.log("styles");`,
  "src/lib/boot.js": `export const boot = "boot"; console.log("boot");`,
  // spaet.js braucht selbst ein Boot-Modul : rolldown zieht Abhängigkeiten in die Gruppe (gemessen 30.10.).
  "src/lib/spaet.js": `import { boot } from "./boot.js"; export const spaet = "spaet" + boot; console.log("spaet");`,
  "src/legacy/App.jsx": `import { CSS } from "../styles.js"; import { boot } from "../lib/boot.js"; import { starteRechte } from "../lib/rechte.js";
export default function App() { console.log(CSS, boot, starteRechte, "APP-V1"); import("../screens/A.jsx").then((m) => m.a()); import("../screens/B.jsx").then((m) => m.b()); import("../lib/dokument/planFolger.js").then((m) => m.folge()); import("../modules/tagesbericht/index.js").then((m) => m.tb()); import("../screens/C.jsx").then((m) => m.c()); }`,
  // planFolger : faul, aber beim Boot ohne Geste geladen (HUELLE_DAZU) ; teilt `einmal.js` mit Schirm B.
  "src/lib/dokument/planFolger.js": `import { einmal } from "./einmal.js"; export const folge = () => console.log(einmal);`,
  "src/lib/dokument/einmal.js": `export const einmal = "einmal"; console.log("einmal");`,
  "src/screens/A.jsx": `import { spaet } from "../lib/spaet.js"; import { boot } from "../lib/boot.js"; import { CSS } from "../styles.js"; export const a = () => console.log(spaet, boot, CSS);`,
  // K-MZ-CHUNKS ⑤ : la porte du Tagesbericht partage tbTeil.js (→ tbTief.js) avec l'écran C, qui partage aussi spaet.js avec A et B.
  "src/modules/tagesbericht/index.js": `import { tbTeil } from "../../lib/tbTeil.js"; import { boot } from "../../lib/boot.js"; export const tb = () => console.log(tbTeil, boot);`,
  "src/lib/tbTeil.js": `import { tief } from "./tbTief.js"; export const tbTeil = "tb" + tief; console.log("tbTeil");`,
  "src/lib/tbTief.js": `export const tief = "tief"; console.log("tief");`,
  "src/screens/C.jsx": `import { tbTeil } from "../lib/tbTeil.js"; import { spaet } from "../lib/spaet.js"; export const c = () => console.log(tbTeil, spaet);`,
  "src/screens/B.jsx": `import { spaet } from "../lib/spaet.js"; import { boot } from "../lib/boot.js"; import { einmal } from "../lib/dokument/einmal.js"; export const b = () => console.log(spaet, boot, einmal);`,
};

function schreiben(baum) { for (const [f, t] of Object.entries(baum)) { fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), t); } }
const gruppen = () => config.build.rolldownOptions.output.codeSplitting.groups;
const plugins = () => (config.plugins || []).flat().filter((p) => p && /^k4-/.test(p.name)).map(({ apply, ...p }) => p);   // eslint-disable-line no-unused-vars

async function bauen({ mitPlugins = plugins(), mitGruppen = gruppen() } = {}) {
  const r = await build({ input: path.join(tmp, "src/main.jsx"), cwd: tmp, write: false, logLevel: "silent", plugins: mitPlugins,
    output: { dir: path.join(tmp, "out"), codeSplitting: { groups: mitGruppen } } });
  const chunks = r.output.filter((c) => c.type === "chunk");
  const wo = (endung) => { const c = chunks.find((x) => Object.keys(x.modules).some((m) => m.split("\\").join("/").endsWith(endung))); return c ? c.fileName : null; };
  const entry = chunks.find((c) => c.isEntry);
  const by = Object.fromEntries(chunks.map((c) => [c.fileName, c]));
  const statisch = (starts) => { const s = new Set(starts); const st = [...starts]; while (st.length) { const a = st.pop(); for (const b of (by[a] && by[a].imports) || []) if (!s.has(b)) { s.add(b); st.push(b); } } return s; };
  return { chunks, wo, entry, by, statisch };
}

beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "k4-chunk-plan-"));
  fs.symlinkSync(path.join(REPO, "node_modules"), path.join(tmp, "node_modules"));
  schreiben(BAUM);
});
afterAll(() => { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

describe("K4 · der Schnitt der Morceaux (rolldown, Gruppen aus vite.config.js)", () => {
  it("① rechte.js (und sein Katalog) liegen im Einstieg, nicht in geteilt", async () => {
    const b = await bauen();
    expect(b.wo("/src/lib/rechte.js")).toBe(b.entry.fileName);
    expect(b.wo("/src/lib/rechteKatalog.js")).toBe(b.entry.fileName);
  });

  it("② der Boot-Graph (Einstieg + App, statisch) trägt das nur von faulen Schirmen geteilte Modul nicht", async () => {
    const b = await bauen();
    const app = b.wo("/src/legacy/App.jsx");
    const boot = b.statisch([b.entry.fileName, app]);
    expect(b.wo("/src/lib/spaet.js")).toMatch(/^geteilt-spaet-/);
    expect(boot.has(b.wo("/src/lib/spaet.js"))).toBe(false);
    expect(boot.has(b.wo("/src/lib/boot.js"))).toBe(true);   // was App braucht, bleibt im Boot
    expect(b.wo("/src/lib/dokument/einmal.js")).not.toMatch(/^geteilt-spaet-/);   // planFolger lädt beim Boot : sein Teil nicht « spät »
  });

  it("③ vendor-start und stil : eigene Chunks, ohne App-Import, Name stabil über eine App-Änderung", async () => {
    const v1 = await bauen();
    const vendor = v1.wo("/node_modules/react/index.js"); const stil = v1.wo("/src/styles.js");
    expect(vendor).toMatch(/^vendor-start-/);
    expect(stil).toMatch(/^stil-/);
    expect(v1.statisch([stil]).has(v1.entry.fileName)).toBe(false);
    expect(v1.statisch([vendor]).has(v1.entry.fileName)).toBe(false);
    expect(v1.statisch([v1.entry.fileName]).has(stil)).toBe(false);   // stil lädt nicht vor der Maske
    schreiben({ "src/legacy/App.jsx": BAUM["src/legacy/App.jsx"].replace("APP-V1", "APP-V2"), "src/supabase.js": BAUM["src/supabase.js"].replace('"sb"', '"sb2"') });
    try {
      const v2 = await bauen();
      expect(v2.wo("/src/legacy/App.jsx")).not.toBe(v1.wo("/src/legacy/App.jsx"));   // der Zug ändert App …
      expect(v2.entry.fileName === v1.entry.fileName && v2.entry.code === v1.entry.code).toBe(false);
      expect(v2.wo("/node_modules/react/index.js")).toBe(vendor);                      // … nicht vendor-start
      expect(v2.wo("/src/styles.js")).toBe(stil);                                       // … nicht stil
    } finally { schreiben(BAUM); }
  });

  it("④ mehr Dateien unter assets/ als MAX_ASSETS (public/sw.js) bricht den Build", async () => {
    const { maxAssetsAus, assetGrenze } = await import("../../scripts/lib/chunk-plan.mjs");
    const max = maxAssetsAus(fs.readFileSync(path.join(REPO, "public/sw.js"), "utf8"));
    expect(max).toBeGreaterThanOrEqual(100);
    const g = (config.plugins || []).flat().find((p) => p && p.name === "k4-asset-grenze");
    expect(g).toBeTruthy();
    const bundle = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => ["assets/x" + i + ".js", {}]));
    const fehler = [];
    const ctx = { error: (m) => { fehler.push(m); throw new Error(m); } };
    expect(() => g.generateBundle.call(ctx, {}, bundle(max))).not.toThrow();
    expect(() => g.generateBundle.call(ctx, {}, bundle(max + 1))).toThrow(/MAX_ASSETS/);
    expect(() => assetGrenze(3).generateBundle.call(ctx, {}, { "index.html": {}, ...bundle(3) })).not.toThrow();
  });

  it("⑤ K-MZ-CHUNKS : la porte du Tagesbericht ne tire pas geteilt-spaet (son partagé est dans geteilt-tb) ; sans TB_DAZU, si", async () => {
    const { TB_DAZU, chunkPlan } = await import("../../scripts/lib/chunk-plan.mjs");
    expect(TB_DAZU).toEqual(["/src/modules/tagesbericht/index.js", "/src/modules/planspiel1215/host/spaet.js"]);
    const b = await bauen();
    const tb = b.wo("/src/modules/tagesbericht/index.js"), c = b.wo("/src/screens/C.jsx");
    expect(b.wo("/src/lib/tbTeil.js")).toMatch(/^geteilt-tb-/);
    expect(b.wo("/src/lib/tbTief.js")).toMatch(/^geteilt-tb-/);   // fermé sur ses dépendances
    expect(b.wo("/src/lib/spaet.js")).toMatch(/^geteilt-spaet-/);   // le partagé des autres écrans reste « spät »
    const tbHuelle = b.statisch([tb]);
    expect([...tbHuelle].some((f) => /^geteilt-spaet-/.test(f))).toBe(false);
    expect(tbHuelle.has(b.wo("/src/lib/tbTeil.js"))).toBe(true);
    const cHuelle = b.statisch([c]);   // l'écran C charge les deux : même code au total
    expect(cHuelle.has(b.wo("/src/lib/tbTeil.js")) && cHuelle.has(b.wo("/src/lib/spaet.js"))).toBe(true);
    const boot = b.statisch([b.entry.fileName, b.wo("/src/legacy/App.jsx")]);
    expect(boot.has(b.wo("/src/lib/tbTeil.js"))).toBe(false);   // ni au boot
    // contre-épreuve : le même découpage sans la porte → elle tire geteilt-spaet (l'état d'avant K-MZ-CHUNKS)
    const alt = chunkPlan({ tbDazu: [] });
    const a = await bauen({ mitPlugins: [alt.plugin].flat().map(({ apply, ...p }) => p), mitGruppen: alt.gruppen });   // eslint-disable-line no-unused-vars
    expect(a.wo("/src/lib/tbTeil.js")).toMatch(/^geteilt-spaet-/);
    expect([...a.statisch([a.wo("/src/modules/tagesbericht/index.js")])].some((f) => /^geteilt-spaet-/.test(f))).toBe(true);
  });
});
