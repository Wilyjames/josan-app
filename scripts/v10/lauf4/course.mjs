// ============================================================
//  LAUF 4 · LA COURSE — LES VINGT-HUIT JOURS, ENCHAÎNÉS (18.10.2026).
//
//  POURQUOI CE PILOTE EXISTE. La colonne PRÜFSTAND du Gate Sweep ne lit pas le
//  code : elle lit les preuves DATÉES de la course, `BEWEIS-BANC-<jour>.jsonl`.
//  Tant qu'un jour n'est pas rejoué, aucune correction qui le concerne ne peut
//  s'y voir — on corrige, et l'écran continue d'afficher la mesure d'avant.
//  Le 18.10, deux défauts réels ont été fermés (le verrou du mois sur les deux
//  bornes d'un Leistungszeitraum, le journal manquant d'un Aushang) et ni l'un
//  ni l'autre n'a bougé d'un chiffre : leurs jours de preuve sont le 03.12 et
//  le 15.12, et rien ne les rejouait.
//
//  Le joueur d'UN jour existait déjà et il est juste :
//  `src/__tests__/lauf4/banc-jourjeu.test.js`, un jour par processus, parce
//  que la RAM d'un jour doit repartir avec lui (clause 285) et que l'horloge
//  se pose, jamais ne s'espère (leçon R17 de M7). Ce qui manquait est
//  seulement ce fichier : la course qui les appelle dans l'ordre.
//
//  CE QU'IL FAIT. Il énumère la fenêtre (21 jours, 26.11 → 16.12) puis les
//  sept jours d'hiver ciblés, et lance un processus par jour, en série.
//
//  LE SAUT D'HIVER. Le joueur part de l'instantané de la VEILLE. Entre le
//  16.12 et le 24.12 il n'y a pas de jour joué, donc pas de veille écrite :
//  pour ces jours-là, la course NOMME d'où l'on part (`K2_VEILLE`), qui est
//  le dernier jour joué avant lui. Le tableau du jour l'écrit dans
//  `herkunft`, pour que le saut se relise.
//
//  IL S'ARRÊTE AU PREMIER JOUR QUI TOMBE. Ce n'est pas de la prudence, c'est
//  la forme de la chose : le jour suivant part de l'instantané de celui-ci.
//  Continuer après une chute, c'est jouer les vingt jours restants sur un
//  monde qui n'a pas eu lieu, et ne s'en apercevoir qu'à la fin.
//
//  CE QU'IL N'EST PAS. Il ne juge rien et ne compte rien : les verdicts
//  vivent dans les preuves, et c'est `gate-sweep.test.js` qui les relit
//  ensuite pour écrire le registre. À jouer dans CET ordre, sinon le registre
//  parle des preuves d'avant.
//
//  USAGE
//    TZ=Europe/Berlin node scripts/v10/lauf4/course.mjs
//    TZ=Europe/Berlin node scripts/v10/lauf4/course.mjs --von 2026-12-03
//    TZ=Europe/Berlin node scripts/v10/lauf4/course.mjs --nur 2026-12-03,2026-12-15
//    TZ=Europe/Berlin node scripts/v10/lauf4/course.mjs --liste      (dit, ne joue pas)
//
//  Options :
//    --von <jour>   commence à ce jour (sa veille doit exister, sauf au J0)
//    --bis <jour>   s'arrête après ce jour
//    --nur a,b,c    ne joue que ces jours, dans l'ordre donné ; chacun part de
//                   l'instantané de sa propre veille, qui doit exister
//    --aus <dir>    dossier des preuves (défaut : docs/AUTOPILOT/VT2609/LAUF-4)
//    --liste        énumère les jours et les sauts, sans rien jouer
// ============================================================
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

import { FENSTER, WINTERTAGE } from "./geste-schema.mjs";

const HIER = dirname(fileURLToPath(import.meta.url));
const WURZEL = join(HIER, "..", "..", "..");
const LAUF4 = join(WURZEL, "docs", "AUTOPILOT", "VT2609", "LAUF-4");

const arg = (nom, repli = null) => {
  const i = process.argv.indexOf(nom);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : repli;
};
const drapeau = (nom) => process.argv.includes(nom);

/** Le lendemain d'un jour ISO, sans arithmétique de millisecondes : un pas
 *  d'un jour en millisecondes dérive au changement d'heure, et la fenêtre en
 *  traverse un. */
const lendemain = (tag) => {
  const d = new Date(`${tag}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};
const veilleDe = (tag) => {
  const d = new Date(`${tag}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

/** Les jours de la course, dans l'ordre : la fenêtre pleine, puis l'hiver. */
export function tageDerCourse() {
  const tage = [];
  for (let t = FENSTER.von; t <= FENSTER.bis; t = lendemain(t)) tage.push(t);
  return [...tage, ...WINTERTAGE];
}

/** Pour chaque jour, d'où il part : rien quand sa veille est le jour d'avant
 *  dans la course (le joueur la trouve tout seul), et sinon le dernier jour
 *  joué — le saut d'hiver, nommé. */
export function planDerCourse(tage) {
  return tage.map((tag, i) => {
    if (i === 0) return { tag, veille: null, sprung: false };
    const vorher = tage[i - 1];
    return veilleDe(tag) === vorher
      ? { tag, veille: null, sprung: false }
      : { tag, veille: vorher, sprung: true };
  });
}

function jourJouer({ tag, veille }, aus) {
  const env = { ...process.env, K2_JOUR: tag, K2_AUS: aus, TZ: "Europe/Berlin" };
  if (veille) env.K2_VEILLE = veille;
  else delete env.K2_VEILLE;
  const t0 = Date.now();
  const r = spawnSync(process.platform === "win32" ? "npx.cmd" : "npx",
    ["vitest", "run", "src/__tests__/lauf4/banc-jourjeu.test.js"],
    { cwd: WURZEL, env, encoding: "utf8", stdio: "pipe", shell: process.platform === "win32" });
  return { code: r.status, dauer: Math.round((Date.now() - t0) / 1000),
    sortie: String(r.stdout || "") + String(r.stderr || "") };
}

function main() {
  const aus = arg("--aus", LAUF4);
  let tage = tageDerCourse();
  const nur = arg("--nur");
  if (nur) tage = nur.split(",").map((x) => x.trim()).filter(Boolean);
  const von = arg("--von");
  const bis = arg("--bis");
  if (von) tage = tage.filter((t) => t >= von);
  if (bis) tage = tage.filter((t) => t <= bis);

  const plan = nur
    // Avec --nur, chaque jour part de SA veille : on ne suppose pas que les
    // jours nommés se suivent, et on le dit si l'instantané manque.
    ? tage.map((tag) => ({ tag, veille: null, sprung: false }))
    : planDerCourse(tage);

  if (drapeau("--liste")) {
    console.log(`${plan.length} jours, preuves dans ${aus}`);
    for (const p of plan)
      console.log(`  ${p.tag}${p.sprung ? `   (saut : part de ${p.veille})` : ""}`);
    return 0;
  }

  // La veille du PREMIER jour doit exister, sinon le joueur ne sait pas d'où
  // partir — sauf au J0, qu'il sait bâtir lui-même.
  const premier = plan[0];
  if (premier) {
    const depart = premier.veille || veilleDe(premier.tag);
    const datei = join(aus, `SCHNAPPSCHUSS-BANC-${depart}.json`);
    if (depart !== FENSTER.j0 && !existsSync(datei)) {
      console.error(`L'instantané de départ manque : ${datei}`);
      console.error("Jouer les jours qui précèdent, ou nommer un départ avec --von.");
      return 1;
    }
  }

  console.log(`COURSE LAUF 4 — ${plan.length} jours, un processus par jour, en série.`);
  console.log(`Preuves : ${aus}`);
  const bilan = [];
  for (const [i, p] of plan.entries()) {
    const tete = `[${String(i + 1).padStart(2)}/${plan.length}] ${p.tag}`
      + (p.sprung ? ` (part de ${p.veille})` : "");
    process.stdout.write(`${tete} ... `);
    const r = jourJouer(p, aus);
    bilan.push({ tag: p.tag, code: r.code, dauer: r.dauer });
    if (r.code === 0) { console.log(`ok, ${r.dauer} s`); continue; }
    console.log(`TOMBÉ (code ${r.code}), ${r.dauer} s`);
    console.log("--- les dernières lignes de ce jour ---");
    console.log(r.sortie.split(/\r?\n/).slice(-40).join("\n"));
    console.error(`\nLa course s'arrête à ${p.tag} : le jour suivant partirait de son`);
    console.error("instantané, et cet instantané n'a pas eu lieu.");
    console.error(`Joués avant lui : ${bilan.filter((b) => b.code === 0).map((b) => b.tag).join(", ") || "aucun"}`);
    return 1;
  }
  const total = bilan.reduce((a, b) => a + b.dauer, 0);
  console.log(`\nCOURSE FINIE — ${bilan.length} jours joués, ${Math.round(total / 60)} min.`);
  console.log("Le registre ne le sait pas encore. Ensuite, et dans cet ordre :");
  console.log("  ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js");
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`.replace(/\\/g, "/")
  || process.argv[1] && process.argv[1].endsWith("course.mjs")) {
  process.exit(main());
}
