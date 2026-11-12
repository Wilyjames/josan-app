// ============================================================
//  LE PUPITRE DE LA SÉQUENCE FINALE — UNE SEULE COMMANDE (25.09.2026).
//
//  POURQUOI CE FICHIER EXISTE. La séquence finale du bloc BE demande, avant
//  d'être jouée, une demi-douzaine de gestes dans un ordre strict : consigner
//  le tour précédent, vérifier que `BE-BUILD.txt` nomme le build que le
//  staging sert, rétablir la session du profil master, relire la photo A des
//  tables, poser deux variables, lire le plan. Chacun est simple ; c'est leur
//  enchaînement qui se perd. Le 25.09, trois tours de campagne ont été joués
//  et déployés sans jamais être consignés parce que le `git commit` s'était
//  tu au milieu d'une suite de commandes collées une à une, et deux ancres
//  vertes ont été lues comme des régressions parce qu'un `git add` d'un
//  dossier entier avait publié les verdicts d'un tour de la veille.
//
//  CE FICHIER NE FAIT RIEN DE NEUF : il appelle les mêmes outils, dans
//  l'ordre que `BE-SCHLUSS.md` écrit, et il s'arrête au premier refus en
//  disant lequel. Il est en Node et non en PowerShell pour une raison
//  précise : un conteneur Linux peut le relire et le contrôler avant de le
//  livrer, un .ps1 non testé aurait coûté une heure au pupitre.
//
//  CE QU'IL NE FAIT PAS, ET NE FERA JAMAIS. Il ne tape pas l'empreinte du
//  plan à la place de l'homme. `--ja-ich-will <empreinte>` existe pour que
//  l'on ne joue que le plan qu'on a LU ; un script qui la lirait pour la
//  recopier retirerait au garde-fou sa seule raison d'être. Le plan s'affiche
//  en entier, puis le pupitre tape l'empreinte, ou s'arrête.
//
//    node scripts/v10/kampagne/pupitre-schluss.mjs
//    node scripts/v10/kampagne/pupitre-schluss.mjs --nur-consigner
//    node scripts/v10/kampagne/pupitre-schluss.mjs --ohne-consigner
// ============================================================
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { homedir, freemem, totalmem } from "node:os";
import { REPO_WURZEL as REPO } from "../repo-wurzel.mjs";

const URL_STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const BUILD_DATEI = join(REPO, "docs", "AUTOPILOT", "VT2609", "BE-BUILD.txt");
const PROBE = join(REPO, "docs", "AUTOPILOT", "VT2609", "PROBE");
const BE_SCHLUSS = join(REPO, "scripts", "v10", "kampagne", "be-schluss.mjs");
const BE_LAUF = join(REPO, "scripts", "v10", "kampagne", "be-lauf.mjs");

/** Les trois fichiers dérivés que la suite réécrit à chaque passe : ils ne
 *  portent qu'une heure de compilation et des identifiants tirés au hasard,
 *  et BE-CONTENEUR.md interdit de les commiter. */
const DERIVES = [
  "docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md",
  "docs/AUTOPILOT/VT10F/WELT-DUMP.json",
  "docs/AUTOPILOT/VT2609/WELT-D0-DUMP.json",
];

/** Ce qu'un tour consigne, et RIEN d'autre. Nommé fichier par fichier, jamais
 *  par dossier : `git add docs/AUTOPILOT/V10` ramasserait aussi les chantiers
 *  qui vivent à côté (le 25.09, un DIVERGENZ-NACH-ADMIN non suivi et le
 *  manuel d'introduction y attendaient), et un commit de tour n'a aucune
 *  raison de les publier. La même prudence que pour les dérivés, à l'envers :
 *  là on retire ce qui ne doit pas entrer, ici on ne prend que ce qui doit. */
const estDuTour = (chemin) => chemin === "src/diagnose/seiten-abdeckung.json"
  || chemin === "docs/AUTOPILOT/VT2609/BE-BUILD.txt"
  || chemin.startsWith("docs/AUTOPILOT/VT2609/PROBE/")
  || /^docs\/AUTOPILOT\/V10\/VT2609-RZ-[^/]+\.json$/.test(chemin);

const drapeau = (nom) => process.argv.includes(`--${nom}`);
/** La valeur qui suit un argument, pour que le pupitre n'ait plus a poser une
 *  variable d'environnement avant de lancer : tout tient sur la ligne. */
const valeur = (nom) => {
  const i = process.argv.indexOf(`--${nom}`);
  return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : null;
};
const titre = (t) => console.log(`\n${"=".repeat(64)}\n  ${t}\n${"=".repeat(64)}`);
const dire = (t) => console.log(`   ${t}`);

/** git, sans jamais laisser passer un code de sortie en silence : c'est le
 *  défaut même que ce fichier existe pour empêcher. */
function git(args, { muet = false } = {}) {
  const r = spawnSync("git", args, { cwd: REPO, encoding: "utf8" });
  const sortie = `${r.stdout || ""}${r.stderr || ""}`;
  if (!muet && sortie.trim()) console.log(sortie.trimEnd().split("\n").map((l) => `   ${l}`).join("\n"));
  return { code: r.status, sortie };
}

/** Un outil de la campagne, sortie montrée en direct au pupitre.
 *
 *  L'ENTRÉE STANDARD EST FERMÉE AUX ENFANTS, et ce n'est pas un détail : sous
 *  `stdio: ["inherit", …]`, un enfant qui referme l'entrée héritée la referme
 *  POUR LE PUPITRE. Le 25.09 la dernière invite — celle qui demande
 *  l'empreinte — a répondu « rien tapé » avant même que l'homme ait frappé :
 *  le terminal affichait sa saisie, node avait déjà vu la fin de l'entrée.
 *  Aucun de ces outils ne lit l'entrée standard ; la leur fermer ne leur
 *  retire rien et rend au pupitre la sienne. */
function outil(fichier, args, env = {}, { direct = false } = {}) {
  //  `direct` : la sortie va DROIT au terminal, ligne apres ligne, et n est pas
  //  rendue a l appelant.
  //
  //  25.09.2026 — POURQUOI CE MODE EXISTE. La sequence dure une heure et
  //  davantage. Capturee, sa sortie ne s imprimait qu a la toute fin : le
  //  pupitre a regarde un ecran muet pendant tout ce temps, sans savoir si la
  //  fenetre avancait ou si la machine avait cale. C est le pire moment pour
  //  douter, parce que la seule action qui abime vraiment quelque chose est de
  //  fermer un navigateur qui restaure encore. Les etapes courtes restent
  //  capturees — le pupitre LIT leur sortie pour decider — mais la sequence,
  //  elle, parle en direct.
  const r = spawnSync(process.execPath, [fichier, ...args], {
    cwd: REPO, encoding: "utf8",
    stdio: direct ? ["ignore", "inherit", "inherit"] : ["ignore", "pipe", "pipe"],
    env: { ...process.env, ...env }, maxBuffer: 64 * 1024 * 1024,
  });
  const sortie = `${r.stdout || ""}${r.stderr || ""}`;
  if (!direct && sortie.trim()) console.log(sortie.trimEnd());
  return { code: r.status, sortie };
}

/** 25.09.2026 — POURQUOI CE N EST PLUS `process.exit(3)`.
 *
 *  MESURÉ sur le poste de le propriétaire, au refus du sol : après le message utile,
 *  la console rendait « Assertion failed: !(handle->flags & UV_HANDLE_CLOSING),
 *  file src\win\async.c, line 94 ». C est libuv qui abandonne quand on sort du
 *  processus pendant qu un de ses tuyaux se ferme encore — ceux de `spawnSync`,
 *  juste au-dessus. Le message était juste ; la sortie ressemblait à un plantage.
 *
 *  ET ELLE EN AVAIT LES CONSÉQUENCES : une assertion ABANDONNE le processus, donc
 *  le code de sortie n est plus 3 mais un code d abandon. Or le code de sortie du
 *  pupitre est ce qui dit à l homme ce qui s est passé. Un refus lisible qui rend
 *  un code illisible est un refus à moitié.
 *
 *  On ne sort donc plus de force : on JETTE un signal, le bas du fichier le
 *  reconnaît, pose le code et laisse la boucle se vider d elle-même. */
class Arret extends Error {}
const stop = (motif) => { console.error(`\nARRÊT — ${motif}\n`); throw new Arret(motif); };
/** Une fin VOULUE, qui n est pas un refus : même chemin, code 0. */
class Fini extends Error {}

/** Une question au pupitre. Sur une entrée FERMÉE (sortie redirigée, tâche
 *  planifiée, pipe), `question` ne rappelle jamais : sans ce `close`, le
 *  pupitre attendrait un homme qui n'est pas là, indéfiniment. Une entrée
 *  fermée vaut donc « rien tapé », c'est-à-dire « s'arrêter ici ». */
const demander = (question) => {
  //  Une entrée qui n'est pas un terminal ne portera JAMAIS de réponse : sortie
  //  redirigée, tuyau, tâche planifiée. On le dit et on rend « rien tapé »,
  //  plutôt que d'attendre un homme qui n'est pas là.
  //
  //  25.09.2026 — CE TEST A REMPLACÉ UN GARDE SUR `close`, QUI MANGEAIT LA
  //  RÉPONSE. L'idée était la même — ne pas attendre indéfiniment — mais
  //  `rl.on("close", …)` se déclenchait AVANT le rappel de `question`, si bien
  //  que le pupitre lisait « rien tapé » pendant que le terminal affichait la
  //  frappe. Mesuré sur la dernière invite, celle de l'empreinte : la séquence
  //  ne partait pas et personne ne voyait pourquoi. Le test d'un terminal, lui,
  //  se fait AVANT d'ouvrir readline : aucune course n'est possible.
  if (!process.stdin.isTTY) {
    console.log(`${question}(entrée non interactive : rien tapé)`);
    return Promise.resolve("");
  }
  return new Promise((resoudre) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    rl.question(question, (rep) => { rl.close(); resoudre(String(rep || "").trim()); });
  });
};

// ------------------------------------------------------------
//  1. LE SOL : où sommes-nous, et le staging sert-il le build attendu ?
//
//  `be-treiben` et `be-schluss` refusent tous deux de mesurer contre un build
//  qui n'est pas celui de la source, et ils ont raison : un écart de build se
//  lirait comme un défaut de recette. Le pupitre le dit AVANT, pour ne pas
//  découvrir le refus après avoir tout préparé.
// ------------------------------------------------------------
async function sol() {
  titre("1. LE SOL");
  dire(`racine   : ${REPO}`);
  if (!existsSync(BE_SCHLUSS)) stop(`be-schluss.mjs est introuvable sous ${REPO} : mauvaise racine de dépôt`);

  //  26.09.2026 — LA MÉMOIRE SE MESURE AVANT LA PHOTO A, PAS APRÈS. Mesuré :
  //  la fenêtre est partie sur une machine serrée et s est arrêtée à l étape 1,
  //  la photo A — « la porte annonce la photo mais aucun fichier en 300 s » :
  //  Chrome a tué la page pendant la collecte de la maison entière. Rien n avait
  //  été touché, mais cinq minutes et une ancre verte rougie pour rien. Le
  //  conducteur documente son plancher à un demi-gigaoctet (be-treiben.mjs:8) ;
  //  ici on exige trois fois plus, parce que la marge doit tenir 77 étapes et
  //  autant de Chrome. JOSAN_BE_SPEICHER_MIN_GO relève ou abaisse le seuil, en
  //  connaissance de cause.
  const freiGo = freemem() / 1073741824, gesamtGo = totalmem() / 1073741824;
  const minGo = Number(process.env.JOSAN_BE_SPEICHER_MIN_GO || 1.5);
  dire(`mémoire  : ${freiGo.toFixed(2)} Go libres sur ${gesamtGo.toFixed(2)} (plancher ${minGo} Go)`);
  if (freiGo < minGo) {
    stop(`${freiGo.toFixed(2)} Go libres : sous le plancher de ${minGo} Go. Une fenêtre lancée ainsi meurt à la photo A ou en plein tour.`
      + `\n        Fermer les autres Chrome et les grosses applications, puis relancer ; ou poser JOSAN_BE_SPEICHER_MIN_GO en connaissance de cause.`);
  }

  //  25.09.2026 — UNE FUSION INACHEVÉE N'EST PAS UN ARBRE DE TRAVAIL. Un
  //  `git pull` qui ouvre son éditeur et qu'on ferme laisse la fusion en
  //  cours : les fichiers en conflit apparaissent dans `git status
  //  --porcelain` comme les autres, et le pupitre les indexerait sans le
  //  savoir. Il refuse donc avant de regarder quoi que ce soit, et nomme les
  //  deux issues — terminer, ou abandonner.
  for (const [marque, quoi] of [["MERGE_HEAD", "une fusion"], ["rebase-merge", "un rebase"],
    ["rebase-apply", "un rebase"], ["CHERRY_PICK_HEAD", "un cherry-pick"], ["REVERT_HEAD", "un revert"]]) {
    if (!existsSync(join(REPO, ".git", marque))) continue;
    stop(`${quoi} est en cours dans ce dépôt : rien n'est indexé tant qu'elle n'est pas finie.\n`
      + `        La terminer, SANS rouvrir l'éditeur :  git commit --no-edit\n`
      + `        Ou l'abandonner entièrement :          git merge --abort`);
  }

  const branche = git(["rev-parse", "--abbrev-ref", "HEAD"], { muet: true }).sortie.trim();
  dire(`branche  : ${branche}`);

  const attendu = existsSync(BUILD_DATEI) ? readFileSync(BUILD_DATEI, "utf8").trim() : null;
  if (!attendu) stop(`BE-BUILD.txt est absent ou vide (${BUILD_DATEI})`);

  let servi = null;
  try {
    const page = await fetch(`${URL_STAGING}/`, { signal: AbortSignal.timeout(30000) }).then((r) => r.text());
    servi = (page.match(/index-[A-Za-z0-9_-]+\.js/) || [null])[0];
  } catch (e) {
    stop(`le staging ne répond pas (${e.message}) : rien n'est tenté`);
  }
  dire(`attendu  : ${attendu}`);
  dire(`servi    : ${servi}`);
  if (attendu !== servi) {
    stop(`le staging ne sert pas le build attendu.\n`
      + `        Si la tête porte des correctifs que le staging n'a pas : npm run deploy:staging\n`
      + `        Si le build servi porte bien la source des recettes :\n`
      + `          node scripts/v10/kampagne/be-treiben.mjs --build-festlegen`);
  }
  dire("le staging sert bien le build attendu");
  return { branche };
}

// ------------------------------------------------------------
//  2. CONSIGNER LE TOUR — et d'abord DATER ce qu'on indexe.
//
//  Un registre non consigné garde les verdicts de TOUS les tours précédents.
//  Le 25.09, un `git add docs/.../PROBE/` en bloc a publié cinq lignes du tour
//  de la veille avec celles du jour, et deux ancres vertes ont été lues comme
//  des régressions pendant une heure. Le pupitre imprime donc l'âge de la
//  dernière ligne de chaque registre, et c'est l'homme qui tranche.
// ------------------------------------------------------------
async function consigner(branche) {
  titre("2. CONSIGNER LE TOUR");

  for (const d of DERIVES) {
    const r = git(["status", "--porcelain", "--", d], { muet: true });
    if (r.sortie.trim()) { dire(`dérivé réécrit, rendu à son état : ${d}`); git(["restore", "--", d], { muet: true }); }
  }

  const aujourdhui = new Date().toISOString().slice(0, 10);
  const registres = existsSync(PROBE) ? readdirSync(PROBE).filter((f) => f.endsWith(".jsonl")) : [];
  const vieux = [];
  dire("");
  dire("âge de la dernière ligne de chaque registre :");
  for (const f of registres.sort()) {
    let zeit = "";
    try {
      const lignes = readFileSync(join(PROBE, f), "utf8").trim().split("\n");
      zeit = String((JSON.parse(lignes[lignes.length - 1]) || {}).zeit || "");
    } catch { zeit = "(illisible)"; }
    const dujour = zeit.startsWith(aujourdhui);
    if (!dujour && zeit) vieux.push(f);
    dire(`  ${dujour ? "·" : "!"} ${f.padEnd(34)}${zeit}`);
  }
  if (vieux.length) {
    dire("");
    dire(`${vieux.length} registre(s) ne portent PAS la date du jour : leurs lignes viennent d'un tour`);
    dire("précédent et entreraient dans ce commit. Ce n'est pas forcément un mal — elles");
    dire("n'avaient simplement jamais été consignées — mais il faut le savoir avant.");
  }

  const avant = git(["status", "--porcelain"], { muet: true }).sortie;
  if (!avant.trim()) { dire("\nrien à consigner : l'arbre de travail est propre"); return; }

  //  Le chemin commence à la 4e colonne de `--porcelain` (« XY chemin ») ; les
  //  guillemets que git met autour d'un nom à caractères spéciaux sont retirés.
  const bouges = avant.split("\n").filter((l) => l.length > 3)
    .map((l) => l.slice(3).trim().replace(/^"(.*)"$/, "$1"));
  const aPrendre = bouges.filter(estDuTour);
  const laisses = bouges.filter((p) => !estDuTour(p));
  if (laisses.length) {
    dire("");
    dire(`${laisses.length} fichier(s) laissé(s) de côté (hors d'un tour) :`);
    for (const p of laisses.slice(0, 12)) dire(`  – ${p}`);
    if (laisses.length > 12) dire(`  … et ${laisses.length - 12} autre(s)`);
  }
  if (!aPrendre.length) { dire("\nrien à consigner : aucun fichier d'un tour n'a bougé"); return; }

  git(["add", "--", ...aPrendre]);
  const indexe = git(["diff", "--cached", "--name-only"], { muet: true }).sortie.trim();
  if (!indexe) { dire("\nrien d'indexé : git n'a retenu aucun de ces fichiers"); return; }
  dire("");
  dire(`${indexe.split("\n").length} fichier(s) indexé(s)`);

  const rep = await demander("\n   Consigner et pousser ? (oui / non) : ");
  if (!/^o/i.test(rep)) { dire("laissé indexé, rien n'est consigné"); return; }

  const message = await demander("   Titre du commit (Entrée = titre par défaut) : ");
  const titreCommit = message || `Bloc BE : registres du tour du ${aujourdhui}`;
  const c = git(["commit", "-m", titreCommit]);
  if (c.code !== 0) stop("le commit a échoué — rien n'est poussé (la sortie de git est au-dessus)");

  const tete = git(["log", "--oneline", "-1"], { muet: true }).sortie.trim();
  dire(`consigné : ${tete}`);

  const p = git(["push", "-u", "origin", branche]);
  if (p.code !== 0) stop(`le push a échoué (branche ${branche}) — le commit est local, il n'est pas perdu`);
  const suivi = git(["status", "-sb"], { muet: true }).sortie.split("\n")[0];
  dire(`poussé : ${suivi}`);
}

// ------------------------------------------------------------
//  3. LA SESSION DU PROFIL MASTER.
//
//  `BE-SCHLUSS.md` l'exige avant la séquence, et ce test seul l'établit. Le
//  25.09 il a rendu « écran INDÉCIS après 309,9 s » au premier essai et
//  « 1/1 PASS » au second : un refus ici n'est pas une fatalité, c'est un
//  profil à reposer.
// ------------------------------------------------------------
function sessionMaster() {
  titre("3. LA SESSION DU PROFIL MASTER");
  const r = outil(BE_LAUF, ["--profil", "master", "--anker", "master-lupe-datei"]);
  if (/\b1\/1 PASS\b/.test(r.sortie)) { dire("session master vivante"); return; }
  stop("master-lupe-datei n'a pas rendu 1/1 PASS : la séquence ne se lance pas sans cette session.\n"
    + "        Reposer le profil, puis relancer ce pupitre :\n"
    + "          node scripts/v10/oeil/vt2609-profile.mjs --nur master");
}

// ------------------------------------------------------------
//  4. LA PHOTO A DES TABLES, en lecture seule.
//
//  Règle A : pas de photo A, pas de séquence. Ce qui est en base se RELIT, il
//  ne se devine pas — et une photo restée « genommen » d'un essai précédent
//  doit être vue AVANT d'ouvrir la fenêtre, jamais après.
// ------------------------------------------------------------
function photoDesTables() {
  titre("4. LA PHOTO A DES TABLES (lecture seule)");
  const r = outil(BE_SCHLUSS, ["--tabellen-lesen"]);
  if (r.code !== 0) stop("les droits du schéma be_schluss_photo ne sont pas conformes, ou la porte SQL ne répond pas.\n"
    + "        Les trois gestes préparatoires sont décrits dans BE-SCHLUSS.md,\n"
    + "        section « Poser la photo A des tables, une fois ».");
  const pendante = /photo en base : photo \S+ · genommen/.test(r.sortie);
  if (pendante) {
    dire("");
    dire("UNE PHOTO EST EN BASE AU STATUT « genommen » (prise, pas rendue).");
    dire("Elle est le filet : ni la remplacer ni l'effacer n'est un geste de script.");
    dire("Si elle vient d'un essai à blanc interrompu, l'essai la rendra :");
    dire("  node scripts/v10/kampagne/be-schluss.mjs --tabellen-probe");
    stop("photo en attente — relire, puis décider, avant d'ouvrir la fenêtre");
  }
  dire("aucune photo en attente");
}

// ------------------------------------------------------------
//  5. LE PLAN, PUIS L'EMPREINTE TAPÉE PAR L'HOMME.
//
//  Les deux variables du pupitre sont posées ici et nulle part ailleurs :
//  JOSAN_BE_BACKUP_ORDNER parce que l'étape 1 télécharge la sauvegarde
//  complète et qu'un %TEMP% différent entre Chrome et le lanceur ferait
//  échouer la photo A, donc la séquence entière ; JOSAN_BE_EINLADEN_EMAIL
//  parce que sans elle l'étape `master-einladen` est sautée et son ancre reste
//  rouge — mais elle ne vaut d'être posée que si le SMTP du staging envoie,
//  sinon l'étape joue pour échouer. D'où `--weiter` par défaut : un FAIL non
//  destructeur ne coûte alors pas les destructeurs, et les portes des
//  destructeurs de tables refusent de toute façon même sous ce drapeau.
// ------------------------------------------------------------
async function plan() {
  titre("5. LE PLAN DE LA SÉQUENCE");
  const env = {};
  //  Le dossier de sauvegarde se DEVINE plutôt que de se faire poser : l'étape 1
  //  télécharge la sauvegarde complète, et si Chrome (paquet MSIX) et le
  //  lanceur ne voient pas le même %TEMP%, la photo A échoue — donc la séquence
  //  entière, après que la fenêtre a été ouverte. Le poser toujours ne coûte
  //  rien ; l'oublier une fois coûte une fenêtre. Un dossier posé au shell
  //  prime, pour le poste qui en veut un autre.
  const dossier = process.env.JOSAN_BE_BACKUP_ORDNER || join(homedir(), "JosanV10", "be-backup");
  env.JOSAN_BE_BACKUP_ORDNER = dossier;
  mkdirSync(dossier, { recursive: true });
  dire(`JOSAN_BE_BACKUP_ORDNER  : ${dossier}${process.env.JOSAN_BE_BACKUP_ORDNER ? "" : " (deviné)"}`);
  //  L'adresse d'invitation se donne sur la LIGNE (--einladen-email) ou au
  //  shell. Elle ne vaut d'etre posee que si le SMTP du staging envoie : sans
  //  lui l'etape 57 joue POUR echouer, et un FAIL arrete la fenetre (regle B).
  //  Absente, l'etape est sautee et ne coute rien — une ancre rouge de plus.
  const courriel = valeur("einladen-email") || process.env.JOSAN_BE_EINLADEN_EMAIL || null;
  if (courriel) {
    env.JOSAN_BE_EINLADEN_EMAIL = courriel;
    dire(`JOSAN_BE_EINLADEN_EMAIL : ${courriel} — l'étape master-einladen JOUERA`);
  } else dire("JOSAN_BE_EINLADEN_EMAIL : absente — l'étape master-einladen sera sautée");

  const r = outil(BE_SCHLUSS, ["--liste"], env);
  if (r.code !== 0) stop("le plan ne valide pas (la sortie est au-dessus)");

  const empreinte = (r.sortie.match(/--ja-ich-will\s+([a-f0-9]+)/) || [])[1] || null;
  titre("6. JOUER, OU S'ARRÊTER ICI");
  dire("Le plan est imprimé au-dessus, en entier. Le lire est la raison d'être de");
  dire("l'empreinte : on ne joue que le plan qu'on a lu.");
  dire("");
  dire("Pendant la fenêtre : ne JAMAIS fermer un navigateur qui restaure encore.");
  dire("Un code 5 est une ALARME : ne rien cliquer, ne rien appeler, relire d'abord.");
  dire("");
  const tape = await demander("   Tape l'empreinte pour jouer (Entrée = s'arrêter ici) : ");
  if (!tape) { dire("rien n'est joué. Le sol est prêt, tu peux relancer ce pupitre quand tu veux."); return; }
  if (empreinte && tape !== empreinte) {
    dire(`l'empreinte tapée (${tape}) n'est pas celle du plan imprimé (${empreinte}).`);
    stop("rien n'est joué — c'est exactement ce que ce garde-fou doit empêcher");
  }
  const args = ["--ja-ich-will", tape];
  if (!drapeau("ohne-weiter")) args.push("--weiter");
  titre(`LA SÉQUENCE — ${args.join(" ")}`);
  const s = outil(BE_SCHLUSS, args, env, { direct: true });
  titre(`CODE DE SORTIE : ${s.code}`);
  const sens = {
    0: "séquence complète et tout PASS",
    1: "séquence complète et maison rendue, mais tout n'est pas PASS",
    2: "plan invalide, ou empreinte absente ou périmée",
    3: "refus avant d'agir",
    4: "arrêt sur un FAIL, une porte fermée, ou pas de photo A des tables",
    5: "ALARME — relire AVANT d'agir, BE-SCHLUSS.md porte la marche à suivre",
  };
  dire(sens[s.code] || "code inattendu : lire la sortie");
  process.exitCode = s.code;
}

// ------------------------------------------------------------
//  LE DÉROULÉ. Un refus (`stop`) et une fin voulue (`Fini`) remontent ici par
//  un signal : le code de sortie se pose, et le processus s éteint tout seul
//  quand ses tuyaux sont fermés. Aucun `process.exit` sur ce chemin.
// ------------------------------------------------------------
try {
  const { branche } = await sol();
  if (!drapeau("ohne-consigner")) await consigner(branche);
  if (drapeau("nur-consigner")) { titre("FINI — --nur-consigner"); throw new Fini(); }
  sessionMaster();
  photoDesTables();
  await plan();
} catch (x) {
  if (x instanceof Fini) process.exitCode = 0;
  else if (x instanceof Arret) process.exitCode = 3;
  else throw x;                       // un vrai défaut garde sa trace entière
}
