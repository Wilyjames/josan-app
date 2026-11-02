// ============================================================
//  SIM5 ligne CORRECTION PERF — LE BANC QUI PROUVE UN CORRECTIF SQL.
//
//  ORDRE DE WILFRID (23.10, 04 h 43, CONSIGNES-SIM5.md §0 bis, point 15) :
//  « toute requete > 100 ms vue dans pg_stat_statements du staging se nomme
//  et se corrige ». La coordination passe les requetes une à une ; ce module
//  est le harnais qui sert à CHACUNE, pas un banc pour une requête précise.
//
//  CE QUE CE BANC PEUT PROUVER, ET CE QU'IL NE PEUT PAS (à dire à chaque
//  usage, pas seulement ici) :
//   - PGlite est une base EN MÉMOIRE, À UNE SEULE SESSION, sans le cache de
//     buffers ni les statistiques réelles (ANALYZE) du staging : un temps
//     d'exécution lu ici n'est PAS le temps du staging, et ne doit jamais
//     être cité comme tel.
//   - Ce qu'il PEUT prouver, honnêtement : la FORME du plan (Seq Scan vs
//     Index Scan, une fonction qui disparaît de la boucle, un tri qui
//     s'évapore) — c'est elle qui dit si un correctif structurel (un index,
//     une fonction marquée STABLE, une requête réécrite) change la nature du
//     travail demandé à Postgres, indépendamment de la taille des données du
//     banc. La preuve du GAIN EN MILLISECONDES RÉELLES reste celle du
//     staging (pg_stat_statements), relayée par la coordination et nommée
//     comme telle — jamais remplacée par ce banc.
//  Même décor que `src/__tests__/bugs947/l15/_pglite-dekor.js` (réutilisé,
//  pas recopié : "deux copies d'un decor finissent par differer").
// ============================================================
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, ohneSupabaseExtension, migrationsListe, spielen, supabaseTischrechte, MIG } from "../bugs947/l15/_pglite-dekor.js";

export { MIG, migrationsListe, spielen };

/** Charge une base PGlite avec le décor + les migrations JUSQU'À (incluse)
 *  `jusquA` si fourni, sinon toutes. `jusquA` est un nom de fichier exact de
 *  `supabase/migrations` (comparaison par tri alphabétique, comme le dépôt
 *  les joue) — sert à poser l'état "AVANT" un correctif précis. */
export async function chargerBase({ jusquA = null, droitsTable = true } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const toutes = migrationsListe();
  const liste = jusquA ? toutes.slice(0, toutes.indexOf(jusquA) + 1) : toutes;
  if (jusquA && !toutes.includes(jusquA)) {
    throw new Error(`chargerBase : "${jusquA}" n'existe pas dans supabase/migrations`);
  }
  for (const f of liste) await spielen(db, f);
  if (droitsTable) await supabaseTischrechte(db);
  await db.exec("set timezone to 'UTC'");
  return db;
}

/** `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` d'une requête, sur une base déjà
 *  chargée. Rend `{ plan, tempsMs, buffers, brut }` — `plan` est le noeud
 *  racine du plan (déjà déballé du tableau que Postgres rend), `tempsMs` est
 *  le "Execution Time" du JSON (ms, PGlite — PAS le staging, voir l'en-tête). */
export async function explainAnalyze(db, sql, params = []) {
  const r = await db.query(`explain (analyze, buffers, format json) ${sql}`, params);
  const brut = r.rows[0]["QUERY PLAN"];
  const j = typeof brut === "string" ? JSON.parse(brut) : brut;
  const racine = Array.isArray(j) ? j[0] : j;
  return {
    plan: racine.Plan,
    tempsMs: racine["Execution Time"],
    planificationMs: racine["Planning Time"],
    brut: racine,
  };
}

/** Parcourt le plan et ses sous-noeuds (Plans[]), aplati — pratique pour
 *  chercher "y a-t-il un Seq Scan sur telle table", "le nom de fonction X
 *  apparaît-il encore", etc. sans réécrire la récursion à chaque banc. */
export function noeuds(plan) {
  if (!plan) return [];
  const o = [plan];
  for (const enfant of plan.Plans || []) o.push(...noeuds(enfant));
  return o;
}

/** Vrai si un noeud du plan est un Seq Scan sur `table` (nom exact, sans
 *  schéma — comme Postgres le rend dans "Relation Name"). */
export function seqScanSur(plan, table) {
  return noeuds(plan).some((n) => n["Node Type"] === "Seq Scan" && n["Relation Name"] === table);
}

/** Vrai si un noeud du plan est un Index (Only) Scan sur `table`. */
export function indexScanSur(plan, table) {
  return noeuds(plan).some((n) => /Index( Only)? Scan/.test(n["Node Type"] || "") && n["Relation Name"] === table);
}
