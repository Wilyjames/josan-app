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
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

export const MIG = path.join(process.cwd(), "supabase", "migrations");
export const SEED = path.join(process.cwd(), "supabase", "seed.sql");

// 26.10.2026 (M01/M04) : décor et ordre viennent de la procédure officielle,
// scripts/lib/migrations-bootstrap.mjs — la même que db-test, db-apply et
// db-manifest. Une seule copie : deux bancs mesurent la même base.
export { SUPABASE_DEKOR as DECOR, ohneSupabaseExtension, VORHER } from "../../../../scripts/lib/migrations-bootstrap.mjs";
import { ohneSupabaseExtension, VORHER, nachher } from "../../../../scripts/lib/migrations-bootstrap.mjs";

/** Les migrations, dans l'ordre, avec les deux que `VORHER` reordonne. */
export function migrationsListe() {
  return fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
}

/** Joue un fichier de migration, et NOMME celui qui tombe. */
export async function spielen(db, f) {
  try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
  catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
}

/** UN MONDE « SANS » (24.12.2026, P1). Un banc qui compare « avec » et « sans » une migration construit l'arbre moins elle. Les poses strictes (depuis le 21.12.) cherchent
 *  leur phrase dans le corps d'une fonction et se refusent si elle n'y est pas : sans la migration retirée, elles n'auraient pas pu être posées. Le fichier est alors annulé
 *  ENTIER et sauté, et `db.ausgelassen` le nomme. Rien d'autre ne passe : une erreur de syntaxe, un fichier d'avant le 21.12. qui se refuse, tout refus du monde complet remontent. */
const STRENG_AB = "20261221";
export async function spielenOhne(db, f) {
  await db.exec("begin");
  try { await spielen(db, f); await db.exec("commit"); }
  catch (e) {
    await db.exec("rollback");
    const c = e.cause && e.cause.code, selbst = f >= STRENG_AB && (c === "P0001" || c === "55000" || c === "P0002");   // la migration s'est refusée elle-même (raise) ; P0002 (24.12) : « into strict » n'a pas trouvé la fonction d'une migration absente de ce monde (658000 sans 661000)
    if (!selbst && !/does not exist/.test(String(e.message || e))) throw e;
    (db.ausgelassen = db.ausgelassen || []).push(String(e.message || e));
  }
}

/** 24.12.2026 (A5) — UN MONDE RACCOURCI (un banc retire une migration pour mesurer « avant ») : une migration écrite DEPUIS, qui s'appuie sur
 *  celle qui manque, ne peut pas s'y poser. Elle est annulée ENTIÈRE et sautée, comme le fait déjà droits-fuites/_basis.js ; rend `false`.
 *  Deux refus seulement comptent : un objet qui n'existe pas (42883, 42P01, 42703, 42704), ou la garde écrite dans la migration (P0001 : « fehlt »,
 *  « steht nicht wie erwartet », « anderen Text als erwartet »). Toute autre erreur remonte. Un monde COMPLET passe par `spielen`, sans filet. */
export const FEHLT_IM_KURZEN_MONDE = (e) => { const c = (e && e.cause) || e || {}; return ["42883", "42P01", "42703", "42704"].includes(c.code) || (c.code === "P0001" && /fehlt|steht nicht wie erwartet|anderen Text als erwartet/.test(String(c.message))); };
export async function spielenImKurzenMonde(db, f) {
  await db.exec("begin");
  try { await spielen(db, f); await db.exec("commit"); return true; }
  catch (e) { await db.exec("rollback"); if (FEHLT_IM_KURZEN_MONDE(e)) return false; throw e; }
}

/** LES DROITS DE TABLE QUE SUPABASE POSE PAR DEFAUT, et que les migrations ne
 *  portent donc pas. C'est EXACTEMENT pour cela que la RLS compte : la porte
 *  REST est grande ouverte, seule la policy juge. */
export async function supabaseTischrechte(db) {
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
    const t = __anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")).replace(/--[^\n]*/g, "");   // C 1219d : les droits de colonne tirés du texte sont APPLIQUÉS au monde (jamais affichés)
    for (const m of t.matchAll(/grant\s+select\s*\(([^)]*)\)\s*on\s+(?:table\s+)?public\.(\w+)\s+to\s+([^;]*);/gi)) {
      if (/\bauthenticated\b/i.test(m[3])) letzte[m[2]] = m[1].split(",").map((c) => c.trim().replace(/^"|"$/g, "")).filter(Boolean);
    }
  }
  return letzte;
}
export async function spaltenRechteSetzen(db) {
  // db.exec seul (un banc passe parfois un objet sans query, ex. lot-h/pglite-modell) : un bloc SQL par table.
  const lit = (x) => "'" + String(x).replace(/'/g, "''") + "'";
  const bloecke = Object.entries(spaltenRechteAusMigrationen()).map(([tab, cols]) => `
    do $spalten$ declare v text; begin
      if to_regclass(${lit("public." + tab)}) is null then return; end if;
      select string_agg(quote_ident(a.attname), ', ' order by a.attnum) into v from pg_attribute a
       where a.attrelid = to_regclass(${lit("public." + tab)}) and a.attnum > 0 and not a.attisdropped
         and a.attname = any (array[${cols.map(lit).join(", ")}]::text[]);
      if v is null then return; end if;
      execute ${lit(`revoke select on public."${tab}" from authenticated`)};
      execute format(${lit(`grant select (%s) on public."${tab}" to authenticated`)}, v);
    end $spalten$;`);
  if (bloecke.length) await db.exec(bloecke.join("\n"));
}
