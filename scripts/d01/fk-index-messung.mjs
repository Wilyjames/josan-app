// =============================================================================
// scripts/d01/fk-index-messung.mjs — D01 (Audit 26.10) : le GAIN mesuré des
// index de FK, en local, sur une base reconstruite et des DONNÉES INVENTÉES.
// =============================================================================
// La vérification de FK (ON DELETE SET NULL / CASCADE / NO ACTION) cherche,
// pour CHAQUE ligne parent supprimée, les lignes filles : `select 1 from fille
// where col = $1`. Sans index couvrant, c'est un Seq Scan de la fille par ligne
// supprimée. plan_woche_schreiben et backfill_woche_* suppriment des schichten
// et des schicht_zeilen à chaque enregistrement de semaine.
//
// Ce script : reconstruit la base (procédure officielle), remplit les filles
// candidates de N lignes inventées, puis mesure
//   ① EXPLAIN (sans ANALYZE) de la recherche RI, nœud et coût ;
//   ② le temps d'un DELETE de K parents (dans une transaction annulée) ;
//   ③ le coût d'écriture : INSERT de M lignes filles.
// Deux passes : sans puis avec la migration D01. Sortie JSON sur stdout.
//
//   node scripts/d01/fk-index-messung.mjs [--n 20000] [--k 50]
// =============================================================================
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../lib/migrations-bootstrap.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const MIGRATIONS = path.join(ROOT, "supabase", "migrations");
export const D01_MIGRATION = "20261031120500_d01_fk_index_planschreiben.sql";

/** Les FK du chemin d'écriture de la semaine (parent supprimé à l'enregistrement). */
export const KANDIDATEN = [
  ["schichten", "anwesenheit_befunde", "schicht_id"],
  ["schichten", "anwesenheit_selbstmeldungen", "schicht_id"],
  ["schichten", "durchfuehrung_befunde", "schicht_id"],
  ["schichten", "einsatz_kontrollen", "schicht_id"],
  ["schichten", "ist_zeiten", "schicht_id"],
  ["schichten", "ln_klaerungen", "schicht_id"],
  ["schichten", "lohn_klaerungsfaelle", "schicht_id"],
  ["schichten", "planungs_faelle", "schicht_id"],
  ["schichten", "sonstige_antraege", "schicht_id"],
  ["schichten", "stellungnahmen", "schicht_id"],
  ["schichten", "whatsapp_rueckmeldungen", "schicht_id"],
  ["schichten", "zeitbefunde", "schicht_id"],
  ["schicht_zeilen", "schicht_bestaetigungen", "schicht_zeile_id"],
  ["zuweisungen", "schicht_zeilen", "zuweisung_id"],
  ["zuweisungen", "schicht_bestaetigungen", "zuweisung_id"],
  ["zuweisungen", "planungs_faelle", "zuweisung_id"],
];

/** Valeurs fixées là où un CHECK refuse la valeur inventée générique. */
const ZUSATZ = {
  stellungnahmen: { baustelle_text: "'synthetisch'" },
  whatsapp_rueckmeldungen: { antwort: "'bestaetigt'", schicht_key: "'s-' || g" },
  zeitbefunde: { durchfuehrung: "'offen'", praesenz: "'offen'", sid: "'s-' || g", befund_schluessel: "'s:' || g || '|p:1'" },
};

export async function basis({ mitD01 }) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of await migrationsReihenfolge(MIGRATIONS)) {
    if (!mitD01 && f === D01_MIGRATION) continue;
    await db.exec(ohneSupabaseExtension(await readFile(path.join(MIGRATIONS, f), "utf8")));
  }
  return db;
}

const ident = (s) => '"' + String(s).replace(/"/g, '""') + '"';

/** Valeur inventée pour une colonne NOT NULL sans défaut, selon son type. */
function erfunden(typ, enumWert) {
  if (enumWert) return `'${enumWert}'`;
  if (typ === "uuid") return "gen_random_uuid()";
  if (/^(integer|bigint|smallint)/.test(typ)) return "(g % 7)";
  if (/^(numeric|real|double)/.test(typ)) return "0";
  if (typ === "boolean") return "false";
  if (typ === "date") return "current_date";
  if (/^timestamp/.test(typ)) return "now()";
  if (/^time/.test(typ)) return "'08:00'";
  if (typ === "jsonb" || typ === "json") return "'{}'";
  if (/\[\]$/.test(typ)) return "'{}'";
  return "'synthetisch-' || g || '-' || substr(md5(random()::text), 1, 8)";
}

/** Remplit `tabelle` de n lignes inventées ; `fest` = { colonne: expression SQL } ($1 = ids parents). */
export async function fuellen(db, tabelle, n, fest = {}, parentIds = []) {
  const spalten = (await db.query(`
    select a.attname as s, format_type(a.atttypid, a.atttypmod) as t,
           (select e.enumlabel from pg_enum e where e.enumtypid = a.atttypid order by e.enumsortorder limit 1) as e
      from pg_attribute a left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
     where a.attrelid = $1::regclass and a.attnum > 0 and not a.attisdropped and a.attnotnull and d.adbin is null
       and a.attidentity = '' and a.attgenerated = ''`, [`public.${tabelle}`])).rows;
  fest = { ...(ZUSATZ[tabelle] || {}), ...fest };
  const frei = spalten.filter((x) => !(x.s in fest));
  const namen = [...Object.keys(fest), ...frei.map((x) => x.s)];
  const werte = [...Object.values(fest), ...frei.map((x) => erfunden(x.t, x.e))];
  await db.exec("set session_replication_role = replica");   // ni triggers ni FK : données de banc
  try {
    await db.query(`insert into public.${ident(tabelle)} (${namen.map(ident).join(", ")})
                    select ${werte.join(", ")} from generate_series(1, ${Number(n)}) g`,
    /\$1/.test(werte.join()) ? [parentIds] : []);
  } finally { await db.exec("set session_replication_role = origin"); }
  await db.exec(`analyze public.${ident(tabelle)}`);
}

export const AUF_PARENT = "($1::uuid[])[1 + (g % array_length($1::uuid[], 1))]";

export async function riPlan(db, fille, col) {
  const r = await db.query(`explain (format json) select 1 from public.${ident(fille)} where ${ident(col)} = (select ${ident(col)} from public.${ident(fille)} limit 1)`);
  const roh = Object.values(r.rows[0])[0];
  const plan = (typeof roh === "string" ? JSON.parse(roh) : roh)[0].Plan;
  // le nœud qui lit la fille (sous le paramètre InitPlan)
  const lit = (p) => (p["Relation Name"] === fille && p["Parent Relationship"] !== "InitPlan" ? p : (p.Plans || []).map(lit).find(Boolean));
  const k = lit(plan) || plan;
  return { knoten: k["Node Type"], kosten: plan["Total Cost"] };
}

/** Remplit les parents puis les filles candidates ; rend les ids parents. */
// Les k premiers parents ne sont référencés par aucune fille : leur DELETE
// passe même sous une FK NO ACTION, et chaque vérification RI cherche quand
// même dans toute la fille — exactement le cas d'une semaine réenregistrée.
export const FREI = 200;
export async function aufbauen(db, { n, parents = 2000 }) {
  const ids = {};
  for (const p of ["schichten", "schicht_zeilen", "zuweisungen"]) {
    await fuellen(db, p, parents);
    ids[p] = (await db.query(`select id from public.${ident(p)}`)).rows.map((r) => r.id);
  }
  for (const [p, f, c] of KANDIDATEN) await fuellen(db, f, n, { [c]: AUF_PARENT }, ids[p].slice(FREI));
  return ids;
}

/** Temps d'un DELETE de k parents (transaction annulée : la base ne change pas). */
export async function loeschZeit(db, parent, ids, k) {
  const t0 = performance.now();
  await db.exec("begin");
  try { await db.query(`delete from public.${ident(parent)} where id = any($1::uuid[])`, [ids.slice(0, k)]); }
  finally { await db.exec("rollback"); }
  return Math.round(performance.now() - t0);
}

export async function messen({ mitD01, n, k = FREI }) {
  const db = await basis({ mitD01 });
  try {
    const ids = await aufbauen(db, { n });
    const plaene = [];
    for (const [p, f, c] of KANDIDATEN) plaene.push({ parent: p, fille: f, col: c, ...(await riPlan(db, f, c)) });
    const loeschen_ms = {};
    for (const p of ["schichten", "schicht_zeilen", "zuweisungen"]) loeschen_ms[p] = await loeschZeit(db, p, ids[p], k);
    const t0 = performance.now();
    await fuellen(db, "ist_zeiten", n, { schicht_id: AUF_PARENT }, ids.schichten.slice(FREI));
    const einfuegen_ms = Math.round(performance.now() - t0);
    return { mitD01, n, k, seq_scans: plaene.filter((x) => x.knoten === "Seq Scan").length, plaene, loeschen_ms, einfuegen_ist_zeiten_ms: einfuegen_ms };
  } finally { await db.close(); }
}

async function main() {
  const a = process.argv.slice(2);
  const opt = (k, d) => (a.includes(k) ? Number(a[a.indexOf(k) + 1]) : d);
  const n = opt("--n", 20000), k = opt("--k", 50);
  const vorher = await messen({ mitD01: false, n, k });
  const nachher = await messen({ mitD01: true, n, k });
  console.log(JSON.stringify({ daten: "inventées", vorher, nachher }, null, 1));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
