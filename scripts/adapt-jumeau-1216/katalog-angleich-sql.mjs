#!/usr/bin/env node
// =============================================================================
// C8 · pose 1217-d (REPRISE, 17.12.2026) — aligner la table jumeau_katalog_1216 DÉJÀ POSÉE (prod, staging) sur le catalogue
// du code de la pose (ablaeufeV2_1216.gen.json : 535 Abläufe). Écrit supabase/migrations/20261217201000_jumeau_katalog_angleich.sql
// et son inverse. Usage : node scripts/adapt-jumeau-1216/katalog-angleich-sql.mjs [--check]
//
// Base de départ : le relevé figé katalog-prod-1217.json (ce que 20261216400000 a posé vers 01h : 338 Abläufe dont 335 avec
// des pas hors paie, 943 lignes, ids du code), passé aux ids moteur (20261217200800, qui précède).
// La migration : un UPSERT par la clé (ablauf_id, nr) de CHAQUE ligne du catalogue de la pose — les lignes manquantes entrent,
// une ligne changée est remise à jour (seulement si elle diffère), une ligne identique n'est pas touchée. AUCUN DELETE : une
// ligne d'un Ablauf disparu du code reste (comptée dans l'en-tête ; inerte : aucun dossier ne porte ces ids). Idempotente.
// L'inverse : les lignes changées reprennent leurs valeurs du relevé ; les lignes insérées restent (aucun DELETE).
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import { motorId } from "../../src/lib/zwilling/motorId1217.js";
import { zeilenGepostet as zeilen } from "./katalog-sql.mjs";   // ROUGES 1218 : 201000 est posée : le code DE SON TEMPS (code + lignes retirées depuis par un delta)

const WURZEL = process.cwd();
const NAME = "20261217201000_jumeau_katalog_angleich";
const ZIEL = path.join(WURZEL, "supabase/migrations", `${NAME}.sql`);
const INVERS = path.join(WURZEL, "supabase/rollback", `${NAME}_inverse.sql`);
const PROD = JSON.parse(fs.readFileSync(path.join(WURZEL, "scripts/adapt-jumeau-1216/katalog-prod-1217.json"), "utf8")).zeilen;

const txt = (v) => (v == null ? "" : String(v).trim());
const q = (s) => `'${txt(s).replace(/'/g, "''")}'`;
const arr = (xs) => (xs.length ? `array[${xs.map(q).join(", ")}]::text[]` : "'{}'::text[]");
const tupel = (r) => `(${q(r.ablauf_id)}, ${q(r.ablauf_name)}, ${r.nr}, ${q(r.titel)}, ${q(r.profil)}, ${arr(r.auch)}, ${r.frist_werktage == null ? "null" : r.frist_werktage})`;
const schluessel = (r) => `${r.ablauf_id}#${r.nr}`;
const gleich = (a, b) => a.ablauf_name === b.ablauf_name && a.titel === b.titel && a.profil === b.profil
  && JSON.stringify(a.auch) === JSON.stringify(b.auch) && a.frist_werktage === b.frist_werktage;

/** Le relevé de la prod, aux ids moteur (après 200800). */
export function prodZeilen() { return PROD.map((r) => ({ ...r, ablauf_id: motorId(r.ablauf_id) })); }

/** Ce que la migration fait sur la prod : { neu, geaendert, gleich, verwaist } (lignes). */
export function bilanz() {
  const alt = new Map(prodZeilen().map((r) => [schluessel(r), r]));
  const neu = zeilen();
  const nk = new Set(neu.map(schluessel));
  const b = { neu: [], geaendert: [], gleich: [], verwaist: [] };
  for (const r of neu) { const a = alt.get(schluessel(r)); if (!a) b.neu.push(r); else if (gleich(a, r)) b.gleich.push(r); else b.geaendert.push({ vorher: a, nachher: r }); }
  for (const [k, a] of alt) if (!nk.has(k)) b.verwaist.push(a);
  return b;
}

export function migration() {
  const z = zeilen();
  const b = bilanz();
  const ablaeufe = (xs) => new Set(xs.map((r) => r.ablauf_id)).size;
  return `-- =============================================================================
-- ${NAME} · C8 pose 1217-d (REPRISE, 17.12.2026) — la table jumeau_katalog_1216 DÉJÀ POSÉE (prod et staging : 20261216400000
-- vers 01h, 335 Abläufe, 943 lignes) alignée sur le catalogue du code de la pose (${ablaeufe(z)} Abläufe, ${z.length} lignes hors paie).
-- GÉNÉRÉ par node scripts/adapt-jumeau-1216/katalog-angleich-sql.mjs (relevé figé : scripts/adapt-jumeau-1216/katalog-prod-1217.json).
-- À jouer APRÈS 20261217200800 (les ids longs passés aux ids moteur ; les 18 ids de plus de 40 caractères entrent ici sous leur id moteur).
-- Sur la prod, d'après le relevé : ${b.neu.length} lignes insérées (${ablaeufe(b.neu)} Abläufe), ${b.geaendert.length} lignes remises à jour (${ablaeufe(b.geaendert.map((x) => x.nachher))} Abläufe),
-- ${b.gleich.length} identiques (non touchées), ${b.verwaist.length} lignes d'Abläufe absents du code (${ablaeufe(b.verwaist)} Abläufe) GARDÉES : aucun DELETE ;
-- inertes (aucun dossier ne porte un id du catalogue tiré du code ; le client ne les montre pas).
-- UPSERT par la clé (ablauf_id, nr) ; une ligne n'est réécrite que si elle diffère. Idempotente ; sur une base neuve (400000
-- régénérée, même source) : rien ne change. Paie : aucun pas de paie (profil « lohn ») n'est écrit.
-- Inverse : supabase/rollback/${NAME}_inverse.sql (les lignes changées reprennent leurs valeurs ; les insérées restent).
-- =============================================================================
insert into public.jumeau_katalog_1216 as k (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values
${z.map((r) => `  ${tupel(r)}`).join(",\n")}
on conflict (ablauf_id, nr) do update
  set ablauf_name = excluded.ablauf_name, titel = excluded.titel, profil = excluded.profil, auch = excluded.auch, frist_werktage = excluded.frist_werktage
  where (k.ablauf_name, k.titel, k.profil, k.auch, k.frist_werktage)
        is distinct from (excluded.ablauf_name, excluded.titel, excluded.profil, excluded.auch, excluded.frist_werktage);
`;
}

export function invers() {
  const b = bilanz();
  const zur = b.geaendert.map((x) => x.vorher);
  return `-- =============================================================================
-- INVERSE de ${NAME}.sql (C8 pose 1217-d). GÉNÉRÉ par node scripts/adapt-jumeau-1216/katalog-angleich-sql.mjs.
-- Les ${zur.length} lignes que la migration a remises à jour reprennent leurs valeurs du relevé (par la clé). Les ${b.neu.length} lignes
-- insérées RESTENT (aucun DELETE en prod) : sous la clé concept:jumeau_ablaeufe_1216 AUS, rien ne les lit.
-- =============================================================================
${zur.length ? `update public.jumeau_katalog_1216 as k
   set ablauf_name = v.ablauf_name, titel = v.titel, profil = v.profil, auch = v.auch, frist_werktage = v.frist_werktage
  from (values
${zur.map((r) => `    ${tupel(r)}`).join(",\n")}
  ) as v (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage)
 where k.ablauf_id = v.ablauf_id and k.nr = v.nr;
` : "select 1;\n"}`;
}

const istHaupt = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (istHaupt) {
  const paare = [[ZIEL, migration()], [INVERS, invers()]];
  if (process.argv.includes("--check")) {   // ne vaut que pour une base neuve : figée depuis la pose 1217-d
    const falsch = paare.filter(([f, t]) => !fs.existsSync(f) || fs.readFileSync(f, "utf8") !== t).map(([f]) => path.relative(WURZEL, f));
    if (falsch.length) { console.error(`katalog-angleich : périmé : ${falsch.join(", ")}`); process.exit(1); }
    console.log("katalog-angleich : à jour");
  } else if (fs.existsSync(ZIEL) && !process.argv.includes("--neu-schreiben")) {
    // FIGÉE : 20261217201000 est appliquée en prod et en staging (pose 1217-d, 17.12) ; la récrire changerait une migration
    // posée. Le catalogue du code a bougé depuis (pose 1217 : d4_verwaltung_einsatz_freigabe retiré, il citait un fichier de
    // la paie) : ses lignes restent en base, inertes, comme les autres lignes d'Abläufe absents du code.
    console.log("katalog-angleich : figée (appliquée en prod) — rien n'est récrit ; --neu-schreiben pour une base qui ne l'a pas");
  } else {
    for (const [f, t] of paare) fs.writeFileSync(f, t);
    const b = bilanz();
    console.log(`katalog-angleich : ${b.neu.length} neuves, ${b.geaendert.length} changées, ${b.gleich.length} identiques, ${b.verwaist.length} gardées (absentes du code)`);
  }
}
