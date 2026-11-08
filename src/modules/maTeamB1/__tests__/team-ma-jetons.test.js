// 08.11.2026 · LAUF 4 · B1 — TEAM MA SUR LES JETONS MA (ordre de B, décision de A x6bc).
//  ① plus aucun `mx-tm` (préfixe de la palette MA, ma-app.js `.maapp .mx-tm`) dans la feuille ni les JSX ;
//  ② chaque jeton MA cité par la feuille existe dans la palette MA (ma-jetons-werte.json) ;
//  ③ les couleurs dédiées sont DÉDOUBLONNÉES : une valeur claire + une sombre = un seul jeton ;
//  ④ la feuille ne cite que des jetons déclarés (dédiés, MA, ou variables locales de la feuille).
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const lies = (f) => readFileSync(join(M, f), "utf8");
const QUELLEN = ["team-maquette.css", "team-tokens.css", "team-abteilungen.css", "team-app-schutz.css", "TeamGesendet.jsx", "gesendetGruppen.js",
  ...readdirSync(join(M, "brut")).map((f) => "brut/" + f)];
export const doppelte = (jetons) => {
  const k = jetons.filter((j) => !j.palette).map((j) => j.hell + "|" + j.dunkel);
  return k.filter((x, i) => k.indexOf(x) !== i);
};

describe("Team MA · jetons MA", () => {
  const jetons = JSON.parse(lies("team-tokens.json"));
  const ma = JSON.parse(lies("werkzeug/ma-jetons-werte.json"));
  it("aucun préfixe mx-tm (pris par la palette MA)", () => {
    const fautifs = QUELLEN.filter((f) => /(?<![\w-])-{0,2}mx-tm(?![\w])/.test(lies(f).replace(/\/\*[\s\S]*?\*\//g, "")));
    expect(fautifs).toEqual([]);
  });
  it("les jetons MA cités existent dans la palette MA", () => {
    const pal = jetons.filter((j) => j.palette);
    expect(pal.length).toBeGreaterThan(10);
    expect(pal.map((j) => j.name).filter((n) => !ma[n])).toEqual([]);
  });
  it("couleurs dédiées dédoublonnées (valeur claire + sombre = un jeton)", () => {
    expect(doppelte(jetons)).toEqual([]);
    expect(doppelte([{ hell: "#fff", dunkel: "#000" }, { hell: "#fff", dunkel: "#000" }])).toHaveLength(1); // contre-preuve
  });
  it("la feuille ne cite que des jetons déclarés", () => {
    const css = lies("team-maquette.css");
    const lokal = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
    const bekannt = new Set([...jetons.map((j) => j.name), ...Object.keys(ma), ...lokal,
      ...[...lies("team-abteilungen.css").matchAll(/(--[\w-]+):/g)].map((m) => m[1])]);
    const zitiert = [...new Set([...css.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]))];
    expect(zitiert.filter((n) => n.startsWith("--mx-team-") && !bekannt.has(n))).toEqual([]);
  });
});
