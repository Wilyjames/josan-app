// K-EMPREINTES (compte 3, 19.12.2026) — racines de base CALCULÉES pour aus-octet-global (aucun sha écrit dans le banc).
//  essaiBasis()  : `git merge-base HEAD origin/reprise/pose-1218-n-essai` (le NOM de la branche) ; train posé → vorherBasis (b) ;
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

export function essaiBasis(wurzel, ref = ESSAI_REF) { return vorherBasis(wurzel, ref).sha; }
/** K-AUS-GLOBAL-FIX (D1 de K-REVUE-4) — l'« avant » NOMMÉ, jamais HEAD :
 *  (a) merge-base(HEAD, ref) ≠ HEAD → ce merge-base (« merge-base ») ;
 *  (b) merge-base == HEAD (le train est posé dans `ref`) → la 1re fusion M sur le chemin HEAD..ref dont le 1er parent ne contient pas
 *      HEAD : l'« avant » est merge-base(HEAD, M^1) (« 1er parent de la fusion du train ») ;
 *  sinon (HEAD = ref, ou HEAD entré par avance rapide) → NON PROUVÉ. Référence absente → NON PROUVÉ. Aucun sha écrit ici. */
export function vorherBasis(wurzel, ref = ESSAI_REF) {
  let kopf, mb;
  try { git(wurzel, ["rev-parse", "--verify", "-q", `${ref}^{commit}`]); kopf = git(wurzel, ["rev-parse", "HEAD"]); mb = git(wurzel, ["merge-base", "HEAD", ref]); }
  catch (e) { throw nonProuve(`la référence ${ref} est absente (merge-base impossible)`, e); }
  if (mb !== kopf) return { sha: mb, art: "merge-base", ref };
  const fusionen = git(wurzel, ["rev-list", "--merges", "--ancestry-path", "--reverse", `HEAD..${ref}`]).split("\n").filter(Boolean);
  for (const m of fusionen) {
    const p1 = git(wurzel, ["rev-parse", `${m}^1`]);
    let drin = true; try { git(wurzel, ["merge-base", "--is-ancestor", "HEAD", p1]); } catch { drin = false; }
    if (drin) continue;
    const v = git(wurzel, ["merge-base", "HEAD", p1]);
    if (v && v !== kopf) return { sha: v, art: `1er parent de la fusion ${m.slice(0, 10)} du train dans ${ref}`, ref };
  }
  throw nonProuve(`le train est posé (merge-base avec ${ref} = HEAD) et aucun « avant » nommé hors de HEAD n'est trouvé`, "pas de fusion du train sur le chemin HEAD..ref");
}
/** C2-ROUGES-SUITE (21.12, décision COORD2 19:35Z, point 4) — l'essai 18.12 est posé : origin/reprise/pose-1218-n-essai contient la prod,
 *  vorherBasis rend « NON PROUVÉ » par construction. La PROD (PROD-SHA du bus, prodBasis) devient alors l'« avant » NOMMÉ :
 *  merge-base(HEAD, prod) ≠ HEAD → ce merge-base ; HEAD = la prod elle-même → son 1er parent (l'état d'avant le dernier train) ;
 *  sinon (HEAD ancêtre strict de la prod) → NON PROUVÉ. L'essai garde la priorité tant qu'il nomme un « avant ». */
export function vorherOderProd(wurzel, ref = ESSAI_REF, prodRef = PROD_REF) {
  try { return vorherBasis(wurzel, ref); } catch (e1) {
    const prod = prodBasis(wurzel, prodRef);
    const kopf = git(wurzel, ["rev-parse", "HEAD"]);
    const mb = git(wurzel, ["merge-base", "HEAD", prod]);
    if (mb !== kopf) return { sha: mb, art: `merge-base avec la prod (${prodRef}:docs/plan-1217/PROD-SHA)`, ref: prodRef };
    if (prod === kopf) { const p1 = git(wurzel, ["rev-parse", "HEAD^1"]); return { sha: p1, art: "1er parent de la prod (HEAD = PROD-SHA)", ref: prodRef }; }
    throw nonProuve(`ni l'essai ni la prod ne nomment un « avant » hors de HEAD`, e1);
  }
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
