// K-EMPREINTES (compte 3, 19.12.2026) — racines de base CALCULÉES pour aus-octet-global (aucun sha écrit dans le banc).
//  essaiBasis()  : `git merge-base HEAD origin/reprise/pose-1218-n-essai` (le NOM de la branche) ;
//  prodBasis()   : première ligne de docs/plan-1217/PROD-SHA lue sur origin/reprise/plan-1217 (le fichier de la prod, pas un sha du banc) ;
//  Chaque base est posée dans un worktree détaché (hors du dépôt, node_modules en lien) le temps du banc, puis ôtée.
//  Une référence absente, un sha illisible, un worktree impossible → Error « NON PROUVÉ » : jamais un vert.
import { execFileSync } from "node:child_process";
import { mkdtempSync, symlinkSync, rmSync, existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";

export const ESSAI_REF = "origin/reprise/pose-1218-n-essai";
export const PROD_REF = "origin/reprise/plan-1217";
const git = (wurzel, args) => execFileSync("git", args, { cwd: wurzel, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 }).trim();
const nonProuve = (was, e) => new Error(`NON PROUVÉ : ${was} — ${String((e && e.message) || e).split("\n")[0]}`);

export function essaiBasis(wurzel, ref = ESSAI_REF) {
  try { git(wurzel, ["rev-parse", "--verify", "-q", `${ref}^{commit}`]); return git(wurzel, ["merge-base", "HEAD", ref]); }
  catch (e) { throw nonProuve(`la référence ${ref} est absente (merge-base impossible)`, e); }
}
/** L'arbre testé = HEAD du dépôt de `wurzel` (rien d'écrit en dur) ; illisible → NON PROUVÉ. */
export function kopfSha(wurzel) {
  try { const s = git(wurzel, ["rev-parse", "--verify", "-q", "HEAD^{commit}"]); if (!/^[0-9a-f]{40}$/.test(s)) throw new Error("HEAD illisible"); return s; }
  catch (e) { throw nonProuve("l'arbre testé (HEAD) est illisible", e); }
}
export function prodBasis(wurzel, ref = PROD_REF) {
  try {
    const erste = git(wurzel, ["show", `${ref}:docs/plan-1217/PROD-SHA`]).split("\n")[0].trim();
    if (!/^[0-9a-f]{40}$/.test(erste)) throw new Error("PROD-SHA : première ligne illisible");
    git(wurzel, ["cat-file", "-e", `${erste}^{commit}`]);
    return erste;
  } catch (e) { throw nonProuve(`la prod (${ref}:docs/plan-1217/PROD-SHA) est introuvable`, e); }
}

/** Pose `sha` dans un worktree détaché ; rend { dir, ent() } (ent() l'ôte). */
export function posieren(wurzel, sha, name) {
  const dir = path.join(mkdtempSync(path.join(os.tmpdir(), `aus-basis-${name}-`)), "w");
  try {
    git(wurzel, ["worktree", "add", "--detach", "--quiet", dir, sha]);
    symlinkSync(path.join(wurzel, "node_modules"), path.join(dir, "node_modules"), "dir");
  } catch (e) { throw nonProuve(`worktree de ${name} impossible`, e); }
  if (!existsSync(path.join(dir, "src"))) throw nonProuve(`worktree de ${name} sans src/`, "vide");
  return { dir, sha, ent: () => { try { git(wurzel, ["worktree", "remove", "--force", dir]); } catch { /* le dossier tmp est effacé ci-dessous */ } rmSync(path.dirname(dir), { recursive: true, force: true }); } };
}
