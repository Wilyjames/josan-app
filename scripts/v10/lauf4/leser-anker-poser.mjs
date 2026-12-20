// ============================================================
//  LAUF 4 · K7 · L'EXTRACTION DES ANCRES D'APP À POSER — LES TROIS LOTS
//  (14.10.2026, étendue le soir même sur demande de la coordination).
//
//  Les trois tables de propositions (`ANKER-LECTEUR-K7`, `-KONTROLLE`, `-V3`,
//  vérifiées par `leser-anker.mjs --pruefen`) rangent chaque nom de lecteur
//  sous une proposition : « resolu » quand l'app porte déjà l'ancre,
//  « ancre-a-poser » quand l'écran rend la valeur lue sans qu'aucune ancre ne
//  la couvre, « ohne-schirm » quand il n'y a d'écran nulle part, par dessein.
//
//  CE MODULE NE DÉCIDE RIEN. Il prend les « ancre-a-poser » des TROIS tables
//  et les range PAR FICHIER SOURCE, parce que c'est la forme qu'une fenêtre
//  d'ancres d'app peut prendre telle quelle.
//
//  POURQUOI LES TROIS ENSEMBLE, ET PAS TROIS EXTRACTIONS. Un nom cité dans
//  deux lots est UNE SEULE POSE, pas deux : les 557 lignes « à poser » des
//  trois tables ne font que 377 noms, et ces 377 ne tombent que sur une
//  centaine d'endroits. Trois extractions séparées auraient fait poser deux
//  fois la même ancre, ou — pire — fait croire que la seconde pose manquait.
//  L'union est donc le travail, pas une commodité d'affichage ; et quand deux
//  lots donnent DEUX VERDICTS au même nom, l'extraction le dit au lieu d'en
//  choisir un en silence.
//
//  CE QU'IL MESURE LUI-MÊME, sans rien recopier d'une table ni d'un message :
//   · les composants PARTAGÉS — rendus depuis plusieurs endroits, donc une
//     seule pose pour plusieurs noms, donc l'identité doit voyager À CÔTÉ de
//     l'ancre et non dedans ;
//   · les RACINES D'ÉCRAN à nommer, et les endroits réels qu'elles font ;
//   · la forme en vigueur dans `src/` : combien d'ancres cuites, combien au
//     schéma K16. Un chiffre écrit en dur dans un générateur ment au premier
//     train suivant ; ceux-ci se remesurent à chaque passage.
//
//  Le fichier rendu est un ARTEFACT : il naît à la pose, il se régénère, il ne
//  se corrige pas à la main. La source, ce sont les trois tables.
// ============================================================
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { basename, join } from "node:path";
import { RACINE } from "./geste-schema.mjs";

const DOSSIER = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
export const LOTS = Object.freeze(["K7", "KONTROLLE", "V3"]);
export const tabellenDatei = (lot) => join(DOSSIER, `ANKER-LECTEUR-${lot}-TABLE.json`);
export const ZIEL = join(DOSSIER, "ANKER-APP-A-POSER.md");
/** Le monolithe définit plus de cent composants : « le fichier porte le nom du
 *  composant » n'y est pas la marque d'un module, c'est une coïncidence. */
export const MONOLITH = "src/legacy/App.jsx";

// ------------------------------------------------------------
//  L'UNION DES TROIS TABLES.
// ------------------------------------------------------------
/**
 * @param {{lot:string, T:object}[]} tabellen
 * @returns {{poses:object[], lignes:number, noms:number, mehrLots:number, streit:object[]}}
 */
export function vereinen(tabellen) {
  const par = new Map();                    // nom -> [{lot, z}]
  let lignes = 0;
  for (const { lot, T } of tabellen) {
    for (const z of T.zeilen || []) {
      lignes += 1;
      if (!par.has(z.nom)) par.set(z.nom, []);
      par.get(z.nom).push({ lot, z });
    }
  }
  const poses = [];
  const streit = [];
  let mehrLots = 0;
  for (const [nom, vs] of par) {
    if (vs.length > 1) mehrLots += 1;
    const props = new Set(vs.map((v) => v.z.proposition));
    // DEUX VERDICTS POUR UN NOM : on ne tranche pas ici. L'extraction le porte
    // en propre, parce que c'est une question pour la coordination et non une
    // ligne de plus dans un tableau de poses.
    if (props.size > 1) streit.push({ nom, verdicts: vs.map((v) => ({ lot: v.lot, proposition: v.z.proposition, n: v.z.n })) });
    const p = vs.filter((v) => v.z.proposition === "ancre-a-poser");
    if (!p.length) continue;
    const lieux = new Set(p.map((v) => `${v.z.poser.datei}#${v.z.poser.komponente}`));
    poses.push({
      nom,
      n: p.reduce((s, v) => s + v.z.n, 0),
      // CE QUE LE DREHBUCH DÉCLARE LUI-MÊME SANS ÉCRAN NE SE POSE PAS, ET NE SE
      //  SOUSTRAIT PAS EN SILENCE NON PLUS. `objekt` est cité 265 fois et n'en
      //  a que 30 sur un vrai chemin ; une fenêtre qui lirait 265 travaillerait
      //  sur un compte que le retrait de K4 va vider. Les deux chiffres sont
      //  donc portés ensemble, jamais l'un à la place de l'autre : la
      //  différence peut aussi venir d'un écran qui ne se résout pas, et c'est
      //  au lecteur de le voir, pas au générateur de le décider.
      reel: p.reduce((s, v) => s + (typeof v.z.surEcranReel === "number" ? v.z.surEcranReel : v.z.n), 0),
      lots: p.map((v) => v.lot),
      poser: p[0].z.poser,
      // Les tables sont indépendantes : si deux lots ne nomment pas le même
      // endroit pour le même nom, l'extraction ne peut pas le cacher.
      lieuxUneinig: lieux.size > 1 ? [...lieux] : null,
      nomDejaFixeParLApp: p.map((v) => v.z.nomDejaFixeParLApp).find(Boolean) || null,
      vocabulaire: p[0].z.vocabulaire || null,
      racine: /ÉLÉMENT RACINE|ELEMENT RACINE/i.test(p[0].z.poser.quoi || ""),
    });
  }
  poses.sort((a, b) => b.n - a.n || a.nom.localeCompare(b.nom));
  return { poses, lignes, noms: par.size, mehrLots, streit };
}

// ------------------------------------------------------------
//  LA SOURCE, LUE UNE FOIS.
// ------------------------------------------------------------
/** Les fichiers de `src/` hors bancs, en Map(chemin relatif -> texte). */
/** PAIE (RACCORD 1219) : reconnue par son NOM avant toute lecture, jamais ouverte (copie /i de PAIE_NAME, d2-alt-spuren). */
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;
export function quellenBaum(wurzel = join(RACINE, "src")) {
  const baum = new Map();
  const gehe = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules" && !/lohn/i.test(e.name)) gehe(p); continue; }   // R6 : un dossier de paie n'est jamais listé (nom testé AVANT le listage) ; les fichiers étaient déjà exclus par le nom
      if (!/\.(jsx|js)$/.test(e.name)) continue;
      const rel = p.slice(RACINE.length + 1).split("\\").join("/");
      if (PAIE_NAME.test(rel) || /lohn/i.test(rel)) continue;
      baum.set(p.slice(RACINE.length + 1).split("\\").join("/"), readFileSync(p, "utf8"));
    }
  };
  if (existsSync(wurzel)) gehe(wurzel);
  return baum;
}

/** La balise ouvrante `<Komp …>` à partir d'une position, accolades comptées. */
function offeneMarke(text, i) {
  let tiefe = 0;
  for (let j = i; j < text.length; j += 1) {
    const c = text[j];
    if (c === "{") tiefe += 1;
    else if (c === "}") tiefe -= 1;
    else if (c === ">" && tiefe === 0) return text.slice(i, j + 1);
  }
  return text.slice(i);
}

/** L'IDENTITÉ CUITE DANS LA PRISE : `testId={"x-" + t.id}`, la forme que K16 écarte. */
const RE_GEBACKEN = /(?:data-)?(?:testId|testid|anker)\s*=\s*\{[^}]*(?:\+|`)/;

/**
 * Les endroits où un composant est RENDU, hors de son propre fichier.
 * @returns {{ort:string, gebacken:boolean}[]}
 */
export function aufrufe(baum, komp, ausser = null) {
  if (!/^[A-Z][A-Za-z0-9_]*$/.test(komp)) return [];
  const re = new RegExp(`<${komp}(?=[\\s/>])`, "g");
  const out = [];
  for (const [datei, text] of baum) {
    if (datei === ausser) continue;
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(text))) {
      const zeile = text.slice(0, m.index).split("\n").length;
      out.push({ ort: `${datei}:${zeile}`, gebacken: RE_GEBACKEN.test(offeneMarke(text, m.index)) });
    }
  }
  out.sort((a, b) => a.ort.localeCompare(b.ort));
  return out;
}

// ------------------------------------------------------------
//  CE QUE L'EXTRACTION MET EN TÊTE.
// ------------------------------------------------------------
/** Les endroits de pose, un par (fichier, composant), avec leurs noms. */
export function lieure(poses) {
  const par = new Map();
  for (const p of poses) {
    const k = `${p.poser.datei}#${p.poser.komponente}`;
    if (!par.has(k)) par.set(k, { datei: p.poser.datei, komponente: p.poser.komponente, poses: [] });
    par.get(k).poses.push(p);
  }
  for (const L of par.values()) L.n = L.poses.reduce((s, p) => s + p.n, 0);
  return par;
}

// ------------------------------------------------------------
//  LES TROIS PAQUETS DISJOINTS, POUR ANC1, ANC2, ANC3.
// ------------------------------------------------------------
/** Les quatre fichiers que la coordination met en tête d'ANC1 (décision du
 *  14.10) : les deux composants PARTAGÉS (`RueckwegKnopf` est une REPRISE —
 *  sortir l'identité cuite — `RevisionKnopf` une pose neuve), puis les deux
 *  portes de Bericht dont le `data-id` se lève sur la rangée, décision ②
 *  (`TeamleiterBereich.jsx:307`, `GfCockpit.jsx:909`). L'ordre est l'ordre
 *  d'ouverture, pas un tri. */
export const ANC1_EN_TETE = Object.freeze([
  "src/modules/verwaltung/components/RueckwegKnopf.jsx",
  "src/modules/kraftstoff/components/RevisionKnopf.jsx",
  "src/modules/koordination/components/TeamleiterBereich.jsx",
  "src/modules/koordination/components/GfCockpit.jsx",
]);

/**
 * LES 53 FICHIERS EN TROIS PAQUETS DISJOINTS. Jamais deux lots sur le même
 * fichier (§3 du lancement) : le fichier entier est l'unité qui se distribue,
 * pas l'endroit ni la citation. CE QUI S'ÉQUILIBRE, et pourquoi ce n'est pas
 * la citation : `VerlaufView.jsx` est UN SEUL endroit pour 537 citations de
 * Drehbuch, quand `App.jsx` en porte 30 pour 965 — la citation mesure le
 * Drehbuch, pas l'effort de pose. Le poids qui s'équilibre est donc le nombre
 * D'ENDROITS (une ligne de JSX par composant à toucher), et c'est lui qui
 * sort à 36 / 36 / 36 sur l'état mesuré ici, pas le nombre de fichiers (le
 * monolithe à lui seul en porte 30 sur 108) ni les citations.
 * ANC1 commence par `ANC1_EN_TETE`, dans cet ordre fixe ; le reste se range
 * par un GLOUTON déterministe — le fichier qui pèse le plus d'abord, toujours
 * au paquet le plus léger (endroits puis citations, puis le nom pour trancher
 * à égalité) — qui n'est pas un optimum exact mais rejoue le même résultat à
 * chaque passage sur la même entrée, ce qu'exige une liste que trois fenêtres
 * lisent en même temps.
 * @param {object[]} poses
 * @returns {{nom:string, fichiers:object[], endroits:number, citations:number, noms:number}[]}
 */
export function paquets(poses) {
  const parFichier = new Map();
  for (const L of lieure(poses).values()) {
    if (!parFichier.has(L.datei)) parFichier.set(L.datei, { datei: L.datei, endroits: 0, citations: 0, poses: [] });
    const f = parFichier.get(L.datei);
    f.endroits += 1;
    f.citations += L.n;
    f.poses.push(...L.poses);
  }
  const P = ["ANC1", "ANC2", "ANC3"].map((nom) => ({ nom, fichiers: [], endroits: 0, citations: 0 }));
  const pris = new Set();
  for (const d of ANC1_EN_TETE) {
    const f = parFichier.get(d);
    if (!f) continue;                       // absent de cette extraction : rien à y mettre
    P[0].fichiers.push(f); P[0].endroits += f.endroits; P[0].citations += f.citations;
    pris.add(d);
  }
  const reste = [...parFichier.values()]
    .filter((f) => !pris.has(f.datei))
    .sort((a, b) => b.endroits - a.endroits || b.citations - a.citations || a.datei.localeCompare(b.datei));
  for (const f of reste) {
    let p = P[0];
    for (const x of P) if (x.endroits < p.endroits || (x.endroits === p.endroits && x.citations < p.citations)) p = x;
    p.fichiers.push(f); p.endroits += f.endroits; p.citations += f.citations;
  }
  for (const p of P) p.noms = p.fichiers.reduce((s, f) => s + f.poses.length, 0);
  return P;
}

/**
 * LES COMPOSANTS PARTAGÉS. Un composant qui a son propre fichier et qui est
 * rendu depuis au moins deux endroits : la pose y est UNE SEULE LIGNE pour
 * tous ses appels, donc l'ancre doit être stable et l'identité voyager à côté.
 * Le monolithe est écarté — voir MONOLITH.
 */
export function geteilte(poses, baum) {
  const out = [];
  for (const L of lieure(poses).values()) {
    if (L.datei === MONOLITH) continue;
    if (basename(L.datei) !== `${L.komponente}.jsx`) continue;
    const a = aufrufe(baum, L.komponente, L.datei);
    if (a.length < 2) continue;
    out.push({ ...L, appels: a, gebacken: a.filter((x) => x.gebacken).length });
  }
  out.sort((a, b) => b.appels.length - a.appels.length || a.komponente.localeCompare(b.komponente));
  return out;
}

/** LA FORME EN VIGUEUR dans `src/`, mesurée ligne à ligne. */
export function formMessung(baum) {
  let literal = 0, gebackenAnker = 0, gebackenTestid = 0, k16 = 0;
  const cuit = (zeile, attr) => {
    const i = zeile.indexOf(`${attr}={`);
    if (i < 0) return false;
    const j = zeile.indexOf("}", i);
    const inner = zeile.slice(i + attr.length + 2, j < 0 ? undefined : j);
    return /\+|`/.test(inner);
  };
  for (const text of baum.values()) {
    for (const zeile of text.split("\n")) {
      if (zeile.includes('data-anker="')) {
        literal += 1;
        if (/data-anker="[^"]*"/.test(zeile) && zeile.includes("data-id=")) k16 += 1;
      }
      if (cuit(zeile, "data-anker")) gebackenAnker += 1;
      if (cuit(zeile, "data-testid")) gebackenTestid += 1;
    }
  }
  return { literal, gebackenAnker, gebackenTestid, k16 };
}

// ------------------------------------------------------------
//  LE MARKDOWN.
// ------------------------------------------------------------
const nz = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export function extraktion(tabellen, baum) {
  const U = vereinen(tabellen);
  const lieux = lieure(U.poses);
  const part = geteilte(U.poses, baum);
  const form = formMessung(baum);
  const racines = U.poses.filter((p) => p.racine);
  const racineLieux = new Set(racines.map((p) => `${p.poser.datei}#${p.poser.komponente}`));
  const fixes = U.poses.filter((p) => p.nomDejaFixeParLApp);
  const geteiltLieux = new Set(part.map((g) => `${g.datei}#${g.komponente}`));
  const citations = U.poses.reduce((s, p) => s + p.n, 0);
  const reelles = U.poses.reduce((s, p) => s + p.reel, 0);
  /** Le compte d'une pose : ses citations, et la part réelle quand elle diffère. */
  const cit = (p) => (p.reel < p.n ? `${p.n} (dont **${p.reel}** sur écran)` : String(p.n));
  const dateien = new Set(U.poses.map((p) => p.poser.datei));
  const L = [];

  L.push("# LAUF 4 · LES ANCRES D’APP À POSER — LES TROIS LOTS, GROUPÉES PAR FICHIER SOURCE", "");
  L.push("**Ce fichier est une EXTRACTION, pas une source.** Il est engendré depuis les trois tables");
  L.push("vérifiées par `node scripts/v10/lauf4/leser-anker-poser.mjs`. Il remplace");
  L.push("`ANKER-APP-A-POSER-K7.md`, qui ne couvrait qu’un lot sur trois.", "");
  L.push("| table | tête de la mesure | noms | citations |", "|---|---|---|---|");
  for (const { lot, T } of tabellen) {
    L.push(`| \`ANKER-LECTEUR-${lot}\` (${(T.lots || []).join(" + ")}) | \`${String(T.tete).slice(0, 9)}\` | ${nz(T.noms)} | ${nz(T.citations)} |`);
  }
  L.push("");
  L.push("Verdict : `node scripts/v10/lauf4/leser-anker.mjs --pruefen` (puis `--lots kontrolle`, `--lots v3`),");
  L.push("**au code de sortie nu**.", "");
  L.push("**C’est une LISTE DE PROPOSITIONS À SIGNER.** Rien n’est posé : ni dans `src/`, ni dans le");
  L.push("Drehbuch, ni dans `kontrollen.mjs`.", "");

  // ---- LA FORME, EN TÊTE : c'est elle qui décide de la valeur de chaque pose.
  L.push("## La forme d’une ancre neuve (schéma K16)", "");
  L.push("`data-anker` reste **STABLE**, et l’identité voyage **À CÔTÉ** :", "");
  L.push("```jsx");
  L.push('<li data-anker="antrag" data-id={a.id}>      {/* oui */}');
  L.push('<li data-anker={"antrag." + a.id}>           {/* non */}');
  L.push("```", "");
  L.push("Une ancre cuite change de valeur à chaque donnée : aucun lecteur ne peut l’écrire d’avance, et");
  L.push("le relevé ne peut en nommer que le préfixe. L’identité dans un attribut voisin se vise avec");
  L.push("l’ancre (`[data-anker=\"antrag\"][data-id=\"…\"]`), ce que `selektorVon` accepte déjà.", "");
  L.push("**L’existant gagne là où il est, il ne s’étend pas.** Mesuré sur `src/` hors bancs, à la tête ci-dessus :", "");
  L.push("| forme | lignes |", "|---|---|");
  L.push(`| \`data-anker="…"\` littéral | ${nz(form.literal)} |`);
  L.push(`| dont au schéma K16 (\`data-id\` à côté) | ${nz(form.k16)} |`);
  L.push(`| \`data-anker={… + …}\` **cuite** | ${nz(form.gebackenAnker)} |`);
  L.push(`| \`data-testid={… + …}\` **cuite** | ${nz(form.gebackenTestid)} |`);
  L.push("");
  L.push("La forme cuite existe donc déjà — `SonstigeAntraegeBereich.jsx:164` en est l’exemple cité par la");
  L.push("coordination. Elle n’est pas à défaire dans cette fenêtre ; elle n’est pas non plus à recopier");
  L.push("dans une pose neuve.", "");

  // ---- LE COMPTE.
  L.push("## Le compte", "");
  L.push("| | |", "|---|---|");
  L.push(`| lignes dans les trois tables | ${nz(U.lignes)} |`);
  L.push(`| noms distincts | ${nz(U.noms)} |`);
  L.push(`| dont cités dans plus d’un lot | ${nz(U.mehrLots)} |`);
  L.push(`| **ancres d’app à poser** | **${nz(U.poses.length)} noms, ${nz(citations)} citations** |`);
  if (reelles < citations) L.push(`| dont sur un écran que le Drehbuch ne déclare pas sans écran | **${nz(reelles)}** |`);
  L.push(`| sur | ${nz(dateien.size)} fichiers, **${nz(lieux.size)} endroits** |`);
  L.push("");
  L.push(`Un nom cité dans deux lots est **une seule pose**. Les ${nz(U.poses.length)} noms à poser ne font que`);
  L.push(`**${nz(lieux.size)} endroits** : c’est le volume réel de la fenêtre, pas le nombre de lignes.`, "");

  // ---- `hoch474-*` : UN AVERTISSEMENT, PAS UNE POSE À PART. Mesuré par CET
  //  (15.10) et confirmé ici : ce préfixe ne nomme JAMAIS un attribut du DOM
  //  — 3 occurrences dans `src/` hors bancs, LES TROIS en commentaire (deux
  //  écrivent le mot « recette ») ; 77 fois comme `"id"` dans
  //  `src/diagnose/*.json` ; zéro `data-anker=`/`data-testid=`. C'est l'ID
  //  d'une RECETTE de l'écran P5 (`register-schirme-p5.mjs`), jamais une
  //  ancre à chercher dans le code : chaque nom de cette famille, dans ce
  //  document, partage DÉJÀ la pose de l'écran qu'il vise (① ou ②
  //  ci-dessous) — chercher « hoch474-X » comme attribut serait chercher ce
  //  qui n'existe nulle part par construction.
  const hochN = U.poses.filter((p) => p.nom.startsWith("hoch474-")).length;
  if (hochN) {
    L.push(`## \`hoch474-*\` n’est pas une ancre : c’est l’id d’une recette (${hochN} nom(s) dans ce tas)`, "");
    L.push("Mesuré (CET, 15.10) : **3** occurrences dans `src/` hors bancs, **les trois en commentaire**");
    L.push("(deux écrivent le mot « recette ») ; **77** fois comme `\"id\"` dans `src/diagnose/*.json` ;");
    L.push("**zéro** `data-anker=`/`data-testid=`. C’est l’ID d’une **recette** de l’écran P5");
    L.push("(`scripts/v10/register-schirme-p5.mjs`), pas un attribut du DOM — ne le cherchez pas comme tel.");
    L.push("Chaque nom `hoch474-*` de ce document **partage déjà** la pose de l’écran qu’il vise (sa ligne");
    L.push("dans ① ou ② ci-dessous le dit), jamais une pose à lui tout seul.", "");
  }

  // ---- LES DÉSACCORDS : ils passent avant les poses, parce qu'ils se tranchent ailleurs.
  if (U.streit.length) {
    L.push(`## À trancher d’abord : ${U.streit.length} nom(s) à **deux verdicts**`, "");
    L.push("Le même nom est jugé différemment selon le lot où il est lu. Ce n’est pas une faute de table :");
    L.push("c’est que la question se pose **par citation** et non par nom. Rien n’est tranché ici.", "");
    L.push("| nom | verdicts |", "|---|---|");
    for (const s of U.streit) L.push(`| \`${s.nom}\` | ${s.verdicts.map((v) => `${v.lot} : **${v.proposition}** (${v.n} cit.)`).join(" · ")} |`);
    L.push("");
  }
  const uneinig = U.poses.filter((p) => p.lieuxUneinig);
  if (uneinig.length) {
    L.push(`## Et ${uneinig.length} nom(s) dont deux lots ne nomment pas le même endroit`, "");
    L.push("| nom | endroits |", "|---|---|");
    for (const p of uneinig) L.push(`| \`${p.nom}\` | ${p.lieuxUneinig.map((x) => `\`${x}\``).join(" · ")} |`);
    L.push("");
  }

  // ---- LES NOMS QUE L'APP FIXE ELLE-MÊME.
  if (fixes.length) {
    L.push(`## Les ${fixes.length} dont **l’app a déjà fixé le nom**`, "");
    L.push("Pour celles-ci il n’y a rien à choisir : un registre de navigation porte le nom en clair et");
    L.push("**aucun composant ne le rend**. L’escalade ouvre la vue et ne trouve pas son ancre.", "");
    L.push("| nom (fixé par l’app) | cit. | où l’app le nomme | écran cible | fichier de pose |", "|---|---|---|---|---|");
    for (const p of fixes) L.push(`| \`${p.nom}\` | ${p.n} | ${p.nomDejaFixeParLApp.registres.map((r) => `\`${r}\``).join("<br>")} | \`${p.nomDejaFixeParLApp.ziel}\` | \`${p.poser.datei}\` |`);
    L.push("");
  } else {
    L.push("## Les noms que l’app fixait et ne rendait pas : POSÉS", "");
    L.push("Il n’en reste aucun. Les dix que `ENTSCHEIDUNG_ANKER` (`src/lib/entscheidungen.js:876-888`) et");
    L.push("`REF_TABELLEN` (`src/modules/todo/aufgabe.js:102-120`) nommaient sans qu’aucun composant les");
    L.push("rende sont posés dans `src/` par la fenêtre « Ancres d’app ».", "");
  }

  // ---- ① LES COMPOSANTS PARTAGÉS.
  const gN = part.reduce((s, g) => s + g.poses.length, 0);
  L.push(`## ① D’abord : les ${part.length} composants **partagés** — ${part.length} poses pour ${gN} noms`, "");
  L.push("Un composant qui a son propre fichier et qui est rendu depuis plusieurs endroits : **la pose y est");
  L.push("une seule ligne**, et c’est précisément là que l’identité doit voyager à côté de l’ancre, sinon la");
  L.push("même prise désigne tous ses appels à la fois. Les appels sont comptés dans `src/` hors bancs.", "");
  L.push("| composant | appels | dont **identité cuite** dans la prise | noms couverts | citations |", "|---|---|---|---|---|");
  for (const g of part) {
    L.push(`| \`${g.datei}\` | ${g.appels.length} | ${g.gebacken} | ${g.poses.length} | ${nz(g.n)} |`);
  }
  L.push("");
  for (const g of part) {
    L.push(`### \`${g.komponente}\` — ${g.appels.length} appel(s), ${g.poses.length} nom(s), ${nz(g.n)} citation(s)`, "");
    if (g.gebacken) {
      L.push(`**${g.gebacken} de ses ${g.appels.length} appels cuisent déjà l’identité dans la prise.** C’est la forme que`);
      L.push("le schéma K16 écarte : la pose consiste à sortir l’identité de l’ancre, pas à en ajouter une seconde.", "");
    }
    L.push("| nom cité | cit. | lots |", "|---|---|---|");
    for (const p of [...g.poses].sort((a, b) => b.n - a.n || a.nom.localeCompare(b.nom))) {
      L.push(`| \`${p.nom}\` | ${cit(p)} | ${p.lots.join(", ")} |`);
    }
    L.push("", "Appels :", "");
    for (const a of g.appels) L.push(`- \`${a.ort}\`${a.gebacken ? " — **identité cuite dans la prise**" : ""}`);
    L.push("", `Ce qu’il faut pouvoir lire : ${g.poses[0].poser.quoi}`, "");
  }

  // ---- ② LES RACINES D'ÉCRAN.
  L.push(`## ② Ensuite : les ${racines.length} **racines d’écran** à nommer — ${racineLieux.size} poses`, "");
  L.push("Ces noms n’affirment pas qu’un élément est là : ils affirment que **l’écran est affiché**. La");
  L.push("surface est donc l’élément racine de l’écran, portant le nom de la vue lui-même");
  L.push("(`data-anker=\"plan\"`), comme `BilanzSchirm.jsx:39` et les 16 écrans P5 le font déjà. Désigner à la");
  L.push("place une ancre quelconque de l’écran serait un **faux couvert** — la faute de `note_navg` au LAUF 3.", "");
  L.push(`Les ${racines.length} noms ne font que **${racineLieux.size} poses** : plusieurs recettes visent le même écran.`, "");
  L.push("| fichier · composant | noms | citations | noms cités |", "|---|---|---|---|");
  const racParLieu = new Map();
  for (const p of racines) {
    const k = `${p.poser.datei}#${p.poser.komponente}`;
    if (!racParLieu.has(k)) racParLieu.set(k, []);
    racParLieu.get(k).push(p);
  }
  for (const [k, ps] of [...racParLieu].sort((a, b) => b[1].reduce((s, p) => s + p.n, 0) - a[1].reduce((s, p) => s + p.n, 0) || a[0].localeCompare(b[0]))) {
    const [datei, komp] = k.split("#");
    const noms = [...ps].sort((a, b) => b.n - a.n || a.nom.localeCompare(b.nom));
    L.push(`| \`${datei}\` · ${komp} | ${ps.length} | ${nz(ps.reduce((s, p) => s + p.n, 0))} | ${noms.map((p) => `\`${p.nom}\` (${p.n})`).join("<br>")} |`);
  }
  L.push("");

  // ---- ③ TOUT LE RESTE, PAR FICHIER.
  L.push("## ③ Puis : toutes les poses, par fichier source", "");
  L.push("La liste est **complète** : les poses déjà vues en ① et ② y reparaissent, marquées, pour qu’un");
  L.push("fichier ouvert une fois le soit pour tout ce qu’il porte.", "");
  const parDatei = new Map();
  for (const p of U.poses) {
    if (!parDatei.has(p.poser.datei)) parDatei.set(p.poser.datei, []);
    parDatei.get(p.poser.datei).push(p);
  }
  const somme = (ps) => ps.reduce((s, p) => s + p.n, 0);
  for (const [f, ps] of [...parDatei].sort((a, b) => somme(b[1]) - somme(a[1]) || a[0].localeCompare(b[0]))) {
    L.push(`### \`${f}\` — ${ps.length} ancre(s), ${nz(somme(ps))} citation(s)`, "");
    L.push("| nom cité | cit. | lots | composant / endroit | ce qu’il faut pouvoir lire |", "|---|---|---|---|---|");
    for (const p of [...ps].sort((a, b) => b.n - a.n || a.nom.localeCompare(b.nom))) {
      const k = `${p.poser.datei}#${p.poser.komponente}`;
      // ① est une propriété de L'ENDROIT (le composant est partagé), ② une
      // propriété de LA LIGNE (ce nom-ci dit que l'écran est affiché). Les deux
      // peuvent valoir ensemble, et alors les deux se lisent.
      const marque = `${geteiltLieux.has(k) ? " ①" : ""}${p.racine ? " ②" : ""}`;
      const ort = p.poser.komponente + (p.poser.von ? ` (${p.poser.von}${p.poser.bis ? `-${p.poser.bis}` : "+"})` : "");
      L.push(`| \`${p.nom}\`${marque} | ${cit(p)} | ${p.lots.join(", ")} | ${ort} | ${p.poser.quoi} |`);
    }
    L.push("");
  }

  // ---- ④ LES TROIS PAQUETS DISJOINTS, POUR ANC1, ANC2, ANC3.
  const P = paquets(U.poses);
  L.push("## ④ Les trois paquets, DISJOINTS — pour ANC1, ANC2, ANC3", "");
  L.push("**Un fichier entier dans un seul paquet, jamais deux lots sur le même fichier** (§3 du");
  L.push("lancement). Ce qui s'équilibre entre les trois est le nombre **D'ENDROITS**, pas les");
  L.push("citations : `VerlaufView.jsx` est un seul endroit pour 537 citations de Drehbuch, et le");
  L.push("monolithe en porte 30 à lui seul sur un total qui en fait 108 — compter en citations aurait");
  L.push("chargé un paquet sans raison de pose. ANC1 s'ouvre par les deux composants partagés");
  L.push("(`RueckwegKnopf`, une **reprise** — sortir l'identité cuite — et `RevisionKnopf`, une pose");
  L.push("neuve) puis par les deux portes de Bericht dont le `data-id` se lève sur la rangée, décision");
  L.push("② du 14.10 (`TeamleiterBereich.jsx:307`, `GfCockpit.jsx:909`). Le reste se range par un");
  L.push("glouton déterministe : le fichier le plus lourd d'abord, toujours au paquet le plus léger.", "");
  L.push("| paquet | fichiers | endroits | noms | citations |", "|---|---|---|---|---|");
  for (const p of P) L.push(`| **${p.nom}** | ${p.fichiers.length} | ${p.endroits} | ${p.noms} | ${nz(p.citations)} |`);
  L.push("");
  for (const p of P) {
    L.push(`### ${p.nom} — ${p.fichiers.length} fichier(s), ${p.endroits} endroit(s), ${nz(p.citations)} citation(s)`, "");
    L.push("Le détail de chaque fichier (noms cités, composant, ce qu'il faut pouvoir lire) est à la");
    L.push("section ③ ci-dessus.", "");
    L.push("| fichier | endroits | citations |", "|---|---|---|");
    for (const f of p.fichiers) L.push(`| \`${f.datei}\` | ${f.endroits} | ${nz(f.citations)} |`);
    L.push("");
  }

  return {
    markdown: `${L.join("\n")}\n`,
    poses: U.poses.length, lignes: U.lignes, noms: U.noms, citations, reelles,
    dateien: dateien.size, lieux: lieux.size,
    geteilte: part.length, racines: racines.length, racineLieux: racineLieux.size,
    paquets: P.map((p) => ({ nom: p.nom, fichiers: p.fichiers.length, endroits: p.endroits, noms: p.noms, citations: p.citations })),
    streit: U.streit.length, fixes: fixes.length, form,
  };
}

if (process.argv[1] && process.argv[1].endsWith("leser-anker-poser.mjs")) {
  const tabellen = [];
  for (const lot of LOTS) {
    const d = tabellenDatei(lot);
    if (!existsSync(d)) {
      console.error(`table absente : ${d} — jouer d'abord « node scripts/v10/lauf4/leser-anker.mjs --pruefen --tabelle --lots … »`);
      process.exit(1);
    }
    tabellen.push({ lot, T: JSON.parse(readFileSync(d, "utf8")) });
  }
  const r = extraktion(tabellen, quellenBaum());
  writeFileSync(ZIEL, r.markdown);
  console.log(`LAUF 4 · ancres d'app à poser (${LOTS.join("+")}) : ${r.lignes} lignes → ${r.noms} noms distincts → ${r.poses} poses, ${r.citations} citations, sur ${r.dateien} fichiers et ${r.lieux} endroits ; ${r.geteilte} composant(s) partagé(s), ${r.racines} racine(s) d'écran en ${r.racineLieux} poses, ${r.streit} nom(s) à deux verdicts → ${ZIEL}`);
  process.exit(0);
}
