// RECETTE-60 (22.12.2026) : la table porte les 60 cas du concept, une fois chacun, et le document dit les mêmes comptes et verdicts.
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { FAELLE, DEFEKTE, zaehlen } from "./tabelle.js";

const DOC = readFileSync("docs/v2-1216/RECETTE-60-1222.md", "utf8");
const WORT = { passe: "passe", moteur: "passe (moteur seul)", echoue: "**échoue**", nicht: "pas testable ici" };
const STADT = { ja: "oui", falsch: "oui, résultat faux", nein: "**non**" };
describe("RECETTE-60 · la table et le document", () => {
  it("R01 à R60, dans l'ordre, une fois ; verdicts connus ; chaque échec a son défaut", () => {
    expect(FAELLE.map((f) => f[0])).toEqual(Array.from({ length: 60 }, (_, i) => `R${String(i + 1).padStart(2, "0")}`));
    for (const [id, , app, ville, , d] of FAELLE) {
      expect(Object.keys(WORT), id).toContain(app); expect(Object.keys(STADT), id).toContain(ville);
      if (app === "echoue" || ville === "falsch") expect(d, id).toMatch(/^D\d/);
      for (const k of d.split(" ").filter(Boolean)) expect(DEFEKTE[k], `${id} ${k}`).toBeTruthy();
    }
  });
  it("chaque défaut cite un fichier qui existe", () => { for (const [k, d] of Object.entries(DEFEKTE)) for (const m of d[3].match(/(?:src|docs)\/[\w./-]+\.(?:json|js)/g)) expect(existsSync(m), `${k} ${m}`).toBe(true); });
  it("le document : une ligne par cas avec les mêmes verdicts, et les mêmes comptes", () => {
    for (const [id, , app, ville] of FAELLE) { const z = DOC.split("\n").find((l) => l.startsWith(`| ${id} |`)); expect(z, id).toBeTruthy(); expect(z.split(" | ")[3], id).toBe(WORT[app]); expect(z.split(" | ")[4], id).toBe(STADT[ville]); }
    const n = zaehlen(); expect(n.passe + n.echoue + n.nicht).toBe(60); expect(n.ja + n.falsch + n.nein).toBe(60);
    expect(DOC).toContain(`passe ${n.passe} (dont ${n.nurMotor} au moteur seul) · échoue ${n.echoue} · pas testable ici ${n.nicht}`);
    expect(DOC).toContain(`oui ${n.ja} · oui mais résultat faux ${n.falsch} · non ${n.nein}`);
  });
});
