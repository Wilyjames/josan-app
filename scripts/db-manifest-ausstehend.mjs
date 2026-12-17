// =============================================================================
// scripts/db-manifest-ausstehend.mjs — m02 : attribuer chaque écart du manifeste
// à la migration NON POSÉE qui le produit (Z1, 13.12.2026)
// =============================================================================
// `node scripts/db-manifest.mjs vergleich` est rouge de chaque écart entre la base
// reconstruite (PGlite, supabase/migrations) et la référence (manifest-produktion.json)
// qui n'est ni « akzeptiert » ni rangé sous « ausstehend » dans
// supabase/baseline/manifest-abweichungen.json. Après une pose partielle, les écarts
// des migrations du dépôt pas encore posées restent à ranger, version par version,
// comme l'a fait à la main la candidate de la pose 1 (10d7775a8d).
//
// L'outil reconstruit la base UNE fois, dans l'ordre officiel (migrationsReihenfolge),
// et lit le manifeste avant et après chaque migration dont la version manque au registre
// de la référence (« en attente »). Un écart non expliqué est attribué à la DERNIÈRE
// migration en attente qui change son entrée : c'est elle qui lui donne sa valeur
// reconstruite (la ligne tombe quand sa version entre au registre de la référence ;
// si l'écart reste, il rougit, comme le veut akzeptierteAbweichungen).
// Un écart qu'aucune migration en attente ne touche n'est PAS rangé : il est listé
// « sans auteur » (dérive de la référence, ou migration déjà posée qui diverge) et
// demande une raison mesurée, jamais « pour que ça passe ».
//
// Usage :
//   node scripts/db-manifest-ausstehend.mjs              → plan (stdout), n'écrit rien
//   node scripts/db-manifest-ausstehend.mjs --schreiben  → ajoute les ids sous « ausstehend »
// Lecture seule pour toute base : PGlite en mémoire et le fichier de référence.
// =============================================================================
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "./lib/migrations-bootstrap.mjs";
import { MANIFEST_SQL, BASELINE, ABWEICHUNGEN, akzeptierteAbweichungen, vergleichen } from "./db-manifest.mjs"; import { betriebsakteVor } from "./lib/betriebsakte.mjs";   // C19 : les actes d'exploitation de la prod, comme vergleich (C17)

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIGRATIONS = path.join(ROOT, "supabase", "migrations");

/** Lignes { s, k, v } du manifeste → Map « s:k » → v. */
function flach(zeilen) {
  const m = new Map();
  for (const { s, k, v } of zeilen) m.set(`${s}:${k}`, v);
  return m;
}

/** Ids dont la valeur diffère entre deux manifestes plats (apparus, disparus, changés). */
export function geaendert(vorher, nachher) {
  const ids = new Set();
  for (const [id, v] of nachher) if (!vorher.has(id) || vorher.get(id) !== v) ids.add(id);
  for (const id of vorher.keys()) if (!nachher.has(id)) ids.add(id);
  return ids;
}

/**
 * Attribution pure. `schritte` : [{ version, ids: Set }] dans l'ordre de reconstruction ;
 * `offen` : ids non expliqués. Rend { je: { version: [ids triés] }, ohne: [ids triés] } —
 * chaque id à la DERNIÈRE version qui le change.
 */
export function zuordnen(schritte, offen) {
  const letzte = new Map();
  for (const { version, ids } of schritte) for (const id of ids) letzte.set(id, version);
  const je = {}; const ohne = [];
  for (const id of [...offen].sort()) {
    const v = letzte.get(id);
    if (v) (je[v] ??= []).push(id); else ohne.push(id);
  }
  return { je: Object.fromEntries(Object.entries(je).sort(([a], [b]) => (a < b ? -1 : 1))), ohne };
}

/** Ajoute `je` sous abw.ausstehend : une version déjà là reçoit l'union triée de ses ids, une version
 *  neuve vient à la fin (dans l'ordre des versions) ; l'ordre des lignes existantes ne bouge pas. Rend la copie. */
export function einordnen(abw, je) {
  const aus = { ...(abw.ausstehend || {}) };
  for (const v of Object.keys(je).sort()) aus[v] = [...new Set([...(aus[v] || []), ...je[v]])].sort();
  return { ...abw, ausstehend: aus };
}

async function schritteLesen(offeneVersionen) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  const versionen = []; const schritte = [];
  let vorher = null;
  for (const f of await migrationsReihenfolge(MIGRATIONS)) {
    const version = f.split("_")[0]; if ((await betriebsakteVor(db, f)).length) vorher = null;   // C19 : un acte joué n'est l'auteur d'aucune migration
    const offen = offeneVersionen.has(version);
    if (offen && !vorher) vorher = flach((await db.query(MANIFEST_SQL)).rows);
    try { await db.exec(ohneSupabaseExtension(await readFile(path.join(MIGRATIONS, f), "utf8"))); }
    catch (e) { throw new Error(`reconstruction : ${f} échoue — ${String(e.message || e).split("\n")[0]}`); }
    versionen.push(version);
    if (offen) {
      const nachher = flach((await db.query(MANIFEST_SQL)).rows);
      schritte.push({ version, ids: geaendert(vorher, nachher) });
      vorher = nachher;
    } else vorher = null;   // une migration posée entre deux : relire avant la suivante en attente
  }
  const r = await db.query(MANIFEST_SQL);
  await db.close();
  const schema = {};
  for (const { s, k, v } of r.rows) (schema[s] ??= {})[k] = v;
  return { schritte, ist: { quelle: "pglite (supabase/migrations)", migrationen: versionen.sort(), schema } };
}

async function main() {
  const schreiben = process.argv.includes("--schreiben");
  const soll = JSON.parse(await readFile(BASELINE, "utf8"));
  const abw = JSON.parse(await readFile(ABWEICHUNGEN, "utf8"));
  const posiert = new Set(soll.migrationen);
  const alle = (await migrationsReihenfolge(MIGRATIONS)).map((f) => f.split("_")[0]);
  const offeneVersionen = new Set(alle.filter((v) => !posiert.has(v)));
  const { schritte, ist } = await schritteLesen(offeneVersionen);
  const { diff } = vergleichen(ist, soll, akzeptierteAbweichungen(abw, soll));
  const { je, ohne } = zuordnen(schritte, diff.map((d) => d.id));
  const n = Object.values(je).reduce((s, x) => s + x.length, 0);
  for (const [v, ids] of Object.entries(je)) console.log(`${v} : ${ids.length} écart(s)`);
  for (const id of ohne) console.log(`sans auteur : ${id}`);
  console.log(`\n${diff.length} écart(s) non expliqué(s) : ${n} attribué(s) à ${Object.keys(je).length} version(s) en attente, ${ohne.length} sans auteur (${offeneVersionen.size} migration(s) en attente).`);
  if (schreiben && n) {
    const neu = einordnen(abw, je);
    await writeFile(ABWEICHUNGEN, JSON.stringify(neu, null, 2) + "\n");
    console.log(`écrit : ${path.relative(ROOT, ABWEICHUNGEN)} (« ausstehend »)`);
  }
  process.exitCode = ohne.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main().catch((e) => { console.error(String(e.message || e)); process.exitCode = 2; });
