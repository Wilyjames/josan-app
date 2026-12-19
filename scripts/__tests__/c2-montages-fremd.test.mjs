// ============================================================
//  C2 · I148c — banc du générateur scripts/c2-montages-fremd.mjs (liste _montagesFremd.js du banc montages-c2-1219 ④).
//   ① déterministe : deux générations = le même octet, et = le fichier posé (--pruefen) ;
//   ② la liste retire ZugangC1Stil de V2Dossier (C2-ZUGANG-C1, AUS = null) ;
//   ③ contre-épreuve : une ligne AJOUTÉE à un hôte épinglé (après n'importe quel bloc) → la règle du banc ④ tombe (rouge).
//  Ne lit aucun fichier de paie (les 6 hôtes seulement).
// ============================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { describe, it, expect } from "vitest";
import { erzeugen, basisVon } from "../c2-montages-fremd.mjs";
import { FREMD_ZEILEN, FREMD_STUECKE } from "../../src/modules/v2/ansicht/__tests__/_montagesFremd.js";

const ZIEL = "src/modules/v2/ansicht/__tests__/_montagesFremd.js";
const HOTES = Object.keys(FREMD_STUECKE);
const ohneFremd = (p, t) => {
  const z = new Map((FREMD_ZEILEN[p] || []).map(([h, b]) => [h, b]));
  return (FREMD_STUECKE[p] || []).reduce((s, [x, y]) => s.replace(x, y), t.split("\n").map((l) => (z.has(l) ? z.get(l) : l)).join("\n"));
};
// la règle du banc montages-c2-1219 ④, à l'identique
const regel = (p, heute) => {
  const a = execFileSync("git", ["show", `${basisVon(p)}:${p}`], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n");
  const b = ohneFremd(p, heute).split("\n");
  if (a.length !== b.length) return false;
  const g = a.map((l, i) => (l === b[i] ? null : i)).filter((i) => i !== null);
  return g.length <= 4 && g.every((i) => /^import |v2SichtbarFuerIch|stammDazu|maxAlterFuer/.test(b[i]));
};

describe("C2-MONTAGES-FREMD (I148c) · générateur", () => {
  it("① deux générations = le même octet = le fichier posé", () => {
    const a = erzeugen(), b = erzeugen();
    expect(a).toBe(b);
    expect(fs.readFileSync(ZIEL, "utf8")).toBe(a);
  });
  it("② V2Dossier : <ZugangC1Stil /> est retiré (paire exacte)", () => {
    expect((FREMD_STUECKE["src/modules/v2/ansicht/V2Dossier.jsx"] || []).some(([x, y]) => x.includes("<V2Stil /><ZugangC1Stil />") && !y.includes("ZugangC1Stil"))).toBe(true);
  });
  it("③ sans ajout : la règle ④ passe sur les 6 hôtes", () => {
    expect(HOTES.length).toBe(6);
    for (const p of HOTES) expect(regel(p, fs.readFileSync(p, "utf8")), p).toBe(true);
  });
  it("③ contre-épreuve : une ligne ajoutée à un hôte épinglé → rouge (chaque hôte, début, milieu, fin)", () => {
    for (const p of HOTES) {
      const z = fs.readFileSync(p, "utf8").split("\n");
      for (const i of [1, Math.floor(z.length / 2), z.length - 1]) {
        const mit = [...z.slice(0, i), "const fremd = 1;", ...z.slice(i)].join("\n");
        expect(regel(p, mit), `${p} @${i}`).toBe(false);
      }
    }
  });
});
