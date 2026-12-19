// ============================================================
//  VERROUS (06.11.2026, signal du coordinateur) — DANS LE DÉPÔT, TOUT VERROU
//  D'ÉCRITURE DE scripts/ EST FERMÉ (false).
//  Un verrou est une constante `<NOM>_FREIGEGEBEN` déclarée sous scripts/
//  (.mjs .js .cjs .ts), en `const`. Sa valeur dans le dépôt est le littéral `false`, et
//  rien d'autre (ni true, ni expression, ni variable d'environnement). La
//  liste des verrous est exacte : un verrou nouveau ou disparu fait rougir le
//  banc jusqu'à ce qu'il soit nommé ici. Le coordinateur lève un verrou pour
//  ses écritures hors du dépôt ; un commit qui en pousse un à true rougit.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, relative } from "node:path";
import process from "node:process";
import { ANWENDEN_FREIGEGEBEN } from "../../scripts/dispo/woche-ersetzen.mjs";
import { LEEREN_FREIGEGEBEN } from "../../scripts/dispo/woche-leeren.mjs";
import { REPARATUR_FREIGEGEBEN } from "../../scripts/reparatur/_rahmen.mjs";

const WURZEL = process.cwd();
function alle(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === "node_modules" ? [] : alle(p);
    return /\.(?:mjs|js|cjs|ts)$/.test(n) ? [p] : [];
  });
}
const rel = (p) => relative(WURZEL, p).split("\\").join("/");

export const VERROUS = {
  "scripts/dispo/woche-ersetzen.mjs": "ANWENDEN_FREIGEGEBEN",
  "scripts/dispo/woche-leeren.mjs": "LEEREN_FREIGEGEBEN",
  "scripts/reparatur/_rahmen.mjs": "REPARATUR_FREIGEGEBEN",
};
//  Toute déclaration d'un nom en *_FREIGEGEBEN (commentaires exclus : début de ligne).
//  Déclaré `const` (jamais let/var : une constante ne se réaffecte pas, même derrière un if).
const DECL = /^[ \t]*(?:export[ \t]+)?(const|let|var)[ \t]+([A-Z][A-Z0-9_]*_FREIGEGEBEN)[ \t]*=[ \t]*([^;\n]*)/gm;
//  Toute réaffectation, instruction en début de ligne (let/var réaffecté, ou propriété : obj.X_FREIGEGEBEN = …).
//  Les textes de refus qui CITENT « (X_FREIGEGEBEN = false) » au milieu d'une ligne ne comptent pas.
const AFFECT = /^[ \t]*(?:[\w$]+\.)*([A-Z][A-Z0-9_]*_FREIGEGEBEN)[ \t]*=(?!=)/gm;

describe("verrous : fermés dans le dépôt", () => {
  const funde = alle(join(WURZEL, "scripts")).flatMap((p) => {
    const t = readFileSync(p, "utf8");
    return [...t.matchAll(DECL)].map((m) => ({ datei: rel(p), name: m[2], wert: m[1] === "const" ? m[3].trim() : `${m[1]} (pas const)` }))
      .concat([...t.matchAll(AFFECT)].map((m) => ({ datei: rel(p), name: m[1], wert: "AFFECTATION HORS DÉCLARATION" })));
  });

  it("la liste des verrous est exacte (un nouveau verrou se nomme ici)", () => {
    expect(funde.map((f) => `${f.datei}:${f.name}`).sort()).toEqual(Object.entries(VERROUS).map(([d, n]) => `${d}:${n}`).sort());
  });

  it("chaque verrou vaut le littéral false dans le dépôt", () => {
    expect(funde.filter((f) => f.wert !== "false"), "verrous ouverts ou non littéraux").toEqual([]);
  });

  it("à l'exécution aussi : les trois verrous importés valent false", () => {
    expect({ ANWENDEN_FREIGEGEBEN, LEEREN_FREIGEGEBEN, REPARATUR_FREIGEGEBEN }).toEqual({ ANWENDEN_FREIGEGEBEN: false, LEEREN_FREIGEGEBEN: false, REPARATUR_FREIGEGEBEN: false });
  });

  it("le motif voit un verrou ouvert, un non littéral, une réaffectation ; pas un commentaire", () => {
    const t = (s) => [...s.matchAll(DECL)].map((m) => [m[2], m[1] === "const" ? m[3].trim() : `${m[1]} (pas const)`]).concat([...s.matchAll(AFFECT)].map((m) => [m[1], "AFF"]));
    expect(t("export const X_FREIGEGEBEN = true;")).toEqual([["X_FREIGEGEBEN", "true"]]);
    expect(t("const Y_FREIGEGEBEN = process.env.Y === '1';")).toEqual([["Y_FREIGEGEBEN", "process.env.Y === '1'"]]);
    expect(t("export let V_FREIGEGEBEN = false;\nif (x) V_FREIGEGEBEN = true;")).toEqual([["V_FREIGEGEBEN", "let (pas const)"]]);
    expect(t("var Z_FREIGEGEBEN = false;\nZ_FREIGEGEBEN = true;")).toEqual([["Z_FREIGEGEBEN", "var (pas const)"], ["Z_FREIGEGEBEN", "AFF"]]);
    expect(t("globalThis.W_FREIGEGEBEN = true;")).toEqual([["W_FREIGEGEBEN", "AFF"]]);
    expect(t("// export const X_FREIGEGEBEN = true;\n  if (X_FREIGEGEBEN === true) {}\n  refus(\"verrouillé (X_FREIGEGEBEN = false)\");")).toEqual([]);
  });
});
