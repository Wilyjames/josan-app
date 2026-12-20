// V2 · C2-MODELL (compte 2, 19.12.2026) — clé concept:v2_modell_ebenen_1219 (concept 3.2, 5.1, 5.2) : AUS = app identique à
// l'octet. Aucun fichier de l'app n'importe les nouveaux moteurs ; dossier/index.js et modell/index.js (aktiviert) ne les
// réexportent pas : la sortie de dossier et de modell est la même qu'avant.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync, readdirSync as readdirRoh, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_MODELL_EBENEN, v2ModellEbenenAn } from "../schalterEbenen.js";
// I158i (C2-BANCS-C2-SANS-PAIE) : le parcours ne voit JAMAIS un fichier de paie, donc ne le lit pas. PAIE_REGEL = copie exacte de
// scripts/paie-garde.mjs:15 (reprise/c-paie-scripts-1219 @ 6389f71fe3), insensible à la casse ; même filtre que gardeFs (l.29).
const PAIE_REGEL = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;
const istPaie = (p) => PAIE_REGEL.test(String(p).split("\\").join("/"));
const readdirSync = (d, o) => readdirRoh(d, o).filter((e) => !istPaie(`${d}/${typeof e === "string" ? e : e.name}`));

afterEach(() => schalterLeserSetzen(null));
const SRC = resolve(__dirname, "../../../..");
const NEU = /(modell\/ebenen|fuenfGruende|warumSchema|schalterEbenen)(\.js)?["']/;
const NEU_IN_MODELL = /["']\.\/ebenen(\.js)?["']/;              // un import relatif depuis v2/modell même
function alle(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") alle(p, out); }
    else if (/\.(js|jsx|mjs)$/.test(n) && !/\.test\./.test(n)) out.push(p);
  }
  return out;
}

describe("concept 5.1 · clé AUS", () => {
  it("absente, « aus », « ja » → AUS ; seulement « an » → AN", () => {
    for (const v of [undefined, "aus", "ja", true]) {
      schalterLeserSetzen(() => (v === undefined ? {} : { [V2_MODELL_EBENEN]: v }));
      expect(v2ModellEbenenAn()).toBe(false);
    }
    schalterLeserSetzen(() => ({ [V2_MODELL_EBENEN]: "an" }));
    expect(v2ModellEbenenAn()).toBe(true);
  });
  it("aucun fichier de l'app n'importe les nouveaux moteurs (hors eux-mêmes) → app identique à l'octet", () => {
    const eigene = ["modell/ebenen.js", "modell/fuenfGruende.js", "dossier/warumSchema.js", "modell/schalterEbenen.js"];
    const treffer = alle(SRC).filter((p) => !eigene.some((e) => p.endsWith(e))).filter((p) => readFileSync(p, "utf8").split("\n").some((l) => /^\s*(import|export)\b/.test(l) && (NEU.test(l) || (/v2\/modell\/[^/]+$/.test(p) && NEU_IN_MODELL.test(l)))));
    expect(treffer).toEqual([]);
  });
  it("dossier/index.js et modell/index.js inchangés : ils ne réexportent pas les ajouts", () => {
    for (const f of ["../../dossier/index.js", "../index.js"]) { const t = readFileSync(resolve(__dirname, f), "utf8"); expect(t).not.toMatch(NEU); expect(t).not.toMatch(NEU_IN_MODELL); }
  });
});
