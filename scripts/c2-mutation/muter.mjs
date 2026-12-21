#!/usr/bin/env node
// C2-MUTATION-BANCS (I44) · outil réutilisable : liste de mutations → banc → attendu ROUGE.
// Usage : node scripts/c2-mutation/muter.mjs <liste.mjs> [--arbre <dossier>] [--tz UTC] [--seul <id,id>] [--sortie <rapport.json>] [--bancs-locaux]
//   --bancs-locaux : le banc joué est la version du dépôt de travail (renforcée, non encore validée), copiée dans l'arbre.
// La liste exporte `default` = [{ id, banc, fichier, avant, apres }, ...] ou { id, banc, nouveau: { fichier, contenu }, plus: [ ...mutations ] }.
//   - avant/apres : remplacement d'une chaîne qui doit apparaître EXACTEMENT une fois dans `fichier` (sinon : « non appliquée »).
//   - nouveau : fichier factice créé le temps de la mutation (ex. un faux chemin de paie : il n'en existe aucun contenu réel).
//   - plus : autres remplacements appliqués ensemble (mutation à plusieurs endroits).
// Règles : l'arbre est un `git worktree` jetable (créé si absent, node_modules en lien), remis à zéro après CHAQUE mutation
// (git checkout + suppression des seuls fichiers créés). Le dépôt de travail n'est jamais touché.
// Paie : l'outil refuse toute mutation dont `fichier` est un chemin de paie réel existant (il n'ouvre jamais la paie).
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, rmSync, symlinkSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { istPaie } from "../lib/paie-pfad.mjs";   // I173 : liste complète, insensible à la casse, testée AVANT lecture

const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?|json)$|(^|\/)src\/lib\/lohn|(^|\/)src\/modules\/lohn\/|AbwesenheitenView\.jsx$|(^|\/)woche\.js$|vertretungQuelle\.js$|lohnPruefung\.js$/;
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const RACINE = resolve(new URL("../..", import.meta.url).pathname);

export function arbreJetable(dossier) {
  if (!existsSync(join(dossier, ".git"))) {
    execFileSync("git", ["worktree", "add", "--detach", dossier, "HEAD"], { cwd: RACINE, stdio: "pipe" });
    symlinkSync(join(RACINE, "node_modules"), join(dossier, "node_modules"));
    if (existsSync(join(RACINE, "dist"))) symlinkSync(join(RACINE, "dist"), join(dossier, "dist"));
  }
  return dossier;
}

export function appliquer(arbre, m) {
  const crees = [];
  const touches = [];
  const etapes = [...(m.nouveau ? [] : [m]), ...(m.plus || [])].filter((x) => x.fichier);
  if (m.nouveau) {
    const p = join(arbre, m.nouveau.fichier);
    if (existsSync(p)) throw new Error(`nouveau : ${m.nouveau.fichier} existe déjà`);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, m.nouveau.contenu);
    crees.push(p);
  }
  for (const e of etapes) {
    if (PAIE.test(e.fichier) || istPaie(e.fichier) || /(^|\/)lohn/i.test(e.fichier)) throw new Error(`refus : ${e.fichier} est un chemin de paie`);
    const p = join(arbre, e.fichier);
    if (!existsSync(p)) { if (e.avant) throw new Error(`absent : ${e.fichier}`); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, e.apres); crees.push(p); continue; }
    const t = readFileSync(p, "utf8");
    const n = t.split(e.avant).length - 1;
    if (n !== 1) throw new Error(`non appliquée : « ${e.avant.slice(0, 60)} » trouvé ${n} fois dans ${e.fichier}`);
    writeFileSync(p, t.replace(e.avant, () => e.apres));
    touches.push(e.fichier);
  }
  return { crees, touches };
}

export function remettre(arbre, { crees, touches }) {
  for (const p of crees) rmSync(p, { force: true });
  if (touches.length) execFileSync("git", ["checkout", "--", ...touches], { cwd: arbre, stdio: "pipe" });
}

export function lancer(arbre, banc, tz) {
  const r = spawnSync("npx", ["vitest", "run", banc, "--maxWorkers=1"], { cwd: arbre, env: { ...process.env, TZ: tz, CI: "1" }, encoding: "utf8", timeout: 600000 });
  const sortie = `${r.stdout}\n${r.stderr}`;
  const fichiers = /Test Files\s+(.*)/.exec(sortie)?.[1]?.trim() || "?";
  const tests = /Tests\s+(.*)/.exec(sortie)?.[1]?.trim() || "?";
  const rouge = r.status !== 0 || /failed|skipped/.test(`${fichiers} ${tests}`);
  return { rouge, statut: r.status, fichiers, tests, sortie };
}

async function principal() {
  const liste = arg("--liste", process.argv[2]);
  const arbre = arbreJetable(resolve(arg("--arbre", "/tmp/c2-mutation-arbre")));
  const tz = arg("--tz", "UTC");
  const seul = arg("--seul", "")?.split(",").filter(Boolean);
  const mutations = (await import(pathToFileURL(resolve(liste)).href)).default.filter((m) => !seul.length || seul.includes(m.id));
  const base = new Map();
  const locaux = process.argv.includes("--bancs-locaux");
  const copies = [];
  if (locaux) for (const b of new Set(mutations.map((m) => m.banc))) { writeFileSync(join(arbre, b), readFileSync(join(RACINE, b))); copies.push(b); }
  const res = [];
  for (const m of mutations) {
    if (!base.has(m.banc)) base.set(m.banc, lancer(arbre, m.banc, tz));
    const b = base.get(m.banc);
    let ligne;
    try {
      const a = appliquer(arbre, m);
      try { const r = lancer(arbre, m.banc, tz); ligne = { id: m.id, banc: m.banc, base: b.rouge ? "ROUGE" : "vert", resultat: r.rouge ? "ROUGE" : "VERT", tests: r.tests }; if (process.env.MUTER_DETAIL) console.error(r.sortie.slice(-3000)); }
      finally { remettre(arbre, a); }
    } catch (e) { ligne = { id: m.id, banc: m.banc, base: b.rouge ? "ROUGE" : "vert", resultat: "ERREUR", tests: String(e.message) }; }
    const attendu = (m.attendu || "ROUGE").toUpperCase();
    ligne.verdict = ligne.base === "ROUGE" ? "base rouge" : ligne.resultat === attendu ? "ok" : ligne.resultat === "ERREUR" ? "erreur" : "FAIBLE";
    res.push(ligne);
    console.log(`${ligne.verdict.padEnd(10)} ${m.id.padEnd(28)} ${ligne.resultat.padEnd(6)} ${m.banc} · ${ligne.tests}`);
  }
  if (copies.length) execFileSync("git", ["checkout", "--", ...copies], { cwd: arbre, stdio: "pipe" });
  const sortie = arg("--sortie", null);
  if (sortie) writeFileSync(sortie, JSON.stringify({ tz, res }, null, 1));
  process.exitCode = res.some((r) => r.verdict !== "ok") ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) principal();
