// ============================================================
//  DÉFAUT n°298 — LE GARDE D'UNICITÉ DU REGISTRE N'AVAIT PAS DE DÉCLENCHEUR
//  (RETEST-QUEUE `P3` l.142 — famille (iii), le déclencheur manquant)
//
//  LE FAIT MESURÉ, DATÉ PAR GIT : la règle d'unicité des numéros `[→ (n)`
//  du Wortlaut existait (recette 28, § 1.4), elle était juste, elle était
//  lue — mais rien ne l'appelait au moment où le fait arrive, c'est-à-dire
//  quand l'entrée est ÉCRITE. Entre l'écriture fautive (`11611c0d`,
//  20.08 03:23:04) et sa détection, DEUX ticks se sont fermés sans jamais
//  lancer la suite ; cinq correctifs prouvés sont restés immobilisés ~5 h,
//  parce qu'un registre en doublon bloque tous les déploiements.
//
//  LE DÉCLENCHEUR EST POSÉ À LA PORTE DU COMMIT — l'instant où l'écriture
//  devient durable, et le seul endroit que TOUS les auteurs traversent
//  (agent comme éditeur de texte). Il est versionné (`scripts/githooks/`,
//  désigné par `core.hooksPath`) là où `.git/hooks` ne l'est pas.
//
//  CE BANC A DEUX ÉTAGES :
//   · UNIT  — la règle par sa surface exportée (`pruefeRegister`).
//   · KETTE — les VRAIS voisins : un `git commit` réel, avec le crochet
//     livré et le vérificateur livré, refuse puis accepte ; et la recette
//     § 1.4 lit la MÊME implémentation, dans l'autre sens.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync, copyFileSync, chmodSync, existsSync, readdirSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";
import { pruefeRegister, formatiereBefund, REGISTRE_AB } from "../../scripts/wortlaut-registre.mjs";

const RACINE = fileURLToPath(new URL("../../", import.meta.url));
const HOOK = join(RACINE, "scripts", "githooks", "pre-commit");
const PRUEFER = join(RACINE, "scripts", "wortlaut-registre.mjs");
const WORTLAUT_REL = "docs/ANFORDERUNGEN-WORTLAUT.md";

const git = (cwd, args) => spawnSync("git", args, { cwd, encoding: "utf8" });

// Fixtures — jamais le vrai Wortlaut : il est en LECTURE SEULE, et un banc
// qui écrirait dedans serait exactement la faute que ce garde surveille.
const SAUBER = [
  "« ceci est un texte de Proprietaire »   [→ (140)",
  "« et celui-la aussi »              [→ (141)",
].join("\n");

const DOUBLON = [
  "« ceci est un texte de Proprietaire »   [→ (155)",
  "« et celui-la aussi »              [→ (156)",
  "« et voici le troisieme »          [→ (155)",
].join("\n");

const SOUSPUNKTE = [
  "vieux bloc d'interpretation : [→ (1) puis [→ (2) puis [→ (1) et [→ (2)",
  "« un vrai numero de registre »     [→ (99)",
].join("\n");

/** Un dépôt git jetable, monté avec les fichiers LIVRÉS (copiés tels
 *  quels), dans la même disposition que le vrai dépôt : le crochet
 *  résout son vérificateur par `git rev-parse --show-toplevel`, donc
 *  c'est bien le câblage d'exploitation qui est éprouvé. */
function baueDepot(inhalt, { mitPruefer = true, mitHooksPath = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "n298-"));
  git(dir, ["init", "-q"]);
  git(dir, ["config", "user.email", "banc@n298.local"]);
  git(dir, ["config", "user.name", "banc n298"]);
  git(dir, ["config", "commit.gpgsign", "false"]);
  // `mitHooksPath: false` = le clone NEUF, celui où personne n'a encore armé
  // le dossier de crochets versionné. C'est l'état que ⑫ mesure.
  if (mitHooksPath) git(dir, ["config", "core.hooksPath", "scripts/githooks"]);
  mkdirSync(join(dir, "scripts", "githooks"), { recursive: true });
  mkdirSync(join(dir, "docs"), { recursive: true });
  copyFileSync(HOOK, join(dir, "scripts", "githooks", "pre-commit"));
  chmodSync(join(dir, "scripts", "githooks", "pre-commit"), 0o755);
  if (mitPruefer) copyFileSync(PRUEFER, join(dir, "scripts", "wortlaut-registre.mjs"));
  writeFileSync(join(dir, WORTLAUT_REL), inhalt, "utf8");
  return dir;
}

function commit(dir, nachricht = "essai", args = []) {
  git(dir, ["add", "-A"]);
  const r = git(dir, ["commit", "-m", nachricht, ...args]);
  return { status: r.status, texte: `${r.stdout || ""}\n${r.stderr || ""}` };
}

const weg = (dir) => rmSync(dir, { recursive: true, force: true });

// ============================================================
//  UNIT — LA RÈGLE PAR SA SURFACE EXPORTÉE
// ============================================================
describe("n°298 · UNIT — le registre se lit, et le doublon se nomme", () => {
  it("① un registre propre passe, et se compte", () => {
    const b = pruefeRegister(SAUBER);
    expect(b.ok).toBe(true);
    expect(b.doublons).toEqual([]);
    expect(b.registre).toEqual([140, 141]);
    expect(b.hoechste).toBe(141);
  });

  it("② un numéro répété est nommé AVEC ses lignes — pas seulement compté", () => {
    const b = pruefeRegister(DOUBLON);
    expect(b.ok).toBe(false);
    expect(b.doublons).toEqual([{ nummer: 155, zeilen: [1, 3] }]);
  });

  it("③ les SOUS-points (1)(2)(3) des vieux blocs ne sont pas des numéros de registre", () => {
    // La nuance que § 1.4 protégeait déjà : sans elle, le garde crierait
    // au doublon sur chaque bloc d'interprétation ancien.
    expect(REGISTRE_AB).toBe(10);
    const b = pruefeRegister(SOUSPUNKTE);
    expect(b.ok).toBe(true);
    expect(b.registre).toEqual([99]);
    expect(b.gesamt).toBe(5); // les quatre sous-points sont VUS, pas jugés
  });

  it("④ le message mesure et ne prescrit rien — le Wortlaut est le document de Proprietaire", () => {
    const msg = formatiereBefund(pruefeRegister(DOUBLON));
    expect(msg).toContain("(155)");
    expect(msg).toContain("lignes 1, 3");
    expect(msg).toContain("le plus haut numero du registre est 156");
    // Le garde ne propose JAMAIS le numéro suivant : numéroter est un acte
    // de Proprietaire, et le registre porte des trous voulus (13, 15, 145-151).
    expect(msg).not.toContain("157");
  });

  it("⑤ le Wortlaut de production est propre AUJOURD'HUI — la mesure, pas la mémoire", () => {
    const b = pruefeRegister(readFileSync(join(RACINE, WORTLAUT_REL), "utf8"));
    expect(b.doublons, formatiereBefund(b)).toEqual([]);
    expect(b.registre.length).toBeGreaterThan(60);
  });
});

// ============================================================
//  KETTE — LES VRAIS VOISINS : GIT, LE CROCHET, LE VÉRIFICATEUR
//  Sens amont : la porte de git APPELLE la règle.
//  Sens aval  : le verdict de la règle REMONTE jusqu'au refus de git.
// ============================================================
describe("n°298 · KETTE — la porte du commit appelle la règle, et son verdict arrête git", () => {
  it("⑥ un commit qui porte un registre en doublon est REFUSÉ, et git dit lequel", () => {
    const dir = baueDepot(DOUBLON);
    try {
      const r = commit(dir);
      expect(r.status, "git devait refuser ce commit").not.toBe(0);
      expect(r.texte).toContain("COMMIT REFUSE");
      expect(r.texte).toContain("(155)");
      // Et rien n'est entré dans l'histoire.
      expect(git(dir, ["log", "--oneline"]).status).not.toBe(0);
    } finally { weg(dir); }
  });

  it("⑦ un commit propre passe — le garde ne coûte rien quand tout va bien", () => {
    const dir = baueDepot(SAUBER);
    try {
      const r = commit(dir);
      expect(r.status, r.texte).toBe(0);
      expect(git(dir, ["log", "--oneline"]).stdout).toContain("essai");
    } finally { weg(dir); }
  });

  it("⑧ c'est la version INDEXÉE qui est jugée, pas l'arbre de travail", () => {
    // C'est elle qui entre dans l'histoire — juger l'autre serait juger
    // un texte que personne ne commit.
    const propre = baueDepot(SAUBER);
    try {
      git(propre, ["add", "-A"]);                                  // indexé : propre
      writeFileSync(join(propre, WORTLAUT_REL), DOUBLON, "utf8");  // arbre : sale
      const r = git(propre, ["commit", "-m", "index propre"]);
      expect(r.status, `${r.stdout}${r.stderr}`).toBe(0);
    } finally { weg(propre); }

    const sale = baueDepot(DOUBLON);
    try {
      git(sale, ["add", "-A"]);                                    // indexé : sale
      writeFileSync(join(sale, WORTLAUT_REL), SAUBER, "utf8");     // arbre : propre
      const r = git(sale, ["commit", "-m", "index sale"]);
      expect(r.status).not.toBe(0);
      expect(`${r.stdout}${r.stderr}`).toContain("COMMIT REFUSE");
    } finally { weg(sale); }
  });

  it("⑨ le garde se tait quand le Wortlaut n'est pas dans le commit — il ne peut pas arrêter le marathon", () => {
    const dir = baueDepot(DOUBLON);
    try {
      // Le doublon entre par la porte de secours de git (--no-verify) :
      // le garde est un garde, pas une serrure — Proprietaire reste maître de
      // son propre document.
      expect(commit(dir, "doublon force", ["--no-verify"]).status).toBe(0);
      writeFileSync(join(dir, "autre.txt"), "un fichier de campagne\n", "utf8");
      const r = commit(dir, "un commit qui ne touche pas le Wortlaut");
      expect(r.status, r.texte).toBe(0);
      expect(r.texte).not.toContain("COMMIT REFUSE");
    } finally { weg(dir); }
  });

  it("⑩ outillage manquant = AVERTISSEMENT VISIBLE, jamais un blocage", () => {
    // Un garde qui bloque pour une raison d'outillage apprend à être
    // contourné — mais un garde muet cacherait son propre manque.
    const dir = baueDepot(DOUBLON, { mitPruefer: false });
    try {
      const r = commit(dir);
      expect(r.status, r.texte).toBe(0);
      expect(r.texte).toContain("garde INACTIF");
      expect(r.texte).toContain("wortlaut-registre.mjs introuvable");
    } finally { weg(dir); }
  });
});

// ============================================================
//  KETTE (sens aval) — LE DÉCLENCHEUR EST ARMÉ, ET IL EST UNIQUE
// ============================================================
describe("n°298 · KETTE — armé ici, et une seule implémentation pour deux appelants", () => {
  // 12.10.2026 — CE TÉMOIN EXIGEAIT L'ENVIRONNEMENT D'UNE MACHINE PRÉCISE.
  // `core.hooksPath` est un réglage LOCAL du dépôt (`.git/config`) : il ne
  // voyage ni avec le clone, ni avec un conteneur, ni avec un arbre de travail
  // fraîchement créé. Rouge dans un clone de conteneur, vert sur le PC — et un
  // banc qui rougit pour l'outillage de l'hôte apprend à être ignoré, puis
  // ment le jour où il parle d'autre chose.
  //
  // Il SAUTE donc là où le réglage n'est pas posé, et il DIT pourquoi. Rien
  // n'est caché pour autant : ⑫ juste en dessous mesure, dans ses propres
  // dépôts temporaires, le prix exact de cette absence (le garde est inerte,
  // le doublon entre). L'exigence reste entière là où le dépôt est armé — sur
  // le PC de Proprietaire, où les crochets travaillent.
  it("⑪ ce dépôt-ci pointe sur le dossier de crochets VERSIONNÉ", (ctx) => {
    const pfad = git(RACINE, ["config", "--get", "core.hooksPath"]).stdout.trim();

    // (a) RÉGLAGE ABSENT — un clone de conteneur, ou un arbre neuf : le
    //     réglage est LOCAL au dépôt (`.git/config`), il ne voyage ni avec le
    //     clone ni avec l'image. Ce témoin SAUTE alors, et il dit pourquoi :
    //     un banc qui rougit pour l'outillage de l'hôte apprend à être
    //     ignoré, puis ment le jour où il parle d'autre chose. Rien n'est
    //     caché — ⑫, juste en dessous, mesure dans ses propres dépôts
    //     temporaires ce que cette absence coûte (le garde est inerte, le
    //     doublon entre).
    if (!pfad) {
      ctx.skip("dépôt sans crochets armés : `core.hooksPath` n'est pas posé ici "
        + "(clone de conteneur, ou arbre neuf) — ⑫ mesure déjà ce que cette absence coûte");
      return;
    }

    // (b) RÉGLAGE POSÉ — ce qui compte est la SUBSTANCE, pas la graphie. Dans
    //     un arbre de travail (`git worktree`), l'app pose un chemin ABSOLU
    //     vers le dossier du dépôt principal ; sur le PC, il est relatif. Les
    //     deux arment le MÊME dossier versionné, et exiger la seule graphie
    //     « scripts/githooks » rendait ce témoin rouge dans tout worktree —
    //     mesuré le 12.10, `C:\…\josan-app\scripts\githooks`. Ce qu'on
    //     vérifie donc : le dossier désigné est bien le dossier de crochets
    //     VERSIONNÉ (il s'appelle `scripts/githooks`, pas `.git/hooks` ni un
    //     dossier inventé), et le crochet y est.
  const normal = pfad.split(String.fromCharCode(92)).join("/").replace(/[/]+$/, "");  // sans antislash : un script qui reecrit un fichier les perd
    expect(normal.endsWith("scripts/githooks"),
      `arme-le : git config core.hooksPath scripts/githooks (lu : ${pfad})`).toBe(true);
    const dossier = isAbsolute(pfad) ? pfad : join(RACINE, pfad);
    expect(existsSync(join(dossier, "pre-commit")),
      `le crochet designe doit exister (${join(dossier, "pre-commit")})`).toBe(true);
  });

  // Ce test a REMPLACÉ, le 20.08, une assertion qui lisait le superviseur
  // (`run-marathon.ps1` portait un bloc de ré-armage). Le bloc a été RETIRÉ :
  // PowerShell ne relit jamais son fichier tant que le processus vit, donc
  // aucun worker ne pouvait l'exécuter — mesuré, superviseur `pid=26096`
  // démarré à 02:50:25, bloc écrit à 19:07:18, 32 ticks sans la ligne de
  // journal attendue (RETEST-QUEUE `P2` l.153). Un garde que personne ne peut
  // éprouver n'est pas un garde : ce qui reste ici, c'est la MESURE du prix
  // à payer pour son absence — et ⑪ qui crie dès que ce dépôt se désarme.
  it("⑫ sans `core.hooksPath`, le garde est INERTE — le prix de l'armage, mesuré", () => {
    // A — dépôt ARMÉ : le doublon est refusé (le garde travaille).
    const arme = baueDepot(DOUBLON);
    try {
      expect(commit(arme, "doublon, depot arme").status).not.toBe(0);
    } finally { weg(arme); }

    // B — MÊME contenu, MÊME crochet livré, MÊME vérificateur : seul
    // `core.hooksPath` manque. Le commit passe, et le doublon entre.
    const nu = baueDepot(DOUBLON, { mitHooksPath: false });
    try {
      const r = commit(nu, "doublon, depot non arme");
      expect(r.status, "un clone neuf n'exécute PAS le crochet versionné").toBe(0);
      expect(r.texte).not.toContain("COMMIT REFUSE");
      expect(git(nu, ["log", "--oneline"]).stdout).toContain("doublon, depot non arme");
    } finally { weg(nu); }
  });

  it("⑬ la recette § 1.4 lit la MÊME implémentation — les deux appelants ne peuvent plus diverger", () => {
    const recette = readFileSync(join(RACINE, "src", "__tests__", "szenario.28-rezeptur.test.js"), "utf8");
    expect(recette).toContain('from "../../scripts/wortlaut-registre.mjs"');
    expect(recette).toContain("pruefeRegister(WORTLAUT)");
    // La regex ne doit plus être recopiée là-bas : une copie, c'est une
    // divergence qui attend son jour.
    expect(recette).not.toContain("\\[→ \\(");
  });

  // 60 s, et non les 20 s par défaut : ce test LIT ~600 fichiers, et la suite
  // complète tourne à 4 workers. Mesuré : 1,6 s seul, 23,4 s sous contention —
  // un test d'E/S qui rougit par manque de temps serait un faux défaut de plus
  // (cf. RETEST-QUEUE l.105). `withFileTypes` évite un statSync par entrée.
  // 02.09 · CE COMPTE RENDAIT LA PORTE ROUGE SUR DU CODE QUI NE PART JAMAIS.
  //  Il lisait TOUT `scripts/`, y compris l'atelier JETABLE des ticks du
  //  moteur (`scripts/v10/tmp`) et les sondes `_tmp-*` déposées hors de cet
  //  atelier. Deux rouges, la même cause : une sonde d'un instant qui CITE le
  //  motif — pour écrire au registre, justement — s'ajoute au compte ; et une
  //  sonde effacée entre le `readdirSync` et le `readFileSync` fait tomber le
  //  test en ENOENT sur un fichier qui n'existe plus. MESURÉ : suite complète
  //  du 02.09 18:18, seul rouge des 9 681 tests, « ENOENT ... scripts\v10\tmp\
  //  _tmp-avant.mjs ». C'est le rouge FANTÔME du 28.08, déjà payé une fois
  //  côté lint : `eslint.config.js` ignore exactement ces deux formes depuis.
  //  La règle, elle, ne bouge pas — le motif reste écrit à UN seul endroit
  //  dans le code LIVRÉ, et c'est le seul code que la Porte garde.
  const JETABLE = /^_tmp-/;
  const ATELIER = join(RACINE, "scripts", "v10", "tmp");
  it("⑭ le motif du registre n'est écrit qu'à UN endroit (scripts/ + src/__tests__/)", () => {
    const traeger = [];
    const lauf = (d) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        if (e.isDirectory()) { if (join(d, e.name) !== ATELIER) lauf(join(d, e.name)); continue; }
        if (!/\.(mjs|cjs|js)$/.test(e.name)) continue;
        if (JETABLE.test(e.name)) continue; // une sonde d'un instant ne garde pas la Porte
        if (e.name === "n298-registre-ausloeser.test.js") continue; // ce banc cite le motif pour le compter
        if (readFileSync(join(d, e.name), "utf8").includes("\\[→ \\(")) traeger.push(e.name);
      }
    };
    lauf(join(RACINE, "scripts"));
    lauf(join(RACINE, "src", "__tests__"));
    expect(traeger).toEqual(["wortlaut-registre.mjs"]);
  }, 60000);
});
