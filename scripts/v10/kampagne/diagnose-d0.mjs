// ============================================================
//  VT2609 · LAUF 3 · DIAGNOSE D0 — PHOTO DE LECTURE SEULE DU STAGING, AVANT LE J0.
//
//  08.10.2026. L'ancien instantané de clôture (`scripts/v10/tmp/
//  _vt2609-schnappschuss.mjs`, nommé dans la mémoire du LAUF 2 et dans la
//  Phase 0 du KONZEPT LAUF 3 §9) N'EXISTE PLUS DANS LE DÉPÔT : `scripts/v10/
//  tmp/` est sous `.gitignore` (ligne 36), et ce fichier était un outil
//  ÉPHÉMÈRE du 01.10, jamais commité, effacé avec le reste du dossier
//  `tmp/` après usage. Ce script est donc NEUF — il rend le même service en
//  SELECT seul, par la même porte (`scripts/v10/balayage/sql-mondes.mjs`),
//  jamais par un outil d'écriture lancé « pour voir » (leçon du 08.10,
//  `rollen-konten.mjs --help` → cinq comptes en production).
//
//  CE QU'IL LIT, EN SELECT SEUL, ET RIEN D'AUTRE :
//   · app_state du STAGING (jamais la production — refusé explicitement) ;
//   · `plan:week:KW42` (12.10.2026) et `plan:week:KW43` (19.10.2026), les
//     deux semaines que le KONZEPT §2 demande d'inscrire à la Diagnose D0
//     « sans y toucher » ;
//   · un relevé de taille (`pg_column_size`) de quelques clefs lourdes
//     connues (§2 bis du KONZEPT : state:eventlog, state:eventlog_archiv*),
//     pour comparer au relevé du 08.10 sans rien modifier.
//
//  Usage : node scripts/v10/kampagne/diagnose-d0.mjs [--staging]
//  (--staging est la SEULE cible acceptée ; toute autre valeur refuse.)
//  Écrit : docs/AUTOPILOT/VT2609/DIAGNOSE-D0.json (lecture seule du sol ;
//  AUCUNE ligne SQL de ce fichier ne commence par autre chose que SELECT).
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { sql } from "../balayage/sql-mondes.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const REPO = join(ici, "..", "..", "..");
const DOSSIER = join(REPO, "docs", "AUTOPILOT", "VT2609");

export const SEMAINES = [
  { label: "KW42", date: "2026-10-12" },
  { label: "KW43", date: "2026-10-19" },
];

export const CLEFS_POIDS = [
  "state:eventlog",
  "state:eventlog_archiv",
  "state:notifv2",
];

/** Toutes les requêtes de cet outil : SELECT seul, jamais un autre verbe. */
export function requetes() {
  const semaines = SEMAINES.map((s) => `SELECT value FROM public.app_state WHERE key = 'plan:week:${s.label}'`);
  const poids = `SELECT key, pg_column_size(value) AS octets FROM public.app_state WHERE key = ANY(ARRAY[${CLEFS_POIDS.map((k) => `'${k}'`).join(",")}])`;
  const taille = `SELECT pg_size_pretty(pg_database_size(current_database())) AS taille_base`;
  return { semaines, poids, taille };
}

function seulementSelect(q) {
  if (!/^\s*SELECT\b/i.test(q)) throw new Error(`requête refusée (pas un SELECT) : ${q.slice(0, 80)}`);
}

async function main() {
  const argv = process.argv.slice(2);
  const cibles = ["--production", "--prod", "--miroir"];
  const refuse = cibles.find((c) => argv.includes(c));
  if (refuse) throw new Error(`cible refusée : ${refuse} — cet outil ne lit que --staging`);
  if (!argv.includes("--staging") && argv.length > 0) throw new Error("usage : node scripts/v10/kampagne/diagnose-d0.mjs [--staging]");
  const env = "staging";

  const { semaines, poids, taille } = requetes();
  const resultatsSemaines = [];
  for (let i = 0; i < SEMAINES.length; i += 1) {
    seulementSelect(semaines[i]);
    const r = await sql(env, semaines[i]);
    resultatsSemaines.push({ semaine: SEMAINES[i].label, date: SEMAINES[i].date, porteUnPlan: Array.isArray(r) && r.length > 0 && r[0].value != null, lignes: Array.isArray(r) ? r.length : 0 });
  }
  seulementSelect(poids);
  const poidsR = await sql(env, poids);
  seulementSelect(taille);
  const tailleR = await sql(env, taille);

  mkdirSync(DOSSIER, { recursive: true });
  const sortie = join(DOSSIER, "DIAGNOSE-D0.json");
  writeFileSync(sortie, JSON.stringify({
    _: "VT2609 LAUF 3 · Diagnose D0 — lecture seule du staging avant le J0 (25.11.2026 à l'horloge de test). Aucune écriture.",
    erzeugt: new Date().toISOString(),
    cible: env,
    semaines: resultatsSemaines,
    poidsClefs: poidsR,
    tailleBase: tailleR,
  }, null, 1) + "\n");
  console.log(`[diagnose-d0] écrit ${sortie} (lecture seule, ${env})`);
}

const estAppelDirect = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (estAppelDirect) {
  main().catch((e) => { console.error(e); process.exitCode = 1; });
}
