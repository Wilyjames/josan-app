// ============================================================
//  LAUF 4 · PORTE SANS ÉCRAN CONSTRUIT (K11, sur ordre de le propriétaire, 12.10.2026 :
//  « il ne faut pas qu'il y ait une fonctionnalité codée sans écran »).
//
//  Le complément inverse de TORE-AUSSER-REGISTER (un geste appelle une porte
//  que le registre ne connaît pas) : ici, pour CHAQUE porte d'écriture du
//  registre (et les fonctions d'écriture nues hors registre, qui échappent
//  au balayage parce qu'il ne relève que les objets *Repository/*Tor,
//  scripts/v10/gardes/gate-sweep.mjs:1480), on cherche dans le CODE
//  D'AUJOURD'HUI l'appelante d'écran réelle — pas l'ancre déclarée, la
//  preuve : le fichier et la ligne du composant qui appelle la porte, en
//  remontant la chaîne d'appel (un hook, un autre repository) jusqu'à un
//  composant rendu, ou jusqu'à l'épuiser.
//
//  LA MÉTHODE, ET SA LIMITE ÉCRITE. Pour une porte `repo.methode`, on
//  cherche l'occurrence textuelle `repo.methode(` dans tout `src/` (hors
//  bancs, hors le fichier qui définit la porte). Un appelant `.jsx` qui
//  rend du JSX est la preuve ; un appelant `.js` (hook, repository qui
//  cascade) est un INTERMÉDIAIRE : on remonte à la fonction exportée qui le
//  contient et on cherche QUI L'APPELLE, jusqu'à 4 niveaux. Cette méthode
//  ne lit ni les alias dynamiques ni les appels via une variable renommée à
//  l'import ; un faux négatif se nomme comme tel (classe `tor-ohne-schirm`)
//  plutôt que de se faire passer pour un trou vrai : à relire par un humain
//  avant d'agir.
//
//  LES QUATRE CLASSES :
//    ecran-construit              : une appelante .jsx rendue est prouvée.
//    ecran-declare-sans-appelante : un schirm/ancre est déclaré (FAKTEN de
//                                   kontrollen.mjs, ou l'ancre de la
//                                   Seitenabdeckung) mais aucune appelante
//                                   n'est prouvée dans le code.
//    tor-ohne-schirm               : aucun schirm déclaré ET aucune
//                                   appelante trouvée. Le constat que
//                                   le propriétaire veut voir.
//    hors-perimetre                : nommé à la main (HORS_PERIMETRE
//                                   ci-dessous), avec son motif — jamais
//                                   déduit automatiquement.
//
//  Lecture seule : ce script n'écrit QUE son propre rapport, ne touche à
//  aucun fichier de l'app, aucune base, aucun réseau.
//
//  Usage : node scripts/v10/lauf4/schirm-deckung-tore.mjs
//  Écrit docs/AUTOPILOT/VT2609/LAUF-4/SCHIRM-DECKUNG-TORE.jsonl (une ligne
//  par porte) et SCHIRM-DECKUNG-TORE.md (la synthèse).
// ============================================================
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync, unlinkSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { RACINE } from "./geste-schema.mjs";
import { registreLesen } from "./liens-format.mjs";

const SRC = join(RACINE, "src");
const LAUF4 = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
const r = (p) => JSON.parse(readFileSync(p, "utf8"));

// ---- 1. l'index du code : chaque fichier .js/.jsx sous src/, hors bancs ----
function fichiersSrc() {
  const aus = [];
  const marche = (d) => {
    for (const e of readdirSync(join(SRC, d)).sort()) {
      const rel = d ? `${d}/${e}` : e;
      if (e === "__tests__" || e === "node_modules" || e.startsWith(".")) continue;
      const abs = join(SRC, rel);
      if (statSync(abs).isDirectory()) marche(rel);
      else if (/\.(js|jsx)$/.test(e) && !/\.test\.(js|jsx)$/.test(e)) aus.push("src/" + rel);
    }
  };
  marche("");
  return aus;
}
const FICHIERS = fichiersSrc();
const CODE = new Map(FICHIERS.map((f) => [f, readFileSync(join(RACINE, f), "utf8")]));
/** Un fichier .jsx qui rend vraiment du JSX (balise, ou ancre) : un composant, pas un pur utilitaire. */
const EST_COMPOSANT = new Map(FICHIERS.map((f) => [f, /\.jsx$/.test(f) && /<[A-Za-z][\w.]*[\s/>]|data-anker=/.test(CODE.get(f))]));
/** Un fichier qui n'est JAMAIS la preuve d'un écran, même quand il contient du JSX et que
 *  EST_COMPOSANT le dit vrai : le SEMIS DE DÉMONSTRATION (src/lib/demo/**, *.demodata.js,
 *  demoWelt*.js, amorcé par un useEffect de src/legacy/App.jsx au démarrage) et le BOOTSTRAP
 *  de l'app (src/main.jsx, qui souscrit des mécanismes de fond par un `import("…").then(...)`
 *  de tête de fichier, hors de tout rendu). Grimper par l'un ou l'autre atteindrait du JSX réel
 *  (App.jsx, main.jsx) sans qu'aucun écran n'ait jamais été sollicité — exactement ce que K4
 *  (FAKTEN) et l'arbitrage K14 du 12.10 excluent à la main pour les portes vérifiées
 *  (registerSaat « relancé par registerNachfuehrung quand une source est écrite », mesuré ici
 *  via src/main.jsx:173 ; le semis de démo, mesuré via src/legacy/App.jsx:1464). Un
 *  intermédiaire de l'un de ces fichiers n'est donc jamais grimpé plus loin : pas une preuve,
 *  pas un point de passage vers une preuve. */
const EST_SEMIS_DEMO = new Map(FICHIERS.map((f) => [f, /^src\/lib\/demo\//.test(f) || /\.demodata\.js$/.test(f) || /^src\/lib\/demoWelt/.test(f) || f === "src/main.jsx"]));

/** Le numéro de ligne (1-based) d'un index de caractère. */
const ligneDe = (texte, idx) => texte.slice(0, idx).split("\n").length;
/** Échappe un nom pour l'insérer sans risque dans une RegExp (un alias mal extrait pourrait
 *  porter un caractère spécial). */
const regEch = (nom) => String(nom).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Le nom de la fonction exportée qui contient la ligne `idx` d'un fichier : la dernière
 *  `export (async )?function NOM(` ou `export const NOM = (…) =>` avant idx. */
function fonctionExportanteA(fichier, idx) {
  const texte = CODE.get(fichier);
  // La fonction fléchée classique (`= (…) =>`), ET la convention « commande » de cette app
  // (`export const X = befehlDefinieren("X", {…})` : src/modules/bestaetigung/befehle.js
  // notamment) — une fabrique quelconque appelée juste après le `=`.
  const re = /^export\s+(?:async\s+)?function\s+(\w+)\s*\(|^export\s+const\s+(\w+)\s*=\s*(?:async\s*)?\(|^export\s+const\s+(\w+)\s*=\s*\w+\(/gm;
  let dernier = null, m;
  while ((m = re.exec(texte))) { if (m.index > idx) break; dernier = { nom: m[1] || m[2] || m[3], index: m.index }; }
  return dernier;
}

/** L'OBJET BRUT qui contient idx : la dernière `const NOM = {` ou `let NOM = {` de COLONNE 0
 *  (jamais indentée — la convention de cette app pour le magasin brut d'un repository, qu'il
 *  se nomme `kv`, `roh`, ou `_xRepositoryRoh`) avant idx. */
function objetBrutEnglobant(fichier, idx) {
  const texte = CODE.get(fichier);
  const re = /^(?:const|let)\s+(\w+)\s*=\s*\{/gm;
  let dernier = null, m;
  while ((m = re.exec(texte))) { if (m.index > idx) break; dernier = { nom: m[1], index: m.index }; }
  return dernier;
}

/** La MÉTHODE de l'objet brut qui contient idx : parmi les déclarations de méthode
 *  (`nom(args) {` ou `async nom(args) {`, INDENTÉES — jamais en colonne 0, ce qui les distingue
 *  d'une fonction exportée) entre le début de l'objet brut et idx, celle dont l'indentation est
 *  la PLUS FAIBLE (une méthode directe de l'objet, jamais une fonction imbriquée plus profond
 *  dans son corps), et la plus proche d'idx parmi celles-là. */
function methodeEnglobanteA(fichier, idx) {
  const obj = objetBrutEnglobant(fichier, idx);
  if (!obj) return null;
  const texte = CODE.get(fichier);
  const re = /^([ \t]+)(?:async\s+)?(\w+)\s*\(([^)]*)\)\s*\{/gm;
  const candidats = [];
  let m;
  while ((m = re.exec(texte))) {
    if (m.index <= obj.index || m.index > idx) continue;
    candidats.push({ nom: m[2], indent: m[1].length, index: m.index });
  }
  if (!candidats.length) return null;
  const minIndent = Math.min(...candidats.map((c) => c.indent));
  const retenus = candidats.filter((c) => c.indent === minIndent);
  const choisi = retenus[retenus.length - 1];
  return { repo: obj.nom, methode: choisi.nom, index: choisi.index };
}

/** Comment l'objet brut `rawNom` est EXPOSÉ dans ce fichier : `export const FACADE =
 *  fabriqueQuelconque(…, rawNom, …)` (seriellesRepository, mitWache, et toute autre fabrique à
 *  ce rôle — on ne suppose pas son nom). Cherche `rawNom` comme mot entier dans une fenêtre
 *  après chaque `export const X = fabrique(`, assez large pour une configuration multi-lignes
 *  (src/modules/ln/postfachRepository.js étale son appel sur plusieurs lignes) mais bornée pour
 *  ne jamais déborder dans un export sans rapport plus loin. */
function facadeDe(fichier, rawNom) {
  const texte = CODE.get(fichier);
  const re = /export\s+const\s+(\w+)\s*=\s*\w+\(/g;
  let m;
  while ((m = re.exec(texte))) {
    const fenetre = texte.slice(m.index, m.index + 400);
    if (new RegExp(`\\b${regEch(rawNom)}\\b`).test(fenetre)) return m[1];
  }
  return null;
}

/** L'INVERSE de facadeDe, indexé UNE SEULE FOIS pour tout le code : pour chaque façade
 *  exportée, l'objet brut qu'elle expose (quand il vit dans le MÊME fichier qu'un autre objet
 *  brut qui l'appelle directement PAR SON PROPRE NOM — panne mesurée, arbitrage K14 du 12.10 :
 *  unterkunft/repository.js, `planErzeugen` — une méthode d'un AUTRE objet brut du même
 *  fichier — appelle `_zahlungenNeu.planen(…)` directement, ni par `this.` (objets différents),
 *  ni par le nom de la façade `unterkunftZahlungRepository` (jamais écrit dans ce fichier)).
 *  Map<facadeNom, {fichier, rawNom}>. */
const RAW_DE_FACADE = new Map();
for (const f of FICHIERS) {
  const texte = CODE.get(f);
  const reRaw = /^(?:const|let)\s+(\w+)\s*=\s*\{/gm;
  const rawNoms = [];
  let mr;
  while ((mr = reRaw.exec(texte))) rawNoms.push(mr[1]);
  if (!rawNoms.length) continue;
  const reFacade = /export\s+const\s+(\w+)\s*=\s*\w+\(/g;
  let mf;
  while ((mf = reFacade.exec(texte))) {
    const fenetre = texte.slice(mf.index, mf.index + 400);
    for (const rawNom of rawNoms) {
      if (new RegExp(`\\b${regEch(rawNom)}\\b`).test(fenetre)) { RAW_DE_FACADE.set(mf[1], { fichier: f, rawNom }); break; }
    }
  }
}

/** La FONCTION PRIVÉE (non exportée) de premier niveau qui contient idx : `(async )?function
 *  NOM(` de COLONNE 0, SANS `export` devant (ce qui l'exclut du regex de fonctionExportanteA).
 *  Panne mesurée (arbitrage K14, 12.10) : durchfuehrung/repository.js, `fahrerAusfall` et
 *  `fahrerWiederDa` ne sont jamais exportées ; elles appellent, par un import statique ordinaire
 *  (`fahrerAusgefallen`/`fahrerZurueck` de fahrgemeinschaft/repository.js), le nom MÊME de la
 *  porte qu'on remonte, une coïncidence qui n'est pas un alias — et fonctionExportanteA, qui ne
 *  voit que les déclarations EXPORTÉES, retombait alors sur un export sans rapport plus haut
 *  dans le fichier. */
function fonctionPriveeEnglobante(fichier, idx) {
  const texte = CODE.get(fichier);
  const re = /^(?:async\s+)?function\s+(\w+)\s*\(/gm;
  let dernier = null, m;
  while ((m = re.exec(texte))) { if (m.index > idx) break; dernier = { nom: m[1], index: m.index }; }
  return dernier;
}

/** Ce qui contient idx, généralisé à trois formes (celle qui précède idx le plus PRÈS gagne,
 *  n'importe laquelle pouvant en masquer une autre selon où elle vit dans le fichier) :
 *   1. une fonction exportée ordinaire (fonctionExportanteA) ;
 *   2. une MÉTHODE D'UN OBJET BRUT exposé plus loin dans le même fichier par
 *      seriellesRepository/mitWache (abschluss/repository.js : `kv`, jamais `export`, expose
 *      `oeffnen` via `export const abschlussRepository = seriellesRepository(ABSCHLUSS_KEY,
 *      kv, …)`) — si l'objet brut n'est lui-même exposé par AUCUNE fabrique dans ce fichier
 *      (verwaltung/repository.js : `kv.mitarbeiterEntfernt` n'est jamais passé à une fabrique,
 *      c'est `_verwaltungRepositoryRoh.mitarbeiterEntfernt`, une AUTRE méthode d'un AUTRE objet
 *      brut, qui se contente de `return kv.mitarbeiterEntfernt(…)`), on suit CETTE délégation
 *      dans le même fichier ;
 *   3. une FONCTION PRIVÉE de premier niveau (fonctionPriveeEnglobante), appelable seulement
 *      dans SON fichier : on y cherche qui l'appelle, et on remonte depuis ce point.
 *  Les formes 2 et 3 remontent par délégation dans le MÊME fichier, jusqu'à 3 crans, avant
 *  d'abandonner. */
function englobanteA(fichier, idx, profondeur = 0) {
  const fe = fonctionExportanteA(fichier, idx);
  const meth = methodeEnglobanteA(fichier, idx);
  const priv = fonctionPriveeEnglobante(fichier, idx);
  const candidats = [
    fe && { genre: "fonction", index: fe.index, nom: fe.nom },
    meth && { genre: "methode", index: meth.index, repo: meth.repo, methode: meth.methode },
    priv && { genre: "privee", index: priv.index, nom: priv.nom },
  ].filter(Boolean).sort((a, b) => b.index - a.index);
  const choix = candidats[0];
  if (!choix) return null;

  if (choix.genre === "fonction") return { type: "fonction", nom: choix.nom, index: choix.index };

  const texte = CODE.get(fichier);

  if (choix.genre === "methode") {
    const facade = facadeDe(fichier, choix.repo);
    if (facade) return { type: "porte", repo: facade, methode: choix.methode, index: choix.index };
    if (profondeur < 3) {
      const re = new RegExp(`\\b${regEch(choix.repo)}\\.${regEch(choix.methode)}\\(`, "g");
      let m;
      while ((m = re.exec(texte))) {
        if (m.index === idx) continue;
        const au = englobanteA(fichier, m.index, profondeur + 1);
        if (au) return au;
      }
    }
    return null;
  }

  // choix.genre === "privee".
  if (profondeur < 3) {
    const ligneDecl = ligneDe(texte, choix.index);
    const re = new RegExp(`\\b${regEch(choix.nom)}\\(`, "g");
    let m;
    while ((m = re.exec(texte))) {
      if (ligneDe(texte, m.index) === ligneDecl) continue; // sa propre déclaration, pas un appel.
      const au = englobanteA(fichier, m.index, profondeur + 1);
      if (au) return au;
    }
  }
  return null;
}

/** Les occurrences `nomExporte(` ou de son ALIAS d'import résolu (`import { nomExporte as
 *  Alias } from "…"`, la même panne que pour un repository : src/modules/bestaetigung/
 *  hooks.js importe `wocheBestaetigen as wocheBefehl`). Sans `cheminDefAbs` (fonction de
 *  premier niveau sans fichier connu), se rabat sur la recherche littérale seule. */
function appelsDeFonction(nomExporte, cheminDefAbs, exclure) {
  if (!cheminDefAbs) return appelsDe(nomExporte, exclure);
  const aus = [];
  for (const f of FICHIERS) {
    let alias = nomExporte; // par défaut, le nom littéral (un fichier qui ne l'importe pas ne matchera simplement rien).
    for (const e of IMPORTS_PAR_FICHIER.get(f)) {
      if (e.cible !== cheminDefAbs && e.cibleAlt !== cheminDefAbs) continue;
      if (e.nommes.has(nomExporte)) alias = e.nommes.get(nomExporte);
    }
    const re = new RegExp(`\\b${regEch(alias)}\\(`, "g");
    const texte = CODE.get(f);
    let m;
    while ((m = re.exec(texte))) {
      const ligne = ligneDe(texte, m.index);
      if (exclure.has(`${f}:${ligne}`)) continue;
      aus.push({ fichier: f, index: m.index, ligne });
    }
  }
  return aus;
}

/** Toutes les occurrences `motif(` dans tout le code, hors les POINTS (fichier:ligne, pas le
 *  fichier entier) de `exclure` : une fonction sœur, dans le MÊME fichier que la porte ou que
 *  l'intermédiaire qu'on remonte, reste un appelant valable — exclure tout le fichier la
 *  rendait invisible (cas réel : `global.demoRaumLeeren`, appelée par `globalDemoAktivieren`
 *  et `werksReset` dans le même fichier `src/modules/demo/global.js`). Seul le point précis de
 *  la déclaration qu'on remonte est exclu, pour ne pas la prendre pour un appel à elle-même. */
function appelsDe(motif, exclure) {
  const aus = [];
  const re = new RegExp(motif.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\(", "g");
  for (const f of FICHIERS) {
    const texte = CODE.get(f);
    let m;
    while ((m = re.exec(texte))) {
      const ligne = ligneDe(texte, m.index);
      if (exclure.has(`${f}:${ligne}`)) continue;
      aus.push({ fichier: f, index: m.index, ligne });
    }
  }
  return aus;
}

/** Index UNE SEULE FOIS, pour chaque fichier, ses imports relatifs résolus en chemin
 *  absolu, avec l'alias local de chaque membre nommé (et, séparément, l'alias d'un import
 *  par défaut). Un lookup par porte est ensuite O(1) par fichier, au lieu de reparser
 *  chaque fichier à chaque porte (ce qui ne tenait pas dans le budget de temps). */
const IMPORTS_PAR_FICHIER = new Map();
for (const f of FICHIERS) {
  const texte = CODE.get(f);
  const dir = dirname(join(RACINE, f));
  const entrees = [];
  const re = /import\s+([\s\S]*?)\s+from\s+["']([^"']+)["'];?/g;
  let m;
  while ((m = re.exec(texte))) {
    const spec = m[2];
    if (!spec.startsWith(".")) continue;
    let cible = resolve(dir, spec);
    if (!/\.(js|jsx)$/.test(cible)) cible += ".js";
    const bloc = m[1].trim();
    const nommes = new Map();
    const blocNomme = bloc.match(/\{([\s\S]*)\}/);
    if (blocNomme) for (const part of blocNomme[1].split(",")) {
      const mm = part.trim().match(/^(\w+)(?:\s+as\s+(\w+))?$/);
      if (mm) nommes.set(mm[1], mm[2] || mm[1]);
    }
    const defaut = (bloc.match(/^(\w+)/) || [])[1] || null;
    entrees.push({ cible, cibleAlt: cible.replace(/\.js$/, ".jsx"), nommes, defaut });
  }
  // L'IMPORT DYNAMIQUE (`await import("…")` dans un corps de fonction, pas seulement en tête
  // de fichier) : panne nommée par l'arbitrage K14 du 12.10 (verwaltung/repository.js importe
  // ainsi fahrgemeinschaftRepository, fuhrparkRepository, materialRepository,
  // unterkunftRepository pour la cascade de l'Austritt). La table d'alias statique ne le
  // voyait jamais ; sans renommage la recherche littérale « ceinture et bretelles » rattrapait
  // le coup, mais un `await import(...)` déstructuré AVEC un alias (`{ x as y }`) lui restait
  // invisible comme pour un import statique renommé.
  const reDyn = /(?:const|let)\s*(\{[^}]*\}|\w+)\s*=\s*await\s+import\(\s*["']([^"']+)["']\s*\)/g;
  while ((m = reDyn.exec(texte))) {
    const spec = m[2];
    if (!spec.startsWith(".")) continue;
    let cible = resolve(dir, spec);
    if (!/\.(js|jsx)$/.test(cible)) cible += ".js";
    const bloc = m[1].trim();
    const nommes = new Map();
    let defaut = null;
    if (bloc.startsWith("{")) {
      for (const part of bloc.slice(1, -1).split(",")) {
        const mm = part.trim().match(/^(\w+)(?:\s*:\s*(\w+))?$/);
        if (mm) nommes.set(mm[1], mm[2] || mm[1]);
      }
    } else defaut = bloc;
    entrees.push({ cible, cibleAlt: cible.replace(/\.js$/, ".jsx"), nommes, defaut });
  }
  IMPORTS_PAR_FICHIER.set(f, entrees);
}

/** Index UNE SEULE FOIS les FAÇADES PAR SPREAD : `export const registerRepository = {
 *  ...dokumentregisterRepository, ...dokumentregisterZeigerRepository, … };` étale deux
 *  repositories sous un troisième nom (src/modules/datencenter/registerRepository.js). Un
 *  écran qui appelle `registerRepository.vorschlagBestaetigen(` appelle en réalité
 *  `dokumentregisterZeigerRepository.vorschlagBestaetigen` : ni un alias d'import (résolu),
 *  ni le nom littéral de la porte (différent), ce n'était vu nulle part. Rend
 *  Map<nomCanonique, [{fichier, facade}]>, `nomCanonique` résolu via IMPORTS_PAR_FICHIER quand
 *  le membre étalé est lui-même un import renommé, sinon pris littéralement. */
const FACADES_SPREAD = new Map();
for (const f of FICHIERS) {
  const texte = CODE.get(f);
  const re = /export\s+const\s+(\w+)\s*=\s*\{([\s\S]*?)\n\};/g;
  let m;
  while ((m = re.exec(texte))) {
    const facadeNom = m[1], corps = m[2];
    const reSpread = /\.\.\.(\w+)/g;
    let sm;
    while ((sm = reSpread.exec(corps))) {
      const memb = sm[1];
      let canon = memb;
      for (const e of IMPORTS_PAR_FICHIER.get(f)) for (const [exporte, alias] of e.nommes) if (alias === memb) canon = exporte;
      if (!FACADES_SPREAD.has(canon)) FACADES_SPREAD.set(canon, []);
      FACADES_SPREAD.get(canon).push({ fichier: f, facade: facadeNom });
    }
  }
}

/** `repoVar` est-il une PURE ÉTIQUETTE du registre, sans aucun référent dans le code — jamais
 *  déclaré (`const`/`let`/`function`, exporté ou non) dans SON PROPRE fichier de définition ?
 *  Le registre nomme chaque porte `repository.methode`, mais ce n'est qu'une convention ; quand
 *  `repoVar` n'existe nulle part comme symbole réel dans ce fichier (ln.sakraAnschreiben :
 *  « ln » n'est l'export, la const ou la fonction de rien dans src/modules/ln/hooks.js — la
 *  porte vit en const locale D'UN HOOK, exposée par son objet de retour, sans aucun lien de nom
 *  avec l'étiquette « ln »), aucun des mécanismes d'alias ne PEUT la relier : c'est le seul cas
 *  où le filet de dernier recours (plus bas) est sans risque disproportionné. */
function repoVarEstUnLabelPur(cheminDefAbs, repoVar) {
  for (const relFichier of [relative(RACINE, cheminDefAbs), relative(RACINE, cheminDefAbs).replace(/\.js$/, ".jsx")]) {
    const texte = CODE.get(relFichier);
    if (!texte) continue;
    return !new RegExp(`\\b(?:export\\s+)?(?:const|let|function)\\s+${regEch(repoVar)}\\b`).test(texte);
  }
  return false;
}

/** Les occurrences `alias.methode(` dans tout le code, où `alias` est RÉSOLU par import
 *  réel (résolu une fois, voir IMPORTS_PAR_FICHIER) du fichier `cheminDefAbs` dans chaque
 *  fichier candidat — pas supposé depuis le nom de la porte : couvre un alias à l'import
 *  (`as MAGASIN`) que la recherche littérale manque. */
function appelsDePorte(repoVar, methode, cheminDefAbs, exclure, profondeurFacade = 0) {
  const aus = [];
  const dynCandidats = [];
  for (const f of FICHIERS) {
    let alias = null;
    for (const e of IMPORTS_PAR_FICHIER.get(f)) {
      if (e.cible !== cheminDefAbs && e.cibleAlt !== cheminDefAbs) continue;
      if (e.nommes.has(repoVar)) { alias = e.nommes.get(repoVar); break; }
      if (e.defaut) { alias = e.defaut; break; }
    }
    if (!alias) continue;
    const re = new RegExp(`\\b${regEch(alias)}\\.${regEch(methode)}\\(`, "g");
    const texte = CODE.get(f);
    let m;
    const avant = aus.length;
    while ((m = re.exec(texte))) {
      const ligne = ligneDe(texte, m.index);
      if (exclure.has(`${f}:${ligne}`)) continue;
      aus.push({ fichier: f, index: m.index, ligne });
    }
    if (aus.length === avant) dynCandidats.push({ fichier: f, alias, texte });
  }
  // Ceinture et bretelles : le nom littéral `repoVar.methode(`, pour les fichiers qui
  // réexportent le repository sous son nom d'origine sans alias détecté ci-dessus.
  for (const a of appelsDe(`${repoVar}.${methode}`, exclure)) if (!aus.some((x) => x.fichier === a.fichier && x.ligne === a.ligne)) aus.push(a);
  // L'APPEL ENTRE MÉTHODES SŒURS DU MÊME OBJET BRUT, par `this.methode(…)` (dokumentation/
  // repository.js : `erstellen` appelle `this.archivieren(…)`), OU PAR LE NOM PROPRE DE
  // L'OBJET BRUT depuis un AUTRE objet brut du même fichier (unterkunft/repository.js :
  // `planErzeugen` appelle `_zahlungenNeu.planen(…)`, ni `this.` — objets différents —, ni le
  // nom de la façade — jamais écrit dans ce fichier). Cherché UNIQUEMENT dans le fichier de
  // définition lui-même — ni `this` ni le nom brut n'ont ce sens ailleurs.
  for (const relFichier of [relative(RACINE, cheminDefAbs), relative(RACINE, cheminDefAbs).replace(/\.js$/, ".jsx")]) {
    const texte = CODE.get(relFichier);
    if (!texte) continue;
    const rdf = RAW_DE_FACADE.get(repoVar);
    const prefixes = ["this", ...(rdf && rdf.fichier === relFichier ? [rdf.rawNom] : [])];
    for (const prefixe of prefixes) {
      const re = new RegExp(`\\b${regEch(prefixe)}\\.${regEch(methode)}\\(`, "g");
      let m;
      while ((m = re.exec(texte))) {
        const ligne = ligneDe(texte, m.index);
        if (exclure.has(`${relFichier}:${ligne}`)) continue;
        if (!aus.some((x) => x.fichier === relFichier && x.ligne === ligne)) aus.push({ fichier: relFichier, index: m.index, ligne });
      }
    }
    break;
  }
  // On ajoute TOUJOURS les candidats dynamiques, même quand un appel littéral existe déjà
  // ailleurs (souvent un semis de démo, jamais rendu) : remonteAppelants choisit lui-même le
  // premier composant parmi toutes les pistes, littérale ou par clé.
  // L'APPEL PAR CLÉ DYNAMIQUE (`REGISTER[nom](args)`, trouvé sur NkRegister.jsx) : la
  // méthode n'est jamais écrite en littéral `.methode(`, elle arrive par une variable. Preuve
  // indirecte mais réelle : le fichier accède à l'alias par crochet (`alias[`) ET cite la
  // méthode comme chaîne littérale ailleurs dans le même fichier (un bouton, un motif).
  for (const c of dynCandidats) {
    if (!new RegExp(`\\b${regEch(c.alias)}\\[`).test(c.texte)) continue;
    const reChaine = new RegExp(`["']${regEch(methode)}["']`, "g");
    let m;
    while ((m = reChaine.exec(c.texte))) {
      const ligne = ligneDe(c.texte, m.index);
      if (exclure.has(`${c.fichier}:${ligne}`)) continue;
      aus.push({ fichier: c.fichier, index: m.index, ligne, dynamique: true });
    }
  }
  // L'ALIAS DE FAÇADE PAR SPREAD (registerRepository = { ...dokumentregisterRepository,
  // ...dokumentregisterZeigerRepository }) : un écran qui appelle `registerRepository.
  // vorschlagBestaetigen(` appelle en réalité CETTE porte sous un troisième nom. On relance la
  // même recherche pour chaque façade connue qui étale `repoVar`, bornée à 2 niveaux pour ne
  // jamais boucler si une façade en étale une autre.
  if (profondeurFacade < 2) {
    for (const fac of FACADES_SPREAD.get(repoVar) || []) {
      for (const a of appelsDePorte(fac.facade, methode, join(RACINE, fac.fichier), exclure, profondeurFacade + 1)) {
        if (!aus.some((x) => x.fichier === a.fichier && x.ligne === a.ligne)) aus.push(a);
      }
    }
  }
  // LE FILET DE DERNIER RECOURS (panne 7, arbitrage K14 du 13.10, ln.sakraAnschreiben) : une
  // porte qui vit en CONST LOCALE d'un hook (src/modules/ln/hooks.js, useLnManagement),
  // exposée par l'objet de retour du hook, et consommée sous le nom que L'APPELANT choisit
  // librement (LnManagementView.jsx : `const mgmt = useLnManagement(…)`, puis
  // `mgmt.sakraAnschreiben(…)`) — « ln » (l'étiquette du registre) et « mgmt » (le nom
  // d'appel) n'ont AUCUNE relation que l'un des mécanismes ci-dessus puisse suivre, puisqu'il
  // n'y en a structurellement pas : « ln » n'est l'export, la const ou la fonction de RIEN
  // dans son propre fichier de définition — une pure étiquette du registre, sans aucun
  // référent dans le code.
  //
  // BORNÉ À EXACTEMENT CE CAS, mesuré en l'essayant sans borne : un essai général (dès que
  // rien d'autre n'a rien trouvé) a cassé CINQ des dix-sept portes confirmées sans appelante
  // (aktenRepository.setzen, dokumentAblage.speichern, dokumentregisterRepository.ablegen,
  // kettenRepository.abbrechen, unterkunftVertragRepository.aendern) par homonyme — `setzen`,
  // `speichern`, `ablegen`, `abbrechen`, `aendern` sont des noms de méthode banals, partagés
  // par des dizaines d'objets sans rapport, et CES CINQ repoVar SONT de vrais exports de leur
  // fichier (seriellesRepository le confirme) : le filet n'a donc plus rien à chercher pour
  // elles, les mécanismes ordinaires ayant déjà eu une chance loyale de les trouver. Le filet
  // ne se déclenche donc QUE quand repoVar n'est déclaré nulle part dans son propre fichier de
  // définition (`repoVarEstUnLabelPur`) : risque mesuré et accepté pour CE cas précis
  // seulement, jamais en général. Chaque candidat porte `parFilet: true`, pour que le rapport
  // le dise moins sûr qu'une preuve ordinaire.
  if (aus.length === 0 && profondeurFacade === 0 && repoVarEstUnLabelPur(cheminDefAbs, repoVar)) {
    const re = new RegExp(`\\b\\w+\\.${regEch(methode)}\\(`, "g");
    for (const f of FICHIERS) {
      const texte = CODE.get(f);
      let m;
      while ((m = re.exec(texte))) {
        const ligne = ligneDe(texte, m.index);
        if (exclure.has(`${f}:${ligne}`)) continue;
        aus.push({ fichier: f, index: m.index, ligne, parFilet: true });
      }
    }
  }
  return aus;
}

/** Remonte la chaîne d'appel d'un nom de fonction/porte, jusqu'à 4 niveaux, à la recherche
 *  d'un composant .jsx rendu. Rend { trouve, chemin } ; `chemin` est la liste des maillons
 *  (fichier:ligne, nom de la fonction intermédiaire).
 *
 *  AVEC RETOUR ARRIÈRE sur TOUS les candidats à chaque niveau, pas seulement le premier :
 *  panne mesurée en ajoutant la résolution de l'import dynamique (ci-dessous) — un alias qui
 *  se résout maintenant plus tôt dans l'ordre alphabétique des fichiers (un semis de
 *  démonstration avant le vrai hook) faisait choisir une piste qui n'aboutit à rien, alors
 *  qu'une autre piste, plus loin dans la même liste, aboutissait à un composant. S'arrêter au
 *  premier candidat qui échoue perdait la preuve qui existait pourtant ; essayer chaque
 *  candidat jusqu'à épuisement (ou jusqu'à trouver un composant) la retrouve. */
function remonteAppelants(motifInitial, fichierDefinition, repoVar, methode, ligneDefinition) {
  const exclureBase = new Set(fichierDefinition && ligneDefinition ? [`${fichierDefinition}:${ligneDefinition}`] : []);
  // La toute première piste essayée, même si elle échoue : conservée pour le rapport humain
  // (chaque ligne de SCHIRM-DECKUNG-TORE.md montre le chemin exploré, même quand il n'aboutit
  // pas). C'est le MÊME chemin que l'ancien algorithme à une seule piste aurait rapporté.
  let premierEssai = null;

  function chercher(mode, repo, meth, motif, fichierDef, exclure, vus, niveau, chemin) {
    if (niveau >= 4) return null;
    const appels = mode === "porte"
      ? appelsDePorte(repo, meth, join(RACINE, fichierDef), exclure)
      : appelsDeFonction(motif, fichierDef && join(RACINE, fichierDef), exclure);
    // D'abord, tout composant rendu parmi les candidats de CE niveau : la preuve, on s'arrête là.
    // Hors le semis de démo et le bootstrap (EST_SEMIS_DEMO) : du JSX réel, mais jamais la
    // preuve d'un écran sollicité (voir sa définition).
    for (const a of appels) {
      if (vus.has(`${a.fichier}:${a.ligne}`) || !EST_COMPOSANT.get(a.fichier) || EST_SEMIS_DEMO.get(a.fichier)) continue;
      return [...chemin, { fichier: a.fichier, ligne: a.ligne, nature: "composant", ...(a.dynamique ? { dynamique: true } : {}), ...(a.parFilet ? { parFilet: true } : {}) }];
    }
    // Sinon, chaque intermédiaire non encore vu, dans l'ordre trouvé, jusqu'à ce que L'UN
    // d'eux aboutisse (et pas seulement le premier essayé).
    for (const a of appels) {
      if (vus.has(`${a.fichier}:${a.ligne}`) || EST_COMPOSANT.get(a.fichier)) continue;
      if (EST_SEMIS_DEMO.get(a.fichier)) continue; // jamais une preuve ni un point de passage : voir la définition ci-dessus.
      // englobanteA généralise fonctionExportanteA : une fonction exportée ordinaire, OU
      // une méthode d'un objet brut exposé par seriellesRepository/mitWache plus loin dans le
      // même fichier (panne nommée par l'arbitrage K14 du 12.10, voir sa définition).
      const en = englobanteA(a.fichier, a.index);
      const maillon = { fichier: a.fichier, ligne: a.ligne, nature: "intermediaire", via: en ? (en.type === "porte" ? `${en.repo}.${en.methode}` : en.nom) : null };
      const nouveauChemin = [...chemin, maillon];
      if (premierEssai === null) premierEssai = nouveauChemin;
      if (!en) continue;
      const vus2 = new Set(vus); vus2.add(`${a.fichier}:${a.ligne}`);
      const exclure2 = new Set(exclure); exclure2.add(`${a.fichier}:${a.ligne}`); exclure2.add(`${a.fichier}:${ligneDe(CODE.get(a.fichier), en.index)}`);
      const res = en.type === "porte"
        ? chercher("porte", en.repo, en.methode, null, a.fichier, exclure2, vus2, niveau + 1, nouveauChemin)
        : chercher("fonction", null, null, en.nom, a.fichier, exclure2, vus2, niveau + 1, nouveauChemin);
      if (res) return res;
    }
    return null;
  }

  const mode0 = repoVar ? "porte" : "fonction";
  const chemin = chercher(mode0, repoVar, methode, motifInitial, fichierDefinition, exclureBase, new Set(), 0, []);
  if (chemin) return { trouve: true, chemin };
  return { trouve: false, chemin: premierEssai || [] };
}

// ---- 2. les sources déclarées : FAKTEN (K4), Seitenabdeckung, Liens --------
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
/** FAKTEN (schirm/anker déclarés par porte) vit sur la branche du lot K4, pas encore sur
 *  v2-socle : lu là en lecture seule (git show), patché pour ses deux imports relatifs vers
 *  des chemins absolus, écrit dans le dossier temporaire du système (jamais dans ce dépôt,
 *  ce fichier n'est pas à ce lot), importé, puis effacé. */
async function faktenLire() {
  let texte;
  try { texte = execFileSync("git", ["-C", RACINE, "show", "origin/lauf4-k4-kontrollen:scripts/v10/lauf4/kontrollen.mjs"], { maxBuffer: 1 << 28 }).toString(); }
  catch { return null; }
  texte = texte.replace('"./geste-schema.mjs"', JSON.stringify(join(RACINE, "scripts", "v10", "lauf4", "geste-schema.mjs")))
               .replace('"../../../src/lib/roles.js"', JSON.stringify(join(RACINE, "src", "lib", "roles.js")));
  const tmp = join(tmpdir(), `k11-lecture-k4-kontrollen-${process.pid}.mjs`);
  writeFileSync(tmp, texte);
  try { return (await import(pathToFileURL(tmp).href)).FAKTEN; }
  finally { try { unlinkSync(tmp); } catch {} }
}

// ---- 3. les portes : celles du registre + les fonctions nues hors registre -
const GATE_SWEEP = r(join(SRC, "diagnose", "gate-sweep.json"));
const PORTES_REGISTRE_SCHREIBEND = new Set((GATE_SWEEP.tore || []).filter((x) => x.schreibend).map((x) => x.porte));
const SEITEN = r(join(SRC, "diagnose", "seiten-abdeckung.json"));
const LIENS_CHEMIN = [join(LAUF4, "LIENS-LAUF-4.json"), join(RACINE, "docs", "AUTOPILOT", "VT2609", "LIENS-LAUF-4.json")];
const LIENS = (LIENS_CHEMIN.find(existsSync) && registreLesen(LIENS_CHEMIN.find(existsSync))) || { liens: [] };

/** L'ancre déclarée d'une porte : FAKTEN (K4, schirm+anker relevés porte par porte) en
 *  priorité, sinon le premier lien dont elle est l'écrivain (LIENS-LAUF-4.json, K1). */
function ankerDeclaree(porte) {
  const f = FAKTEN && FAKTEN[porte];
  if (f && (f.schirm || f.anker)) return { source: "kontrollen.mjs (FAKTEN, K4)", ecran: f.schirm || null, anker: f.anker || null };
  const viaLien = (LIENS.liens || []).find((l) => l.ecrivain && l.ecrivain.porte === porte);
  if (viaLien) return { source: "LIENS-LAUF-4.json (K1)", ecran: (viaLien.lecteurs || [])[0] && viaLien.lecteurs[0].ecran, anker: null };
  return null;
}

/** Les fonctions d'écriture nues (hors des objets *Repository/*Tor que le balayage relève),
 *  listées à la main, une porte par une (clause du 12.10) : src/lib/backup.js et
 *  src/modules/demo/global.js. ÉCRIT au sens « une primitive de stockage ou logEreignis dans
 *  son corps, ou un appel à une autre fonction du même fichier déjà jugée ÉCRIT », vérifié
 *  ligne par ligne avant d'entrer ici (pas déduit sans relecture : la détection automatique a
 *  donné deux faux positifs, écartés après lecture — loeschungenNachDerPhoto, letzteBackupSpur).
 *  FILTRÉE contre le registre courant : le registre a grandi depuis cette liste (9 portes de
 *  plus, mesuré le 12.10 après l'arbitrage K14) et EN COUVRE DÉSORMAIS CINQ ELLE-MÊME
 *  (backup.dashboardsZuruecksetzen, backup.adminProtokolleLoeschen,
 *  backup.backupWiederherstellen, global.globalDemoAktivieren, global.globalDemoDeaktivieren) —
 *  les compter ICI AUSSI les doublait. Le filtre, pas une liste réécrite à la main, pour que ce
 *  script reste juste si le registre grandit encore. */
const FONCTIONS_NUES = [
  { porte: "backup.sicherungAblegen", fichier: "src/lib/backup.js", ligne: 976 },
  { porte: "backup.dashboardsZuruecksetzen", fichier: "src/lib/backup.js", ligne: 990 },
  { porte: "backup.monatOeffnenSicherung", fichier: "src/lib/backup.js", ligne: 1181 },
  { porte: "backup.letzteWiederherstellungRueckgaengig", fichier: "src/lib/backup.js", ligne: 1208 },
  { porte: "backup.letztesResetBackupWiederherstellen", fichier: "src/lib/backup.js", ligne: 1225 },
  { porte: "backup.adminProtokolleLoeschen", fichier: "src/lib/backup.js", ligne: 1240 },
  { porte: "backup.backupAbgelehnt", fichier: "src/lib/backup.js", ligne: 1479 },
  { porte: "backup.backupWiederherstellen", fichier: "src/lib/backup.js", ligne: 1531 },
  { porte: "backup.wiederherstellungAbbruchQuittieren", fichier: "src/lib/backup.js", ligne: 1883 },
  { porte: "global.globalDemoAktivieren", fichier: "src/modules/demo/global.js", ligne: 62 },
  { porte: "global.globalDemoDeaktivieren", fichier: "src/modules/demo/global.js", ligne: 213 },
  { porte: "global.demoRaumLeeren", fichier: "src/modules/demo/global.js", ligne: 465 },
  { porte: "global.werksReset", fichier: "src/modules/demo/global.js", ligne: 506 },
].filter((n) => !PORTES_REGISTRE_SCHREIBEND.has(n.porte));

const HORS_PERIMETRE = new Set([
  // Aucune porte de ce balayage n'a encore été rangée ici : une porte classée
  // tor-ohne-schirm reste visible jusqu'à ce qu'un humain la nomme ici, avec son motif,
  // plutôt que ce script ne la fasse disparaître de sa propre initiative.
]);

function classerPorte(porte, fichierDefinition, ligneDefinition, nomAppel, repoVar, methode) {
  const { trouve, chemin } = remonteAppelants(nomAppel, fichierDefinition, repoVar, methode, ligneDefinition);
  if (trouve) return { classe: "ecran-construit", chemin };
  const decl = ankerDeclaree(porte);
  if (HORS_PERIMETRE.has(porte)) return { classe: "hors-perimetre", motif: HORS_PERIMETRE.get(porte), chemin };
  if (decl) return { classe: "ecran-declare-sans-appelante", declaration: decl, chemin };
  return { classe: "tor-ohne-schirm", chemin };
}

/** Le registre NOMME chaque porte `repository.methode`, mais ce n'est qu'une convention
 *  d'étiquette, pas une preuve de forme : mesuré le 12.10 après l'agrandissement du registre
 *  (9 portes de plus), 5 des 13 fonctions nues que FONCTIONS_NUES listait à la main sont
 *  entrées au registre SOUS CETTE MÊME ÉTIQUETTE (`backup.adminProtokolleLoeschen`,
 *  `backup.backupWiederherstellen`, `backup.dashboardsZuruecksetzen`,
 *  `global.globalDemoAktivieren`, `global.globalDemoDeaktivieren`) alors que leur code, resté
 *  le même, est toujours une fonction EXPORTÉE NUE (`export async function
 *  adminProtokolleLoeschen(…)`), jamais une méthode d'un objet `backup`/`global` — personne ne
 *  l'appelle jamais `backup.adminProtokolleLoeschen(…)`. Les traiter comme repoVar.methode (la
 *  lecture par défaut du registre) aurait cherché un appel qui ne peut pas exister. Le `beleg`
 *  du contrôle GOOD ACTOR de gate-sweep.json porte la déclaration exacte : s'il dit une
 *  fonction exportée nue, on bascule sur la même recherche que pour FONCTIONS_NUES.
 *
 *  DEUXIÈME FORME, mesurée par l'arbitrage K14 du 13.10 (panne 8, unterkunft.problemMelden) :
 *  le nom nu n'est pas toujours `methode` seul, il peut être le repoVar et methode CONCATÉNÉS
 *  (`unterkunft.problemMelden` étiquette `export async function unterkunftProblemMelden(…)`,
 *  src/modules/unterkunft/repository.js:2040 — un seul mot, jamais écrit `unterkunft.
 *  problemMelden`). Rend le nom nu RÉEL trouvé (`methode` ou le concaténé), pour que l'appelant
 *  sache lequel chercher — jamais juste un booléen, qui aurait caché LEQUEL des deux cherché. */
function estFonctionNueA(datei, zeile, repoVar, methode) {
  const texte = CODE.get(datei);
  if (!texte) return null;
  const ligneTexte = (texte.split("\n")[zeile - 1] || "");
  const concatene = repoVar + methode[0].toUpperCase() + methode.slice(1);
  for (const nom of [methode, concatene]) {
    if (new RegExp(`^export\\s+(?:async\\s+)?function\\s+${regEch(nom)}\\s*\\(|^export\\s+const\\s+${regEch(nom)}\\s*=`).test(ligneTexte)) return nom;
  }
  return null;
}

// ---- 4. l'exécution ---------------------------------------------------------
const FAKTEN = await faktenLire();
const lignesJsonl = [];
const compte = { "ecran-construit": 0, "ecran-declare-sans-appelante": 0, "tor-ohne-schirm": 0, "hors-perimetre": 0 };

let _i = 0;
for (const t of (GATE_SWEEP.tore || []).filter((x) => x.schreibend)) {
  if (++_i % 25 === 0) console.error(`… ${_i}`);
  const [repoVar, methode] = t.porte.split(".");
  const nomNu = estFonctionNueA(t.datei, t.zeile, repoVar, methode);
  const res = nomNu
    ? classerPorte(t.porte, t.datei, t.zeile, nomNu, null, null)
    : classerPorte(t.porte, t.datei, t.zeile, t.porte, repoVar, methode);
  compte[res.classe]++;
  lignesJsonl.push({ porte: t.porte, modul: t.modul, definition: `${t.datei}:${t.zeile}`, source: "gate-sweep.json", ...res });
}
for (const n of FONCTIONS_NUES) {
  const nomNu = n.porte.split(".")[1];
  // Fonction nue, pas une méthode d'objet : pas d'alias d'objet à résoudre, le nom littéral suffit.
  const res = classerPorte(n.porte, n.fichier, n.ligne, nomNu, null, null);
  compte[res.classe]++;
  lignesJsonl.push({ porte: n.porte, modul: n.fichier.split("/").slice(-2, -1)[0], definition: `${n.fichier}:${n.ligne}`, source: "hors registre (fonction nue)", ...res });
}

lignesJsonl.sort((a, b) => (a.porte < b.porte ? -1 : 1));
writeFileSync(join(LAUF4, "SCHIRM-DECKUNG-TORE.jsonl"), lignesJsonl.map((l) => JSON.stringify(l)).join("\n") + "\n");

const md = [];
md.push("# Porte sans écran construit (K11, 12.10.2026)");
md.push("");
md.push("Ordre de le propriétaire (12.10) : « il ne faut pas qu'il y ait une fonctionnalité codée sans écran ». Le complément inverse de TORE-AUSSER-REGISTER. Pour chaque porte d'écriture (" + PORTES_REGISTRE_SCHREIBEND.size + " du registre, " + FONCTIONS_NUES.length + " fonctions nues hors registre), la preuve côté code de l'appelante d'écran réelle, fichier et ligne, en remontant la chaîne d'appel jusqu'à 4 niveaux.");
md.push("");
const declares = lignesJsonl.filter((x) => x.classe === "ecran-declare-sans-appelante");
const declaresDejaConnusSansEcran = declares.filter((l) => /^aucun/i.test(l.declaration.ecran || ""));
const declaresAVerifier = declares.filter((l) => !/^aucun/i.test(l.declaration.ecran || ""));
md.push(`| Classe | Nombre |\n|---|---|\n| ecran-construit | ${compte["ecran-construit"]} |\n| ecran-declare-sans-appelante | ${compte["ecran-declare-sans-appelante"]} (dont ${declaresDejaConnusSansEcran.length} où K4 avait déjà noté « aucun écran », ${declaresAVerifier.length} avec un schirm nommé qu'aucune appelante ne confirme ici) |\n| tor-ohne-schirm | ${compte["tor-ohne-schirm"]} |\n| hors-perimetre | ${compte["hors-perimetre"]} |`);
md.push("");
md.push("Méthode et sa limite : recherche textuelle de l'appel (avec résolution d'alias d'import et de l'accès par clé dynamique `objet[nom](…)`), remontée sur 4 niveaux au plus. Un faux négatif reste possible (un renommage que ces deux résolutions ne couvrent pas) ; chaque ligne porte le chemin exploré pour qu'un humain le rejoue.");
md.push("");
md.push("## Les tor-ohne-schirm (constat pour la vague d'après-test)");
md.push("");
for (const l of lignesJsonl.filter((x) => x.classe === "tor-ohne-schirm"))
  md.push(`- \`${l.porte}\` (${l.definition}) — aucune appelante trouvée dans le code ; chemin exploré : ${(l.chemin || []).map((c) => `${c.fichier}:${c.ligne}`).join(" ← ") || "aucun appel trouvé du tout"}`);
md.push("");
md.push(`## Les ecran-declare-sans-appelante avec un schirm nommé (${declaresAVerifier.length}, à revérifier)`);
md.push("");
for (const l of declaresAVerifier)
  md.push(`- \`${l.porte}\` (${l.definition}) — déclaré par ${l.declaration.source}, écran « ${l.declaration.ecran} »${(l.chemin || []).length ? ` ; chemin exploré, sans composant au bout : ${l.chemin.map((c) => `${c.fichier}:${c.ligne}`).join(" ← ")}` : " ; aucun appel littéral de la porte trouvé ailleurs dans le code"}`);
md.push("");
md.push(`## Les ecran-declare-sans-appelante déjà notés « aucun écran » par K4 (${declaresDejaConnusSansEcran.length}, confirmation indépendante)`);
md.push("");
for (const l of declaresDejaConnusSansEcran)
  md.push(`- \`${l.porte}\` (${l.definition}) — ${l.declaration.ecran}`);
writeFileSync(join(LAUF4, "SCHIRM-DECKUNG-TORE.md"), md.join("\n") + "\n");

console.log(`SCHIRM-DECKUNG-TORE : ${lignesJsonl.length} portes (${(GATE_SWEEP.tore || []).filter((x) => x.schreibend).length} du registre + ${FONCTIONS_NUES.length} nues)`);
for (const [k, v] of Object.entries(compte)) console.log(`  ${k.padEnd(30)} ${v}`);
