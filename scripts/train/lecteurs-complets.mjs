#!/usr/bin/env node
// LECTEURS COMPLETS — la liste des bancs à jouer pour un train, entre une base et une tête git.
//
// Pourquoi (13.11, nuit du train 36) : les lecteurs étaient choisis par NOM de fichier. Ils ont manqué
//   (1) les bancs de « balayage », qui lisent tout src/ (ou toutes les migrations) sans nommer un fichier ;
//   (2) les bancs qui atteignent un fichier touché par un import en chaîne (aide → aide → fichier) ;
//   (3) l'ensemble FIXE de PROCEDURES étape 4.
// Huit rouges neufs en sont sortis (uk-droits-16, k1676, interaktion.notif-ziele-existent, c15-e21,
// rollen-inventar-wache, e2-stammdaten, sim5-x18, wortlaut-459).
//
// Ce que l'outil sort (union, sans doublon, triée) :
//   A. les bancs TOUCHÉS par le diff (ceux qui existent à la tête) ;
//   B. les LECTEURS PAR NOM : un banc, ou une aide qu'il importe (en chaîne), dont le texte nomme un fichier touché
//      (chemin, ou nom de fichier : s'il n'est pas unique dans le dépôt, son dossier doit aussi être nommé) ;
//   C. les LECTEURS PAR IMPORT : un banc dont la fermeture des imports (relatifs, import(), require, vi.mock,
//      new URL(…, import.meta.url), alias @electric-sql/pglite → _pglite-modell.js) contient un fichier touché ;
//      un fichier de setupFiles touché, ou vite.config.js touché : TOUS les bancs ;
//   D. TOUS les bancs de BALAYAGE dont l'arbre balayé contient un fichier touché. Un balayage est reconnu au motif
//      (readdirSync, readdir, opendir, globSync, fast-glob, tinyglobby, import.meta.glob, git ls-files, walk), dans
//      le banc ou dans une aide qu'il importe. L'arbre balayé : src, supabase/migrations, supabase/functions,
//      supabase (le reste), scripts, public, docs. S'il n'est pas nommé : src (prudence) ;
//   E. l'ensemble FIXE de PROCEDURES étape 4 : outils/x31b-bancs.txt (bus) + src/__tests__/hotfix-*,
//      src/modules/diagnose, src/__tests__/wortlaut-*, src/__tests__/v10.loi*, src/lib/__tests__,
//      src/__tests__/rechte*, src/__tests__/design*, src/__tests__/banc-ohne-prod ;
//   F. la liste des 62 bancs de balayage du gel 36 (bus, travail/chef-36/gel/balayage-62.txt), en filet.
//      L'outil dit combien de ces 62 son motif (D) retrouve seul.
//
// Tout est lu DANS GIT (git ls-tree / git cat-file sur la tête) : l'arbre de travail ne compte pas.
// Aucun réseau : seules des commandes git locales.
//
// Usage :
//   node scripts/train/lecteurs-complets.mjs <base> <tête> [--bus <dossier du bus>] [--x31b <fichier>]
//        [--balayage62 <fichier>] [--sortie <fichier>] [--raisons] [--json]
//   Par défaut, le bus est $BUS_DIR, sinon $HOME/bus. S'il manque un des deux fichiers du bus : arrêt (code 2).
//   stdout : la liste, un banc par ligne (avec --raisons : « banc<TAB>raisons »).
//   stderr : le résumé, avec « md5 <hash> » = md5 de la liste nue (lignes + "\n"), à citer dans le RENDU.
//   --sortie écrit la liste nue dans un fichier.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";

const TEST_RE = /\.(test|spec)\.(c|m)?[jt]sx?$/;
const CODE_RE = /\.(c|m)?[jt]sx?$/;
const EXTS = ["", ".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", "/index.js", "/index.jsx", "/index.mjs", "/index.ts"];
const AUSSCHLUSS_RE = /(^|\/)(node_modules|dist|cypress|\.idea|\.git|\.cache|\.output|\.temp|\.claude)\/|^_staging-prod-mirror-|^\.codex_/;
const SWEEP_RE = /readdirSync|\breaddir\s*\(|opendirSync|\bopendir\s*\(|globSync|fast-glob|tinyglobby|import\.meta\.glob|ls-files|\bwalk\w*\s*\(|\bglob\s*\(/;
const RACINES = ["supabase/migrations", "supabase/functions", "supabase", "src", "scripts", "public", "docs"];
const FIXE_MOTIFS = [
  /^src\/__tests__\/hotfix-/, /^src\/modules\/diagnose\//, /^src\/__tests__\/wortlaut-/, /^src\/__tests__\/v10\.loi/,
  /^src\/lib\/__tests__\//, /^src\/__tests__\/rechte/, /^src\/__tests__\/design/, /^src\/__tests__\/banc-ohne-prod/,
];
const SETUP_FALLBACK = ["src/__tests__/setup-vorlagen.mjs", "src/__tests__/setup-netzsperre.mjs", "src/__tests__/setup-banc-ohne-prod.mjs"];

function git(args, opts = {}) {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 1024 * 1024 * 1024, ...opts });
}

function argsLesen(argv) {
  const pos = []; const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--raisons" || a === "--json") o[a.slice(2)] = true;
    else if (a.startsWith("--")) o[a.slice(2)] = argv[++i];
    else pos.push(a);
  }
  return { base: pos[0], tete: pos[1], ...o };
}

/** Lit d'un coup le contenu de nombreux fichiers à la tête (git cat-file --batch). */
function inhalteLesen(tete, pfade) {
  const out = new Map();
  if (!pfade.length) return out;
  const buf = execFileSync("git", ["cat-file", "--batch"], {
    input: pfade.map((p) => `${tete}:${p}`).join("\n") + "\n", maxBuffer: 4 * 1024 * 1024 * 1024,
  });
  let pos = 0; let i = 0;
  while (pos < buf.length && i < pfade.length) {
    const nl = buf.indexOf(10, pos);
    const kopf = buf.toString("utf8", pos, nl);
    pos = nl + 1;
    if (kopf.endsWith(" missing")) { i++; continue; }
    const groesse = Number(kopf.split(" ")[2]);
    out.set(pfade[i], buf.toString("utf8", pos, pos + groesse));
    pos += groesse + 1; i++;
  }
  return out;
}

const SPEC_RES = [
  /\bimport\s+(?:[\w*{}\s,$]+?\s+from\s+)?["'`]([^"'`]+)["'`]/g,
  /\bexport\s+(?:[\w*{}\s,$]+?\s+)?from\s+["'`]([^"'`]+)["'`]/g,
  /\bimport\s*\(\s*["'`]([^"'`$]+)["'`]/g,
  /\brequire\s*\(\s*["'`]([^"'`]+)["'`]/g,
  /\bvi\.(?:mock|doMock|importActual)\s*\(\s*["'`]([^"'`]+)["'`]/g,
  /new\s+URL\s*\(\s*["'`](\.[^"'`]+)["'`]\s*,\s*import\.meta\.url/g,
];

function specifier(text) {
  const s = new Set();
  for (const re of SPEC_RES) { re.lastIndex = 0; let m; while ((m = re.exec(text))) s.add(m[1]); }
  return [...s];
}

function aufloesen(von, spec, dateien, alias) {
  if (alias[spec]) return alias[spec];
  const nackt = spec.split("?")[0];
  if (!nackt.startsWith(".") && !nackt.startsWith("/")) return null;
  const basis = path.posix.normalize(path.posix.join(path.posix.dirname(von), nackt));
  for (const e of EXTS) if (dateien.has(basis + e)) return basis + e;
  return null;
}

/** Retire les commentaires (approximatif, suffisant pour juger d'un motif). */
function sansCommentaires(t) {
  // Prudent : seulement les commentaires qui OUVRENT une ligne (un « /* » dans une chaîne, ex. "src/**/*.js", reste du code).
  return t.replace(/^[ \t]*\/\*[\s\S]*?\*\//gm, " ").replace(/^[ \t]*\/\/[^\n]*/gm, " ").replace(/[ \t]\/\/ [^\n"'`]*$/gm, " ");
}

function racinesBalayees(text) {
  const r = new Set();
  if (/supabase\/migrations|["'`]migrations["'`]|\bmigrationsListe\b|endsWith\(\s*["'`]\.sql["'`]/.test(text)) r.add("supabase/migrations");
  if (/supabase\/functions|["'`]functions["'`]/.test(text)) r.add("supabase/functions");
  if (/["'`]supabase["'`]/.test(text) && !r.size) r.add("supabase");
  if (/["'`]src["'`/]|["'`]\.\/src|\/src["'`]|\bsrc\/\*/.test(text)) r.add("src");
  if (/["'`]scripts["'`/]/.test(text)) r.add("scripts");
  if (/["'`]public["'`/]/.test(text)) r.add("public");
  if (/["'`]docs["'`/]/.test(text)) r.add("docs");
  // Prudence : la racine balayée est souvent un paramètre (ex. dateienSammeln(wurzel)). Tout balayage compte donc
  // pour src, SAUF celui qui ne vise que les migrations (les bancs PGlite qui rejouent supabase/migrations).
  if (!(r.size === 1 && r.has("supabase/migrations"))) r.add("src");
  return r;
}

function unter(datei, racine) {
  return datei === racine || datei.startsWith(racine + "/");
}

function listeLesen(datei, nom) {
  if (!datei || !fs.existsSync(datei)) {
    process.stderr.write(`lecteurs-complets : ${nom} introuvable (${datei}). Donne --bus ou --${nom}. Arrêt.\n`);
    process.exit(2);
  }
  return fs.readFileSync(datei, "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
}

/** Banc, aide de banc ou script : seuls ces fichiers sont « lus » par nom ou par balayage. Le code de l'app ne compte
 *  que par ses imports (C) : un commentaire d'App.jsx qui nomme un fichier n'en fait pas un lecteur. */
function estAide(p) {
  return TEST_RE.test(p) || /(^|\/)__tests__\//.test(p) || p.startsWith("scripts/") || /(^|\/)(test|tests|bank|banc)\//.test(p);
}

function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

export function lecteursComplets({ base, tete, x31b, balayage62 }) {
  const baseSha = git(["rev-parse", "--verify", `${base}^{commit}`]).trim();
  const teteSha = git(["rev-parse", "--verify", `${tete}^{commit}`]).trim();
  const touches = git(["diff", "--name-only", "--no-renames", baseSha, teteSha]).split("\n").filter(Boolean);
  const alle = git(["ls-tree", "-r", "--name-only", teteSha]).split("\n").filter(Boolean).filter((p) => !AUSSCHLUSS_RE.test(p));
  const dateien = new Set(alle);
  const bancs = alle.filter((p) => TEST_RE.test(p));
  const code = alle.filter((p) => CODE_RE.test(p) && (p.startsWith("src/") || p.startsWith("scripts/") || p.startsWith("supabase/functions/") || !p.includes("/")));
  const inhalt = inhalteLesen(teteSha, code);
  const alias = {};
  if (dateien.has("src/__tests__/_pglite-modell.js")) alias["@electric-sql/pglite"] = "src/__tests__/_pglite-modell.js";

  // Graphe des imports.
  const kanten = new Map();
  for (const [p, t] of inhalt) {
    const ziele = new Set();
    for (const s of specifier(t)) { const z = aufloesen(p, s, dateien, alias); if (z && z !== p) ziele.add(z); }
    kanten.set(p, ziele);
  }
  const fermeture = new Map();
  function schliessen(start) {
    if (fermeture.has(start)) return fermeture.get(start);
    const vu = new Set([start]); const pile = [start];
    while (pile.length) { const p = pile.pop(); for (const z of kanten.get(p) || []) if (!vu.has(z)) { vu.add(z); pile.push(z); } }
    fermeture.set(start, vu);
    return vu;
  }

  // Les noms à chercher pour chaque fichier touché.
  const basenameZahl = new Map();
  for (const p of alle) { const b = path.posix.basename(p); basenameZahl.set(b, (basenameZahl.get(b) || 0) + 1); }
  const sucher = touches.map((t) => {
    const b = path.posix.basename(t); const stem = b.replace(/\.[^.]+$/, ""); const dir = path.posix.basename(path.posix.dirname(t));
    return {
      t, pfadRe: new RegExp(escapeRe(t.replace(/^src\//, ""))),
      nameRe: new RegExp(`(^|[^\\w.-])${escapeRe(b)}($|[^\\w-])`),
      stemRe: stem.length >= 6 ? new RegExp(`(^|[^\\w.-])${escapeRe(stem)}["'\`]`) : null,
      eindeutig: (basenameZahl.get(b) || 0) <= 1,
      dirRe: dir && dir !== "." ? new RegExp(`(^|[^\\w-])${escapeRe(dir)}($|[^\\w-])`) : null,
    };
  });
  const nenntCache = new Map();
  function nennt(datei) {
    if (nenntCache.has(datei)) return nenntCache.get(datei);
    const t = inhalt.get(datei) || ""; const hits = [];
    for (const s of sucher) {
      if (s.t === datei) continue;
      if (s.pfadRe.test(t)) { hits.push(s.t); continue; }
      const name = s.nameRe.test(t) || (s.stemRe && s.stemRe.test(t));
      if (name && (s.eindeutig || (s.dirRe && s.dirRe.test(t)))) hits.push(s.t);
    }
    nenntCache.set(datei, hits);
    return hits;
  }
  const sweepCache = new Map();
  function balaye(datei) {
    if (sweepCache.has(datei)) return sweepCache.get(datei);
    const t = sansCommentaires(inhalt.get(datei) || "");
    const r = SWEEP_RE.test(t) ? racinesBalayees(t) : null;
    sweepCache.set(datei, r);
    return r;
  }

  const touchesSet = new Set(touches);
  let setupDateien = SETUP_FALLBACK;
  const vc = inhalt.get("vite.config.js");
  if (vc) { const m = vc.match(/setupFiles\s*:\s*\[([^\]]*)\]/); if (m) setupDateien = [...m[1].matchAll(/["'`]\.?\/?([^"'`]+)["'`]/g)].map((x) => x[1]); }
  const setupFermeture = new Set(setupDateien.flatMap((s) => [...schliessen(s)]));
  const toutRejouer = touches.filter((t) => t === "vite.config.js" || setupFermeture.has(t));

  const raisons = new Map();
  const ajouter = (b, r) => { if (!raisons.has(b)) raisons.set(b, new Set()); raisons.get(b).add(r); };
  const sweepDetecte = new Set();

  for (const b of bancs) {
    if (touchesSet.has(b)) ajouter(b, "touché");
    if (toutRejouer.length) ajouter(b, `tous:${toutRejouer[0]}`);
    const ferm = schliessen(b);
    for (const f of ferm) {
      if (f !== b && touchesSet.has(f)) ajouter(b, `import:${f}`);
      if (!estAide(f)) continue;
      for (const h of nennt(f)) ajouter(b, `nom:${h}${f === b ? "" : " via " + f}`);
      const rac = balaye(f);
      if (rac) {
        sweepDetecte.add(b);
        for (const r of rac) if (touches.some((t) => unter(t, r))) ajouter(b, `balayage:${r}${f === b ? "" : " via " + f}`);
      }
    }
    if (FIXE_MOTIFS.some((re) => re.test(b))) ajouter(b, "fixe:étape4");
  }

  const fixeListe = x31b ? listeLesen(x31b, "x31b") : [];
  const fixeManquants = [];
  for (const e of fixeListe) {
    const p = e.replace(/^\.\//, "");
    const treffer = bancs.filter((b) => b === p || b.startsWith(p.replace(/\/$/, "") + "/"));
    if (!treffer.length) fixeManquants.push(p);
    for (const b of treffer) ajouter(b, "fixe:x31b");
  }
  const liste62 = balayage62 ? listeLesen(balayage62, "balayage62") : [];
  const manquants62 = []; let retrouves62 = 0;
  for (const e of liste62) {
    const p = e.replace(/^\.\//, "");
    if (!dateien.has(p)) { manquants62.push(p); continue; }
    ajouter(p, "liste:balayage-62");
    if (sweepDetecte.has(p)) retrouves62++;
  }

  const liste = [...raisons.keys()].sort();
  const nue = liste.join("\n") + "\n";
  const md5 = createHash("md5").update(nue).digest("hex");
  return {
    base: baseSha, tete: teteSha, touches, liste, raisons, md5, nue,
    resume: {
      touches: touches.length, bancsTete: bancs.length, aJouer: liste.length,
      balayagesDetectes: sweepDetecte.size, toutRejouer,
      x31b: { lignes: fixeListe.length, sansBanc: fixeManquants },
      balayage62: { lignes: liste62.length, retrouvesParMotif: retrouves62, absentsTete: manquants62 },
    },
  };
}

const estPrincipal = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (estPrincipal) {
  const a = argsLesen(process.argv.slice(2));
  if (!a.base || !a.tete) {
    process.stderr.write("usage : node scripts/train/lecteurs-complets.mjs <base> <tête> [--bus <dossier>] [--x31b f] [--balayage62 f] [--sortie f] [--raisons] [--json]\n");
    process.exit(2);
  }
  const bus = a.bus || process.env.BUS_DIR || path.join(os.homedir(), "bus");
  const x31b = a.x31b || path.join(bus, "passation/A/outils/x31b-bancs.txt");
  const balayage62 = a.balayage62 || path.join(bus, "travail/chef-36/gel/balayage-62.txt");
  const r = lecteursComplets({ base: a.base, tete: a.tete, x31b, balayage62 });
  if (a.sortie) fs.writeFileSync(a.sortie, r.nue);
  if (a.json) process.stdout.write(JSON.stringify({ ...r.resume, base: r.base, tete: r.tete, md5: r.md5,
    bancs: Object.fromEntries(r.liste.map((b) => [b, [...r.raisons.get(b)]])) }, null, 1) + "\n");
  else if (a.raisons) for (const b of r.liste) process.stdout.write(`${b}\t${[...r.raisons.get(b)].join(" | ")}\n`);
  else process.stdout.write(r.nue);
  const s = r.resume;
  process.stderr.write(
    `lecteurs-complets ${r.base.slice(0, 10)}..${r.tete.slice(0, 10)} : ${s.touches} fichiers touchés, ` +
    `${s.aJouer} bancs à jouer sur ${s.bancsTete}` +
    (s.toutRejouer.length ? ` (TOUS : ${s.toutRejouer.join(", ")} touché)` : "") + `\n` +
    `  balayages reconnus au motif : ${s.balayagesDetectes} ; liste-62 : ${s.balayage62.retrouvesParMotif}/${s.balayage62.lignes} retrouvés par le motif` +
    (s.balayage62.absentsTete.length ? `, absents de la tête : ${s.balayage62.absentsTete.join(", ")}` : "") + `\n` +
    `  x31b : ${s.x31b.lignes} lignes` + (s.x31b.sansBanc.length ? `, sans banc à la tête : ${s.x31b.sansBanc.join(", ")}` : "") + `\n` +
    `md5 ${r.md5}\n`);
}
