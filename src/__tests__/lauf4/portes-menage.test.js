// 08.11.2026 · FIX-TEAM (FIX-TANK via A) — le ménage de scripts/portes.mjs (scripts/maquette/portes-menage.mjs).
//  ① le serveur lancé comme portes.mjs le lance (npx → enfant) : TOUT le groupe meurt, l'enfant compris ;
//  ② tmp effacé (arbre, ref, dist), la sortie gardée quand elle est dedans ; ③ sortie ailleurs → tmp entier effacé ;
//  ④ portes.mjs lance vite `detached`, appelle menage à la sortie et ne tue plus le seul npx.
//  MUTANT : groupeTuer → `enfant.kill()` (le seul chef, comme avant) → ① ROUGE (le petit-enfant survit).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { menage } from "../../../scripts/maquette/portes-menage.mjs";

const vivant = (pid) => {
  try { const st = fs.readFileSync(`/proc/${pid}/stat`, "utf8"); return !/^\d+ \([^)]*\) Z/.test(st); } catch { return false; }
};
const attendreFichier = async (f) => { for (let i = 0; i < 100 && !(fs.existsSync(f) && fs.readFileSync(f, "utf8").trim()); i++) await new Promise((r) => setTimeout(r, 20)); };
const attendreMort = async (pid) => { for (let i = 0; i < 100 && vivant(pid); i++) await new Promise((r) => setTimeout(r, 20)); return !vivant(pid); };

describe("portes.mjs · ménage à la sortie", () => {
  it("① le groupe entier du serveur meurt (chef ET enfant)", async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "menage-")), f = path.join(tmp, "pid");
    const chef = spawn("sh", ["-c", `sh -c 'echo $$ > ${f}; exec sleep 60' & wait`], { stdio: "ignore", detached: true });
    await attendreFichier(f);
    const enfant = Number(fs.readFileSync(f, "utf8"));
    expect(vivant(enfant)).toBe(true);
    menage({ vite: chef, tmp });
    expect(await attendreMort(enfant)).toBe(true);
    expect(await attendreMort(chef.pid)).toBe(true);
    expect(fs.existsSync(tmp)).toBe(false);
  });
  it("② tmp vidé, sortie (dedans) gardée", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "menage-"));
    for (const d of ["arbre", "ref", "dist", "sortie"]) fs.mkdirSync(path.join(tmp, d));
    fs.writeFileSync(path.join(tmp, "sortie", "portes.md"), "x");
    menage({ tmp, sortie: path.join(tmp, "sortie") });
    expect(fs.readdirSync(tmp)).toEqual(["sortie"]);
    expect(fs.existsSync(path.join(tmp, "sortie", "portes.md"))).toBe(true);
    fs.rmSync(tmp, { recursive: true, force: true });
  });
  it("③ sortie ailleurs : tmp entier effacé ; deux appels sans erreur", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "menage-")), aus = fs.mkdtempSync(path.join(os.tmpdir(), "menage-aus-"));
    fs.mkdirSync(path.join(tmp, "arbre"));
    menage({ tmp, sortie: aus }); menage({ tmp, sortie: aus });
    expect(fs.existsSync(tmp)).toBe(false);
    expect(fs.existsSync(aus)).toBe(true);
    fs.rmSync(aus, { recursive: true, force: true });
  });
  it("④ portes.mjs : vite detached, ménage à la sortie, plus de vite.kill", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../../../scripts/portes.mjs"), "utf8");
    expect(src).toMatch(/spawn\("npx", \["vite"[^\n]*detached: true/);
    expect(src).toMatch(/process\.on\("exit", \(\) => menage\(MENAGE\)\)/);
    expect(src).not.toMatch(/vite\.kill\(/);
  });
});
