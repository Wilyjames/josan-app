#!/usr/bin/env node
// ============================================================
//  LAUF 4 · LOT D2 · LA SEPTIÈME ESPÈCE DE FAUSSE ACCUSATION :
//  « L'INSTRUMENT QUI S'ÉVEILLE » — SA MÉTHODE, ET SA CONDITION CÂBLÉE
//
//  LA RÈGLE QUE CET OUTIL SERT :
//    Un PASS né de « rien n'a été mesuré » qui devient FAIL quand la chose
//    est enfin mesurée n'est pas une régression : c'est l'instrument qui
//    s'éveille.
//    CONDITION OBLIGATOIRE — le code de la porte n'a pas bougé entre les
//    deux relevés, ET on l'a établi PAR L'HISTORIQUE, pas par lecture.
//
//  POURQUOI UN OUTIL ET PAS UNE PHRASE. Sans sa condition, la règle est
//  l'excuse parfaite : tout rouge neuf devient « un éveil ». Cet outil ne
//  REND « ÉVEIL » QUE S'IL A PROUVÉ LES DEUX MOITIÉS, et il préfère dire
//  « INDÉTERMINÉ » plutôt que de conclure. C'est le point : la règle ne peut
//  plus être invoquée sans sa preuve, parce que la preuve est une commande.
//
//  CE QU'IL PROUVE, ET DANS CET ORDRE :
//   ① LES DEUX RELEVÉS. Il lit l'HISTORIQUE GIT du fichier de preuves et
//      relève, à chaque version, le verdict du geste pour le contrôle visé.
//      Il nomme les deux versions où le verdict a changé. (Pas de lecture
//      d'un seul état : un verdict d'aujourd'hui ne dit rien de son passé.)
//   ② LA PORTE N'A PAS BOUGÉ. Il extrait le CORPS de la porte dans chacune
//      des deux versions et compare les empreintes. Le corps, pas le
//      fichier : un voisin qui écrit 400 lignes plus bas ne doit pas faire
//      croire que la porte a changé. Et par son NOM, pas par son numéro de
//      ligne : un numéro de ligne bouge à chaque train.
//   ③ L'ÉVEIL EST POSITIF, pas seulement l'absence de changement. Il cherche
//      la SIGNATURE de l'éveil : un contrôle du même geste qui QUITTE
//      `NICHT_SPIELBAR`, ou un geste qui n'existait pas et apparaît. Sans
//      cette trace, le code immobile ne prouve rien — la cause peut être une
//      graine, une fixture, un adaptateur. Alors : INDÉTERMINÉ.
//
//  LES QUATRE VERDICTS QU'IL REND :
//    ÉVEIL          la porte est immobile (②) ET la signature est là (③)
//    PORTE BOUGÉE   le corps a changé entre les deux relevés → instruire
//                   comme un défaut d'app, la règle ne s'applique pas
//    INDÉTERMINÉ    porte immobile mais aucune signature d'éveil → la cause
//                   est ailleurs (graine, fixture, instrument) : à mesurer,
//                   JAMAIS à classer en éveil
//    SANS BASCULE   le verdict n'a pas changé dans l'historique lu
//
//  USAGE
//    node outils/D2/eveil-ou-defaut.mjs \
//      --preuve BEWEIS-BANC-2026-12-04.jsonl \
//      --geste "2026-12-04|lohn|datev-november|2026-11#v3" \
//      --kontrolle IDEMPOTENCE [--fichier src/modules/dateien/lohnexport.js]
//
//  Sans `--fichier`, il résout la porte par le `torOrt` de la preuve, sinon
//  en cherchant sa déclaration dans `src/` — et il EXIGE un hit unique
//  plutôt que de deviner.
// ============================================================
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync } from "node:fs";
import { resolve, join } from "node:path";

const RACINE = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const git = (...a) => execFileSync("git", a, { encoding: "utf8", cwd: RACINE, maxBuffer: 1 << 28 });
const gitMuet = (...a) => { try { return git(...a); } catch { return null; } };
const norm = (s) => String(s == null ? "" : s).replace(/\r\n/g, "\n");
const empreinte = (s) => createHash("sha256").update(norm(s)).digest("hex").slice(0, 12);

function arg(nom, def = null) {
  const i = process.argv.indexOf(`--${nom}`);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : def;
}

/** Le chemin de la preuve : tel quel, ou cherché dans le dossier du LAUF 4. */
function cheminPreuve(p) {
  if (!p) return null;
  if (existsSync(resolve(RACINE, p))) return p;
  const base = "docs/AUTOPILOT/VT2609/LAUF-4";
  const essai = join(base, p);
  if (existsSync(resolve(RACINE, essai))) return essai;
  const dir = resolve(RACINE, base);
  const trouve = existsSync(dir) && readdirSync(dir).find((f) => f === p || f.endsWith("/" + p));
  return trouve ? join(base, trouve) : null;
}

/** Le CORPS d'une porte, trouvé PAR SON NOM et borné par ses accolades.
 *  Jamais par un numéro de ligne : un numéro bouge à chaque train. */
/** Un scanner qui saute chaînes et commentaires — partagé par les deux
 *  appariements (parenthèses du paramétrage, puis accolades du corps). */
function apparier(src, depart, ouvrant, fermant) {
  let p = 0, chaine = null, commentaire = null;
  for (let i = depart; i < src.length; i++) {
    const c = src[i], d = src[i + 1];
    if (commentaire === "ligne") { if (c === "\n") commentaire = null; continue; }
    if (commentaire === "bloc") { if (c === "*" && d === "/") { commentaire = null; i++; } continue; }
    if (chaine) { if (c === "\\") { i++; continue; } if (c === chaine) chaine = null; continue; }
    if (c === "/" && d === "/") { commentaire = "ligne"; i++; continue; }
    if (c === "/" && d === "*") { commentaire = "bloc"; i++; continue; }
    if (c === '"' || c === "'" || c === "`") { chaine = c; continue; }
    if (c === ouvrant) p++;
    else if (c === fermant) { p--; if (p === 0) return i; }
  }
  return -1;
}

/** Le CORPS d'une porte, trouvé PAR SON NOM et borné par ses accolades.
 *
 *  LE PIÈGE QUE CE CODE A PAYÉ, et qui aurait rendu l'outil MENTEUR : la
 *  première accolade après la déclaration n'est PAS le corps, c'est le
 *  PARAMÉTRAGE quand la porte déstructure ses arguments —
 *  `async hinterlegen(eintrag, { akteur = "", drole = "" } = {})`. En la
 *  prenant, on extrayait « { akteur = "", drole = "" } » : UNE ligne,
 *  identique dans toutes les versions, donc deux empreintes toujours égales
 *  et un « ÉVEIL » rendu même pour une porte qui avait changé. On apparie
 *  donc d'abord les PARENTHÈSES du paramétrage, et on ne cherche le corps
 *  qu'après elles. (Vu sur la sortie elle-même : « 1 → 1 lignes » pour une
 *  porte de quarante-cinq lignes.) */
export function corpsDePorte(source, nom) {
  const src = norm(source);
  const formes = [
    new RegExp(`async\\s+${nom}\\s*\\(`),
    new RegExp(`\\basync\\s+function\\s+${nom}\\s*\\(`),
    new RegExp(`\\bfunction\\s+${nom}\\s*\\(`),
    new RegExp(`\\b${nom}\\s*:\\s*(async\\s*)?\\(`),
    new RegExp(`\\bconst\\s+${nom}\\s*=\\s*(async\\s*)?\\(`),
  ];
  let debut = -1;
  for (const f of formes) { const m = f.exec(src); if (m) { debut = m.index; break; } }
  if (debut < 0) return null;
  const par = src.indexOf("(", debut);
  if (par < 0) return null;
  const finPar = apparier(src, par, "(", ")");          // le paramétrage, sauté
  if (finPar < 0) return null;
  const ouvre = src.indexOf("{", finPar);
  if (ouvre < 0) return null;
  const ferme = apparier(src, ouvre, "{", "}");
  if (ferme < 0) return null;
  return src.slice(debut, ferme + 1);
}


/** Un sha existe-t-il dans ce dépôt ? */
function existe(sha) {
  try { execFileSync("git", ["cat-file", "-e", `${sha}^{commit}`], { cwd: RACINE, stdio: "ignore" }); return true; }
  catch { return false; }
}

/** L'ANCRAGE D'UN RELEVÉ — et c'est la limite honnête de cette méthode.
 *
 *  Le relevé est un COMMIT DE PREUVES : c'est le moment où la preuve a été
 *  DÉPOSÉE, pas le moment où le rejeu a TOURNÉ. Entre les deux, le code de
 *  l'app a pu bouger. Quand le message du commit nomme son socle
 *  (« socle 72fb3858a »), on prend CE commit-là : c'est le vrai état du code
 *  au moment de la mesure. Sinon on prend le commit du relevé, et on le DIT :
 *  un verdict dont l'ancrage est approximatif ne doit pas pouvoir être cité
 *  sans son approximation.
 *
 *  « instrument figé <sha> » ne compte PAS comme socle : l'instrument, ce
 *  sont les scripts du banc, pas le code de l'app. */
export function ancrage(commit) {
  const msg = gitMuet("log", "-1", "--format=%B", commit) || "";
  const m = /\bsocle\s+([0-9a-f]{7,40})\b/i.exec(msg);
  if (m && existe(m[1])) return { commit: m[1], exact: true, par: `socle nommé par le relevé (${m[1].slice(0, 9)})` };
  return { commit, exact: false, par: "commit du relevé — APPROXIMATION : son socle n'est pas nommé" };
}

/** Les empreintes du corps SUR TOUT LE CHEMIN entre deux ancrages.
 *
 *  Comparer les deux bouts ne voit pas un changement suivi d'un retour en
 *  arrière (A → B → A). Pour la question posée — « le code différait-il
 *  ENTRE LES DEUX MESURES ? » — les deux bouts suffisent, puisque aucune
 *  mesure n'a eu lieu entre eux. Mais l'ancrage étant approximatif, une
 *  excursion peut enjamber l'heure réelle d'un rejeu : on la RELÈVE et on la
 *  dit, plutôt que de laisser croire que deux bouts égaux valent immobilité. */
export function excursions(fichier, nom, a, b) {
  const cs = norm(gitMuet("log", "--format=%H", `${a}..${b}`, "--", fichier) || "").split("\n").filter(Boolean);
  const vues = new Map();
  for (const c of cs) {
    const src = gitMuet("show", `${c}:${fichier}`);
    const corps = src && corpsDePorte(src, nom);
    if (corps) vues.set(empreinte(corps), c);
  }
  return vues;
}

/** Les verdicts d'un geste, version par version, en remontant l'historique. */
function relevesDe(preuve, geste, kontrolle) {
  const commits = norm(gitMuet("log", "--format=%H", "--", preuve) || "").split("\n").filter(Boolean);
  const out = [];
  for (const c of commits) {
    const texte = gitMuet("show", `${c}:${preuve}`);
    if (texte == null) continue;
    let ligne = null;
    for (const l of norm(texte).split("\n")) {
      if (!l.trim() || !l.includes(geste)) continue;
      let o; try { o = JSON.parse(l); } catch { continue; }
      if (o.id === geste) { ligne = o; break; }
    }
    if (!ligne) { out.push({ commit: c, present: false }); continue; }
    const par = {};
    for (const k of ligne.kontrollen || []) par[k.kontrolle] = k.verdict;
    out.push({ commit: c, present: true, verdict: par[kontrolle] || null, tous: par,
      torOrt: ligne.torOrt || (ligne.ecran && ligne.ecran.motif) || null, tor: ligne.tor || null });
  }
  return out.reverse();            // du plus ancien au plus récent
}

/** Le fichier d'une porte : son `torOrt`, sinon sa déclaration dans src/. */
function fichierDePorte(tor, releve, impose) {
  if (impose) return { fichier: impose, par: "--fichier" };
  const ort = releve && releve.torOrt && /([\w./-]+\.jsx?):\d+/.exec(releve.torOrt);
  if (ort) return { fichier: ort[1], par: "torOrt de la preuve" };
  const nom = String(tor || "").split(".").pop();
  if (!nom) return { fichier: null, par: null };
  // UN BANC N'EST JAMAIS UNE PORTE. Un banc qui cite la déclaration dans un
  // `toContain` se retrouve candidat — c'est le piège que mon premier banc de
  // la nuit avait payé en se comptant lui-même parmi les lecteurs.
  const estBanc = (f) => /(^|\/)__tests__\//.test(f) || /\.test\.[jt]sx?$/.test(f);
  const trouve = norm(gitMuet("grep", "-l", "-E", `(async +${nom} *\\(|function +${nom} *\\(|${nom} *: *(async *)?\\()`, "--", "src") || "")
    .split("\n").filter(Boolean).filter((f) => !estBanc(f));
  if (trouve.length === 1) return { fichier: trouve[0], par: "recherche de la déclaration (hit unique)" };
  // Plusieurs candidats : on resserre par le NOM DU DÉPÔT que la porte porte
  // elle-même (`lohnExportRepository.hinterlegen` → le fichier qui définit
  // `lohnExportRepository`). On ne devine pas : il faut rester UN seul.
  const depot = String(tor || "").split(".")[0];
  if (depot && trouve.length > 1) {
    const serre = trouve.filter((f) => {
      const t = gitMuet("show", `HEAD:${f}`);
      return t && new RegExp(`export (const|function|async function) ${depot}\\b`).test(norm(t));
    });
    if (serre.length === 1) return { fichier: serre[0], par: `déclaration + dépôt « ${depot} » (hit unique)` };
    return { fichier: null, par: null, ambigu: serre.length ? serre : trouve };
  }
  return { fichier: null, par: null, ambigu: trouve };
}

function principal() {
  const preuveArg = arg("preuve"), geste = arg("geste"), kontrolle = arg("kontrolle", "IDEMPOTENCE");
  if (!preuveArg || !geste) {
    console.log("usage: --preuve <BEWEIS-...jsonl> --geste <id> [--kontrolle IDEMPOTENCE] [--fichier <src/...>]");
    process.exit(2);
  }
  const preuve = cheminPreuve(preuveArg);
  if (!preuve) { console.log(`INTROUVABLE  la preuve « ${preuveArg} » n'est pas dans le dépôt`); process.exit(2); }

  const rel = relevesDe(preuve, geste, kontrolle);
  const vus = rel.filter((r) => r.present);
  if (vus.length < 2) {
    console.log(`SANS BASCULE  ${kontrolle} · le geste n'a que ${vus.length} relevé(s) dans l'historique de ${preuve}`);
    process.exit(1);
  }

  // ① la bascule : le dernier changement de verdict
  let avant = null, apres = null;
  for (let i = 1; i < vus.length; i++) {
    if (vus[i].verdict !== vus[i - 1].verdict) { avant = vus[i - 1]; apres = vus[i]; }
  }
  if (!avant) {
    console.log(`SANS BASCULE  ${kontrolle} est resté « ${vus[0].verdict} » sur ${vus.length} relevés`);
    process.exit(1);
  }

  console.log(`GESTE       ${geste}`);
  console.log(`PORTE       ${apres.tor || "(non nommée)"}`);
  console.log(`BASCULE     ${kontrolle} : ${avant.verdict} → ${apres.verdict}`);
  console.log(`  avant     ${avant.commit.slice(0, 9)}  ${JSON.stringify(avant.tous)}`);
  console.log(`  après     ${apres.commit.slice(0, 9)}  ${JSON.stringify(apres.tous)}`);

  // ② la porte a-t-elle bougé ENTRE CES DEUX VERSIONS ?
  const { fichier, par, ambigu } = fichierDePorte(apres.tor, apres, arg("fichier"));
  if (!fichier) {
    console.log(`INDÉTERMINÉ  la porte n'a pas pu être résolue${ambigu && ambigu.length ? ` (${ambigu.length} fichiers candidats)` : ""} — relance avec --fichier`);
    process.exit(1);
  }
  const nom = String(apres.tor || "").split(".").pop();
  const ancA = ancrage(avant.commit), ancB = ancrage(apres.commit);
  console.log(`ANCRAGE     avant : ${ancA.par}`);
  console.log(`            après : ${ancB.par}`);
  const srcAvant = gitMuet("show", `${ancA.commit}:${fichier}`);
  const srcApres = gitMuet("show", `${ancB.commit}:${fichier}`);
  if (srcAvant == null || srcApres == null) {
    console.log(`INDÉTERMINÉ  ${fichier} n'existe pas dans l'une des deux versions`);
    process.exit(1);
  }
  const cAvant = corpsDePorte(srcAvant, nom), cApres = corpsDePorte(srcApres, nom);
  console.log(`FICHIER     ${fichier}  (résolu par ${par})`);
  if (!cAvant || !cApres) {
    console.log(`INDÉTERMINÉ  le corps de « ${nom} » n'a pas pu être borné dans l'une des deux versions`);
    process.exit(1);
  }
  const eAvant = empreinte(cAvant), eApres = empreinte(cApres);
  const nAvant = cAvant.split("\n").length, nApres = cApres.split("\n").length;
  console.log(`CORPS       ${eAvant} → ${eApres}  (${nAvant} → ${nApres} lignes)`);
  // GARDE-FOU : un corps d'UNE ligne, c'est presque toujours un paramétrage
  // pris pour un corps. Deux empreintes égales le seraient alors pour rien.
  // On ne conclut pas sur une extraction qu'on ne croit pas.
  if (nAvant < 2 || nApres < 2) {
    console.log(`INDÉTERMINÉ  le corps extrait de « ${nom} » tient sur une ligne : extraction douteuse,`);
    console.log("             on ne conclut pas. Vérifier la forme de la déclaration.");
    process.exit(1);
  }

  if (eAvant !== eApres) {
    const log = norm(gitMuet("log", "--oneline", `${ancA.commit}..${ancB.commit}`, "--", fichier) || "").split("\n").filter(Boolean);
    console.log("");
    console.log(`PORTE BOUGÉE  le corps de « ${nom} » a changé entre les deux relevés.`);
    console.log("              La règle de l'éveil NE S'APPLIQUE PAS : instruire comme un défaut d'app.");
    for (const l of log.slice(0, 8)) console.log(`              ${l}`);
    process.exit(1);
  }

  // ③ la signature POSITIVE de l'éveil
  const sorties = Object.keys(apres.tous).filter((k) => avant.tous[k] === "NICHT_SPIELBAR" && apres.tous[k] !== "NICHT_SPIELBAR");
  console.log("");
  if (!sorties.length) {
    console.log("INDÉTERMINÉ  le corps de la porte est IDENTIQUE entre les deux relevés,");
    console.log("             mais AUCUN contrôle ne quitte `NICHT_SPIELBAR` : rien ne prouve l'éveil.");
    console.log("             La cause est ailleurs (graine, fixture, adaptateur) et reste À MESURER.");
    console.log("             NE PAS classer en éveil : le code immobile seul ne suffit pas.");
    process.exit(1);
  }
  const chemin = excursions(fichier, nom, ancA.commit, ancB.commit);
  const detours = [...chemin.keys()].filter((e) => e !== eAvant);
  console.log("ÉVEIL  les deux moitiés sont prouvées :");
  console.log(`  ② la porte est IMMOBILE — corps identique (${eAvant}) entre ${ancA.commit.slice(0, 9)} et ${ancB.commit.slice(0, 9)},`);
  console.log(`     établi PAR L'HISTORIQUE (git show des deux versions), pas par lecture.`);
  console.log(`  ③ et l'instrument s'éveille — ${sorties.join(", ")} quitte NICHT_SPIELBAR.`);
  console.log(`  Donc le ${avant.verdict} d'avant ne mesurait RIEN, et le ${apres.verdict} est la première vraie mesure.`);
  // LES LIMITES VOYAGENT AVEC LE VERDICT. Un « ÉVEIL » cité sans elles est
  // un « ÉVEIL » dont on ne sait pas ce qu'il vaut.
  if (detours.length) {
    console.log(`  LIMITE  le corps a fait ${detours.length} détour(s) entre les deux ancrages et il est REVENU`);
    console.log(`          (${detours.join(", ")}). Les deux bouts sont égaux ; si l'heure réelle d'un rejeu`);
    console.log("          tombe dans un détour, l'immobilité ne vaut pas pour LUI. À vérifier à la main.");
  }
  if (!ancA.exact || !ancB.exact) {
    console.log("  LIMITE  l'ancrage est le COMMIT DE PREUVES, pas le socle du rejeu : entre le moment où");
    console.log("          le rejeu a tourné et celui où sa preuve a été déposée, le code a pu bouger.");
    console.log("          Exact seulement si le relevé nomme son socle. Ici il ne le nomme pas.");
  }
  process.exit(0);
}

if (import.meta.url === `file://${process.argv[1]}`) principal();
