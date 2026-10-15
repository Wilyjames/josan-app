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
//                   JAMAIS à classer en éveil ; OU le nom est porté deux fois
//                   dans le fichier et le conteneur ne lève pas le doute —
//                   alors on REFUSE au lieu de prendre la première ; OU la
//                   porte est une FAÇADE, dont le corps est immobile PAR
//                   CONSTRUCTION et ne prouve donc rien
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

/** LE CONTENEUR d'une position : le dernier objet `const X = { … }` dont les
 *  accolades l'enveloppent. C'est lui qui distingue deux portes HOMONYMES. */
function conteneurDe(src, pos) {
  const re = /(?:^|\n)\s*(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*\{/g;
  let m, trouve = null;
  while ((m = re.exec(src))) {
    const ouvre = src.indexOf("{", m.index);
    if (ouvre < 0 || ouvre > pos) break;
    const ferme = apparier(src, ouvre, "{", "}");
    if (ferme > pos) trouve = m[1];
  }
  return trouve;
}

/** TOUTES les déclarations d'un nom dans une source, chacune avec son corps
 *  et son conteneur. Il en faut TOUTES pour pouvoir refuser quand il y en a
 *  plusieurs — c'est l'exigence du hit unique, descendue d'un cran. */
/** LE NUMÉRO DE LIGNE D'UN OFFSET — LA DETTE QUE J'AVAIS NOMMÉE SANS LA PAYER.
 *
 *  Cet outil rendait `{debut, corps, conteneur}` : `debut` est un OFFSET DE
 *  CARACTÈRE. Ma propre sonde a affiché `conteneur@undefined` parce qu'elle
 *  demandait un champ `ligne` qui n'existait pas — et j'ai écrit alors : « le
 *  trou réel, et je le nomme : un outil de cette campagne devrait rendre une
 *  LIGNE, puisque TOUS LES REGISTRES CITENT `fichier:ligne` ». Le nommer et ne
 *  pas le combler, c'est le remords, pas la correction : un instrument dont la
 *  sortie ne se cite pas dans la langue des registres oblige chaque lecteur à
 *  refaire la conversion, et c'est là que les citations se décalent.
 *
 *  Compté sur la source NORMALISÉE, et c'est sans effet : `norm` ne change que
 *  CRLF → LF, ce qui ne déplace aucune ligne. */
function ligneDe(src, offset) {
  if (!(offset >= 0)) return null;
  let n = 1;
  for (let i = 0; i < offset && i < src.length; i++) if (src.charCodeAt(i) === 10) n++;
  return n;
}

export function declarationsDePorte(source, nom) {
  const src = norm(source);
  // LE SIXIÈME PIÈGE, TROUVÉ PAR M4 EN FAISANT TOURNER CET OUTIL CONTRE MA
  // PROPRE CORRECTION DE SA MESURE — et ma correction était la fausse.
  // J'avais annoncé TROIS déclarations de `antwort` là où elle en comptait
  // deux. La troisième n'en est pas une : c'est
  //   `details: { antwort: (rueck && rueck.antwort) || null, … }`
  // (l. 523), une PROPRIÉTÉ d'un objet littéral passé à `spure()`. Ma forme
  // `nom\s*:\s*(async\s*)?\(` l'acceptait, et l'extraction lui accordait un
  // « corps » de 45 lignes qui n'est que la suite de l'objet littéral. Même
  // trou dans la forme `const nom = (…)` : `const x = (a && b) || c;`.
  // LE DISCRIMINATEUR : une forme FLÉCHÉE n'est une fonction que si `=>` suit
  // la parenthèse fermante du paramétrage. Une valeur parenthésée n'en a pas.
  // Les formes `async nom(` et `function nom(` n'en ont pas besoin : leur
  // accolade suit directement. On exige donc la flèche LÀ OÙ ELLE EST LA SEULE
  // PREUVE qu'on lit une fonction, et nulle part ailleurs.
  // ET C'EST MA CORRECTION « VERS LE HAUT » QUI ÉTAIT FAUSSE : j'avais
  // rectifié son chiffre en croyant mesurer, et je mesurais mon propre faux
  // positif. Corriger quelqu'un vers le haut n'est pas plus sûr que vers le
  // bas — c'est la même opération, et elle demande la même preuve.
  const formes = [
    [`async\\s+${nom}\\s*\\(`, false],
    [`\\basync\\s+function\\s+${nom}\\s*\\(`, false],
    [`\\bfunction\\s+${nom}\\s*\\(`, false],
    [`\\b${nom}\\s*:\\s*(?:async\\s*)?\\(`, true],
    [`\\bconst\\s+${nom}\\s*=\\s*(?:async\\s*)?\\(`, true],
  ];
  const vus = new Set(), out = [];
  for (const [f, flecheExigee] of formes) {
    const re = new RegExp(f, "g");
    let m;
    while ((m = re.exec(src))) {
      const debut = m.index;
      if (vus.has(debut)) continue;
      const par = src.indexOf("(", debut);
      if (par < 0) continue;
      const finPar = apparier(src, par, "(", ")");        // le paramétrage, sauté
      if (finPar < 0) continue;
      // la flèche, seule preuve qu'une forme `nom: (…)` est une FONCTION
      if (flecheExigee && !/^\s*=>/.test(src.slice(finPar + 1, finPar + 8))) continue;
      const ouvre = src.indexOf("{", finPar);
      if (ouvre < 0) continue;
      const ferme = apparier(src, ouvre, "{", "}");
      if (ferme < 0) continue;
      vus.add(debut);
      out.push({ debut, ligne: ligneDe(src, debut), ligneFin: ligneDe(src, ferme),
        corps: src.slice(debut, ferme + 1), conteneur: conteneurDe(src, debut) });
    }
  }
  return out.sort((a, b) => a.debut - b.debut);
}

/** LE CORPS D'UNE PORTE, et le refus quand le nom est porté DEUX FOIS.
 *
 *  LE PREMIER PIÈGE QUE CE CODE A PAYÉ, et qui aurait rendu l'outil MENTEUR :
 *  la première accolade après la déclaration n'est PAS le corps, c'est le
 *  PARAMÉTRAGE quand la porte déstructure ses arguments —
 *  `async hinterlegen(eintrag, { akteur = "", drole = "" } = {})`. En la
 *  prenant, on extrayait « { akteur = "", drole = "" } » : UNE ligne,
 *  identique dans toutes les versions, donc deux empreintes toujours égales
 *  et un « ÉVEIL » rendu même pour une porte qui avait changé. On apparie
 *  donc d'abord les PARENTHÈSES du paramétrage, et on ne cherche le corps
 *  qu'après elles. (Vu sur la sortie elle-même : « 1 → 1 lignes » pour une
 *  porte de quarante-cinq lignes.)
 *
 *  LE SECOND PIÈGE, TROUVÉ PAR M4 AVEC CET OUTIL LUI-MÊME, et vérifié ici à
 *  l'empreinte : je prenais la PREMIÈRE déclaration du nom. Or une porte
 *  porte parfois son nom DEUX FOIS dans son fichier — une fois dans le `kv`
 *  des clés, une fois dans le `_<dépôt>Roh` que `seriellesRepository` reçoit.
 *  Sur `bestaetigungRepository.antwort`, entre `b78be1761` et `225584301` :
 *    PREMIÈRE  dff60dd17aff → dff60dd17aff   IMMOBILE  (56 lignes, `kv`)
 *    RÉELLE    a7fcbf3c7b90 → 5ae1442307f8   A BOUGÉ   (21 lignes, `…Roh`)
 *  et le diff du fichier fait UNE ligne : un `schichtKey` ajouté dans la
 *  porte réelle. Je lisais donc l'immobilité d'un homonyme et je tranchais
 *  sur la mauvaise porte. ET MA PROSE AVAIT RAISON CONTRE MON PROPRE OUTIL :
 *  j'écrivais « un vrai correctif de D1 », l'outil disait INDÉTERMINÉ — le
 *  `schichtKey` EST le correctif.
 *
 *  LE REMÈDE EST DE MA PROPRE MAIN, DESCENDU D'UN CRAN. `fichierDePorte`
 *  « EXIGE un hit unique plutôt que de deviner » ENTRE les fichiers. La même
 *  exigence DANS le fichier : plusieurs déclarations du nom et aucun
 *  conteneur nommé → on REFUSE. Avec le conteneur (l'objet que
 *  `seriellesRepository` reçoit), on tranche ; sans lui, INDÉTERMINÉ.
 *  Ma règle existait déjà ; elle n'était pas appliquée au niveau du dessous.
 */
export function corpsDePorteDetaille(source, nom, conteneurVoulu = null) {
  const decls = declarationsDePorte(source, nom);
  if (!decls.length) return { corps: null, ligne: null, raison: "aucune déclaration", conteneurs: [], lignes: [] };
  const conteneurs = decls.map((d) => d.conteneur || "(hors objet)");
  // `lignes` accompagne TOUJOURS la réponse, refus compris : un homonyme refusé
  // est précisément le cas où le lecteur a besoin de savoir OÙ sont les deux.
  const lignes = decls.map((d) => d.ligne);
  if (decls.length === 1) return { corps: decls[0].corps, ligne: decls[0].ligne, raison: "déclaration unique", conteneurs, lignes };
  if (conteneurVoulu) {
    const d = decls.filter((x) => x.conteneur === conteneurVoulu);
    if (d.length === 1) return { corps: d[0].corps, ligne: d[0].ligne, raison: `conteneur « ${conteneurVoulu} »`, conteneurs, lignes };
  }
  return { corps: null, ligne: null, raison: `HOMONYME : ${decls.length} déclarations de « ${nom} » dans ce fichier`
    + (conteneurVoulu ? ` et aucune dans « ${conteneurVoulu} »` : " et aucun conteneur nommé"), conteneurs, lignes };
}

export function corpsDePorte(source, nom, conteneurVoulu = null) {
  return corpsDePorteDetaille(source, nom, conteneurVoulu).corps;
}

/** UNE FAÇADE EST-ELLE UNE PORTE IMMOBILE ? NON — ET C'EST LE CINQUIÈME PIÈGE,
 *  trouvé en mesurant le REMÈDE des quatre autres.
 *
 *  Après la correction du conteneur, 155 des 644 bascules tombaient dans mon
 *  garde-fou « corps d'UNE ligne : extraction douteuse ». Ce garde-fou avait
 *  été écrit pour le piège du PARAMÉTRAGE pris pour un corps — mais ce piège
 *  est désormais empêché par construction (on apparie les parenthèses avant
 *  de chercher l'accolade). Ce qui reste n'est donc PAS une extraction
 *  douteuse : c'est une FAÇADE — `async X(a) { return kv.X(a); }` — dont le
 *  corps d'une ligne est le VRAI corps. Mon garde-fou accusait mon extraction
 *  d'une propriété DU CODE. 155/644 = 24,1 % : c'est, au point de pourcentage,
 *  la même population que les « 25 % de façades » que M4 avait mesurées de son
 *  côté. UN SEUL FAIT DE STRUCTURE, et il piège maintenant trois instruments :
 *  sa citation à la main, mon extraction automatique, et mon garde-fou.
 *
 *  ET LE VERDICT JUSTE N'EST PAS « ACCEPTE ET COMPARE ». Le corps d'une façade
 *  est IMMOBILE PAR CONSTRUCTION : il ne contient aucun travail, donc son
 *  immobilité ne prouve RIEN sur la porte qu'on croit mesurer. C'est la
 *  condition que ni M4 ni moi n'avions : la porte immobile ET SON GRAPHE
 *  D'APPEL immobile. Je ne la câble pas ici — je NOMME le refus au lieu de le
 *  déguiser en doute d'extraction. Un refus qui dit sa vraie raison est une
 *  mesure ; un refus qui en dit une fausse est une fausse accusation de plus,
 *  portée contre son propre instrument. */
export function estFacade(corps) {
  if (!corps) return null;
  const ouvre = corps.indexOf("{");
  if (ouvre < 0) return null;
  const dedans = corps.slice(ouvre + 1, corps.lastIndexOf("}"))
    .replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ")
    .replace(/\s+/g, " ").trim().replace(/;$/, "").trim();
  const m = /^return\s+(?:await\s+)?([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)+)\s*\(/.exec(dedans);
  if (!m) return null;
  // un seul `return` et rien d'autre : sinon ce n'est plus une façade
  if (/[;}]\s*\S/.test(dedans.replace(/\([^()]*\)/g, "()"))) return null;
  return m[1];                      // ce qu'elle délègue, et qui n'est PAS mesuré
}

/** L'OBJET QUE LE DÉPÔT EXPOSE — le conteneur à viser quand le nom est double.
 *
 *  LE QUATRIÈME PIÈGE, ET IL EST DE MA MAIN, DANS LE REMÈDE DES TROIS AUTRES :
 *  j'avais écrit que l'objet est le PREMIER argument de l'enveloppe —
 *  `seriellesRepository(_<dépôt>Roh)`. La vraie signature est
 *  `seriellesRepository(key, repo, opts)` (src/lib/storage.js:1559) : l'objet
 *  est le DEUXIÈME. Mon regex rendait donc `CONF2_KEY` pour
 *  `bestaetigungRepository` — un conteneur qui n'existe pas, et le refus
 *  tombait pour la mauvaise raison. DEVINER UNE POSITION D'ARGUMENT EST
 *  ENCORE UN DEVINEMENT. On ne la devine donc pas : on prend les identifiants
 *  de l'appel, on garde CEUX QUI SONT DÉCLARÉS COMME OBJETS dans ce fichier,
 *  et on EXIGE qu'il en reste UN SEUL. Ma règle, pour la troisième fois, au
 *  niveau du dessous. */
export function objetDuDepot(source, depot) {
  if (!depot) return null;
  const src = norm(source);
  // ① le dépôt est-il l'objet lui-même ?
  if (new RegExp(`export\\s+const\\s+${depot}\\s*=\\s*\\{`).test(src)) return depot;
  // ② sinon il est ENVELOPPÉ : on borne l'appel, puis on cherche un objet.
  const m = new RegExp(`export\\s+const\\s+${depot}\\s*=\\s*[A-Za-z_$][\\w$]*\\s*\\(`).exec(src);
  if (!m) return null;
  const par = src.indexOf("(", m.index);
  const fin = apparier(src, par, "(", ")");
  if (fin < 0) return null;
  const appel = src.slice(par, fin);
  const objets = new Set();
  const re = /(?:^|\n)\s*(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*\{/g;
  let d; while ((d = re.exec(src))) objets.add(d[1]);
  const vus = [...new Set((appel.match(/[A-Za-z_$][\w$]*/g) || []).filter((x) => objets.has(x)))];
  return vus.length === 1 ? vus[0] : null;   // plusieurs ou aucun → on refuse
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
export function excursions(fichier, nom, a, b, conteneur = null) {
  const cs = norm(gitMuet("log", "--format=%H", `${a}..${b}`, "--", fichier) || "").split("\n").filter(Boolean);
  const vues = new Map();
  for (const c of cs) {
    const src = gitMuet("show", `${c}:${fichier}`);
    const corps = src && corpsDePorte(src, nom, conteneur);
    if (corps) vues.set(empreinte(corps), c);
  }
  return vues;
}

/** Les verdicts d'un geste, version par version, en remontant l'historique.
 *
 *  LE TROISIÈME PIÈGE, TROUVÉ PAR M4 : `git log -- <chemin>` SANS RÉVISION
 *  NOMMÉE ne lit que l'ancêtrie du HEAD COURANT. L'historique dépend donc de
 *  la branche sur laquelle on se trouve au moment de l'appel, et le verdict
 *  change sans que rien dans la commande ne le dise. Un `git log` sans sa
 *  révision n'est pas un historique : c'est un historique DEPUIS QUELQUE PART,
 *  et ce quelque part n'est pas écrit. La révision est donc un argument
 *  (`--rev`, par défaut `HEAD`) ET LA TÊTE PARCOURUE EST IMPRIMÉE — c'est la
 *  même règle que l'ancrage : ce n'est pas le chiffre qui manque, c'est ce à
 *  quoi il se rapporte. */
function relevesDe(preuve, geste, kontrolle, rev = "HEAD") {
  const commits = norm(gitMuet("log", "--format=%H", rev, "--", preuve) || "").split("\n").filter(Boolean);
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
    console.log("usage: --preuve <BEWEIS-...jsonl> --geste <id> [--kontrolle IDEMPOTENCE]");
    console.log("       [--fichier <src/...>] [--conteneur <objet>] [--rev <révision, défaut HEAD>]");
    process.exit(2);
  }
  const preuve = cheminPreuve(preuveArg);
  if (!preuve) { console.log(`INTROUVABLE  la preuve « ${preuveArg} » n'est pas dans le dépôt`); process.exit(2); }

  // LA TÊTE PARCOURUE EST IMPRIMÉE, parce qu'un historique sans sa révision
  // est un historique dont on ne sait pas d'où il part.
  const rev = arg("rev", "HEAD");
  const tete = norm(gitMuet("rev-parse", rev) || "").trim();
  if (!tete) { console.log(`INTROUVABLE  la révision « ${rev} » n'existe pas dans ce dépôt`); process.exit(2); }
  console.log(`TÊTE        ${rev} = ${tete.slice(0, 9)}   (l'historique lu est SON ancêtrie, pas « l'histoire »)`);

  const rel = relevesDe(preuve, geste, kontrolle, tete);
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
  // LE CONTENEUR, quand le nom est porté deux fois : l'objet que le dépôt
  // expose (`seriellesRepository(_<dépôt>Roh)`), sinon celui que l'on impose.
  const depot = String(apres.tor || "").split(".")[0];
  const conteneur = arg("conteneur") || objetDuDepot(srcApres, depot);
  const dAvant = corpsDePorteDetaille(srcAvant, nom, conteneur);
  const dApres = corpsDePorteDetaille(srcApres, nom, conteneur);
  const cAvant = dAvant.corps, cApres = dApres.corps;
  console.log(`FICHIER     ${fichier}  (résolu par ${par})`);
  console.log(`PORTE DANS  ${conteneur ? `« ${conteneur} »` : "(conteneur non résolu)"} · ${dApres.raison}`);
  if (!cAvant || !cApres) {
    console.log(`INDÉTERMINÉ  le corps de « ${nom} » n'a pas pu être borné dans l'une des deux versions :`);
    console.log(`             avant — ${dAvant.raison}  [${dAvant.conteneurs.join(", ") || "—"}]`);
    console.log(`             après — ${dApres.raison}  [${dApres.conteneurs.join(", ") || "—"}]`);
    console.log("             Relance avec --conteneur <objet>. ON NE PREND PAS LA PREMIÈRE :");
    console.log("             l'exigence du hit unique vaut DANS le fichier comme ENTRE les fichiers.");
    process.exit(1);
  }
  const eAvant = empreinte(cAvant), eApres = empreinte(cApres);
  const nAvant = cAvant.split("\n").length, nApres = cApres.split("\n").length;
  console.log(`CORPS       ${eAvant} → ${eApres}  (${nAvant} → ${nApres} lignes)`);
  // GARDE-FOU : un corps d'UNE ligne, c'est presque toujours un paramétrage
  // pris pour un corps. Deux empreintes égales le seraient alors pour rien.
  // On ne conclut pas sur une extraction qu'on ne croit pas.
  const facade = estFacade(cApres) || estFacade(cAvant);
  if (facade) {
    console.log("");
    console.log(`INDÉTERMINÉ  « ${nom} » est une FAÇADE : son corps ne fait que déléguer à`);
    console.log(`             ${facade}(). Un corps de façade est IMMOBILE PAR CONSTRUCTION —`);
    console.log("             il ne contient aucun travail, donc son immobilité ne prouve rien");
    console.log("             sur la porte qu'on croit mesurer. Il faudrait la porte immobile ET");
    console.log("             SON GRAPHE D'APPEL immobile ; ce second point n'est pas mesuré ici.");
    console.log("             CE N'EST PAS un doute d'extraction : c'est le code qui est ainsi.");
    process.exit(1);
  }
  if (nAvant < 2 || nApres < 2) {
    console.log(`INDÉTERMINÉ  le corps extrait de « ${nom} » tient sur une ligne SANS être une`);
    console.log("             façade : extraction douteuse, on ne conclut pas. Vérifier la forme");
    console.log("             de la déclaration.");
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
  const chemin = excursions(fichier, nom, ancA.commit, ancB.commit, conteneur);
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
