// ============================================================
//  K-EMPREINTES-2 (compte 3, 19.12) — l'« AVANT » d'un lot CALCULÉ sur l'arbre TESTÉ (HEAD : train, essai ou branche) :
//  HEAD moins les blocs du lot, donnés par une LISTE FERMÉE ; aucun sha de base, aucune empreinte de rendu figée.
//   · vorherLot(text, bloecke, name) : chaque bloc [aujourd'hui, avant] doit se trouver EXACTEMENT 1 fois, sinon Error « NON PROUVÉ ».
//     Un bloc peut avoir des variantes (tableaux de même longueur) : la SOMME des occurrences de ses variantes doit être 1.
//   · avantRendern({ wurzel, ref, lot, kopieren, dump, mutation }) : worktree jetable de `ref` (jamais poussé), le lot retiré
//     bloc par bloc (null = fichier créé par le lot, ôté), `dump` (fichier du banc) copié sous zz-avant-dump.test.jsx et lancé
//     par vitest DANS le worktree ; il écrit du JSON dans AVANT_OUT. Réf absente, bloc introuvable ou rendu impossible → NON PROUVÉ.
//  Aucun catch silencieux : tout échec remonte, le banc est ROUGE, jamais vert.
// ============================================================
import { execFileSync } from "node:child_process";
import { mkdtempSync, symlinkSync, rmSync, existsSync, copyFileSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";

const git = (wurzel, args) => execFileSync("git", args, { cwd: wurzel, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 }).trim();
export const nonProuve = (was, e) => new Error(`NON PROUVÉ : ${was}${e ? ` — ${String((e && e.message) || e).split("\n")[0]}` : ""}`);

const liste = (x) => (Array.isArray(x) ? x : [x]);

/** Le code d'avant d'UN fichier : chaque bloc [aujourd'hui, avant] EXACTEMENT une fois, sinon NON PROUVÉ. */
export function vorherLot(text, bloecke, name) {
  let t = String(text);
  for (const [neu, alt] of bloecke) {
    const ns = liste(neu), as = liste(alt);
    if (ns.length !== as.length) throw nonProuve(`bloc mal formé dans ${name}`);
    const zaehl = ns.map((n) => (n === "" ? 0 : t.split(n).length - 1));
    const summe = zaehl.reduce((a, b) => a + b, 0);
    if (summe !== 1) throw nonProuve(`bloc du lot trouvé ${summe} fois dans ${name} — ${JSON.stringify(String(ns[0]).slice(0, 60))}`);
    const i = zaehl.findIndex((z) => z === 1);
    t = t.replace(ns[i], () => as[i]);
  }
  return t;
}

export function kopf(wurzel, ref = "HEAD") {
  try { return git(wurzel, ["rev-parse", "--verify", "-q", `${ref}^{commit}`]); }
  catch (e) { throw nonProuve(`la référence ${ref} est absente`, e); }
}

/**
 * @param {{wurzel:string, ref?:string, lot:Record<string, Array<[string|string[],string|string[]]>|null>, kopieren?:string[], dump:string, mutation?:(dir:string)=>void}} o
 *   kopieren = fichiers (relatifs à la racine) recopiés de l'arbre du banc dans le worktree ; dump = chemin (relatif) du fichier de rendu, copié sous <même dossier>/zz-avant-dump.test.jsx
 */
export function avantRendern({ wurzel, ref = "HEAD", lot, kopieren = [], dump, mutation }) {
  const sha = kopf(wurzel, ref);
  const dir = path.join(mkdtempSync(path.join(os.tmpdir(), "avant-lot-")), "w");
  const raus = path.join(path.dirname(dir), "avant.json");
  try {
    try { git(wurzel, ["worktree", "add", "--detach", "--quiet", dir, sha]); symlinkSync(path.join(wurzel, "node_modules"), path.join(dir, "node_modules"), "dir"); }
    catch (e) { throw nonProuve("worktree de l'avant impossible", e); }
    if (!existsSync(path.join(dir, "src"))) throw nonProuve("worktree sans src/", "vide");
    for (const [f, bloecke] of Object.entries(lot)) {
      const ziel = path.join(dir, f);
      if (bloecke === null) { if (!existsSync(ziel)) throw nonProuve(`fichier créé par le lot absent de l'arbre testé : ${f}`, "absent"); rmSync(ziel); continue; }
      if (!existsSync(ziel)) throw nonProuve(`fichier du lot absent de l'arbre testé : ${f}`, "absent");
      writeFileSync(ziel, vorherLot(readFileSync(ziel, "utf8"), bloecke, f));
    }
    for (const f of kopieren) { mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); copyFileSync(path.join(wurzel, f), path.join(dir, f)); }
    const dumpZiel = path.join(path.dirname(dump), "zz-avant-dump.test.jsx");
    copyFileSync(path.join(wurzel, dump), path.join(dir, dumpZiel));
    if (mutation) mutation(dir);
    try {
      execFileSync("node", ["node_modules/.bin/vitest", "run", dumpZiel, "--maxWorkers=1"], { cwd: dir, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26, timeout: 600000, env: { ...process.env, AVANT_OUT: raus } });
    } catch (e) { throw nonProuve("rendu de l'avant impossible", `${String(e.stdout || "").split("\n").filter((l) => /Error|FAIL/.test(l)).slice(0, 2).join(" ")} ${e.message}`); }
    if (!existsSync(raus)) throw nonProuve("rendu de l'avant sans sortie", "absente");
    return { sha, daten: JSON.parse(readFileSync(raus, "utf8")) };
  } finally {
    // git a créé le worktree, git l'efface (Node ne parcourt rien du checkout) ; puis le SEUL dossier temporaire, devenu vide, puis prune
    if (existsSync(dir)) git(wurzel, ["worktree", "remove", "--force", dir]);
    rmSync(path.dirname(dir), { recursive: true, force: true });
    git(wurzel, ["worktree", "prune"]);   // le worktree jetable est ôté du registre git ; un échec remonte
  }
}
