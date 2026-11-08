// 08.11.2026 · LAUF 4 · B1 — TEAM MA SUR LES JETONS MA. Réécrit B1-r2 (rejet C.rel-k4, M1/M2) :
//  ① plus aucune feuille du prototype team.html (team-maquette.css, team-tokens.css, team-abteilungen.css, brut/) ;
//  ② aucun jeton de couleur --mx-team-* défini ni cité : chaque var() de couleur cité par le module
//     est un jeton MA (werkzeug/ma-jetons-werte.json, relevé de la palette) ou une échelle de la maison (--fs-, --fw-) ;
//  ③ aucun préfixe mx-tm (pris par la palette) ; ④ le module écrit à la main reste petit (ce qui manque seulement).
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const lies = (f) => readFileSync(join(M, f), "utf8");
export const QUELLEN = () => readdirSync(M).filter((f) => /\.(css|jsx|js)$/.test(f));
const ohneKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("Team MA · palette seule, jetons MA", () => {
  const ma = JSON.parse(lies("werkzeug/ma-jetons-werte.json"));
  it("aucune feuille ni conversion du prototype team.html", () => {
    for (const f of ["team-maquette.css", "team-tokens.css", "team-abteilungen.css", "brut"]) expect(existsSync(join(M, f)), f).toBe(false);
  });
  it("aucun jeton --mx-team-* (défini ou cité), aucun préfixe mx-tm", () => {
    const fautifs = QUELLEN().filter((f) => /--mx-team-|(?<![\w-])-{0,2}mx-tm(?![\w])/.test(ohneKommentar(lies(f))));
    expect(fautifs).toEqual([]);
  });
  it("chaque var() cité est un jeton MA ou une échelle de la maison", () => {
    const zitiert = new Set(QUELLEN().flatMap((f) => [...ohneKommentar(lies(f)).matchAll(/var\((--[\w-]+)/g)].map((m) => m[1])));
    const fremd = [...zitiert].filter((n) => !ma[n] && !/^--(fs|fw)-/.test(n) && n !== "--c");
    expect(fremd).toEqual([]);
    expect(zitiert.size).toBeGreaterThan(8);
  });
  it("le module écrit à la main reste petit (< 80 règles)", () => {
    expect((ohneKommentar(lies("team-b1.css")).match(/\{/g) || []).length).toBeLessThan(80);
  });
});
