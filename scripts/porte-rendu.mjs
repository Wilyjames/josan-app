#!/usr/bin/env node
// =============================================================================
//  LA PORTE D'UN RENDU — ZERO-ERREUR § 3 (écrite par la fenêtre PERF, train 40).
//
//  Jouée par ASM-40 et ASM-41-42 sur la branche d'un RENDU, AVANT la fusion.
//  Elle ne corrige rien et n'écrit rien dans le dépôt : elle dit PASSE ou REFUS,
//  et pourquoi. Code de sortie : 0 = PASSE, 1 = REFUS, 2 = la porte elle-même
//  n'a pas pu juger (argument manquant, outil absent) — jamais vert par défaut.
//
//  Usage :
//    node scripts/porte-rendu.mjs --base <ref> --couloir PERF [--item H4] \
//         [--bancs <chemin|motif> …] [--ohne-build] [--json <fichier>] \
//         [--registre <TRAIN-N.txt>] [--woerter <fichier>] \
//         [--ausnahme <chemin> … --wegen <raison>] [--e64-depuis <commit>]
//
//  Les huit contrôles de ZERO-ERREUR § 3 :
//    ① la base est bien un ANCÊTRE de la branche ;
//    ② les fichiers touchés sont dans le couloir du porteur ;
//    ③ aucun fichier à JETON, aucune migration, jamais echtzeitKarte.js ;
//    ④ le build passe ;
//    ⑤ les bancs de l'item ET de leurs importeurs sont verts, SOUS LE PIÈGE ;
//    ⑥ lint : aucune erreur NEUVE (comparé à la base) ;
//    ⑦ tout nouveau comportement a sa clé AUS, déclarée (docs/schalter + ETAT-CIBLE.json) ;
//    ⑧ grep : refus du propriétaire, secrets, identifiants de modèle, données de paie = 0 ;
//    ⑨ les MESSAGES de commit : ni ligne d'attribution, ni nom de modèle (E64) ;
//    ⑩ rien hors du train : une migration ou l'item absents du registre du train (E59).
//
//  CE QUE LA PORTE NE SAIT PAS FAIRE, et qu'elle DIT au lieu de le taire :
//   · les couloirs décrits en mots (FEHLER, les modales d'A11Y) : elle refuse de juger ;
//   · « nouveau comportement » est deviné sur le texte du diff (voir ⑦) : un
//     comportement neuf sans mot-clé d'interrupteur peut lui échapper. Elle le dit.
//   · « aucun nom de personne » : aucune liste de noms ne peut vivre dans le dépôt.
//     Elle cherche donc des FORMES (IBAN, e-mail, téléphone, Personalnummer, euros)
//     et, si on lui en donne un, le fichier de mots interdits --woerter (jamais
//     commité). Elle le dit aussi.
// =============================================================================
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const RACINE = process.cwd();
const ARG = process.argv.slice(2);
const opt = (n, d = null) => { const i = ARG.indexOf(n); return i >= 0 && ARG[i + 1] && !ARG[i + 1].startsWith("--") ? ARG[i + 1] : d; };
const flag = (n) => ARG.includes(n);
/** Toutes les valeurs d'un drapeau, y compris quand il est RÉPÉTÉ.
 *  Première version (14.11) : elle ne lisait que la PREMIÈRE occurrence
 *  (ARG.indexOf), donc « --ausnahme a --ausnahme b » perdait b en silence —
 *  trouvé par ASM-40 le jour même, sur deux exceptions dont une seule passait. */
const viele = (n) => {
  const a = [];
  for (let i = 0; i < ARG.length; i++) {
    if (ARG[i] !== n) continue;
    for (let j = i + 1; j < ARG.length && !ARG[j].startsWith("--"); j++) a.push(ARG[j]);
  }
  return a;
};

const BASE = opt("--base");
const COULOIR = opt("--couloir");
const ITEM = opt("--item", "(non nommé)");
const BANCS = viele("--bancs");
const WOERTER = opt("--woerter");
const REGISTRE = opt("--registre");
const AUSNAHMEN = viele("--ausnahme");
const WEGEN = opt("--wegen");
const E64_SEIT = opt("--e64-depuis");
const OHNE_BUILD = flag("--ohne-build");
const JSON_AUS = opt("--json");

if (!BASE || !COULOIR) {
  console.error("porte-rendu : il manque --base <ref> et/ou --couloir <NOM>. La porte ne juge pas sans eux.");
  process.exit(2);
}

const sh = (cmd, args, opts = {}) => execFileSync(cmd, args, { cwd: RACINE, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, ...opts });
const stumm = (cmd, args, opts = {}) => { try { return { ok: true, aus: sh(cmd, args, { stdio: ["ignore", "pipe", "pipe"], ...opts }) }; } catch (e) { return { ok: false, aus: `${e.stdout || ""}${e.stderr || ""}`, code: e.status }; } };

const befunde = [];
const sagen = (nr, name, stand, text, dazu = {}) => { befunde.push({ nr, name, stand, text, ...dazu }); process.stderr.write(`  … ${nr}. ${name} : ${stand}\n`); };
const REFUS = "REFUS", PASSE = "PASSE", UNKLAR = "NE SAIT PAS";

/** Écrit le rapport et sort. Appelée à la fin — et plus tôt si la branche n'est
 *  même pas posée sur la base : sans ancêtre commun, `git diff base...tête` n'a
 *  aucun sens (« no merge base ») et tout ce qui suit serait du bruit.
 *  Trouvé le 14.11 par le banc ⑤ de la porte elle-même : elle plantait au lieu
 *  de rendre son REFUS. */
function schluss(kopfText, dateienZahl) {
  const refusL = befunde.filter((b) => b.stand === REFUS);
  const unklarL = befunde.filter((b) => b.stand === UNKLAR);
  const breit = (s) => (s === PASSE ? "PASSE     " : s === REFUS ? "REFUS     " : "NE SAIT PAS");
  console.log(`\nPORTE DU RENDU — couloir ${COULOIR}, item ${ITEM}`);
  console.log(`${kopfText} · ${dateienZahl} fichier(s)\n`);
  for (const b of befunde) console.log(`  ${breit(b.stand)} ${b.nr}. ${b.name}\n   ${b.text}\n`);
  const v = refusL.length ? "REFUS" : unklarL.length ? "NE SAIT PAS" : "PASSE";
  console.log(`VERDICT : ${v}${refusL.length ? ` — ${refusL.length} refus` : ""}${unklarL.length ? ` — ${unklarL.length} point(s) que la porte ne sait pas juger (à quatre yeux)` : ""}`);
  if (JSON_AUS) writeFileSync(JSON_AUS, JSON.stringify({ couloir: COULOIR, item: ITEM, base: BASE_SHA, befunde, verdikt: v }, null, 1));
  process.exit(refusL.length ? 1 : unklarL.length ? 2 : 0);
}

// ---------------------------------------------------------------------------
// La carte des couloirs (copie du plan ; voir le fichier .json).
// ---------------------------------------------------------------------------
const kartePfad = path.join(RACINE, "scripts/porte-rendu.couloirs.json");
if (!existsSync(kartePfad)) { console.error(`porte-rendu : carte des couloirs absente (${kartePfad}).`); process.exit(2); }
const KARTE = JSON.parse(readFileSync(kartePfad, "utf8"));
const COUL = KARTE.couloirs[COULOIR];
if (!COUL) { console.error(`porte-rendu : couloir inconnu « ${COULOIR} ». Connus : ${Object.keys(KARTE.couloirs).join(", ")}`); process.exit(2); }

/** glob très simple : ** = n'importe quoi, * = n'importe quoi sauf « / ». */
const passt = (datei, muster) => {
  const re = new RegExp("^" + muster
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, "\u0000")
    .replace(/\*/g, "[^/]*")
    .replace(/\u0000/g, ".*") + "$");
  return re.test(datei);
};
const inZonen = (datei, zonen) => zonen.some((z) => passt(datei, z));

// ---------------------------------------------------------------------------
// ① la base est un ancêtre
// ---------------------------------------------------------------------------
const baseSha = stumm("git", ["rev-parse", BASE]);
if (!baseSha.ok) { console.error(`porte-rendu : base « ${BASE} » introuvable.`); process.exit(2); }
const BASE_SHA = baseSha.aus.trim();
const kopf = sh("git", ["rev-parse", "HEAD"]).trim();
const ahn = stumm("git", ["merge-base", "--is-ancestor", BASE_SHA, kopf]);
sagen(1, "la base est un ancêtre de la branche", ahn.ok ? PASSE : REFUS,
  ahn.ok ? `${BASE_SHA.slice(0, 10)} → ${kopf.slice(0, 10)}`
         : `${BASE_SHA.slice(0, 10)} n'est PAS un ancêtre de ${kopf.slice(0, 10)} : la branche n'est pas posée sur le candidat.`);
if (!ahn.ok) schluss(`${BASE_SHA.slice(0, 10)} ↮ ${kopf.slice(0, 10)}`, 0);   // rien d'autre n'est lisible : on rend le refus tout de suite

// ---------------------------------------------------------------------------
// ② et ③ les fichiers touchés
// ---------------------------------------------------------------------------
const roh = sh("git", ["diff", "--name-status", `${BASE_SHA}...${kopf}`]).trim();
const dateien = roh ? roh.split("\n").map((l) => { const [st, ...rest] = l.split("\t"); return { stand: st[0], datei: rest[rest.length - 1] }; }) : [];
const neu = new Set(dateien.filter((d) => d.stand === "A").map((d) => d.datei));

const jeton = dateien.filter((d) => inZonen(d.datei, KARTE.jeton)).map((d) => d.datei);
const nie = dateien.filter((d) => inZonen(d.datei, KARTE.jamais)).map((d) => d.datei);
const migr = dateien.filter((d) => inZonen(d.datei, KARTE.migrations)).map((d) => d.datei);
const migrOk = COUL.migrations_permises === true;
const verboten = [
  ...jeton.map((f) => `${f} (fichier à JETON)`),
  ...nie.map((f) => `${f} (n'entre JAMAIS dans un lot)`),
  ...(migrOk ? [] : migr.map((f) => `${f} (migration)`)),
];
sagen(3, "aucun fichier à jeton, aucune migration, jamais echtzeitKarte.js", verboten.length ? REFUS : PASSE,
  verboten.length ? verboten.join(" ; ") : `${dateien.length} fichier(s) touché(s), aucun interdit`);

// Les écarts tolérés pour TOUT couloir : un banc NEUF dans un dossier à lui, une
// fiche d'interrupteur NEUVE. Un banc qui EXISTE appartient à son auteur : la porte
// ne tranche pas, elle le signale (REFUS, à lever à quatre yeux).
const NEBEN = ["src/__tests__/**", "docs/schalter/**", "docs/**"];
// EN ESCALIER, « NEUF » ne suffit pas (défaut trouvé le 14.11 sur le t42 de PERF).
// Un train se bâtit sur le précédent du MÊME couloir : le banc et la fiche que ce
// couloir a créés au train d'avant existent donc déjà dans la base, et la porte
// refusait à leur auteur de les corriger. Avec `--gel <ref>` (le socle d'avant le
// programme) et les `marques` du couloir, un banc ou une fiche qui (1) n'existait
// PAS au gel et (2) porte la marque du couloir dans son chemin est traité comme
// NEUF, même modifié : c'est le couloir qui l'a écrit. Sans `--gel`, rien ne change
// — la porte reste stricte et le dit.
// v2 (relecture a2-droits du 14.11) : la v1 laissait passer ② dans TROIS cas, et
// chacun est bordé ici par un témoin.
//  ① un `--gel` introuvable rendait `imGel` toujours faux, donc TOUT banc marqué
//     passait. Un gel qu'on ne peut pas lire n'est pas un gel : la porte s'arrête
//     en code 2 (« je ne sais pas ») au lieu de juger sur du vide. Et il doit être
//     un ANCÊTRE de la base, sinon « né après le gel » ne veut rien dire.
//  ② un banc marqué, né après le gel puis SUPPRIMÉ, passait comme « modifié par
//     son auteur ». Retirer un banc n'est pas le corriger : seul `M` compte.
//  ③ « perf- » était cherché comme sous-chaîne, donc src/__tests__/m3-perf-lohn-1114/…
//     passait pour PERF. Une marque ne vaut qu'au DÉBUT d'un segment de chemin.
const GEL = opt("--gel");
const MARQUES = COUL.marques || [];
if (GEL) {
  let gelSha = null;
  try { gelSha = sh("git", ["rev-parse", "--verify", `${GEL}^{commit}`], { stdio: "pipe" }).trim(); }
  catch { console.error(`porte-rendu : --gel « ${GEL} » est introuvable dans ce dépôt. Un gel qu'on ne peut pas lire ne peut pas servir de référence : la porte ne juge pas.`); process.exit(2); }
  try { sh("git", ["merge-base", "--is-ancestor", gelSha, BASE], { stdio: "pipe" }); }
  catch { console.error(`porte-rendu : --gel « ${GEL} » (${gelSha.slice(0, 10)}) n'est PAS un ancêtre de la base ${BASE}. « Né après le gel » n'aurait alors aucun sens : la porte ne juge pas.`); process.exit(2); }
}
/** Une marque ne vaut qu'au début d'un segment : « perf- » prend perf-h6-1114/,
 *  pas m3-perf-lohn-1114/. */
const markePasst = (f, m) => new RegExp("(^|/)" + m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(f);
const imGel = (f) => { try { sh("git", ["cat-file", "-e", `${GEL}:${f}`], { stdio: "pipe" }); return true; } catch { return false; } };
/** Un banc/fiche MODIFIÉ (ni ajouté ni retiré), né APRÈS le gel et marqué par ce
 *  couloir : il est à lui. Une SUPPRESSION n'est pas une correction. */
const eigenesNeben = (f, stand) => !!GEL && stand === "M" && MARQUES.length > 0 && MARQUES.some((m) => markePasst(f, m)) && !imGel(f);
const draussen = [], fremd = [], erlaubt = [], eigen = [];
for (const { datei, stand } of dateien) {
  if (inZonen(datei, COUL.zones || [])) continue;
  // Une exception accordée par M4 (--ausnahme, avec sa raison) : elle n'est JAMAIS
  // tue, elle est écrite au rapport. Sans --wegen, elle ne compte pas.
  if (WEGEN && AUSNAHMEN.some((a) => datei === a || passt(datei, a))) { erlaubt.push(datei); continue; }
  if (inZonen(datei, KARTE.jeton) || inZonen(datei, KARTE.jamais) || (!migrOk && inZonen(datei, KARTE.migrations))) continue;  // déjà dit en ③
  if (inZonen(datei, NEBEN)) {
    if (stand === "A") continue;
    if (eigenesNeben(datei, stand)) { eigen.push(datei); continue; }
    fremd.push(`${datei} (modifié, pas créé${GEL ? `, et pas né après le gel sous une marque de ${COULOIR}` : " — donne --gel <ref> si c'est ce couloir qui l'a écrit"})`);
    continue;
  }
  draussen.push(datei);
}
if (COUL.prose) {
  sagen(2, "les fichiers touchés sont dans le couloir", UNKLAR,
    `le couloir « ${COULOIR} » est décrit en mots, pas en chemins : ${COUL.prose_quoi} La porte NE PEUT PAS juger ce point — à quatre yeux.`);
} else {
  // l'ordre compte : la remarque doit entrer AVANT que la liste des reproches soit faite
  if (AUSNAHMEN.length && !WEGEN) fremd.push("une --ausnahme a été donnée SANS --wegen : elle ne compte pas");
  const schlecht = [...draussen.map((f) => `${f} (hors couloir ${COULOIR})`), ...fremd];
  const ausText = erlaubt.length ? ` · EXCEPTION ACCORDÉE pour ${erlaubt.join(", ")} — raison donnée : « ${WEGEN} »` : "";
  const eigenText = eigen.length ? ` · banc(s)/fiche(s) de ce couloir, nés après le gel ${GEL} et modifiés par leur auteur : ${eigen.join(", ")}` : "";
  sagen(2, "les fichiers touchés sont dans le couloir", schlecht.length ? REFUS : PASSE,
    (schlecht.length ? schlecht.join(" ; ") : `tous dans ${COULOIR} (ou banc/fiche NEUFS)`) + ausText + eigenText);
}

// ---------------------------------------------------------------------------
// ④ le build
// ---------------------------------------------------------------------------
let gebaut = false;
if (OHNE_BUILD) {
  sagen(4, "le build passe", UNKLAR, "--ohne-build : le build N'A PAS été joué. Ce rendu n'est pas jugé vert.");
} else {
  const b = stumm("npm", ["run", "build"]);
  gebaut = b.ok;
  sagen(4, "le build passe", b.ok ? PASSE : REFUS, b.ok ? "npm run build : 0" : `npm run build a échoué :\n${b.aus.split("\n").slice(-25).join("\n")}`);
}
// Certains bancs EXIGENT un dist construit avant vitest et refusent de partir sans
// (src/__tests__/profils-1111/verw-c-sondes.rouge.test.js : « SONDES_DIST »). Le ④
// vient justement d'en construire un : la porte le DÉSIGNE, elle ne touche pas la
// garde du banc. Si le build n'a pas été joué, elle ne désigne rien — un dist
// d'hier ne vaut pas mieux que pas de dist. (Accordé par la coordination, 14.11.)
const DIST = path.join(RACINE, "dist");
const distDa = gebaut && existsSync(path.join(DIST, "index.html"));

// ---------------------------------------------------------------------------
// ⑤ les bancs de l'item ET de leurs importeurs, SOUS LE PIÈGE
// ---------------------------------------------------------------------------
const PIEGE = "scripts/profils-1111/lanceur-sur.sh";
/** Les bancs qui citent un des fichiers touchés, par son NOM COMPLET et à une
 *  place de chemin (après une apostrophe, un guillemet ou un « / »).
 *
 *  Première version (14.11, corrigée le jour même) : elle cherchait aussi le nom
 *  SANS extension, donc « main » pour src/main.jsx — et tout banc qui contient le
 *  mot « main » quelque part était pris. Mesuré sur la t41 de PERF : 1287 bancs au
 *  lieu de 28, c'est-à-dire presque toute la suite ; la porte ne rendait plus la
 *  main. Le nom complet, à une place de chemin, donne la bonne liste. */
function importeure(ziele) {
  const treffer = new Set();
  const muster = ziele.map((z) => new RegExp("[\"'`/]" + path.basename(z).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  if (!muster.length) return [];
  const gehen = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { gehen(p); continue; }
      if (!/\.test\.(js|jsx|mjs)$/.test(e.name)) continue;
      const t = readFileSync(p, "utf8");
      if (muster.some((m) => m.test(t))) treffer.add(path.relative(RACINE, p));
    }
  };
  const wurzel = path.join(RACINE, "src/__tests__");
  if (existsSync(wurzel)) gehen(wurzel);
  return [...treffer].sort();
}
const quellen = dateien.map((d) => d.datei).filter((f) => /^(src|scripts|public)\//.test(f) && !f.startsWith("src/__tests__/"));
const zuSpielen = [...new Set([...BANCS, ...dateien.filter((d) => /^src\/__tests__\//.test(d.datei)).map((d) => d.datei), ...importeure(quellen)])];
if (!zuSpielen.length) {
  sagen(5, "les bancs de l'item et de leurs importeurs sont verts, sous le piège", UNKLAR,
    "aucun banc trouvé pour ce rendu : donne-les avec --bancs. Un rendu sans banc n'est pas jugé vert.");
} else if (!existsSync(path.join(RACINE, PIEGE))) {
  sagen(5, "les bancs de l'item et de leurs importeurs sont verts, sous le piège", REFUS,
    `le lanceur-piège ${PIEGE} n'est pas dans cette branche (il vit sur origin/m2/piege-proxys-1112 @497c453ffc, item E52) : « 0 sortant » ne peut pas être tenu. ${zuSpielen.length} banc(s) à jouer : ${zuSpielen.slice(0, 12).join(" ")}${zuSpielen.length > 12 ? " …" : ""}`);
} else {
  process.stderr.write(`  … ⑤ ${zuSpielen.length} banc(s) sous le piège, cela peut prendre plusieurs minutes\n`);
  const r = stumm("env", ["-u", "CHROME_PATH", "-u", "VITE_SUPABASE_URL", "-u", "VITE_SUPABASE_ANON_KEY",
    PIEGE, "node", "node_modules/vitest/vitest.mjs", "run", ...zuSpielen, "--reporter=dot"],
    distDa ? { env: { ...process.env, SONDES_DIST: DIST } } : {});
  const zeile = (r.aus.match(/^\s*Tests\s+.*$/m) || [""])[0].trim();
  const distText = distDa ? " · dist préparé par la porte (SONDES_DIST)" : (OHNE_BUILD ? " · aucun dist désigné (--ohne-build)" : "");
  sagen(5, "les bancs de l'item et de leurs importeurs sont verts, sous le piège", r.ok ? PASSE : REFUS,
    `${zuSpielen.length} fichier(s) sous le piège${distText} — ${zeile || "aucun compte lu"}${r.ok ? "" : `\n${r.aus.split("\n").filter((l) => /FAIL|AssertionError|Error:/.test(l)).slice(0, 20).join("\n")}`}`,
    { bancs: zuSpielen });
}

// ---------------------------------------------------------------------------
// ⑥ lint : aucune erreur NEUVE
// ---------------------------------------------------------------------------
function lintZahl(ref) {
  const wo = ref ? sh("mktemp", ["-d"]).trim() : null;
  try {
    if (ref) sh("git", ["worktree", "add", "-q", "--detach", wo, ref]);
    const ziel = ref ? wo : RACINE;
    if (ref) sh("ln", ["-s", path.join(RACINE, "node_modules"), path.join(wo, "node_modules")]);
    const pruefen = (ref ? quellen.filter((f) => existsSync(path.join(wo, f))) : quellen).filter((f) => /\.(js|jsx|mjs)$/.test(f));
    if (!pruefen.length) return { n: 0, text: "aucun fichier js à lire" };
    const r = stumm("npx", ["eslint", "--format=json", ...pruefen], { cwd: ziel });
    const j = JSON.parse(r.aus.slice(r.aus.indexOf("[")));
    return { n: j.reduce((s, f) => s + f.errorCount, 0), text: j.filter((f) => f.errorCount).map((f) => `${path.relative(ziel, f.filePath)}: ${f.errorCount}`).join(", ") };
  } catch (e) { return { n: null, text: String(e.message).slice(0, 200) }; }
  finally { if (ref) { stumm("git", ["worktree", "remove", "--force", wo]); } }
}
const lintJetzt = lintZahl(null);
const lintBasis = lintZahl(BASE_SHA);
if (lintJetzt.n == null || lintBasis.n == null) {
  sagen(6, "lint : aucune erreur neuve", UNKLAR, `eslint n'a pas pu être lu (maintenant : ${lintJetzt.text} / base : ${lintBasis.text}).`);
} else {
  sagen(6, "lint : aucune erreur neuve", lintJetzt.n <= lintBasis.n ? PASSE : REFUS,
    `erreurs sur les fichiers touchés — base ${lintBasis.n}, branche ${lintJetzt.n}${lintJetzt.n ? ` (${lintJetzt.text})` : ""}`);
}

// ---------------------------------------------------------------------------
// ⑦ tout nouveau comportement a sa clé AUS, déclarée
// ---------------------------------------------------------------------------
// La porte et son banc portent des APPÂTS : des motifs interdits, et de fausses
// clés d'interrupteur (« perf:tout_neuf », et la vraie clé de H4 citée en exemple).
// Lus avec le reste, ils se dénonçaient eux-mêmes — ASM-40 l'a vu sur la t40 du
// 14.11 : ⑦ réclamait une fiche pour les appâts du banc. Ces deux fichiers sont
// donc écartés de ⑦ ET de ⑧, et la porte ÉCRIT combien de lignes elle a écartées.
const SELBST = ["scripts/porte-rendu.mjs", "src/__tests__/perf-porte-1114/porte-rendu.test.js"];
const selbstTeile = sh("git", ["diff", `${BASE_SHA}...${kopf}`, "--", ...SELBST])
  .split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++"));
const selbstSet = new Set(selbstTeile);
const diffText = sh("git", ["diff", `${BASE_SHA}...${kopf}`, "--", "src", "scripts", "public"]);
const zugefuegt = diffText.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++") && !selbstSet.has(l)).join("\n");
// Première version (14.11, corrigée le jour même) : elle prenait TOUTE chaîne en
// « a.b » ou « a:b » — donc node:fs, 127.0.0.1, state:msgs, registry.npmjs.org:443,
// cron.job_run_details… et réclamait une fiche d'interrupteur pour chacun. Une clé
// d'interrupteur ne se reconnaît pas à sa forme : elle se reconnaît à sa PLACE.
// Ne comptent donc que les chaînes posées sur un `*_SCHALTER = "…"` ou passées à
// schalterAn / perfSchalterAn / readFromKarte[…].
const schluessel = new Set();
const ORTE = [
  /_SCHALTER\s*=\s*["'`]([^"'`]+)["'`]/g,
  /\bschalterAn(?:Gemerkt)?\s*\(\s*["'`]([^"'`]+)["'`]/g,
  /\bperfSchalterAn\s*\(\s*["'`]([^"'`]+)["'`]/g,
  /\breadFromKarte\(\)\s*\[\s*["'`]([^"'`]+)["'`]/g,
  /read_from\[\s*["'`]([^"'`]+)["'`]/g,
];
for (const re of ORTE) for (const m of zugefuegt.matchAll(re)) schluessel.add(m[1]);
const schalterWort = /_SCHALTER\b|schalterAn\(|SchalterSetzen\(|read_from\[/.test(zugefuegt);
// Clé CLIENT ou clé SERVEUR (décision M4 du 14.11, 11:46Z) : ETAT-CIBLE.json tient
// les gardes SERVEUR, celles qu'une migration lit. Une clé lue seulement par l'app
// (read_from / schalterAn) n'a QUE sa fiche docs/schalter/<clé>.md. La porte range
// donc chaque clé neuve selon qu'elle apparaît, ou non, dans supabase/migrations.
function serverKey(k) {
  const r = stumm("git", ["grep", "-l", "--fixed-strings", k, kopf, "--", "supabase/migrations"]);
  return r.ok && r.aus.trim().length > 0;
}
const ETAT = path.join(RACINE, "docs/schalter/ETAT-CIBLE.json");
const etatText = existsSync(ETAT) ? readFileSync(ETAT, "utf8") : "";
const fichen = existsSync(path.join(RACINE, "docs/schalter")) ? readdirSync(path.join(RACINE, "docs/schalter")).filter((f) => f.endsWith(".md")) : [];
const fichenText = fichen.map((f) => readFileSync(path.join(RACINE, "docs/schalter", f), "utf8")).join("\n");
if (!schalterWort) {
  sagen(7, "tout nouveau comportement a sa clé AUS, déclarée", UNKLAR,
    "aucun mot d'interrupteur dans le diff (_SCHALTER, schalterAn, read_from[…]). Soit ce rendu n'apporte aucun comportement neuf, soit il en apporte un SANS interrupteur : la porte ne sait pas lequel — à quatre yeux.");
} else if (schluessel.size === 0) {
  // Diagnostic ⑦ (décision M4 du 14.11 17:42Z) : schalterWort est vrai dès qu'un MOT
  // d'interrupteur paraît, mais une clé ne se reconnaît qu'à sa PLACE (ORTE, plus haut).
  // Quand l'ensemble des clés est VIDE, il n'y a rien à reprocher : la porte rendait donc
  // PASSE — un vert muet, alors qu'elle n'avait rien lu. Mesure VERLAUF au 41 : 99 lectures
  // neuves sur 109 invisibles. Un vert muet est pire que pas de porte.
  const motsLignes = zugefuegt.split("\n")
    .filter((l) => /_SCHALTER\b|schalterAn\(|SchalterSetzen\(|read_from\[/.test(l))
    .map((l) => l.replace(/^\+/, "").trim())
    .slice(0, 3)
    .map((l) => (l.length > 120 ? `${l.slice(0, 117)}…` : l));
  sagen(7, "tout nouveau comportement a sa clé AUS, déclarée", UNKLAR,
    "un mot d'interrupteur paraît dans le diff, mais aucune clé n'a pu être lue. La porte ne "
    + "reconnaît une clé qu'à sa PLACE : posée sur un *_SCHALTER, ou passée en clair à "
    + "schalterAn / perfSchalterAn / readFromKarte() / read_from. Le cas courant est une clé "
    + "passée par une VARIABLE ou construite — la porte ne peut alors pas dire si elle est "
    + "déclarée, ni laquelle c'est. À quatre yeux : citer la clé en clair (dans la fiche, ou "
    + `dans le rendu). Ligne(s) en cause : ${motsLignes.join(" | ") || "(aucune ligne isolée)"}`);
} else {
  const kandidaten = [...schluessel];
  const fehlt = [], gut = [];
  for (const k of kandidaten) {
    const server = serverKey(k);
    const ohneFiche = !fichenText.includes(k);
    const ohneEtat = server && !etatText.includes(k);
    if (ohneFiche || ohneEtat) {
      fehlt.push(`${k} (clé ${server ? "SERVEUR" : "client"}) → ${ohneFiche ? "absente de docs/schalter/ " : ""}${ohneEtat ? "absente d'ETAT-CIBLE.json" : ""}`.trim());
    } else gut.push(`${k} (${server ? "serveur : fiche + ETAT-CIBLE" : "client : fiche seule"})`);
  }
  sagen(7, "tout nouveau comportement a sa clé AUS, déclarée", fehlt.length ? REFUS : PASSE,
    fehlt.length ? fehlt.join(" ; ") : `clé(s) déclarée(s) : ${gut.join(", ") || "(aucune clé neuve)"}`);
}

// ---------------------------------------------------------------------------
// ⑧ grep : refus du propriétaire, secrets, identifiants de modèle, données de paie
// ---------------------------------------------------------------------------
const REFUS_PROP = [
  { nom: "migration 030100", re: /\b030100\b/ },
  { nom: "T45", re: /\bT45\b/ },
  { nom: "kvs:lohnsaetze", re: /kvs:lohnsaetze/ },
  { nom: "Q4 (refusé)", re: /\bQ4\b/ },
  { nom: "AD-4", re: /\bAD-4\b/ },
  { nom: "vidéo / Video", re: /\b(vid[eé]o|videoaufnahme|videoanruf)\b/i },
  { nom: "ArbZG allumé", re: /arbzg[a-z_]*\s*[:=]\s*["'`]?(an|ein|true)\b/i },
  { nom: "Urlaub au prorata automatique", re: /urlaub[a-z_]*prorata|prorata[a-z_]*urlaub/i },
];
const SECRET = [
  { nom: "jeton JWT", re: /\beyJ[A-Za-z0-9_-]{20,}/ },
  { nom: "clé Supabase", re: /\bsb_(secret|publishable)_[A-Za-z0-9_-]{8,}/ },
  // Le NOM d'une variable n'est pas un secret : un banc a le droit d'écrire
  // SUPABASE_SERVICE_ROLE_KEY: "faux". Ce qui compte est une VALEUR assez longue
  // pour être une vraie clé (≥ 20 caractères). Signalé par ASM-40 le 14.11 sur le
  // banc du lanceur-piège, dont la valeur est le mot « faux ».
  { nom: "valeur de service_role", re: /(service_role_key|SERVICE_ROLE_KEY)\s*[:=]\s*["'`][^"'`]{20,}["'`]/ },
  { nom: "URL postgres avec mot de passe", re: /postgres(ql)?:\/\/[^\s"'`]*:[^\s"'`@]+@/ },
  { nom: "identifiant de modèle", re: /\bclaude-(opus|sonnet|haiku|fable)-[0-9][0-9.-]*\b/i },
  { nom: "IBAN", re: /\bDE\d{2}[ ]?(\d{4}[ ]?){4}\d{2}\b/ },
  { nom: "e-mail", re: /\b[A-Za-z0-9._%+-]+@(?!(bank\.test|bus|example\.(com|org)|noreply\.|anthropic\.com))[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/ },
];
const woerter = WOERTER && existsSync(WOERTER)
  ? readFileSync(WOERTER, "utf8").split("\n").map((w) => w.trim()).filter((w) => w.length > 2)
  : [];
const fundeRefus = [], fundeSecret = [];
const zeilen = zugefuegt.split("\n");   // « soi-même » est déjà écarté plus haut
for (const z of zeilen) {
  const t = z.slice(1);
  for (const r of REFUS_PROP) if (r.re.test(t)) fundeRefus.push(`${r.nom} : ${t.trim().slice(0, 110)}`);
  for (const r of SECRET) if (r.re.test(t)) fundeSecret.push(`${r.nom} : ${t.trim().slice(0, 80)}`);
  for (const w of woerter) if (t.toLowerCase().includes(w.toLowerCase())) fundeSecret.push(`mot interdit : …${t.trim().slice(0, 60)}`);
}
const alles = [...new Set([...fundeRefus, ...fundeSecret])];
sagen(8, "refus du propriétaire, secrets, identifiants de modèle, paie = 0", alles.length ? REFUS : PASSE,
  alles.length ? alles.slice(0, 15).join("\n   ") : `0 trouvé sur ${zeilen.length} ligne(s) ajoutée(s)${selbstTeile.length ? ` — ${selbstTeile.length} ligne(s) de la porte elle-même écartée(s) (elle porte les motifs qu'elle cherche)` : ""}${woerter.length ? "" : " — aucun fichier --woerter : les NOMS DE PERSONNE ne sont pas cherchés (seules des formes le sont)"}`);

// ---------------------------------------------------------------------------
// ⑨ les MESSAGES de commit : ni ligne d'attribution, ni nom de modèle (E64)
//    Un commit poussé ne se réécrit pas (pas de force-push) : ce contrôle garde
//    la branche AVANT la fusion, c'est le seul moment où cela se corrige.
// ---------------------------------------------------------------------------
// --e64-depuis <commit> : E64 (interdiction des lignes d'attribution) est tombée le
// 14.11 à 11:30Z. Les commits poussés AVANT ne se réécrivent pas (pas de force-push) :
// sans cette borne, ⑨ refuserait toute branche d'avant. La borne est écrite au rapport.
// La borne peut être une DATE (« 2026-11-14T11:30:00Z ») ou un commit.
// La date est la bonne forme, et c'est la leçon du 14.11 : E64 est une règle
// D'HEURE, pas de topologie. Une borne-commit posée sur la t40 ne couvrait pas la
// t41, branche parallèle — les commits de la t41 d'avant E64 restaient refusés,
// alors qu'ils sont exactement ceux que la borne devait laisser tranquilles.
let e64Von = BASE_SHA, e64Text = "", e64Datum = null;
if (E64_SEIT) {
  const alsDatum = new Date(E64_SEIT);
  const s = stumm("git", ["rev-parse", "--verify", `${E64_SEIT}^{commit}`]);
  if (s.ok) {
    if (stumm("git", ["merge-base", "--is-ancestor", s.aus.trim(), kopf]).ok) { e64Von = s.aus.trim(); e64Text = ` · seuls les commits après ${e64Von.slice(0, 10)} sont lus (E64)`; }
    else e64Text = ` · --e64-depuis ${s.aus.trim().slice(0, 10)} n'est pas sur cette branche : contrôle fait depuis la base`;
  } else if (!Number.isNaN(alsDatum.getTime())) {
    e64Datum = alsDatum; e64Text = ` · seuls les commits faits après ${alsDatum.toISOString()} sont lus (E64)`;
  } else e64Text = ` · --e64-depuis « ${E64_SEIT} » n'est ni un commit ni une date : contrôle fait depuis la base`;
}
const botschaften = sh("git", ["log", "--format=%H%x00%cI%x00%B%x00", `${e64Von}..${kopf}`]).split("\u0000\n").filter(Boolean);
// UNE LIGNE D'ATTRIBUTION EST UNE LIGNE, PAS UN MOT. Première version (14.11) :
// elle cherchait les mots n'importe où, et refusait donc le commit qui EXPLIQUE la
// règle (« une branche dont un message porte « Co-Authored-By »… ») — mon propre
// commit 153f746809, refusé pour avoir décrit le contrôle. Un pied d'attribution
// est toujours un « trailer » git : en début de ligne, « Clé: valeur ». De même un
// nom de modèle interdit est un IDENTIFIANT (claude-opus-5, « Opus 5 »), pas le mot
// « opus » dans une phrase. Le lien de session, lui, reste refusé partout : une
// URL de session n'a aucune raison d'être dans un message, même citée.
const VERBOTEN_IM_COMMIT = [
  { nom: "ligne d'attribution « Co-Authored-By »", re: /^[ \t]*co-?authored-?by[ \t]*:/im },
  { nom: "ligne « Claude-Session »", re: /^[ \t]*claude-session[ \t]*:/im },
  { nom: "lien de session claude.ai", re: /claude\.ai\/code\/session/i },
  { nom: "identifiant de modèle", re: /\bclaude-(opus|sonnet|haiku|fable)-[0-9]|\b(opus|sonnet|haiku|fable)[ \t]+[0-9]/i },
  // l'emoji du pied est permis devant, mais pas un guillemet : « \S? » laissait
  // passer « « Generated with » » dans une phrase (trouvé au banc ⑭bis).
  { nom: "pied « Generated with »", re: /^[ \t]*(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}][ \t]*)?generated with/imu },
];
const schlechteCommits = [];
let uebersprungen = 0;
for (const b of botschaften) {
  const [sha, wann = "", text = ""] = b.split("\u0000");
  if (e64Datum && new Date(wann) < e64Datum) { uebersprungen++; continue; }
  for (const v of VERBOTEN_IM_COMMIT) {
    const m = text.match(v.re);
    if (m) schlechteCommits.push(`${sha.slice(0, 10)} : ${v.nom} (« ${m[0]} »)`);
  }
}
sagen(9, "messages de commit : ni attribution, ni nom de modèle", schlechteCommits.length ? REFUS : PASSE,
  schlechteCommits.length ? [...new Set(schlechteCommits)].slice(0, 12).join("\n   ") + e64Text : `${botschaften.length - uebersprungen} message(s) de commit lu(s)${uebersprungen ? `, ${uebersprungen} d'avant la borne laissé(s) de côté` : ""}, rien d'interdit${e64Text}`);

// ---------------------------------------------------------------------------
// ⑩ rien hors du train (E59) : une migration ou l'item doivent être AU REGISTRE.
//    Le registre vit dans le bus (travail/M4/plan/registre/TRAIN-N.txt) : il est
//    donné par --registre. Sans lui, la porte ne juge pas — elle ne passe pas.
// ---------------------------------------------------------------------------
if (!REGISTRE) {
  sagen(10, "rien hors du train : migration et item au registre", UNKLAR,
    "aucun --registre <TRAIN-N.txt> donné : la porte NE PEUT PAS dire si l'item et les migrations sont du train. Donne-le.");
} else if (!existsSync(REGISTRE)) {
  sagen(10, "rien hors du train : migration et item au registre", UNKLAR, `registre introuvable : ${REGISTRE}`);
} else {
  const reg = readFileSync(REGISTRE, "utf8");
  const fehlt = [];
  // l'item : son nom doit apparaître au registre (H4, A23, KS-15 …)
  if (ITEM && ITEM !== "(non nommé)") {
    const teile = ITEM.split(/[\s+,·]+/).map((s) => s.trim()).filter((s) => /^[A-Z]+[0-9-]*[0-9]$/.test(s));
    for (const teil of teile) {
      if (!new RegExp(`(^|[^A-Za-z0-9-])${teil.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^A-Za-z0-9-]|$)`, "m").test(reg)) fehlt.push(`item ${teil} absent du registre`);
    }
  } else {
    fehlt.push("aucun --item nommé : impossible de le chercher au registre");
  }
  // chaque migration touchée : son numéro de version doit apparaître au registre
  for (const f of migr) {
    const v = (path.basename(f).match(/^(\d{8,})/) || [])[1];
    if (!v || !reg.includes(v)) fehlt.push(`migration ${path.basename(f)} absente du registre`);
  }
  sagen(10, "rien hors du train : migration et item au registre", fehlt.length ? REFUS : PASSE,
    fehlt.length ? fehlt.join(" ; ") : `item ${ITEM} et ${migr.length} migration(s) : au registre ${path.basename(REGISTRE)}`);
}

// ---------------------------------------------------------------------------
//  Le verdict
// ---------------------------------------------------------------------------
schluss(`base ${BASE_SHA.slice(0, 10)} → branche ${kopf.slice(0, 10)}`, dateien.length);
