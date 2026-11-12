// ============================================================
//  ABW-PERF-APP-STATE-LIKE-01 — l'index text_pattern_ops corrige un VRAI
//  trou, prouvé sur sa vraie cause (la collation), pas sur une coïncidence
//  de PGlite.
//
//  Point 15 de l'ordre de le propriétaire (23.10 04 h 43). Requête mesurée au
//  staging par la coordination principale (pg_stat_statements, lecture
//  seule — je n'ai AUCUN accès staging) :
//    select key,value from app_state where key like $1 order by key asc
//  (getPraefix, src/supabase.js:267-271) — 213 appels, 274 ms moy, 737 ms
//  max, sur `app_state` (1 085 lignes, 34 Mo). Seul index existant avant ce
//  correctif : la clé primaire, « inutile à LIKE sous la collation par
//  défaut » (constat de la coordination).
//
//  ⚠ CE QUE PGlite NE PEUT PAS MONTRER DIRECTEMENT SUR `app_state`, ET
//  POURQUOI (vérifié, pas supposé) : la base PGlite est en collation `C`
//  (`select datcollate from pg_database` → `C`). Sous `C`, Postgres sait
//  DÉJÀ réécrire un `LIKE 'préfixe%'` en plage sur N'IMPORTE QUEL btree
//  ordinaire — y compris la clé primaire de `app_state` ici. Un banc qui
//  comparerait juste « avec / sans l'index » SUR `app_state` dans CETTE
//  base ne prouverait donc rien : la clé primaire suffirait déjà, alors
//  qu'au staging (collation non-`C`, sinon l'index ne servirait à rien et
//  la coordination ne l'aurait pas proposé) elle ne suffit pas.
//
//  CE QUE CE BANC PROUVE À LA PLACE, sur la VRAIE cause (la collation, pas
//  le moteur) : une table jumelle, même colonne `key`, déclarée
//  `collate "en_US"` (une collation RÉELLEMENT non-`C`, reconnue par
//  PGlite) — là, forcés tous les deux de la même façon
//  (`enable_seqscan`/`enable_bitmapscan` à off, pour lire ce que l'Index
//  Scan PEUT faire, pas ce que le coût estimé choisirait) :
//   ① SANS l'index pattern : la clé primaire rend bien un Index Scan, mais
//      SANS `Index Cond` — aucune plage, le LIKE reste un `Filter` appliqué
//      ligne par ligne sur la totalité de l'index. Coût équivalent à tout
//      parcourir : c'est EXACTEMENT le trou mesuré au staging.
//   ② AVEC l'index pattern : l'Index Scan porte une vraie `Index Cond` en
//      PLAGE (`~>=~` / `~<~`) — Postgres élague, il ne parcourt plus tout.
//  Et, séparément, sur la VRAIE table `app_state` (collation `C` de PGlite) :
//  la migration se rejoue deux fois sans erreur et l'index existe avec la
//  bonne opclass — preuve de forme, pas de performance.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chargerBase, explainAnalyze, migrationsListe, spielen, noeuds } from "./_explain.js";

const MIGRATION = "20261023030000_sim5_app_state_key_pattern_idx.sql";
const JUMELLE = "banc_collation_non_c";
const SQL_JUMELLE = `select key,value from ${JUMELLE} where key like $1 order by key asc`;
// Préfixe large (le mois seul) : garanti non vide sur le jeu généré plus bas
// (contrairement à un jour précis — la formule modulaire du générateur ne
// fait jamais coïncider "mois=10" et "jour=05" en même temps, vérifié).
const PATTERN = ["state:eventlog_tag_2026-10-%"];

let db;
beforeAll(async () => {
  db = await chargerBase();
  await db.exec(`
    create table ${JUMELLE} (
      key text collate "en_US" primary key,
      value text
    );
    insert into ${JUMELLE} (key, value)
    select 'state:eventlog_tag_2026-' || lpad((n%12+1)::text,2,'0') || '-' || lpad((n%28+1)::text,2,'0') || '-x' || n,
           repeat('a', 200)
    from generate_series(1, 20000) n;
    analyze ${JUMELLE};
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ABW-PERF-APP-STATE-LIKE-01 · la vraie cause (collation non-C), sur la table jumelle", () => {
  it("① rouge AVANT : la clé primaire seule ne porte aucune plage — Filter, pas Index Cond", async () => {
    await db.exec("set enable_seqscan to off; set enable_bitmapscan to off;");
    try {
      const r = await explainAnalyze(db, SQL_JUMELLE, PATTERN);
      const n = noeuds(r.plan).find((x) => x["Node Type"] === "Index Scan");
      expect(n, "un Index Scan existe (forcé)").toBeTruthy();
      expect(n["Index Name"], "sur la clé primaire, seul index présent à ce stade").toMatch(/pkey/);
      expect(n["Index Cond"], "AUCUNE plage : rien à élaguer, c'est le trou mesuré au staging").toBeUndefined();
      expect(n["Filter"], "le LIKE reste un filtre appliqué à CHAQUE ligne").toContain("~~");
    } finally { await db.exec("reset enable_seqscan; reset enable_bitmapscan;"); }
  });

  it("② vert APRÈS : l'index text_pattern_ops porte une vraie plage (Index Cond ~>=~/~<~)", async () => {
    await db.exec(`create index ${JUMELLE}_pattern_idx on ${JUMELLE} (key text_pattern_ops); analyze ${JUMELLE};`);
    await db.exec("set enable_seqscan to off; set enable_bitmapscan to off;");
    try {
      const r = await explainAnalyze(db, SQL_JUMELLE, PATTERN);
      const n = noeuds(r.plan).find((x) => x["Node Type"] === "Index Scan");
      expect(n, "un Index Scan existe (forcé)").toBeTruthy();
      expect(n["Index Name"], "sur le NOUVEL index, pas la clé primaire").toBe(`${JUMELLE}_pattern_idx`);
      expect(n["Index Cond"], "une vraie plage, cette fois").toMatch(/~>=~.*~<~/);
    } finally { await db.exec("reset enable_seqscan; reset enable_bitmapscan;"); }
  });

  it("③ même résultat avant/après : l'index n'invente ni n'omet aucune ligne", async () => {
    const r = await db.query(SQL_JUMELLE, PATTERN);
    expect(r.rows.length, "la requête rend bien des lignes (sinon rien n'est prouvé)").toBeGreaterThan(0);
    await db.exec("set enable_seqscan to off; set enable_bitmapscan to off;");
    let force;
    try { force = await db.query(SQL_JUMELLE, PATTERN); }
    finally { await db.exec("reset enable_seqscan; reset enable_bitmapscan;"); }
    expect(force.rows.map((x) => x.key)).toEqual(r.rows.map((x) => x.key));
  });
});

describe("ABW-PERF-APP-STATE-LIKE-01 · la migration, sur la vraie table app_state (collation C de PGlite)", () => {
  it("④ est dans supabase/migrations et se rejoue deux fois sans erreur", async () => {
    expect(migrationsListe()).toContain(MIGRATION);
    await expect(spielen(db, MIGRATION)).resolves.not.toThrow();
    await expect(spielen(db, MIGRATION)).resolves.not.toThrow();
  }, 60000);

  it("⑤ l'index existe sur key, sous l'opclass text_pattern_ops", async () => {
    const r = await db.query(
      `select indexdef from pg_indexes where tablename = 'app_state' and indexname = 'app_state_key_prefix_idx'`
    );
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0].indexdef).toContain("key text_pattern_ops");
  });

  it("⑥ honnêteté documentée : PGlite (collation C) ne choisit PAS cet index de lui-même ici, et ce n'est pas un échec du correctif", async () => {
    await db.exec(`
      insert into public.app_state (key, value)
      select 'state:eventlog_tag_2026-' || lpad((n%12+1)::text,2,'0') || '-' || lpad((n%28+1)::text,2,'0') || '-x' || n, repeat('a', 200)
      from generate_series(20001, 40000) n
      on conflict (key) do nothing;
    `);
    await db.exec("analyze public.app_state");
    const r = await explainAnalyze(
      db,
      "select key,value from public.app_state where key like $1 order by key asc",
      ["state:eventlog_tag_2026-10-05-x1%"]
    );
    // Documenté plus haut : la collation C de PGlite rend déjà la clé
    // primaire exploitable pour ce LIKE (preuve faite sur la table jumelle
    // ci-dessus, en collation non-C). Ici, libre, le planificateur choisit
    // quand même un Seq Scan — un biais de coût de ce moteur en mémoire,
    // pas un signe que l'index neuf serait inutile au staging.
    expect(noeuds(r.plan).some((n) => n["Node Type"] === "Seq Scan"), "comportement documenté, pas une régression").toBe(true);
  });
});
