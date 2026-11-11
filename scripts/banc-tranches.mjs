#!/usr/bin/env node
// =============================================================================
// scripts/banc-tranches.mjs — LE BANC DU TRAIN, PAR TRANCHES (LOT H, 11.11.2026)
// =============================================================================
// Joue la suite vitest en N tranches (`--shard=i/N`), l'une après l'autre, puis
// REJOUE SEULS, UNE FOIS, les fichiers rouges de chaque tranche (un fichier vert
// seul et rouge sous la charge de la tranche est un banc dépendant de la charge :
// il est NOMMÉ dans le verdict, pas caché). Une ligne de verdict par tranche,
// avec son code nu, et une ligne pour le banc entier.
//
//   node scripts/banc-tranches.mjs                 les 6 tranches
//   node scripts/banc-tranches.mjs --seulement 2,5 ces tranches-là
//   node scripts/banc-tranches.mjs --tranches 6 --workers 4 --sortie <dossier>
//   node scripts/banc-tranches.mjs -- src/__tests__/w4   d'autres dossiers que la suite
//
// Avant la première tranche, la base modèle des bancs PGlite est fabriquée
// (src/__tests__/_pglite-modell-bau.mjs, ~25 s) : le premier fichier en profite.
//
// Code de sortie : 0 si chaque tranche est verte après rejeu, 1 sinon, 2 si une
// tranche n'a pas rendu de rapport (vitest tombé avant la fin).
// Rien n'est sauté, rien n'est assoupli : le rejeu joue le fichier ENTIER, avec
// la même configuration ; un fichier rouge deux fois reste rouge.
// =============================================================================
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const coupe = argv.indexOf("--");
const opts = coupe < 0 ? argv : argv.slice(0, coupe);
const arg = (n, d) => { const i = opts.indexOf("--" + n); return i < 0 ? d : opts[i + 1]; };
const N = Number(arg("tranches", 6));
const WORKERS = String(arg("workers", 4));
const SEULEMENT = arg("seulement", "") ? String(arg("seulement", "")).split(",").map(Number) : null;
const DOSSIERS = coupe < 0 ? ["src/__tests__", "src/lib", "src/components", "src/modules"] : argv.slice(coupe + 1);
const SORTIE = path.resolve(arg("sortie", path.join(os.tmpdir(), `banc-tranches-${process.pid}`)));
const VITEST = path.join(RACINE, "node_modules", "vitest", "vitest.mjs");

export const relatif = (f) => path.relative(RACINE, f).split(path.sep).join("/");

/** Ce qu'un rapport JSON de vitest dit : fichiers, tests, rouges. */
export function lireRapport(fichier) {
  let j;
  try { j = JSON.parse(fs.readFileSync(fichier, "utf8")); } catch { return null; }
  const rouges = (j.testResults || []).filter((r) => r.status !== "passed").map((r) => relatif(r.name)).sort();
  return {
    fichiers: (j.testResults || []).length, tests: j.numTotalTests || 0, passes: j.numPassedTests || 0,
    echoues: j.numFailedTests || 0, attente: (j.numPendingTests || 0) + (j.numTodoTests || 0), rouges,
    parFichier: Object.fromEntries((j.testResults || []).map((r) => [relatif(r.name), { tests: r.assertionResults.length, rouges: r.assertionResults.filter((a) => a.status === "failed").length, statut: r.status }])),
  };
}

/** Le verdict d'une tranche, depuis son rapport, le code de vitest et le rapport du rejeu (ou null). */
export function verdictTranche({ i, n, rapport, code, rejeu, secondes }) {
  if (!rapport) return { i, code: 2, ligne: `TRANCHE ${i}/${n} : CASSÉE code 2 — vitest n'a pas rendu de rapport (code ${code}), ${secondes} s` };
  const rougesFinaux = rejeu ? rejeu.rouges : rapport.rouges;
  const reverdis = rejeu ? rapport.rouges.filter((f) => !rejeu.rouges.includes(f)) : [];
  // un code non nul sans fichier rouge : une erreur hors test (rejet non attrapé…) — rouge, à lire dans le journal
  const horsTest = code !== 0 && rapport.rouges.length === 0;
  // le rejeu doit avoir rejoué CHAQUE fichier rouge, avec au moins autant de tests : sinon rien n'est reverdi
  const rejeuComplet = !rejeu || rapport.rouges.every((f) => rejeu.parFichier[f] && rejeu.parFichier[f].tests >= rapport.parFichier[f].tests);
  const vert = rougesFinaux.length === 0 && !horsTest && rejeuComplet;
  const morceaux = [`${rapport.fichiers} fichiers`, `${rapport.tests} tests`, `${secondes} s`];
  if (rapport.attente) morceaux.push(`${rapport.attente} en attente (skip/todo du dépôt)`);
  if (reverdis.length) morceaux.push(`rejoués seuls et verts (dépendants de la charge) : ${reverdis.join(", ")}`);
  if (rougesFinaux.length) morceaux.push(`ROUGES : ${rougesFinaux.join(", ")}`);
  if (horsTest) morceaux.push(`vitest code ${code} sans fichier rouge (erreur hors test : lire le journal)`);
  if (!rejeuComplet) morceaux.push("rejeu incomplet");
  return { i, code: vert ? 0 : 1, vert, reverdis, rouges: rougesFinaux, ligne: `TRANCHE ${i}/${n} : ${vert ? "VERTE" : "ROUGE"} code ${vert ? 0 : 1} — ${morceaux.join(" ; ")}` };
}

function vitest(args, journal) {
  return new Promise((ok) => {
    const sortie = fs.openSync(journal, "w");
    const p = spawn(process.execPath, [VITEST, "run", ...args], { cwd: RACINE, stdio: ["ignore", sortie, sortie], env: process.env });
    p.on("close", (code) => { fs.closeSync(sortie); ok(code == null ? 1 : code); });
  });
}

async function principal() {
  fs.mkdirSync(SORTIE, { recursive: true });
  const debut = Date.now();
  console.log(`banc-tranches : ${N} tranches, ${WORKERS} workers, ${DOSSIERS.join(" ")} — rapports dans ${SORTIE}`);
  const modell = spawnSync(process.execPath, [path.join(RACINE, "src", "__tests__", "_pglite-modell-bau.mjs"), "--dire"], { cwd: RACINE, encoding: "utf8" });
  console.log(`base modèle PGlite : ${(modell.stdout || "").trim().split("\n").pop() || "(non fabriquée : les bancs jouent leurs migrations en vrai)"}`);
  const verdicts = [];
  for (let i = 1; i <= N; i++) {
    if (SEULEMENT && !SEULEMENT.includes(i)) continue;
    const t0 = Date.now();
    const json = path.join(SORTIE, `tranche-${i}.json`);
    fs.rmSync(json, { force: true });
    const code = await vitest([...DOSSIERS, `--shard=${i}/${N}`, `--maxWorkers=${WORKERS}`, "--reporter=json", `--outputFile=${json}`], path.join(SORTIE, `tranche-${i}.log`));
    const rapport = lireRapport(json);
    let rejeu = null;
    if (rapport && rapport.rouges.length) {
      const json2 = path.join(SORTIE, `tranche-${i}-rejeu.json`);
      fs.rmSync(json2, { force: true });
      await vitest([...rapport.rouges, `--maxWorkers=${WORKERS}`, "--reporter=json", `--outputFile=${json2}`], path.join(SORTIE, `tranche-${i}-rejeu.log`));
      rejeu = lireRapport(json2) || { rouges: rapport.rouges, parFichier: {} };
    }
    const v = verdictTranche({ i, n: N, rapport, code, rejeu, secondes: Math.round((Date.now() - t0) / 1000) });
    v.fichiers = rapport ? rapport.fichiers : 0; v.tests = rapport ? rapport.tests : 0;
    verdicts.push(v);
    console.log(v.ligne);
  }
  const code = verdicts.some((v) => v.code === 2) ? 2 : verdicts.some((v) => v.code !== 0) ? 1 : 0;
  const total = { fichiers: verdicts.reduce((s, v) => s + v.fichiers, 0), tests: verdicts.reduce((s, v) => s + v.tests, 0), secondes: Math.round((Date.now() - debut) / 1000) };
  fs.writeFileSync(path.join(SORTIE, "banc-tranches.json"), JSON.stringify({ code, total, verdicts }, null, 2));
  console.log(`BANC : ${code === 0 ? "VERT" : code === 2 ? "CASSÉ" : "ROUGE"} code ${code} — ${total.fichiers} fichiers ; ${total.tests} tests ; ${total.secondes} s (${(total.secondes / 60).toFixed(1)} min)`);
  process.exit(code);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await principal();
