// ============================================================
//  BANC n°486 — LE GARDE QUI N'ÉTAIT ARMÉ QU'AU DÉPLOIEMENT.
//  Lot K8 du LAUF 4, 12.10.2026, ordre de le propriétaire (« corrige »).
//
//  CE QUI A ÉTÉ MESURÉ. `scripts/githooks/pre-commit` est le crochet du n°298
//  et du n°340 : il refuse un numéro en doublon dans les registres du Wortlaut
//  et des questions À L'INSTANT du commit, et son propre commentaire dit
//  pourquoi la porte du déploiement serait trop tard (« c'est elle que le
//  doublon bloque »). Or ce crochet n'est désigné que par `core.hooksPath`, et
//  le dépôt entier ne l'armait qu'à UN SEUL endroit : `deploy-chain.sh`, donc
//  au déploiement. Le commentaire du crochet, lui, annonçait un armage par
//  `run-marathon.ps1`, un script qui n'existe plus. Tout clone frais commettait
//  avec le garde inerte, et la seule chose qui le disait était le cas ⑪ du banc
//  n°298 : un rouge que personne ne pouvait fermer durablement, puisque
//  `git config` est local au clone et qu'aucun fichier du dépôt ne le posait.
//
//  CE QUE CE BANC GARDE. Que l'armage est DANS le dépôt (le `prepare` de npm,
//  que `npm install` et `npm ci` exécutent), qu'il arme vraiment un dépôt nu,
//  qu'il est muet et idempotent sur un dépôt déjà armé, qu'il ne piétine pas un
//  `core.hooksPath` posé par quelqu'un d'autre, et qu'il ne fait JAMAIS échouer
//  une installation — même discipline que le crochet qu'il arme.
//
//  LES DÉPÔTS D'ESSAI SONT NUS ET JETÉS : rien n'est écrit dans celui-ci.
// ============================================================
import { describe, it, expect } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync, chmodSync,
  copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import process from "node:process";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const ARM = join(RACINE, "scripts", "githooks-arm.mjs");

const git = (dir, args) => execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();

/** L'armage joué DANS le dépôt d'essai, par sa propre copie du script.
 *
 *  ET C'EST LA SEULE FAÇON JUSTE DE L'ESSAYER. Le script arme le dépôt AUQUEL
 *  IL APPARTIENT : il résout sa racine depuis sa propre place sur le disque, et
 *  non depuis le dossier courant. C'est voulu — `npm` lance `prepare` à la
 *  racine du paquet, mais un appel à la main depuis un sous-dossier ne doit pas
 *  armer autre chose. La première écriture de ce banc l'a appris de travers :
 *  elle lançait le script DU DÉPÔT depuis un dossier temporaire et vérifiait le
 *  temporaire, qui restait nu — le script, lui, avait raison. On recopie donc
 *  le script dans chaque dépôt d'essai, ce qui est exactement l'arrangement
 *  réel : un dépôt, son script, son armage. */
function arme(dir) {
  // LES DEUX FLUX, parce que le script parle sur les deux : ce qu'il POSE sort
  // sur la sortie standard, ce qu'il n'a PAS pu poser sur l'erreur standard —
  // et c'est justement ce second cas que la moitié de ce banc mesure.
  const r = spawnSync(process.execPath, [join(dir, "scripts", "githooks-arm.mjs")],
    { cwd: dir, encoding: "utf8" });
  return { status: r.status, texte: String(r.stdout || "") + String(r.stderr || "") };
}
/** Un dépôt nu : le script d'armage du dépôt, et le dossier de crochets. */
function baueDepot({ mitCrochet = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "n486-"));
  git(dir, ["init", "-q"]);
  mkdirSync(join(dir, "scripts"), { recursive: true });
  copyFileSync(ARM, join(dir, "scripts", "githooks-arm.mjs"));
  if (mitCrochet) {
    mkdirSync(join(dir, "scripts", "githooks"), { recursive: true });
    writeFileSync(join(dir, "scripts", "githooks", "pre-commit"), "#!/bin/sh\nexit 0\n", "utf8");
  }
  return dir;
}
const weg = (dir) => { try { rmSync(dir, { recursive: true, force: true }); } catch { /* le tmp se vide seul */ } };
const hooksPath = (dir) => {
  try { return git(dir, ["config", "--get", "core.hooksPath"]); } catch { return ""; }
};

/** LA RACINE DU DÉPÔT DONT GIT LIT LA CONFIGURATION.
 *
 *  24.10.2026 — DANS UN WORKTREE, CE N'EST PAS CELLE DE L'ARBRE OÙ L'ON EST.
 *  Un worktree PARTAGE la configuration de son dépôt principal : `core.hooksPath`
 *  y désigne les crochets du dépôt d'à côté, et c'est eux que git joue. Mesuré
 *  chez la pose : `core.hooksPath` = `C:\Users\wilfr\josan-app\scripts\githooks`
 *  pendant que sa racine de travail était `…/AppData/Local/Temp/josan-train2`.
 *  Le dépôt est armé exactement pareil ; c'est la question qui était mal posée.
 *
 *  `git rev-parse --git-common-dir` rend le `.git` PARTAGÉ (celui du dépôt
 *  principal depuis un worktree, le sien dans un clone ordinaire) : son dossier
 *  parent est donc la racine qu'il faut pour juger un chemin de crochets. */
const depotWurzel = (dir) => {
  try {
    return dirname(resolve(dir, git(dir, ["rev-parse", "--git-common-dir"]).replace(/\\/g, "/")));
  } catch { return dir; }
};

describe("n°486 · l'armage vit DANS le dépôt, plus seulement dans la chaîne de déploiement", () => {
  it("① le `prepare` du package appelle l'armage — donc `npm install` et `npm ci` l'exécutent", () => {
    const pkg = JSON.parse(readFileSync(join(RACINE, "package.json"), "utf8"));
    expect(pkg.scripts.prepare, "c'est le crochet d'npm que tout préparateur du dépôt déclenche")
      .toBe("node scripts/githooks-arm.mjs");
    expect(existsSync(ARM), "et le script existe").toBe(true);
  });

  it("② le crochet ne se dit plus armé par un script disparu, et il nomme son armage d'aujourd'hui", () => {
    const h = readFileSync(join(RACINE, "scripts", "githooks", "pre-commit"), "utf8");
    expect(h, "le commentaire annonçait run-marathon.ps1").not.toContain("run-marathon.ps1 a chaque tick");
    expect(h).toContain("npm install");
    // Et le script annoncé n'est pas une promesse : il est là.
    expect(existsSync(join(RACINE, "scripts", "run-marathon.ps1")),
      "run-marathon.ps1 n'existe effectivement plus").toBe(false);
  });

  it("③ sur un dépôt NU, l'armage pose le chemin et le DIT", () => {
    const dir = baueDepot();
    try {
      expect(hooksPath(dir), "avant : rien").toBe("");
      const r = arme(dir);
      expect(hooksPath(dir), "après : le dossier versionné").toBe("scripts/githooks");
      expect(r.texte).toContain("core.hooksPath");
    } finally { weg(dir); }
  });

  it("④ un second passage est MUET et ne change rien — un armage n'est pas un événement", () => {
    const dir = baueDepot();
    try {
      arme(dir);
      const r = arme(dir);
      expect(r.texte.trim(), "déjà armé : pas un mot").toBe("");
      expect(hooksPath(dir)).toBe("scripts/githooks");
    } finally { weg(dir); }
  });

  it("⑤ un `core.hooksPath` posé par quelqu'un d'autre est LAISSÉ, et dit comment armer", () => {
    // Le crochet lui-même prévoit ce cas (« un worktree d'agent qui a reecrit
    // core.hooksPath ») : décider à la place de celui qui l'a posé serait pire
    // que ne rien faire.
    const dir = baueDepot();
    try {
      git(dir, ["config", "core.hooksPath", ".hooks-a-moi"]);
      const r = arme(dir);
      expect(hooksPath(dir), "sa valeur tient").toBe(".hooks-a-moi");
      expect(r.texte + "", "et on lui dit la commande").toContain("git config core.hooksPath scripts/githooks");
    } finally { weg(dir); }
  });

  it("⑥ hors d'un dépôt git, ce n'est pas une panne : c'est une archive", () => {
    const dir = mkdtempSync(join(tmpdir(), "n486-ohne-git-"));
    try {
      mkdirSync(join(dir, "scripts"), { recursive: true });
      copyFileSync(ARM, join(dir, "scripts", "githooks-arm.mjs"));
      const r = arme(dir);
      expect(r.texte).toContain("pas un dépôt git");
    } finally { weg(dir); }
  });

  it("⑦ un dossier de crochets ABSENT avertit, et n'arme pas un chemin vide", () => {
    const dir = baueDepot({ mitCrochet: false });
    try {
      const r = arme(dir);
      expect(r.texte, "le manque se voit").toContain("introuvable");
      expect(hooksPath(dir), "et rien n'est posé : un chemin mort serait pire que pas de chemin").toBe("");
    } finally { weg(dir); }
  });

  it("⑧ L'ARMAGE NE FAIT JAMAIS ÉCHOUER UNE INSTALLATION — la discipline du crochet qu'il arme", () => {
    // Quatre situations, dont deux franchement hostiles : chacune sort 0.
    // `execFileSync` lèverait sur un code non nul, donc l'absence de rejet EST
    // l'assertion ; on la nomme pour qu'un lecteur ne la croie pas oubliée.
    const faelle = [
      () => baueDepot(),
      () => baueDepot({ mitCrochet: false }),
      () => { const d = mkdtempSync(join(tmpdir(), "n486-nu-"));
        mkdirSync(join(d, "scripts"), { recursive: true });
        copyFileSync(ARM, join(d, "scripts", "githooks-arm.mjs")); return d; },
      () => { const d = baueDepot(); chmodSync(join(d, ".git"), 0o500); return d; },
    ];
    for (const [i, bauen] of faelle.entries()) {
      const dir = bauen();
      try {
        expect(arme(dir).status, `cas ${i + 1} : sortie non nulle = installation cassée`).toBe(0);
      } finally {
        try { chmodSync(join(dir, ".git"), 0o700); } catch { /* pas tous les cas */ }
        weg(dir);
      }
    }
  });

  it("⑨ ce dépôt-ci est armé — le cas ⑪ du banc n°298 a maintenant de quoi se fermer", () => {
    //  24.10.2026 — CETTE CLAUSE MESURAIT L'ENVIRONNEMENT, PAS LE DÉPÔT, et
    //  c'est pour ça qu'elle rougissait chez l'une et restait verte chez
    //  l'autre. Elle exigeait la CHAÎNE `"scripts/githooks"`, alors que
    //  `git config --get core.hooksPath` rend selon la machine un chemin
    //  ABSOLU — chez le propriétaire `C:\Users\wilfr\josan-app\scripts\githooks`.
    //  Le dépôt y est pourtant armé exactement pareil. Un banc qui rougit
    //  chez quiconque travaille en worktree, ou sous un autre système, ne
    //  mesure plus le dépôt : il accuse un lot innocent.
    //
    //  CE QU'ELLE VOULAIT DIRE, et qu'elle mesure maintenant : le dépôt
    //  DÉSIGNE bien son dossier de crochets, quel que soit le chemin que git
    //  imprime — relatif ou absolu, barres obliques ou inverses.
    //
    //  SECONDE PASSE, 24.10 AU SOIR — ET LA PREMIÈRE NE SUFFISAIT PAS. Résoudre
    //  contre la racine de TRAVAIL laissait la clause rouge dans un worktree,
    //  parce qu'un worktree partage la configuration de son dépôt principal :
    //  `core.hooksPath` y pointe légitimement ailleurs. On résout donc contre la
    //  racine du dépôt dont git LIT la configuration (`--git-common-dir`), qui
    //  est la même dans un clone ordinaire. La règle gardée ne bouge pas d'un
    //  mot ; c'est la racine de référence qui était fausse.
    //
    //  ⚠ CE QUE CETTE CLAUSE NE JUGE PAS, ET NE DOIT PAS JUGER. La pose a
    //  trouvé qu'en worktree le crochet JOUÉ n'est pas celui de l'arbre qu'on
    //  commite : chez elle, un `pre-commit` du 29 août travaillait sur un arbre
    //  d'octobre, et c'est ce qui réécrivait `WORTLAUT-ABDECKUNG.md` à chacun de
    //  ses commits. C'est un fait d'OUTILLAGE, vrai et utile — et il n'a pas sa
    //  place ici : un banc sur le CONTENU du dépôt qui se met à juger
    //  l'installation de celui qui le joue redevient exactement ce qu'on vient
    //  de réparer, une clause qui accuse un lot innocent. Elle est nommée ici
    //  pour être lue, pas mesurée ici pour rougir.
    const WURZEL = depotWurzel(RACINE);
    const dit = hooksPath(RACINE);
    expect(dit, "le dépôt doit DÉSIGNER un dossier de crochets").toBeTruthy();
    expect(resolve(WURZEL, dit.replace(/\\/g, "/")),
      "et ce dossier est `scripts/githooks` du dépôt dont git lit la config — relatif ou absolu")
      .toBe(resolve(WURZEL, "scripts", "githooks"));
    //  et le crochet que git jouera existe, là où git le cherchera
    expect(existsSync(join(resolve(WURZEL, "scripts", "githooks"), "pre-commit"))).toBe(true);
  });
});
