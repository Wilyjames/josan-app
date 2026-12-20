// ============================================================
//  K-EMPREINTES (compte 3, 19.12.2026) — le « avant » des bancs K-R3 est CALCULÉ, jamais une empreinte figée sur un sha.
//  basisSha(wurzel, ref)  : `git merge-base HEAD <ref>` — ref = le NOM d'une branche (essai ou branche du lot parent), jamais un sha ;
//  basisAbdruck(...)      : pose cette base dans un worktree détaché (hors du dépôt, node_modules en lien), y copie les scènes du banc
//                           (elles n'importent que des modules présents sur la base) et un petit banc « dump » (_basisAbdruckDump.jsx),
//                           lance vitest DANS le worktree et rend { scène: HTML } rendu par le code de la base ; worktree ôté ensuite.
//  Ref absente, worktree ou rendu impossible → Error « NON PROUVÉ » : le banc est ROUGE, jamais vert.
//  Contre-épreuve : `mutation(dir)` modifie le code de la base dans le worktree avant le rendu (le banc montre que l'écart se voit).
//  Option `lot` (K-R3-RESTE, rouge d'outil du train-essai 4) : ref "HEAD" = l'arbre TESTÉ ; dans le worktree, chaque fichier du lot
//  reçoit vorherLot(fichier testé, blocs) — le lot retiré bloc par bloc (liste fermée) ; null = fichier créé par le lot, ôté.
// ============================================================
import { execFileSync } from "node:child_process";
import { mkdtempSync, symlinkSync, rmSync, existsSync, copyFileSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

export const ESSAI_REF = "origin/reprise/pose-1218-n-essai";
const git = (wurzel, args) => execFileSync("git", args, { cwd: wurzel, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 }).trim();
const nonProuve = (was, e) => new Error(`NON PROUVÉ : ${was} — ${String((e && e.message) || e).split("\n")[0]}`);

export function basisSha(wurzel, ref = ESSAI_REF) {
  try { git(wurzel, ["rev-parse", "--verify", "-q", `${ref}^{commit}`]); return git(wurzel, ["merge-base", "HEAD", ref]); }
  catch (e) { throw nonProuve(`la référence ${ref} est absente (merge-base impossible)`, e); }
}

/** Le code d'avant d'UN fichier : chaque bloc [aujourd'hui, avant] doit s'y trouver EXACTEMENT une fois, sinon NON PROUVÉ (rouge). */
export function vorherLot(text, bloecke, name) {
  let t = String(text);
  for (const [neu, alt] of bloecke) {
    const n = t.split(neu).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : bloc du lot trouvé ${n} fois dans ${name} — ${JSON.stringify(neu.slice(0, 60))}`);
    t = t.replace(neu, () => alt);
  }
  return t;
}

const KLEIN = "src/modules/v2/anschluss/__tests__";
/** @param {{wurzel:string, ref?:string, szenen:string, mutation?:(dir:string)=>void, lot?:Record<string, Array<[string,string]>|null>}} o  szenen = nom du fichier de scènes dans __tests__ (ex. "_kr3Szenen.jsx") */
export function basisAbdruck({ wurzel, ref = ESSAI_REF, szenen, mutation, lot = null }) {
  const sha = basisSha(wurzel, ref);
  const dir = path.join(mkdtempSync(path.join(os.tmpdir(), "kr3-basis-")), "w");
  const raus = path.join(path.dirname(dir), "abdruck.json");
  try {
    try { git(wurzel, ["worktree", "add", "--detach", "--quiet", dir, sha]); symlinkSync(path.join(wurzel, "node_modules"), path.join(dir, "node_modules"), "dir"); }
    catch (e) { throw nonProuve("worktree de la base impossible", e); }
    if (!existsSync(path.join(dir, "src"))) throw nonProuve("worktree sans src/", "vide");
    for (const f of [szenen]) copyFileSync(path.join(wurzel, KLEIN, f), path.join(dir, KLEIN, f));
    if (lot) for (const [f, bloecke] of Object.entries(lot)) {   // le lot retiré de l'arbre testé (fichier lu dans la racine du banc)
      const ziel = path.join(dir, f);
      if (bloecke === null) { if (!existsSync(ziel)) throw nonProuve(`fichier créé par le lot absent de l'arbre testé : ${f}`, "absent"); rmSync(ziel); continue; }
      writeFileSync(ziel, vorherLot(readFileSync(path.join(wurzel, f), "utf8"), bloecke, f));
    }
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
