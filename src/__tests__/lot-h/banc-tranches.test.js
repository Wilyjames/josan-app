// ============================================================
//  LOT H (11.11.2026) — scripts/banc-tranches.mjs : le banc du train par tranches.
//  Gardé ici, par le COMPORTEMENT :
//    ① une tranche verte sort « VERTE code 0 » avec ses comptes ;
//    ② un fichier rouge sous la charge et vert rejoué seul : la tranche est verte, et le fichier est NOMMÉ ;
//    ③ un fichier rouge deux fois : la tranche est rouge, code 1 ;
//    ④ un rejeu qui n'a pas rejoué le fichier (ou moins de tests) ne reverdit rien ;
//    ⑤ vitest sorti en erreur sans fichier rouge (rejet hors test) : rouge ;
//    ⑥ pas de rapport : « CASSÉE code 2 » ;
//    ⑦ de bout en bout, sur deux fichiers jetables : le script rejoue seul le rouge, rend ses lignes et son code.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { verdictTranche, lireRapport } from "../../../scripts/banc-tranches.mjs";

const rapport = (fichiers) => ({
  fichiers: Object.keys(fichiers).length,
  tests: Object.values(fichiers).reduce((s, f) => s + f.tests, 0), attente: 0,
  rouges: Object.entries(fichiers).filter(([, f]) => f.rouges > 0).map(([n]) => n).sort(),
  parFichier: Object.fromEntries(Object.entries(fichiers).map(([n, f]) => [n, { ...f, statut: f.rouges ? "failed" : "passed" }])),
});

describe("LOT H · le verdict d'une tranche", () => {
  it("① verte : code 0, comptes dits", () => {
    const v = verdictTranche({ i: 2, n: 6, code: 0, rejeu: null, secondes: 600, rapport: rapport({ "a.test.js": { tests: 3, rouges: 0 }, "b.test.js": { tests: 2, rouges: 0 } }) });
    expect(v.code).toBe(0);
    expect(v.ligne).toBe("TRANCHE 2/6 : VERTE code 0 — 2 fichiers ; 5 tests ; 600 s");
  });
  it("② rouge sous charge, vert seul : verte, et le fichier est nommé", () => {
    const r = rapport({ "a.test.js": { tests: 3, rouges: 1 }, "b.test.js": { tests: 2, rouges: 0 } });
    const v = verdictTranche({ i: 1, n: 6, code: 1, secondes: 10, rapport: r, rejeu: rapport({ "a.test.js": { tests: 3, rouges: 0 } }) });
    expect(v.code).toBe(0);
    expect(v.reverdis).toEqual(["a.test.js"]);
    expect(v.ligne).toMatch(/^TRANCHE 1\/6 : VERTE code 0 — .*rejoués seuls et verts \(dépendants de la charge\) : a\.test\.js$/);
  });
  it("③ rouge deux fois : rouge, code 1, nommé", () => {
    const r = rapport({ "a.test.js": { tests: 3, rouges: 1 }, "b.test.js": { tests: 2, rouges: 2 } });
    const v = verdictTranche({ i: 3, n: 6, code: 1, secondes: 10, rapport: r, rejeu: rapport({ "a.test.js": { tests: 3, rouges: 0 }, "b.test.js": { tests: 2, rouges: 1 } }) });
    expect(v.code).toBe(1);
    expect(v.rouges).toEqual(["b.test.js"]);
    expect(v.ligne).toMatch(/^TRANCHE 3\/6 : ROUGE code 1 — .*ROUGES : b\.test\.js$/);
  });
  it("④ un rejeu qui n'a pas rejoué le fichier, ou avec moins de tests, ne reverdit rien", () => {
    const r = rapport({ "a.test.js": { tests: 3, rouges: 1 } });
    expect(verdictTranche({ i: 1, n: 6, code: 1, secondes: 1, rapport: r, rejeu: rapport({}) }).code).toBe(1);
    expect(verdictTranche({ i: 1, n: 6, code: 1, secondes: 1, rapport: r, rejeu: rapport({ "a.test.js": { tests: 2, rouges: 0 } }) }).code).toBe(1);
    expect(verdictTranche({ i: 1, n: 6, code: 1, secondes: 1, rapport: r, rejeu: rapport({ "a.test.js": { tests: 3, rouges: 0 } }) }).code).toBe(0);
  });
  it("⑤ vitest en erreur sans fichier rouge : rouge", () => {
    const v = verdictTranche({ i: 1, n: 6, code: 1, rejeu: null, secondes: 1, rapport: rapport({ "a.test.js": { tests: 3, rouges: 0 } }) });
    expect(v.code).toBe(1);
    expect(v.ligne).toMatch(/erreur hors test/);
  });
  it("⑥ pas de rapport : cassée, code 2", () => {
    const v = verdictTranche({ i: 4, n: 6, code: 137, rapport: null, rejeu: null, secondes: 5 });
    expect(v.code).toBe(2);
    expect(v.ligne).toMatch(/^TRANCHE 4\/6 : CASSÉE code 2/);
    expect(lireRapport(path.join(os.tmpdir(), "lot-h-inexistant.json"))).toBeNull();
  });
});

describe("LOT H · le script de bout en bout", () => {
  const dossier = path.join(process.cwd(), "src", "__tests__", "lot-h", `_jetable-${process.pid}`);
  const sortie = fs.mkdtempSync(path.join(os.tmpdir(), "lot-h-banc-"));
  afterAll(() => { fs.rmSync(dossier, { recursive: true, force: true }); fs.rmSync(sortie, { recursive: true, force: true }); });
  const jouer = (env = {}) => spawnSync(process.execPath, ["scripts/banc-tranches.mjs", "--tranches", "1", "--workers", "2", "--sortie", sortie, "--", path.relative(process.cwd(), dossier)],
    { cwd: process.cwd(), encoding: "utf8", env: { ...process.env, ...env }, timeout: 170000 });

  it("⑦ un fichier rouge la première fois et vert seul, puis un fichier toujours rouge", () => {
    fs.mkdirSync(dossier, { recursive: true });
    const temoin = path.join(sortie, "deja-joue");
    fs.writeFileSync(path.join(dossier, "vert.test.js"), `import { it, expect } from "vitest";\nit("vert", () => { expect(1).toBe(1); });\nit("vert 2", () => { expect(2).toBe(2); });\n`);
    //  rouge à la première course (le témoin n'existe pas), vert au rejeu
    fs.writeFileSync(path.join(dossier, "charge.test.js"), `import { it, expect } from "vitest";\nimport fs from "node:fs";\nit("sous charge", () => { const vu = fs.existsSync(process.env.LOT_H_TEMOIN); fs.writeFileSync(process.env.LOT_H_TEMOIN, "1"); expect(vu).toBe(true); });\n`);
    let r = jouer({ LOT_H_TEMOIN: temoin });
    expect(r.stdout).toMatch(/TRANCHE 1\/1 : VERTE code 0 — 2 fichiers ; 3 tests ; \d+ s ; rejoués seuls et verts \(dépendants de la charge\) : src\/__tests__\/lot-h\/_jetable-\d+\/charge\.test\.js/);
    expect(r.stdout).toMatch(/BANC : VERT code 0 — 2 fichiers ; 3 tests/);
    expect(r.status).toBe(0);

    fs.writeFileSync(path.join(dossier, "rouge.test.js"), `import { it, expect } from "vitest";\nit("toujours rouge", () => { expect(1).toBe(2); });\n`);
    r = jouer({ LOT_H_TEMOIN: temoin });
    expect(r.stdout).toMatch(/TRANCHE 1\/1 : ROUGE code 1 — 3 fichiers ; 4 tests ; \d+ s ; ROUGES : src\/__tests__\/lot-h\/_jetable-\d+\/rouge\.test\.js/);
    expect(r.stdout).toMatch(/BANC : ROUGE code 1/);
    expect(r.status).toBe(1);
  }, 360000);
});
