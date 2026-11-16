// ============================================================
//  AUDIT-SERVEUR 09.11.2026 · VITESSE — banc de la migration
//  20261109070200_perf_glocke_meldungen_index (écrite, NON posée).
//
//  Ce que le banc prouve (forme du plan, pas un temps de prod — voir
//  ../sim5-korrektur-perf/_explain.js) :
//   ① AVANT la migration, la requête de glocke_meldungen trie (Sort /
//      Incremental Sort) avant son Unique ;
//   ② APRÈS, elle lit notifications_glocke_lesen_idx et ne trie plus ;
//   ③ le résultat est le même avant/après (même avis retenu par quelle_id) ;
//   ④ la migration se rejoue sans erreur et sans second index ;
//   ⑤ GARDE : le corps de glocke_meldungen porte toujours ce DISTINCT ON /
//      ORDER BY et ce WHERE — si la fonction change de clé, l'index ne sert
//      plus et ce banc le dit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chargerBase, explainAnalyze, noeuds, spielen } from "../sim5-korrektur-perf/_explain.js";

const MIGRATION = "20261109070200_perf_glocke_meldungen_index.sql";
const DAVOR = "20261108270900_w532_uk_berlin_tag_ohne_timestamp_date.sql";

// La requête du corps de glocke_meldungen (src : la fonction, p_typen null).
const GLOCKE = `
  select distinct on (n.quelle_id) n.id, n.quelle_id, n.an, n.typ, n.titel, n.created_at
    from public.notifications n
   where n.quelle_id is not null
     and n.zurueckgezogen_am is null
     and n.typ <> 'push_probe'
   order by n.quelle_id, n.created_at desc, n.id`;

const sortiert = (plan) => noeuds(plan).some((k) => /Sort/.test(k["Node Type"] || ""));
const nutztIndex = (plan) => noeuds(plan).some((k) => k["Index Name"] === "notifications_glocke_lesen_idx");

let db;
let planVorher;
let ergebnisVorher;
beforeAll(async () => {
  db = await chargerBase({ jusquA: DAVOR });
  // 4 000 sources × 6 destinataires, lignes de largeur réaliste (empfaenger_id nul : la FK profiles n'est
  // pas l'objet du banc), dont des avis retirés et des sondes push.
  await db.exec(`
    alter table public.notifications disable trigger user;
    insert into public.notifications (empfaenger_id, typ, titel, text, daten, quelle_id, an, created_at, zurueckgezogen_am)
    select null::uuid, case when q % 7 = 0 then 'push_probe' else 'typ' || (q % 20) end, 'avis ' || q,
           repeat('Texte de la cloche ', 12), jsonb_build_object('ma', 'ma-' || q, 'ziel', 'plan'),
           'q:' || q || ':' || (e % 2), 'dispo',
           timestamptz '2026-11-01 00:00:00+00' - (q || ' min')::interval - (e || ' s')::interval,
           case when q % 5 = 0 then timestamptz '2026-11-02 00:00:00+00' end
      from generate_series(1, 4000) q, generate_series(1, 6) e;
    alter table public.notifications enable trigger user;
    analyze public.notifications;`);
  // La FORME du plan, indépendamment de la taille du banc : sans ce réglage,
  // une table de banc tient en peu de pages et Postgres préfère Seq Scan + Sort
  // avant comme après (et un Bitmap Scan perd l'ordre de toute façon). On
  // demande : « un index peut-il servir cette lecture sans tri ? ».
  await db.exec("set enable_seqscan = off; set enable_bitmapscan = off");
  planVorher = (await explainAnalyze(db, GLOCKE)).plan;
  ergebnisVorher = (await db.query(GLOCKE)).rows.map((r) => r.id);
  await spielen(db, MIGRATION);
  await db.exec("analyze public.notifications");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("20261109070200 · index de lecture de la cloche", () => {
  it("① avant : la requête trie avant son Unique", () => {
    expect(sortiert(planVorher)).toBe(true);
    expect(nutztIndex(planVorher)).toBe(false);
  });

  it("② après : Index Scan sur notifications_glocke_lesen_idx, plus aucun tri", async () => {
    const { plan } = await explainAnalyze(db, GLOCKE);
    expect(nutztIndex(plan)).toBe(true);
    expect(sortiert(plan)).toBe(false);
  });

  it("③ même résultat avant/après", async () => {
    const nachher = (await db.query(GLOCKE)).rows.map((r) => r.id);
    expect(nachher.length).toBeGreaterThan(0);
    expect(nachher).toEqual(ergebnisVorher);
  });

  it("④ rejouable : un second passage ne casse rien et ne double pas l'index", async () => {
    await spielen(db, MIGRATION);
    const r = await db.query(`select indexdef from pg_indexes where schemaname = 'public' and tablename = 'notifications' and indexname = 'notifications_glocke_lesen_idx'`);
    expect(r.rows.length).toBe(1);
    expect(r.rows[0].indexdef.replace(/\s+/g, " ")).toBe(
      "CREATE INDEX notifications_glocke_lesen_idx ON public.notifications USING btree (quelle_id, created_at DESC, id) WHERE ((quelle_id IS NOT NULL) AND (zurueckgezogen_am IS NULL))");
  });

  it("⑤ garde : glocke_meldungen lit toujours par cette clé et ce prédicat", async () => {
    const r = await db.query(`select prosrc from pg_proc where proname = 'glocke_meldungen' and pronamespace = 'public'::regnamespace`);
    expect(r.rows.length).toBe(1);
    const src = r.rows[0].prosrc.replace(/\s+/g, " ");
    expect(src).toContain("select distinct on (n.quelle_id)");
    expect(src).toContain("where n.quelle_id is not null and n.zurueckgezogen_am is null");
    expect(src).toContain("order by n.quelle_id, n.created_at desc, n.id");
  });
});
