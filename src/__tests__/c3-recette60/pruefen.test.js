// C3 · K-RECETTE60 (19.12.2026) — banc de scripts/c3-recette60/pruefen.mjs : le registre docs/c3/RECETTE-60.md cite
// des bancs qui existent (chemin, ligne, appel de test) ; contre-épreuve : un registre abîmé est refusé.
// Aucun fichier de l'app n'est touché par ce lot (scripts/ et docs/ seulement) : pas de clé, l'app est identique à l'octet.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { pruefen, gegenprobe, dateiLesen } from "../../../scripts/c3-recette60/pruefen.mjs";

const MD = readFileSync(new URL("../../../docs/c3/RECETTE-60.md", import.meta.url), "utf8");
const ids = Array.from({ length: 60 }, (_, i) => `R${String(i + 1).padStart(2, "0")}`);
const tabelle = (zelle) => ids.map((id) => `| ${id} | x | ${zelle(id)} | **${zelle(id) === "—" ? "absent" : "vert"}** | k | |`).join("\n");
const ICH = "src/__tests__/c3-recette60/pruefen.test.js";
const lesen = (p) => (p === ICH ? readFileSync(new URL("./pruefen.test.js", import.meta.url), "utf8") : null);

describe("K-RECETTE60 · le registre réel", () => {
  it("les 60 cas, chaque banc cité existe et sa ligne porte un appel de test", () => {
    const r = pruefen(MD, dateiLesen);
    expect(r.fehler).toEqual([]);
    expect(r.faelle).toBe(60);
    expect(r.baenke).toBeGreaterThan(60);
  });
  it("contre-épreuve sur le registre réel : chemin inexistant, ligne hors fichier, cas retiré — les trois vus", () => {
    const g = gegenprobe(MD, dateiLesen);
    expect(g.gesehen.map(([k, v]) => `${k}:${v}`)).toEqual(["chemin inexistant:true", "ligne hors fichier:true", "cas retiré:true"]);
    expect(g.ok).toBe(true);
  });
});

describe("K-RECETTE60 · pruefen sur un registre fabriqué", () => {
  it("témoin : 60 cas qui citent ce banc à la ligne d'un it → 0 faute", () => {
    expect(pruefen(tabelle(() => `\`${ICH}:15\` (1)`), lesen).fehler).toEqual([]);
  });
  it("une ligne qui ne porte pas d'appel de test est refusée", () => {
    expect(pruefen(tabelle(() => `\`${ICH}:1\` (1)`), lesen).fehler).toHaveLength(60);
  });
  it("« absent » avec un banc, ou un état vert sans banc, est refusé", () => {
    const md = tabelle((id) => (id === "R07" ? "—" : `\`${ICH}:15\` (1)`)).replace("| R08 | x | `" + ICH + ":15` (1) | **vert**", "| R08 | x | `" + ICH + ":15` (1) | **absent**");
    expect(pruefen(md, lesen).fehler).toEqual(["R08 : « absent » mais 1 banc(s) cité(s)"]);
    expect(pruefen(md.replace("| R07 | x | — | **absent**", "| R07 | x | — | **vert**"), lesen).fehler).toContain("R07 : aucun banc cité pour un état « **vert** »");
  });
  it("un chemin de paie est refusé sans être lu", () => {
    let gelesen = 0;
    const md = tabelle((id) => (id === "R01" ? "`src/modules/lohn/x.test.js:1` (1)" : `\`${ICH}:15\` (1)`));
    const r = pruefen(md, (p) => { gelesen += p.includes("lohn") ? 1 : 0; return lesen(p); });
    expect(r.fehler).toEqual(["R01 : chemin de paie refusé (non lu)"]);
    expect(gelesen).toBe(0);
  });
});
