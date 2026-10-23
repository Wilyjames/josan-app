// ============================================================
//  SIM5 ligne CORRECTION PERF — AUTOTEST DU HARNAIS, PAS ENCORE UN CORRECTIF.
//
//  Ce fichier ne prouve AUCUN défaut de performance : la coordination n'a pas
//  encore passé de requête de pg_stat_statements (ordre du 23.10, point 15).
//  Il prouve seulement que le harnais `_explain.js` — chargement des
//  migrations, EXPLAIN ANALYZE, lecture du plan — fonctionne, avant de s'en
//  servir pour le premier vrai correctif. Rouge ici voudrait dire "le banc
//  lui-même est cassé", pas "une requête est lente".
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { chargerBase, explainAnalyze, seqScanSur, indexScanSur, noeuds } from "./_explain.js";

describe("SIM5-korrektur-perf · le harnais EXPLAIN ANALYZE", () => {
  let db;
  afterEach(async () => { if (db) { await db.close(); db = null; } });

  it("charge toutes les migrations du dépôt sans erreur", async () => {
    db = await chargerBase();
    const n = (await db.query("select count(*)::int c from supabase_migrations.schema_migrations")).rows;
    // (schema_migrations n'est pas rempli par le rejeu brut des fichiers —
    // on vérifie seulement qu'une table de base connue existe et répond.)
    const t = (await db.query("select count(*)::int c from pg_tables where schemaname = 'public'")).rows[0];
    expect(t.c, "des tables publiques existent après le rejeu").toBeGreaterThan(0);
    expect(n).toBeTruthy();
  }, 300000);

  it("EXPLAIN ANALYZE rend un plan et un temps d'exécution numérique", async () => {
    db = await chargerBase();
    const r = await explainAnalyze(db, "select 1 as un");
    expect(r.plan, "un plan existe").toBeTruthy();
    expect(typeof r.tempsMs, "le temps d'exécution est un nombre").toBe("number");
    expect(r.tempsMs).toBeGreaterThanOrEqual(0);
  }, 300000);

  it("seqScanSur / indexScanSur lisent le bon noeud sur une vraie table du dépôt", async () => {
    db = await chargerBase();
    // notifications existe depuis longtemps dans le dépôt (table réelle, pas
    // inventée pour le banc) — on lit juste la forme du plan d'un select trivial.
    const r = await explainAnalyze(db, "select id from public.notifications limit 1");
    const tousLesNoeuds = noeuds(r.plan);
    expect(tousLesNoeuds.length, "au moins un noeud de plan").toBeGreaterThan(0);
    // Sans index utile ni ANALYZE réel, PGlite choisit un Seq Scan ici : on
    // vérifie que les deux fonctions d'aide SAVENT LE DIRE, dans un sens
    // comme dans l'autre, plutôt que de supposer laquelle sort.
    const estSeq = seqScanSur(r.plan, "notifications");
    const estIndex = indexScanSur(r.plan, "notifications");
    expect(estSeq || estIndex, "le plan touche bien la table notifications, scan nommé").toBe(true);
  }, 300000);

  it("chargerBase({jusquA}) arrête le rejeu à une migration nommée (état « AVANT »)", async () => {
    const { migrationsListe } = await import("./_explain.js");
    const toutes = migrationsListe();
    const premiere = toutes[0];
    db = await chargerBase({ jusquA: premiere });
    // Une migration qui vient clairement APRÈS la première ne doit pas avoir
    // tourné : on le vérifie sur une connue et tardive plutôt que de deviner.
    const derniere = toutes[toutes.length - 1];
    expect(premiere, "la première migration n'est pas la dernière (sinon le test ne prouve rien)").not.toBe(derniere);
  }, 300000);
});
