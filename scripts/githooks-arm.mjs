// ============================================================
//  DÉFAUT n°486 — LE GARDE QUI N'ÉTAIT ARMÉ QU'AU DÉPLOIEMENT.
//
//  CE QUI EXISTAIT. `scripts/githooks/pre-commit` est le crochet du n°298 et
//  du n°340 : il refuse un numéro en doublon dans les registres du Wortlaut et
//  des questions À L'INSTANT où le fait devient durable, le commit. Son propre
//  commentaire dit pourquoi ce n'est ni `.git/hooks` (non versionné) ni la
//  porte du déploiement : « la porte du deploiement est trop tard : c'est elle
//  que le doublon bloque ».
//
//  CE QUI MANQUAIT, mesuré le 12.10 : ce crochet n'est désigné que par
//  `core.hooksPath`, et le dépôt entier ne l'armait QU'À UN SEUL ENDROIT,
//  `scripts/reprise/deploy-chain.sh` — c'est-à-dire AU DÉPLOIEMENT, l'endroit
//  que le crochet refuse d'être. Le commentaire du crochet, lui, annonçait un
//  armage « par run-marathon.ps1 a chaque tick » : ce script n'existe plus.
//  Donc : tout clone frais (un poste neuf, un worktree d'agent, une session de
//  nuage comme celle qui écrit ceci) commettait avec le garde INERTE, et la
//  seule chose qui le disait était le cas ⑪ du banc n°298 — un rouge que
//  personne ne pouvait fermer durablement, puisque `git config` est local au
//  clone et qu'aucun fichier du dépôt ne le posait.
//
//  C'est exactement la famille (iii) que le n°298 nomme lui-même : la règle
//  est écrite, elle est correcte, RIEN ne l'appelle quand le fait arrive.
//
//  LE REMÈDE EST CELUI DE npm, PAS UN NOUVEAU RITE. `prepare` tourne à chaque
//  `npm install` et à chaque `npm ci` : quiconque prépare ce dépôt pour y
//  travailler arme le garde sans le savoir, sur les trois systèmes. Node
//  plutôt qu'une ligne de shell parce que le poste de le propriétaire est sous
//  Windows : `>/dev/null` n'y veut rien dire, et un `prepare` qui casse
//  l'installation serait pire que le défaut.
//
//  IL NE PEUT PAS FAIRE ÉCHOUER UNE INSTALLATION — même discipline que le
//  crochet qu'il arme : hors d'un dépôt git (une archive, une copie vendue),
//  git absent, dossier en lecture seule, tout cela est un AVERTISSEMENT
//  VISIBLE et une sortie 0. Un armage qui bloque `npm install` apprend à être
//  contourné, et le cas ⑪ du banc reste la garde qui le DIT.
//
//  ET IL NE PIÉTINE AUCUN CHOIX : un dépôt déjà armé sur un autre dossier
//  (un worktree d'agent qui a réécrit `core.hooksPath` — le crochet le prévoit
//  l.112) est laissé tel quel, et on le dit. Poser sa valeur par-dessus
//  serait décider à la place de celui qui l'a posée.
//
//  USAGE :  node scripts/githooks-arm.mjs      (automatique via `prepare`)
// ============================================================
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const ZIEL = "scripts/githooks";
const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sag = (m) => console.log("githooks : " + m);
const warne = (m) => console.warn("githooks : " + m);

const git = (...args) =>
  execFileSync("git", args, { cwd: RACINE, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

// Hors d'un arbre de travail git, il n'y a pas de crochet à armer : ce n'est
// pas une panne, c'est une archive — et `git rev-parse` ne rend pas « false »
// dans ce cas, il SORT EN ERREUR (« not a git repository »). Lu comme une
// panne, ce cas parfaitement normal s'annonçait en avertissement, donc comme
// un manque à réparer. On le nomme pour ce qu'il est, et calmement.
let imBaum = false;
try { imBaum = git("rev-parse", "--is-inside-work-tree") === "true"; } catch { imBaum = false; }
if (!imBaum) {
  sag("pas un dépôt git : rien à armer");
  process.exit(0);
}

try {
  if (!existsSync(join(RACINE, ZIEL, "pre-commit"))) {
    warne(`${ZIEL}/pre-commit introuvable : garde NON armé (le cas ⑪ du banc n°298 le dira)`);
    process.exit(0);
  }
  let jetzt = "";
  try { jetzt = git("config", "--get", "core.hooksPath"); } catch { jetzt = ""; }
  if (jetzt === ZIEL) process.exit(0);          // déjà armé : on se taît
  if (jetzt) {
    warne(`core.hooksPath vaut déjà « ${jetzt} » : laissé tel quel`
      + ` (pour armer le garde du dépôt : git config core.hooksPath ${ZIEL})`);
    process.exit(0);
  }
  git("config", "core.hooksPath", ZIEL);
  sag(`core.hooksPath → ${ZIEL} (garde des registres du Wortlaut armé, n°298 et n°340)`);
} catch (e) {
  warne("garde NON armé : " + (e && e.message ? e.message.split("\n")[0] : e));
}
process.exit(0);
