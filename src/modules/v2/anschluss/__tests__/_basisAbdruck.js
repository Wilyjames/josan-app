// ============================================================
//  K-EMPREINTES (compte 3, 19.12.2026) — le « avant » des bancs K-R3 est CALCULÉ, jamais une empreinte figée sur un sha.
//  basisSha(wurzel, ref)  : `git merge-base HEAD <ref>` — ref = le NOM d'une branche (essai ou branche du lot parent), jamais un sha ;
//  basisAbdruck(...)      : pose cette base dans un worktree détaché (hors du dépôt, node_modules en lien), y copie les scènes du banc
//                           (elles n'importent que des modules présents sur la base) et un petit banc « dump » (_basisAbdruckDump.jsx),
//                           lance vitest DANS le worktree et rend { scène: HTML } rendu par le code de la base ; worktree ôté ensuite.
//  Ref absente, worktree ou rendu impossible → Error « NON PROUVÉ » : le banc est ROUGE, jamais vert.
//  Contre-épreuve : `mutation(dir)` modifie le code de la base dans le worktree avant le rendu (le banc montre que l'écart se voit).
// ============================================================
import { execFileSync } from "node:child_process";
import { mkdtempSync, symlinkSync, rmSync, existsSync, copyFileSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

export const ESSAI_REF = "origin/reprise/pose-1218-n-essai";
const git = (wurzel, args) => execFileSync("git", args, { cwd: wurzel, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 }).trim();
const nonProuve = (was, e) => new Error(`NON PROUVÉ : ${was} — ${String((e && e.message) || e).split("\n")[0]}`);

export function basisSha(wurzel, ref = ESSAI_REF) {
  try { git(wurzel, ["rev-parse", "--verify", "-q", `${ref}^{commit}`]); return git(wurzel, ["merge-base", "HEAD", ref]); }
  catch (e) { throw nonProuve(`la référence ${ref} est absente (merge-base impossible)`, e); }
}

const KLEIN = "src/modules/v2/anschluss/__tests__";
/** @param {{wurzel:string, ref?:string, szenen:string, mutation?:(dir:string)=>void}} o  szenen = nom du fichier de scènes dans __tests__ (ex. "_kr3Szenen.jsx") */
export function basisAbdruck({ wurzel, ref = ESSAI_REF, szenen, mutation }) {
  const sha = basisSha(wurzel, ref);
  const dir = path.join(mkdtempSync(path.join(os.tmpdir(), "kr3-basis-")), "w");
  const raus = path.join(path.dirname(dir), "abdruck.json");
  try {
    try { git(wurzel, ["worktree", "add", "--detach", "--quiet", dir, sha]); symlinkSync(path.join(wurzel, "node_modules"), path.join(dir, "node_modules"), "dir"); }
    catch (e) { throw nonProuve("worktree de la base impossible", e); }
    if (!existsSync(path.join(dir, "src"))) throw nonProuve("worktree sans src/", "vide");
    for (const f of [szenen]) copyFileSync(path.join(wurzel, KLEIN, f), path.join(dir, KLEIN, f));
    copyFileSync(new URL("./_basisAbdruckDump.jsx", import.meta.url), path.join(dir, KLEIN, "zz-basis-abdruck.test.jsx"));
    if (mutation) mutation(dir);
    try {
      execFileSync("node", ["node_modules/.bin/vitest", "run", `${KLEIN}/zz-basis-abdruck.test.jsx`, "--maxWorkers=1"], { cwd: dir, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26, timeout: 600000,
        env: { ...process.env, KR3_SZENEN: szenen, KR3_ABDRUCK_OUT: raus } });
    } catch (e) { throw nonProuve("rendu de la base impossible", `${String(e.stdout || "").split("\n").filter((l) => /Error|FAIL/.test(l)).slice(0, 2).join(" ")} ${e.message}`); }
    if (!existsSync(raus)) throw nonProuve("rendu de la base sans sortie", "absente");
    return { sha, html: JSON.parse(readFileSync(raus, "utf8")) };
  } finally {
    try { git(wurzel, ["worktree", "remove", "--force", dir]); } catch { /* effacé ci-dessous */ }
    rmSync(path.dirname(dir), { recursive: true, force: true });
  }
}
