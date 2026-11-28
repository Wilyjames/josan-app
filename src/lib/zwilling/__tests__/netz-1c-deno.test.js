// ============================================================
//  NETZ 1c — PREUVE DENO : la fonction edge netz-vorschlaege et le noyau pur se résolvent et tournent dans Deno,
//  sans React ni Vite, SANS COPIE du noyau (condition de M3 : « prouve que le bundle Deno les résout »).
//   ① `deno bundle` de supabase/functions/netz-vorschlaege/index.ts réussit ; le paquet porte la version du
//      passage et n'embarque ni React, ni Vite, ni le magasin de l'app, ni un module de paie ;
//   ② `deno run` d'une sonde qui importe netzLauf.js, drahtVorschlaege.js et netzKern.gen.json (with type json)
//      donne EXACTEMENT les mêmes propositions que Node pour la même LAGE.
//  Deno absent (variable DENO_BIN, sinon `deno` dans le PATH) : le banc est sauté, proprement.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { describe, it, expect } from "vitest";
import { netzLauf, LAUF_VERSION } from "../netzLauf.js";
import { DRAHT_VORSCHLAEGE } from "../drahtVorschlaege.js";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";

const DENO = (() => {
  for (const c of [process.env.DENO_BIN, "deno"].filter(Boolean)) {
    const r = spawnSync(c, ["--version"], { encoding: "utf8" });
    if (r.status === 0) return c;
  }
  return null;
})();
const RACINE = process.cwd();
const ZW = path.join(RACINE, "src/lib/zwilling");
const LAGE = {
  heute: "2026-12-01", feiertage: [], funktionen: [{ id: "f", name: "f" }], aufgaben: [],
  ablaeufe: ["arbeitsunfall", "ust_bwa", "neue_baustelle", "sicherungsplan", "wochenplan_bestaetigung"].map((id) => ({ id, name: id,
    schritte: [{ nr: 1, funktion_id: "f", titel: `${id} 1`, frist_werktage: 1 }, { nr: 2, funktion_id: "f", titel: `${id} 2`, frist_werktage: 1 }] })),
  entscheidungen: Object.entries(ENTSCHEIDUNGEN.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e })),
  glocken: [{ typ: "arbeitsunfall", objekt: "u1" }],
  dossiers: [{ id: "funktion_folge:neue_baustelle:b1", modell: "neue_baustelle", anlass: "b1", schritte: [{ nr: 1, stand: "erledigt" }, { nr: 2, stand: "offen" }] }],
};

describe.skipIf(!DENO)("NETZ 1c · Deno", () => {
  const tmp = DENO ? fs.mkdtempSync(path.join(os.tmpdir(), "netz-1c-deno-")) : "";

  it("① le paquet de la fonction edge se construit et n'embarque que le noyau : ni React, ni Vite, ni l'app, ni la paie", () => {
    const aus = path.join(tmp, "netz.js");
    const r = spawnSync(DENO, ["bundle", "--quiet", "--no-lock", "-o", aus, path.join(RACINE, "supabase/functions/netz-vorschlaege/index.ts")],
      { encoding: "utf8", cwd: tmp, timeout: 240_000 });
    expect(r.status, r.stderr).toBe(0);
    const paket = fs.readFileSync(aus, "utf8");
    expect(paket).toContain(LAUF_VERSION);
    // les modules du dépôt embarqués (marques « // …/chemin » de esbuild) : le noyau et la fonction, rien d'autre
    const ausDepot = [...paket.matchAll(/^\/\/ (?!.*node_modules)(?!.*npm)\S*\/((?:src|supabase)\/\S+)$/gm)].map((m) => m[1]);
    expect(ausDepot).toEqual(["src/lib/zwilling/netzBasis.js", "src/lib/zwilling/verdrahtungKern.js",
      "src/lib/zwilling/netzLauf.js", "src/lib/zwilling/drahtVorschlaege.js", "src/lib/zwilling/netzKern.gen.json",
      "supabase/functions/netz-vorschlaege/index.ts"]);
    expect(paket).not.toMatch(/react-dom|from ["']react["']|import\.meta\.env/);
  }, 300_000);

  it("② la sonde Deno donne les mêmes propositions que Node", () => {
    const u = (f) => pathToFileURL(path.join(ZW, f)).href;
    const sonde = path.join(tmp, "sonde.mjs");
    fs.writeFileSync(sonde, [
      `import { netzLauf } from ${JSON.stringify(u("netzLauf.js"))};`,
      `import { DRAHT_VORSCHLAEGE } from ${JSON.stringify(u("drahtVorschlaege.js"))};`,
      `import KERN from ${JSON.stringify(u("netzKern.gen.json"))} with { type: "json" };`,
      `const lage = JSON.parse(await new Response(Deno.stdin.readable).text());`,
      `console.log(JSON.stringify(netzLauf({ lage, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE })));`,
    ].join("\n"));
    const r = spawnSync(DENO, ["run", "--no-lock", "--no-config", `--allow-read=${ZW}`, sonde],
      { encoding: "utf8", cwd: tmp, input: JSON.stringify(LAGE), timeout: 120_000 });
    expect(r.status, r.stderr).toBe(0);
    const node = netzLauf({ lage: LAGE, register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
    expect(node.zeilen.length).toBeGreaterThan(0);
    expect(JSON.parse(r.stdout)).toEqual(node);
  }, 150_000);
});

// G3 (M3 t25p) — hors Deno : un contrôle de la source, toujours joué
describe("NETZ 1c · porte de la fonction", () => {
  it("G3 : la porte avant tout (même avant « env fehlt ») et en temps constant", () => {
    const src = fs.readFileSync(path.join(RACINE, "supabase/functions/netz-vorschlaege/index.ts"), "utf8");
    const porte = src.indexOf("return new Response(\"Unauthorized\", { status: 401 })");
    expect(porte).toBeGreaterThan(0);
    expect(porte).toBeLessThan(src.indexOf("env fehlt"));
    expect(src).toMatch(/!key \|\| !gleich\(req\.headers\.get\("authorization"\) \|\| "", `Bearer \$\{key\}`\)/);
    expect(src).not.toMatch(/!==\s*`Bearer/);
  });
});
