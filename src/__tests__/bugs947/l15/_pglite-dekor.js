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
export { ohneSupabaseExtension, VORHER } from "../../../../scripts/lib/migrations-bootstrap.mjs";
import { ohneSupabaseExtension, VORHER, SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE } from "../../../../scripts/lib/migrations-bootstrap.mjs";
// 12.11.2026 · M2 (decor-privileges, mesure) : le décor pose AUSSI les privilèges par défaut de la plateforme
// AVANT les migrations (méthode de m2-s-droits/_welt.js, scripts/audit-rls.mjs) ; les `revoke` des migrations restent.
export const DECOR = SUPABASE_DEKOR + "\n" + SUPABASE_STANDARDRECHTE;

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
  // 12.11.2026 · M2 (decor-privileges) : un monde posé avec DECOR porte les privilèges par défaut de la plateforme
  // depuis AVANT les migrations — il ne faut RIEN rendre ici, sinon les `revoke` des migrations s'effacent.
  // Un monde posé autrement (SUPABASE_DEKOR seul, d'autres outils) garde l'ancien geste.
  const standard = (await db.query(`select count(*)::int n from pg_default_acl d join pg_namespace n on n.oid = d.defaclnamespace
    where n.nspname = 'public' and d.defaclobjtype = 'r'`)).rows[0].n > 0;
  if (standard) { await db.exec("grant usage on schema public to authenticated, anon;"); return; }
  await db.exec(`
    grant usage on schema public to authenticated, anon;
    grant select, insert, update, delete on all tables in schema public to authenticated;
  `);
  await spaltenRechteSetzen(db);
}

/** 12.11.2026 · M2 (trouvé par smart-f4, m2/fuites-kv-1112 @9eacf4397a) — LES DROITS PAR COLONNE DES
 *  MIGRATIONS. Le SELECT de table ci-dessus effaçait ceux qu'elles posent (20260718400000 §11 :
 *  public.mitarbeiter ; 20260912230000 : public.sicherungen) : un banc voyait « authenticated lit
 *  mitarbeiter.geburtstag », la prod répond 42501. On les repose tels que la DERNIÈRE migration qui
 *  les écrit (grant select (…) on public.<t> to … authenticated …), seulement si la table et la colonne
 *  existent dans ce monde (un banc joue parfois sans une migration). Les autres tables : inchangées.
 *  Banc : src/__tests__/m2-decor-colonnes-1112/decor-spaltenrechte-pglite.test.js. */
export function spaltenRechteAusMigrationen(liste = migrationsListe()) {
  const letzte = {};
  for (const f of liste) {
    const t = fs.readFileSync(path.join(MIG, f), "utf8").replace(/--[^\n]*/g, "");
    for (const m of t.matchAll(/grant\s+select\s*\(([^)]*)\)\s*on\s+(?:table\s+)?public\.(\w+)\s+to\s+([^;]*);/gi)) {
      if (/\bauthenticated\b/i.test(m[3])) letzte[m[2]] = m[1].split(",").map((c) => c.trim().replace(/^"|"$/g, "")).filter(Boolean);
    }
  }
  return letzte;
}
export async function spaltenRechteSetzen(db) {
  for (const [tab, cols] of Object.entries(spaltenRechteAusMigrationen())) {
    const da = (await db.query(`select a.attname c from pg_attribute a where a.attrelid = to_regclass('public.' || quote_ident($1))
      and a.attnum > 0 and not a.attisdropped and a.attname = any ($2::text[])`, [tab, cols])).rows.map((r) => r.c);
    if (!da.length) continue;
    await db.exec(`revoke select on public."${tab}" from authenticated;
      grant select (${da.map((c) => `"${c}"`).join(", ")}) on public."${tab}" to authenticated;`);
  }
}
