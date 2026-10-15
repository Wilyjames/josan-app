#!/usr/bin/env node
// ============================================================
//  LAUF 4 · LE JOUEUR DE LA SUITE DU LAUF 4, EN UN TEMPS FINI.
//
//  POURQUOI CET OUTIL EXISTE (15.10.2026).
//  La porte de sortie de la phase A est « la suite complète verte ». Elle est
//  restée OUVERTE dix trains sans que personne le voie, et la cause n'était pas
//  un rouge caché : c'était qu'ON NE POUVAIT PAS LA JUGER.
//    · le banc officiel du train (`.claude/skills/lauf4-train/SKILL.md` §6) ne
//      nomme que ONZE des fichiers de `src/__tests__/lauf4/` ; les autres sont
//      dans l'angle mort, et c'est ainsi qu'`imports-pass.test.js` est resté
//      rouge depuis avant le train 78 ;
//    · la suite entière, elle, ne FINIT PAS. Mesuré le 15.10 : plus de quinze
//      minutes sans verdict. Un contrôle qu'on abandonne est un contrôle qui
//      n'existe pas.
//
//  CE QUE CET OUTIL FAIT, ET CE QU'IL NE FAIT PAS.
//    · il joue TOUS les fichiers de `src/__tests__/lauf4/` (il les COMPTE, il
//      ne les énumère pas à la main : une liste écrite à la main est la cause
//      même de l'angle mort) ;
//    · il les joue EN SÉRIE (`--no-file-parallelism`). Ce n'est pas un réglage
//      de confort : joués en parallèle, ces fichiers se disputent les artefacts
//      que la chaîne du train vient de réécrire, et rendent de FAUX ROUGES
//      (mesuré au train 86 : 4 rouges dans `liens.test.js` au premier passage,
//      11 verts rejoué seul, 168 verts rejoué à douze en série) ;
//    · il les joue par TRANCHES, chacune dans son propre processus. Deux
//      raisons mesurées : un banc de cette suite brûle 1 à 2 Go de RSS, et
//      cette machine porte 7,2 Go pour 16 CPU (défaut n°285) ; et une tranche
//      qui ne finit pas ne doit pas emporter le verdict des autres ;
//    · il donne à chaque tranche une ÉCHÉANCE D'HORLOGE (`--budget`, en
//      secondes). UNE ÉCHÉANCE N'EST PAS UN SEUIL DE BANC : elle ne rend
//      aucun essai vert et n'en relève aucun. Elle transforme « la suite ne
//      finit pas » — qui n'est pas un verdict — en un fait NOMMÉ : cette
//      tranche-ci n'a pas fini en N secondes, et voilà laquelle.
//
//  LE VERDICT. Une ligne par tranche, puis un bilan : fichiers, essais, verts,
//  rouges, sautés, durée, et un code de sortie NU — 0 seulement si tout est
//  vert ET que rien n'a dépassé son échéance.
//
//  Usage :
//    node scripts/v10/lauf4/suite.mjs [--tranche 15] [--budget 900]
//                                     [--dossier src/__tests__/lauf4]
//                                     [--sortie <fichier.json>] [--depuis <n>]
// ============================================================
import { spawn, spawnSync } from "node:child_process";
import { readdirSync, writeFileSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const RACINE = fileURLToPath(new URL("../../..", import.meta.url));

// ------------------------------------------------------------
//  Les arguments
// ------------------------------------------------------------
const ARG = (nom, defaut) => {
  const i = process.argv.indexOf(`--${nom}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : defaut;
};
const TRANCHE = Number(ARG("tranche", 15));
const BUDGET = Number(ARG("budget", 900));
const DOSSIER = ARG("dossier", join("src", "__tests__", "lauf4"));
const SORTIE = ARG("sortie", null);
const DEPUIS = Number(ARG("depuis", 0));

// ------------------------------------------------------------
//  Les fichiers : COMPTÉS, jamais énumérés à la main
// ------------------------------------------------------------
/** Tous les fichiers d'essai sous `dir`, en chemins relatifs à la racine, triés. */
export function fichierSammeln(dir) {
  const out = [];
  const gehen = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const p = join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "node_modules") gehen(p); continue; }
      if (/\.test\.(js|jsx|mjs)$/.test(e.name)) out.push(relative(RACINE, p).split(sep).join("/"));
    }
  };
  gehen(join(RACINE, dir));
  return out;
}

/** Les tranches : des paquets de `n` fichiers, dans l'ordre. */
export const tranchen = (fichiers, n) => {
  const out = [];
  for (let i = 0; i < fichiers.length; i += n) out.push(fichiers.slice(i, i + n));
  return out;
};

// ------------------------------------------------------------
//  Une tranche
// ------------------------------------------------------------
const nombre = (x) => (Number.isFinite(x) ? x : 0);

/** Le bilan que vitest écrit en JSON, relu : fichiers, essais, verdicts. */
export function bilanLesen(datei) {
  const j = JSON.parse(readFileSync(datei, "utf8"));
  const essais = (j.testResults || []).flatMap((f) => f.assertionResults || []);
  return {
    fichiers: (j.testResults || []).length,
    fichiersRouges: (j.testResults || []).filter((f) => f.status === "failed").length,
    essais: essais.length,
    verts: nombre(j.numPassedTests) || essais.filter((t) => t.status === "passed").length,
    rouges: nombre(j.numFailedTests) || essais.filter((t) => t.status === "failed").length,
    sautes: nombre(j.numPendingTests) + nombre(j.numTodoTests),
    rougesNommes: essais.filter((t) => t.status === "failed").map((t) => t.fullName).slice(0, 20),
  };
}

/**
 * Joue une tranche dans son propre processus, en série, avec son échéance.
 * Rend { code, depasse, dauer_ms, bilan } ; `code` est le code de sortie NU de
 * vitest, `depasse` dit que l'échéance a tué le processus avant son verdict.
 */
export function trancheSpielen(fichiers, { budget = BUDGET, cwd = RACINE } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "lauf4-suite-"));
  const bilan = join(dir, "bilan.json");
  const t0 = Date.now();
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [
      join(cwd, "node_modules", "vitest", "vitest.mjs"), "run",
      ...fichiers, "--no-file-parallelism",
      "--reporter=json", `--outputFile=${bilan}`,
    ], { cwd, env: { ...process.env, TZ: "Europe/Berlin", CI: "1" }, stdio: ["ignore", "pipe", "pipe"] });
    let journal = "";
    p.stdout.on("data", (d) => { journal += d; });
    p.stderr.on("data", (d) => { journal += d; });
    let depasse = false;
    // ARRÊTER UNE TÂCHE N'ARRÊTE PAS CE QU'ELLE A LANCÉ. `vitest run` lance ses
    // propres processus de travail ; tuer le seul parent les laisserait brûler
    // du CPU pendant la tranche SUIVANTE, et la durée mesurée là-bas ne dirait
    // plus rien de cette tranche-là. On tue donc l'ARBRE (`taskkill /T` sous
    // Windows, le groupe de processus ailleurs), et on tue le parent ensuite
    // pour que `close` tombe de toute façon.
    const montre = setTimeout(() => {
      depasse = true;
      try {
        if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(p.pid), "/t", "/f"], { stdio: "ignore" });
        else process.kill(-p.pid, "SIGKILL");
      } catch { /* le parent est tué juste après */ }
      try { p.kill("SIGKILL"); } catch { /* déjà mort */ }
    }, budget * 1000);
    p.on("close", (code) => {
      clearTimeout(montre);
      let b = null;
      try { b = bilanLesen(bilan); } catch { b = null; }
      try { rmSync(dir, { recursive: true, force: true }); } catch { /* le tmp se nettoie seul */ }
      resolve({ code, depasse, dauer_ms: Date.now() - t0, bilan: b, journal: journal.slice(-4000) });
    });
  });
}

// ------------------------------------------------------------
//  La suite
// ------------------------------------------------------------
const hms = (ms) => {
  const s = Math.round(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

async function main() {
  const fichiers = fichierSammeln(DOSSIER);
  const paquets = tranchen(fichiers, TRANCHE).slice(DEPUIS);
  console.log(`LAUF 4 · la suite de ${DOSSIER}`);
  console.log(`  ${fichiers.length} fichiers · ${paquets.length} tranches de ${TRANCHE} · échéance ${BUDGET} s par tranche · en série`);
  console.log("  commande de chaque tranche : node node_modules/vitest/vitest.mjs run <fichiers> --no-file-parallelism (TZ=Europe/Berlin)");
  console.log("");
  const t0 = Date.now();
  const lignes = [];
  const somme = { fichiers: 0, essais: 0, verts: 0, rouges: 0, sautes: 0, fichiersRouges: 0 };
  const depassees = []; const rougesNommes = [];
  for (const [i, paquet] of paquets.entries()) {
    const num = `${String(i + 1 + DEPUIS).padStart(2, "0")}/${String(paquets.length + DEPUIS).padStart(2, "0")}`;
    process.stdout.write(`  tranche ${num} (${paquet.length} fichiers) … `);
    const r = await trancheSpielen(paquet, { budget: BUDGET });
    const b = r.bilan;
    if (b) { for (const k of Object.keys(somme)) somme[k] += nombre(b[k]); rougesNommes.push(...b.rougesNommes); }
    if (r.depasse) depassees.push({ tranche: num, fichiers: paquet, budget_s: BUDGET });
    console.log(r.depasse
      ? `ÉCHÉANCE DÉPASSÉE après ${hms(r.dauer_ms)} — AUCUN VERDICT · ${paquet.join(" ")}`
      : `code ${r.code} · ${hms(r.dauer_ms)} · ${b ? `${b.essais} essais, ${b.verts} verts, ${b.rouges} rouges, ${b.sautes} sautés` : "bilan illisible"}`);
    lignes.push({ tranche: num, fichiers: paquet, code: r.code, depasse: r.depasse, dauer_ms: r.dauer_ms, bilan: b });
  }
  const dauer = Date.now() - t0;
  // Le code de sortie NU : 0 seulement si tout est vert ET que rien n'a dépassé.
  const code = depassees.length || somme.rouges || somme.fichiersRouges ? 1 : 0;
  console.log("");
  console.log(`BILAN · ${fichiers.length} fichiers demandés, ${somme.fichiers} joués, ${somme.fichiersRouges} rouges`);
  console.log(`        ${somme.essais} essais : ${somme.verts} verts, ${somme.rouges} rouges, ${somme.sautes} sautés`);
  console.log(`        durée ${hms(dauer)} (${Math.round(dauer / 1000)} s) · ${depassees.length} tranche(s) hors échéance`);
  for (const d of depassees) console.log(`        HORS ÉCHÉANCE ${d.tranche} (> ${d.budget_s} s) : ${d.fichiers.join(" ")}`);
  for (const n of rougesNommes.slice(0, 25)) console.log(`        ROUGE : ${n}`);
  console.log(`CODE DE SORTIE ${code}`);
  if (SORTIE) writeFileSync(SORTIE, JSON.stringify({ dossier: DOSSIER, tranche: TRANCHE, budget_s: BUDGET,
    demandes: fichiers.length, ...somme, dauer_ms: dauer, depassees, rougesNommes, lignes, code }, null, 1) + "\n");
  process.exit(code);
}

if (/suite\.mjs$/.test(process.argv[1] || "")) main();
