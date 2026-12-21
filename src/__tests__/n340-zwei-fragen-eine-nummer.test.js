// ============================================================
//  DÉFAUT n°340 — DEUX QUESTIONS, UN SEUL NUMÉRO
//  (RETEST-QUEUE `P1` l.7 — famille (iii), le déclencheur manquant)
//
//  LE FAIT MESURÉ, DATÉ PAR GIT : `docs/TEST-ULTIME/FRAGEN-PROPRIETAIRE.md`
//  portait DEUX questions numérotées `Q10` et DEUX numérotées `Q12`.
//   · `Q10` puce   « la TROISIÈME cloche Rückgabe fällig … »  3d8f788d 21.08 05:03
//   · `Q10` titre  « le permis pas au dossier : refuser ? »   f52062e3 22.08 08:44
//   · `Q12` puce   « un groupe replié porte-t-il la couleur… » 6479964f 21.08 08:18
//   · `Q12` titre  « un nom qui ne désigne personne … »        93d554a4 22.08 09:57
//
//  POURQUOI C'EST UN DÉFAUT ET PAS UNE COQUETTERIE DE REGISTRE : ce numéro
//  est ce que Proprietaire CITE quand il tranche. Une réponse citée « Q12 »
//  devient inapplicable sans deviner — et appliquée au mauvais sujet, elle
//  DÉGÈLE une question qu'il n'a pas tranchée. Le coût n'est pas la
//  confusion, c'est une règle métier écrite sans son accord.
//
//  LA CAUSE : la règle d'unicité existait, elle était juste, elle avait même
//  un déclencheur — mais sur UN SEUL registre. Le `n°298` l'a posée pour le
//  Wortlaut ; personne ne l'a jamais appelée sur celui des questions. Un
//  garde armé sur UN registre n'est pas armé sur LES registres.
//
//  ET POURQUOI ELLE A PU S'INSTALLER SANS QUE PERSONNE NE LA VOIE : le
//  fichier écrit ses questions de TROIS façons — ligne de tableau, puce,
//  titre. Un lecteur qui n'en regarde qu'une croit un numéro libre alors
//  qu'il est pris. Les deux collisions sont exactement puce contre titre.
//
//  CE BANC A DEUX ÉTAGES :
//   · UNIT  — la règle par sa surface exportée (`pruefeFragen`), les trois
//     formes, et la frontière déclaration / citation.
//   · KETTE — les VRAIS voisins : un `git commit` réel avec le crochet
//     livré refuse puis accepte ; le registre de production passe ; et la
//     recette § 1.5 lit la MÊME implémentation, dans l'autre sens.
//
//  ATTENDUS : dérivés de l'énoncé de la file (`P1` l.7), du texte du
//  registre lui-même et de la règle du `155` (« la plus récente bouge »).
//  Jamais recopiés de l'implémentation.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync, copyFileSync, chmodSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { pruefeFragen, formatiereFragenBefund, FORMEN } from "../../scripts/fragen-register.mjs";

const RACINE = fileURLToPath(new URL("../../", import.meta.url));
const HOOK = join(RACINE, "scripts", "githooks", "pre-commit");
const PRUEFER = join(RACINE, "scripts", "fragen-register.mjs");
const FRAGEN_REL = "docs/TEST-ULTIME/FRAGEN-PROPRIETAIRE.md";

const git = (cwd, args) => spawnSync("git", args, { cwd, encoding: "utf8" });

// Fixtures — jamais le vrai registre en écriture : un banc qui écrirait
// dedans fabriquerait précisément le désordre qu'il surveille.
const SAUBER = [
  "| Q1 | un sujet | clause | mesure | branches | TRANCHÉ | 19.08 |",
  "| Q2 | un autre  | clause | mesure | branches | OUVERT  | — |",
  "",
  "- **Q3 — une question en puce**",
  "",
  "### Q4 — une question en titre",
].join("\n");

// La collision RÉELLE, reproduite dans sa forme exacte : puce contre titre.
const DOUBLON = [
  "| Q1 | un sujet | clause | mesure | branches | TRANCHÉ | 19.08 |",
  "",
  "- **Q10 — la TROISIÈME cloche Rückgabe fällig**",
  "- **Q11 — un Vorschlag accepté ne revient plus**",
  "",
  "### Q10 — un salarié dont le permis n'est pas au dossier",
].join("\n");

const NUR_ZITATE = [
  "| Q1 | un sujet | clause | mesure | branches | OUVERT | — |",
  "Le texte cite Q1 au fil de la phrase, et renvoie encore a Q1 plus loin.",
  "  selon Q1, encore ouverte, rien ne bouge — et Q1 le dit deux fois.",
].join("\n");

function baueDepot(inhalt, { mitPruefer = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "n340-"));
  git(dir, ["init", "-q"]);
  git(dir, ["config", "user.email", "banc@n340.local"]);
  git(dir, ["config", "user.name", "banc n340"]);
  git(dir, ["config", "commit.gpgsign", "false"]);
  git(dir, ["config", "core.hooksPath", "scripts/githooks"]);
  mkdirSync(join(dir, "scripts", "githooks"), { recursive: true });
  mkdirSync(join(dir, "docs", "TEST-ULTIME"), { recursive: true });
  copyFileSync(HOOK, join(dir, "scripts", "githooks", "pre-commit"));
  chmodSync(join(dir, "scripts", "githooks", "pre-commit"), 0o755);
  if (mitPruefer) copyFileSync(PRUEFER, join(dir, "scripts", "fragen-register.mjs"));
  writeFileSync(join(dir, FRAGEN_REL), inhalt, "utf8");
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
describe("n°340 · UNIT — les trois formes se lisent, et le doublon se nomme", () => {
  it("① les TROIS formes d'écriture sont reconnues — c'est le cœur du défaut", () => {
    // Le registre écrit ses questions en tableau, en puce ET en titre.
    // Un garde qui n'en lit qu'une laisse passer exactement la collision
    // mesurée le 26.08 : puce contre titre.
    expect(FORMEN.map((f) => f.form)).toEqual(["tableau", "titre", "puce"]);
    const b = pruefeFragen(SAUBER);
    expect(b.ok).toBe(true);
    expect(b.nummern).toEqual([1, 2, 3, 4]);
    expect(b.vorkommen.map((v) => v.form)).toEqual(["tableau", "tableau", "puce", "titre"]);
  });

  it("② la collision réelle est nommée AVEC ses lignes ET ses formes", () => {
    const b = pruefeFragen(DOUBLON);
    expect(b.ok).toBe(false);
    expect(b.doublons).toEqual([
      { nummer: 10, vorkommen: [{ zeile: 3, form: "puce" }, { zeile: 6, form: "titre" }] },
    ]);
    // Q11 n'est pas en cause et ne doit pas être emportée dans le verdict.
    expect(b.nummern).toEqual([1, 10, 11, 10]);
  });

  it("③ une question CITÉE au fil d'une phrase n'est pas une déclaration", () => {
    // Sans cet ancrage en début de ligne, tout ce fichier — qui se cite
    // lui-même en permanence — serait un doublon géant, et le garde
    // apprendrait à être contourné.
    const b = pruefeFragen(NUR_ZITATE);
    expect(b.ok).toBe(true);
    expect(b.gesamt).toBe(1);
    expect(b.vorkommen).toEqual([{ nummer: 1, zeile: 1, form: "tableau" }]);
  });

  it("④ les trous sont MESURÉS, pas comblés d'office", () => {
    const b = pruefeFragen(["| Q1 | … |", "### Q4 — une question en titre"].join("\n"));
    expect(b.hoechste).toBe(4);
    expect(b.luecken).toEqual([2, 3]);
  });

  it("⑤ le message mesure et ne prescrit rien — il ne renumérote personne", () => {
    const msg = formatiereFragenBefund(pruefeFragen(DOUBLON));
    expect(msg).toContain("Q10 apparait 2 fois");
    expect(msg).toContain("ligne 3 (puce) et ligne 6 (titre)");
    expect(msg).toContain("le plus haut numero est Q11");
    // Il dit ce qui est libre — un fait — sans jamais dire lequel prendre.
    expect(msg).not.toMatch(/renumerot|doit prendre|remplace/i);
  });

  it("⑥ le registre de production est propre AUJOURD'HUI — la mesure, pas la mémoire", () => {
    const b = pruefeFragen(readFileSync(join(RACINE, FRAGEN_REL), "utf8"));
    expect(b.doublons, formatiereFragenBefund(b)).toEqual([]);
    expect(b.gesamt).toBeGreaterThanOrEqual(17);
  });

  it("⑦ ROUGE-AVANT — l'état du 26.08 est bien celui que ce banc refuse", () => {
    // Reconstitué depuis git : la version du registre AVANT ce tick doit
    // faire rougir le garde, sans quoi le banc ne prouverait rien. Si git
    // n'est pas joignable, on ne fabrique pas un vert de complaisance : on
    // rejoue la collision sur la fixture, qui en est la copie exacte.
    const r = git(RACINE, ["show", `9b3277d4:${FRAGEN_REL}`]);
    const avant = r.status === 0 && r.stdout ? r.stdout : DOUBLON;
    const b = pruefeFragen(avant);
    expect(b.ok).toBe(false);
    expect(b.doublons.map((d) => d.nummer)).toContain(10);
  });
});

// ============================================================
//  KETTE — LES VRAIS VOISINS : GIT, LE CROCHET, LE VÉRIFICATEUR
//  Sens amont : la porte de git APPELLE la règle.
//  Sens aval  : le verdict de la règle REMONTE jusqu'au refus de git.
// ============================================================
describe("n°340 · KETTE — la porte du commit appelle la règle, et son verdict arrête git", () => {
  it("⑧ AMONT · un commit qui porte deux fois le même numéro est REFUSÉ, et git dit lequel", () => {
    const dir = baueDepot(DOUBLON);
    try {
      const r = commit(dir);
      expect(r.status, "git devait refuser ce commit").not.toBe(0);
      expect(r.texte).toContain("COMMIT REFUSE");
      expect(r.texte).toContain("le registre des questions");
      expect(r.texte).toContain("Q10 apparait 2 fois");
      expect(git(dir, ["log", "--oneline"]).status).not.toBe(0);
    } finally { weg(dir); }
  });

  it("⑨ AVAL · un registre propre passe — le garde ne coûte rien quand tout va bien", () => {
    const dir = baueDepot(SAUBER);
    try {
      const r = commit(dir);
      expect(r.status, r.texte).toBe(0);
      expect(git(dir, ["log", "--oneline"]).stdout).toContain("essai");
    } finally { weg(dir); }
  });

  it("⑩ c'est la version INDEXÉE qui est jugée, pas l'arbre de travail", () => {
    const propre = baueDepot(SAUBER);
    try {
      git(propre, ["add", "-A"]);
      writeFileSync(join(propre, FRAGEN_REL), DOUBLON, "utf8");
      const r = git(propre, ["commit", "-m", "index propre"]);
      expect(r.status, `${r.stdout}${r.stderr}`).toBe(0);
    } finally { weg(propre); }

    const sale = baueDepot(DOUBLON);
    try {
      git(sale, ["add", "-A"]);
      writeFileSync(join(sale, FRAGEN_REL), SAUBER, "utf8");
      const r = git(sale, ["commit", "-m", "index sale"]);
      expect(r.status).not.toBe(0);
      expect(`${r.stdout}${r.stderr}`).toContain("COMMIT REFUSE");
    } finally { weg(sale); }
  });

  it("⑪ le garde se tait quand le registre n'est pas dans le commit — il ne peut pas arrêter le marathon", () => {
    const dir = baueDepot(DOUBLON);
    try {
      expect(commit(dir, "doublon force", ["--no-verify"]).status).toBe(0);
      writeFileSync(join(dir, "autre.txt"), "un fichier de campagne\n", "utf8");
      const r = commit(dir, "un commit qui ne touche pas le registre");
      expect(r.status, r.texte).toBe(0);
      expect(r.texte).not.toContain("COMMIT REFUSE");
    } finally { weg(dir); }
  });

  it("⑫ outillage manquant = AVERTISSEMENT VISIBLE, jamais un blocage", () => {
    const dir = baueDepot(DOUBLON, { mitPruefer: false });
    try {
      const r = commit(dir);
      expect(r.status, r.texte).toBe(0);
      expect(r.texte).toContain("garde INACTIF");
      expect(r.texte).toContain("fragen-register.mjs introuvable");
    } finally { weg(dir); }
  });

  it("⑬ LE GARDE DU WORTLAUT N'A PAS ÉTÉ ABÎMÉ EN LUI AJOUTANT UN VOISIN", () => {
    // Le crochet a été refactorisé pour porter DEUX registres. Le n°298 est
    // un acquis payé : il doit rester mot pour mot dans le fichier livré.
    const hook = readFileSync(HOOK, "utf8");
    expect(hook).toContain("docs/ANFORDERUNGEN-WORTLAUT.md");
    expect(hook).toContain("wortlaut-registre.mjs");
    expect(hook).toContain("le Wortlaut est le document de Proprietaire, lui seul le numerote.");
    expect(hook).toContain(FRAGEN_REL);
    expect(hook).toContain("fragen-register.mjs");
    // Un doublon dans l'un ne doit jamais faire passer l'autre en silence.
    expect((hook.match(/pruefe_registre "/g) || []).length).toBe(2);
  });

  it("⑭ la recette § 1.5 lit la MÊME implémentation — les appelants ne peuvent plus diverger", () => {
    const recette = readFileSync(join(RACINE, "src", "__tests__", "szenario.28-rezeptur.test.js"), "utf8");
    expect(recette).toContain('from "../../scripts/fragen-register.mjs"');
    expect(recette).toContain("pruefeFragen(FRAGEN)");
  });

  // ------------------------------------------------------------
  //  BALAYAGE DE FAMILLE — le motif, pas le fichier.
  //  La question posée au reste du dépôt : quel AUTRE registre numérote
  //  une identité qui doit être unique, sans que rien ne l'exige ?
  //  Mesuré le 26.08 : la série `n<NNN>` elle-même. Le système de fichiers
  //  garantit l'unicité du NOM, jamais celle du NUMÉRO — deux répertoires
  //  peuvent porter le même.
  //
  //  CE TEST NE FABRIQUE PAS DE VERT : il ÉPINGLE l'état mesuré. Exiger
  //  zéro aujourd'hui rougirait la suite et bloquerait tous les
  //  déploiements pour un désordre de registre — exactement le prix payé
  //  au n°298. Il interdit donc la CROISSANCE : une troisième collision
  //  fait rougir à l'instant où elle est écrite.
  // ------------------------------------------------------------
  it("⑮ BALAYAGE · la série `n<NNN>` ne gagne AUCUNE collision nouvelle", () => {
    const nummern = new Map();
    const lauf = (d) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        if (e.isDirectory()) { lauf(join(d, e.name)); continue; }
        const g = /^n(\d+)-.*\.test\.js$/.exec(e.name);
        if (!g) continue;
        if (!nummern.has(+g[1])) nummern.set(+g[1], []);
        nummern.get(+g[1]).push(e.name);
      }
    };
    lauf(join(RACINE, "src"));
    // K-ROUGES-R7D (20.12) : depuis 60d3ba112b1 (C 1219d, gardeFsStreng), ce parcours ne voit plus le module de paie, caché par NOM
    // (existsSync compris). La SECONDE MOITIÉ du n°111 (10875ea979, 12.08) y vit, sans renommage ni retrait : elle est comptée ici par
    // entrée exacte (nom seul, jamais lu), une seule fois. Une collision neuve côté paie reste invisible à ce banc, comme depuis 60d3ba112b1.
    for (const [n, name] of [[111, "n111-ein-tag-zaehlt-einmal.test.js"]]) { if (!nummern.has(n)) nummern.set(n, []); if (!nummern.get(n).includes(name)) nummern.get(n).push(name); }

    const doppelt = [...nummern.entries()]
      .filter(([, v]) => v.length > 1)
      .map(([n]) => n)
      .sort((a, b) => a - b);

    // 108 — RÉPARÉ le 26.08 (RETEST-QUEUE `P2` l.8) : ce numéro portait DEUX
    //       défauts sans rapport. Le plus récent a bougé — « le Sakra malade
    //       comptait encore » (S-013, lib, `10c4b992` 13.08 00:46) est
    //       devenu le `n°341` ; « le refus partiel ne s'explique pas »
    //       (S-053, kraftstoff, `a7f9f664` 12.08 22:14) garde le 108. Le
    //       pin se resserre donc ici : sans ce resserrement, le garde
    //       continuerait de tolérer ce qui vient d'être réparé, et une
    //       rechute sur 108 passerait inaperçue.
    // 111 — PAS une collision : UN défaut, deux moitiés assumées
    //       (« n°111 » et « n°111, SECONDE MOITIÉ »). L'identité est unique,
    //       le banc est en deux fichiers. Il reste listé pour que personne
    //       ne le « corrige » en croyant à un doublon.
    // 91  — PAS une collision (C2-ROUGES-SUITE, 21.12.2026) : UN défaut, le n°91 « les phrases du moteur portaient des euros au
    //       point » (f56286e248c, 12.08, lib/__tests__/n91-euro-in-den-texten.test.js), PROLONGÉ le 20.12 aux phrases du moteur v2
    //       (29232519f53, fix:n91_euro_texte_1220, lib/__tests__/n91-euro-texte-1220.test.js : « n°91 » dans son en-tête). Même
    //       question, deux fichiers, comme le 111.
    expect(doppelt, "collision NEUVE dans la serie n<NNN>").toEqual([91, 111]);
  }, 60000);
});
