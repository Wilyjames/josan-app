#!/usr/bin/env node
// C2-PAIE-GARDE (compte 2, lot interne I11) — graphe d'import vers la paie, SANS jamais ouvrir un fichier de paie.
//
// Pour une branche (ou l'arbre de travail), part de chaque fichier de src/ ajouté ou modifié par rapport à la base
// (git diff --name-only <base>...<branche>), suit les imports statiques ET dynamiques, et s'arrête dès qu'un CHEMIN
// correspond à la liste de paie. Le fichier de paie n'est jamais lu : on le reconnaît par son chemin seulement.
// Des fichiers NON-paie, on ne garde que les lignes import/export … from "…", import("…") et import "…".
//
// Aligné sur le banc existant src/modules/v2/__tests__/keine-paie.test.js (+ kern/__tests__/reinheit.js) :
//   même expression PAIE, mêmes formes d'import ; en plus : .jsx / index.jsx résolus, la liste du PROMPT-COMPTE-2
//   (lohnPruefung.js, src/lib/woche.js, src/modules/lohn/**) et AUCUNE lecture du fichier de paie atteint.
//
// Verdict d'une chaîne fichier c2 → … → paie :
//   - « paie touchée »          : la branche ajoute/modifie elle-même un fichier de paie → FAUTIF ;
//   - « banc keine-paie »       : départ dans le périmètre du banc (src/modules/v2/**/*.js|mjs hors __tests__),
//                                 le banc serait rouge → FAUTIF ;
//   - « import direct nouveau » : un fichier c2 importe DIRECTEMENT un fichier de paie, ce qu'il ne faisait pas sur la base → FAUTIF ;
//   - « nouvelle hors banc »    : .jsx / banc / fichier hors v2 dont la chaîne transitive passe par un module partagé de
//                                 l'app (styles.js, woche…) et n'existait pas sur la base → signalé, non fautif ;
//   - « préexistante »          : le même fichier atteignait déjà la paie sur la base → signalé, non fautif.
//
// Usage :
//   node scripts/c2-paie/graphe.mjs --check                         # arbre de travail contre origin/reprise/pose-1217-l
//   node scripts/c2-paie/graphe.mjs --check --ref origin/reprise/c2-xyz-1219
//   node scripts/c2-paie/graphe.mjs --toutes                        # toutes les origin/reprise/c2-*-1219, tableau Markdown
//   options : --base <ref> (défaut origin/reprise/pose-1217-l), --json
// Code de sortie : 1 si --check trouve au moins une chaîne fautive, sinon 0.
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { posix, resolve } from "node:path";

const RACINE = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const git = (...a) => execFileSync("git", a, { cwd: RACINE, encoding: "utf8", maxBuffer: 1 << 28 });

// ── Liste de paie (par CHEMIN seulement) ─────────────────────────────────────────────────────────────────────────
// Expression identique au banc keine-paie (testée sur "/" + chemin relatif), plus la liste du PROMPT-COMPTE-2 §2.
export const PAIE_BANC = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$|maLohnSicht\.js$/i;   // I160k : /i (LohnAusgleichHinweis.jsx…) + maLohnSicht.js
const PAIE_PROMPT = [
  /(^|\/)lohn[^/]*$/i,            // lohn* (tout fichier dont le nom commence par lohn, y compris lohnsaetze*, lohnPruefung.js)
  /^src\/lib\/lohn/i,             // src/lib/lohn*
  /^src\/modules\/lohn\//i,       // src/modules/lohn/**
  /(^|\/)AbwesenheitenView\.jsx$/i,
  /^src\/lib\/woche\.js$/i,
  /(^|\/)vertretungQuelle\.js$/i,
  /(^|\/)lohnPruefung\.js$/i,
  /(^|\/)maLohnSicht\.js$/i,      // I160k : manquait (liste PAIE_NAME de C)
];
// C2 1219e : + la règle LARGE de C (« lohn » n'importe où dans le chemin ; scripts/paie-garde.mjs#istPaie) : un tel fichier n'est jamais ouvert.
import { istPaie as istPaieBreit } from "../paie-garde.mjs";
export const estPaie = (rel) => PAIE_BANC.test(`/${rel}`) || PAIE_PROMPT.some((r) => r.test(rel)) || istPaieBreit(rel);

// ── Lecture des imports (seulement les lignes d'import/export) ───────────────────────────────────────────────────
const LIGNE = /\bfrom\s*["'][^"']+["']|\bimport\s*\(\s*["'][^"']+["']|^\s*import\s*["'][^"']+["']/;
const SPECS = [/\bfrom\s*["']([^"']+)["']/g, /\bimport\s*\(\s*["']([^"']+)["']/g, /^\s*import\s*["']([^"']+)["']/g];
export function importsDe(texte) {
  const out = [];
  for (const ligne of texte.split("\n")) {
    if (!LIGNE.test(ligne)) continue;
    for (const re of SPECS) for (const m of ligne.matchAll(re)) out.push(m[1]);
  }
  return out;
}

const SUITES = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx", "/index.mjs"];
const CODE = /\.(m?jsx?)$/;

// Source : une référence git (lecture par blob, sans checkout) ou l'arbre de travail.
export function source(ref) {
  if (!ref) {
    const ok = (rel) => { try { return statSync(resolve(RACINE, rel)).isFile(); } catch { return false; } };
    return { nom: "arbre de travail", existe: ok, lire: (rel) => readFileSync(resolve(RACINE, rel), "utf8") };
  }
  const blobs = new Map();
  for (const l of git("ls-tree", "-r", ref, "--", "src").split("\n")) {
    const m = /^\d+ blob ([0-9a-f]+)\t(.+)$/.exec(l);
    if (m) blobs.set(m[2], m[1]);
  }
  const paieDa = new Map(), paieExiste = (rel) => { if (!paieDa.has(rel)) { let ok = false; try { git("rev-parse", "-q", "--verify", `${ref}:${rel}`); ok = true; } catch { /* absent */ } paieDa.set(rel, ok); } return paieDa.get(rel); };   /* garde de suite : ls-tree tait les noms de paie → existence par le NOM (rev-parse), contenu jamais lu */  return { nom: ref, existe: (rel) => blobs.has(rel) || (estPaie(rel) && paieExiste(rel)), lire: (rel) => lireBlob(blobs.get(rel)) };
}
const CACHE = new Map();
function lireBlob(sha) {
  if (!CACHE.has(sha)) CACHE.set(sha, git("cat-file", "blob", sha));
  return CACHE.get(sha);
}

function resoudre(src, depuis, spec) {
  const nu = spec.split("?")[0];
  if (!nu.startsWith(".")) return null;                       // paquet externe : hors graphe (comme reinheit, sans le lire)
  const base = posix.normalize(posix.join(posix.dirname(depuis), nu));
  for (const s of SUITES) if (src.existe(base + s)) return base + s;
  return null;
}

// Chemin le plus court (BFS) d'un fichier jusqu'au premier fichier de paie. Ne lit JAMAIS un fichier de paie.
export function chaine(src, depart) {
  if (estPaie(depart)) return [depart];
  const parent = new Map([[depart, null]]);
  const file = [depart];
  while (file.length) {
    const f = file.shift();
    if (!CODE.test(f)) continue;                                // css, json, pdf… : pas d'import à suivre
    let texte;
    try { texte = src.lire(f); } catch { continue; }
    for (const spec of importsDe(texte)) {
      const z = resoudre(src, f, spec);
      if (!z || parent.has(z)) continue;
      parent.set(z, f);
      if (estPaie(z)) {                                         // STOP : chemin reconnu, fichier non ouvert
        const c = [z];
        for (let p = f; p; p = parent.get(p)) c.unshift(p);
        return c;
      }
      file.push(z);
    }
  }
  return null;
}

export function fichiersC2(base, ref) {
  const args = ref ? ["diff", "--name-only", "--diff-filter=AM", `${base}...${ref}`, "--", "src"]
    : ["diff", "--name-only", "--diff-filter=AM", git("merge-base", base, "HEAD").trim(), "--", "src"];
  const l = git(...args).split("\n").filter(Boolean).filter((f) => CODE.test(f) || estPaie(f));
  if (!ref) {                                                   // arbre de travail : fichiers nouveaux non suivis aussi
    for (const f of git("ls-files", "--others", "--exclude-standard", "--", "src").split("\n").filter(Boolean)) {
      if ((CODE.test(f) || estPaie(f)) && !l.includes(f)) l.push(f);
    }
  }
  return l.sort();
}

// Périmètre exact du banc keine-paie : fichiers .js/.mjs de src/modules/v2/, hors __tests__.
export const dansBanc = (f) => f.startsWith("src/modules/v2/") && !f.split("/").includes("__tests__") && /\.m?js$/.test(f);
const FAUTIF = new Set(["paie touchée", "banc keine-paie", "import direct nouveau"]);

export function controler({ base = "origin/reprise/pose-1217-l", ref = null, enveloppe = (x) => x } = {}) {
  const src = enveloppe(source(ref)), srcBase = enveloppe(source(base));
  const lignes = [];
  for (const f of fichiersC2(base, ref)) {
    if (!src.existe(f)) continue;
    const c = chaine(src, f);
    if (!c) continue;
    const neuf = !srcBase.existe(f) || !chaine(srcBase, f);
    let verdict;
    if (c.length === 1) verdict = "paie touchée";
    else if (dansBanc(f)) verdict = "banc keine-paie";
    else if (neuf && c.length === 2) verdict = "import direct nouveau";
    else verdict = neuf ? "nouvelle hors banc" : "préexistante";
    lignes.push({ fichier: f, chaine: c, verdict, fautif: FAUTIF.has(verdict) });
  }
  return { ref: src.nom, base, lignes, fautifs: lignes.filter((l) => l.fautif) };
}

const fleche = (c) => c.join(" → ");

function main() {
  const a = process.argv.slice(2);
  const val = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const base = val("--base") || "origin/reprise/pose-1217-l";
  if (a.includes("--toutes")) {
    const branches = git("for-each-ref", "--format=%(refname:short)", "refs/remotes/origin/reprise/").split("\n")
      .filter((b) => /^origin\/reprise\/c2-.*-1219$/.test(b)).sort();
    const res = branches.map((b) => controler({ base, ref: b }));
    if (a.includes("--json")) { console.log(JSON.stringify(res, null, 2)); return; }
    console.log(`| branche | fichier c2 | chaîne | verdict |\n|---|---|---|---|`);
    for (const r of res) {
      const n = r.ref.replace(/^origin\//, "");
      if (!r.lignes.length) console.log(`| ${n} | — | propre | propre |`);
      for (const l of r.lignes) console.log(`| ${n} | ${l.fichier} | ${fleche(l.chaine)} | ${l.verdict}${l.fautif ? " ✗" : ""} |`);
    }
    const f = res.filter((r) => r.fautifs.length);
    console.log(`\n${res.length} branches contrôlées · ${f.length} fautive(s)${f.length ? " : " + f.map((r) => r.ref.replace(/^origin\//, "")).join(", ") : ""}`);
    return;
  }
  const r = controler({ base, ref: val("--ref") });
  if (a.includes("--json")) console.log(JSON.stringify(r, null, 2));
  else {
    console.log(`graphe paie · ${r.ref} contre ${r.base} · ${r.lignes.length} chaîne(s), ${r.fautifs.length} fautive(s)`);
    for (const l of r.lignes) console.log(`  ${l.fautif ? "✗" : "·"} [${l.verdict}] ${fleche(l.chaine)}`);
  }
  if (a.includes("--check") && r.fautifs.length) process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) main();
