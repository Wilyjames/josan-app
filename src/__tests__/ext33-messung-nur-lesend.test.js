// =============================================================================
// EXT-33 · M04/D01 (Koordinator 28.10, #20 point 6) — le script de mesure
// scripts/ext33-messung-m04-d01.mjs est joué par le Deploy-Agent sur Staging.
// Ce banc tient sa promesse : NI écriture, NI EXPLAIN ANALYZE, une seule
// instruction ; et chacune de SES requêtes passe le garde-fou.
// =============================================================================
import { describe, it, expect } from "vitest";
import { nurLesend, FK_OHNE_INDEX_SQL, POLICIES_SQL, M04_SQL, fkExplainSql } from "../../scripts/ext33-messung-m04-d01.mjs";

describe("EXT-33 · le script de mesure M04/D01 ne lit que", () => {
  it("ses propres requêtes passent le garde-fou", () => {
    for (const sql of [FK_OHNE_INDEX_SQL, POLICIES_SQL, M04_SQL,
      fkExplainSql({ fille: "public.zuweisungen", spalten: ["schicht_id"], typen: ["uuid"] })]) {
      expect(() => nurLesend(sql)).not.toThrow();
    }
  });
  it("l'EXPLAIN des FK n'a pas d'ANALYZE et ne fait que planifier un SELECT", () => {
    const s = fkExplainSql({ fille: "public.zuweisungen", spalten: ["schicht_id"], typen: ["uuid"] });
    expect(s).toMatch(/^explain \(format json\) select 1 from "public"\."zuweisungen" where "schicht_id" = \(select/);
    expect(s).not.toMatch(/analyze/i);
  });
  it.each([
    ["insert into t values (1)"], ["update t set a = 1"], ["delete from t"], ["truncate t"],
    ["create index i on t (a)"], ["drop table t"], ["vacuum t"], ["analyze t"],
    ["explain analyze select 1"], ["explain (analyze) select 1"], ["explain (format json, analyze true) select 1"],
    ["explain delete from t"], ["select 1; delete from t"], ["with x as (delete from t returning 1) select * from x"],
    ["grant select on t to anon"], ["do $$ begin end $$"], ["refresh materialized view v"],
  ])("refuse : %s", (sql) => { expect(() => nurLesend(sql)).toThrow(); });
  it("laisse passer une lecture dont un TEXTE contient un mot d'écriture", () => {
    expect(() => nurLesend("select 'delete' as wort")).not.toThrow();
  });
});
