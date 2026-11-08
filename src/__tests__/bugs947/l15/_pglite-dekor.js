// ============================================================
//  BUGS-947 · L15 — LE DECOR PGLITE, POSE UNE FOIS.
//
//  Les migrations du depot supposent des extensions et des schemas que
//  Supabase fournit (pgcrypto, vault, pg_cron, pg_net) et que PGlite n'a pas.
//  Ce module les simule juste assez pour que les migrations se JOUENT — il ne
//  simule AUCUNE regle de droit : les policies, les predicats et les
//  permissions sont ceux du depot, joues tels quels.
//
//  Ecrit une fois ici plutot que recopie dans chaque banc : deux copies d'un
//  decor finissent par differer, et alors deux bancs ne mesurent plus la meme
//  base.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

export const MIG = path.join(process.cwd(), "supabase", "migrations");
export const SEED = path.join(process.cwd(), "supabase", "seed.sql");

// 26.10.2026 (M01/M04) : décor et ordre viennent de la procédure officielle,
// scripts/lib/migrations-bootstrap.mjs — la même que db-test, db-apply et
// db-manifest. Une seule copie : deux bancs mesurent la même base.
export { SUPABASE_DEKOR as DECOR, ohneSupabaseExtension, VORHER } from "../../../../scripts/lib/migrations-bootstrap.mjs";
import { ohneSupabaseExtension, VORHER } from "../../../../scripts/lib/migrations-bootstrap.mjs";

/** Les migrations, dans l'ordre, avec les deux que `VORHER` reordonne. */
export function migrationsListe() {
  return fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
}

/** Joue un fichier de migration, et NOMME celui qui tombe. */
export async function spielen(db, f) {
  try { await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"))); }
  catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
}

/** LES DROITS DE TABLE QUE SUPABASE POSE PAR DEFAUT, et que les migrations ne
 *  portent donc pas. C'est EXACTEMENT pour cela que la RLS compte : la porte
 *  REST est grande ouverte, seule la policy juge. */
export async function supabaseTischrechte(db) {
  await db.exec(`
    grant usage on schema public to authenticated, anon;
    grant select, insert, update, delete on all tables in schema public to authenticated;
  `);
}
