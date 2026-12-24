// V2 · la liste nommée des compléments permis de Leitstand.jsx (arbitrage COORD 21:55) : chaque entrée est présente, une
// fois, sur SA ligne ; retirée, Leitstand.jsx redevient sa base (même nombre de lignes) ; CONTRE-ÉPREUVE : un complément
// inconnu, ou un complément permis posé sur une autre ligne, n'est pas retiré.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import { LEITSTAND, LEITSTAND_ERGAENZUNGEN, leitstandOhneErgaenzungen } from "./_leitstandErgaenzungen.js";

const WURZEL = resolve(__dirname, "../../../..");
const BASIS = "e3b8bcbfbb";   // la base de lage-voll-1218 ⑤
const jetzt = () => readFileSync(resolve(WURZEL, LEITSTAND), "utf8");
const basis = () => execFileSync("git", ["show", `${BASIS}:${LEITSTAND}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString("utf8");

describe("Leitstand.jsx : compléments permis, nommés par lot", () => {
  it("chaque entrée est sur sa ligne, une seule fois ; aucune ligne ajoutée", () => {
    const z = jetzt().split("\n");
    for (const e of LEITSTAND_ERGAENZUNGEN) expect(z[e.zeile - 1].split(e.neu).length - 1, `${e.lot} l.${e.zeile}`).toBe(1);
    expect(z.length).toBe(basis().split("\n").length);
    expect([...new Set(LEITSTAND_ERGAENZUNGEN.map((e) => e.lot))]).toEqual(["REGLER-1224", "K11-KETTE", "S5-LAGE", "MZ-A", "QUELLEN-L4", "SELBST", "T4"]);   // SELBST : VITESSE 3 (perf:start_schlank_1218), ajouté avec son PRÊT
  });
  it("sans eux : la base, à l'octet", () => {
    expect(leitstandOhneErgaenzungen(jetzt())).toBe(basis());
  });
  it("contre-épreuve : un complément inconnu reste (rouge)", () => {
    const z = jetzt().split("\n");
    z[317] += "{unbekannt()}";
    expect(leitstandOhneErgaenzungen(z.join("\n"))).not.toBe(basis());
  });
  it("contre-épreuve : un complément permis posé sur une autre ligne n'est pas retiré (rouge)", () => {
    const e = LEITSTAND_ERGAENZUNGEN.find((x) => x.lot === "QUELLEN-L4" && x.zeile === 318);
    const z = basis().split("\n");
    z[100] += e.neu;
    expect(leitstandOhneErgaenzungen(z.join("\n"))).not.toBe(basis());
  });
});
