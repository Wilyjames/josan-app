// ============================================================
//  S-INDEX-01 (M2.s-index, 11.11.2026) — `aenderungenSeit` : le relevé « ce
//  qui a bougé depuis » (src/supabase.js, toutes les 20 s par onglet quand le
//  temps réel n'est pas vivant) lisait TOUTE la table app_state.
//  Migration 20261111425000 : index (updated_at).
//   ROUGE AVANT : Seq Scan sur app_state + Sort, toutes les lignes lues.
//   VERT APRÈS  : Index Scan sur app_state_updated_at_idx, plus de Sort,
//                 seules les lignes écrites depuis `seit` sont lues.
//   PARITÉ      : mêmes lignes, même ordre, pour les trois comptes.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisOhnePlage, anwenden, als, plan, masse, KONTEN } from "./_welt.js";

const N = 20000;
// exactement la requête de src/supabase.js `aenderungenSeit` (PostgREST : gt + order asc + limit 1000)
const REQ = "select key, version, updated_at from public.app_state where updated_at > timestamptz '2026-01-14 20:00+00' order by updated_at asc limit 1000";
let db; const avant = {}, apres = {};
const lignes = (k) => als(db, k, async () => JSON.stringify((await db.query(REQ)).rows));
const luesParLePlan = (p) => { const m = p.match(/Rows Removed by Filter: (\d+)/); return m ? Number(m[1]) : 0; };

beforeAll(async () => {
  db = await basisOhnePlage();
  // 20 000 clés des familles réelles, une écriture par minute ; les 40 dernières minutes sont « depuis seit »
  await masse(db, `insert into public.app_state (key, value, version, updated_at)
     select (array['file:','foto:','chat:konv:','plan:week:','state:eventlog_tag_','notiz:'])[1 + (i % 6)] || md5(i::text), repeat('x', 300), 1,
            timestamptz '2026-01-01 00:00+00' + (i || ' minutes')::interval
       from generate_series(1, ${N}) i on conflict do nothing`, ["app_state"]);
  for (const [n, k] of Object.entries(KONTEN)) avant[n] = { plan: await plan(db, k, REQ, { analyze: true }), lignes: await lignes(k) };
  await anwenden(db, "20261111425000");
  await db.exec("analyze public.app_state");
  for (const [n, k] of Object.entries(KONTEN)) apres[n] = { plan: await plan(db, k, REQ, { analyze: true }), lignes: await lignes(k) };
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("S-INDEX-01 · app_state : le relevé « depuis » ne lit plus toute la table", () => {
  it("AVANT (témoin rouge) : Seq Scan + tri, presque toute la table écartée par le filtre", () => {
    for (const n of Object.keys(KONTEN)) {
      expect(avant[n].plan, n).toMatch(/Seq Scan on app_state/);
      expect(avant[n].plan, n).toMatch(/Sort/);
      expect(luesParLePlan(avant[n].plan), n).toBeGreaterThan(N - 2000);
    }
  });
  it("APRÈS : Index Scan sur app_state_updated_at_idx, sans tri, sans ligne lue pour rien par le filtre de date", () => {
    for (const n of Object.keys(KONTEN)) {
      expect(apres[n].plan, n).toMatch(/Index Scan using app_state_updated_at_idx on app_state/);
      expect(apres[n].plan, n).not.toMatch(/Seq Scan on app_state/);
      expect(apres[n].plan, n).not.toMatch(/Sort/);
    }
  });
  it("PARITÉ : mêmes lignes, même ordre, pour chaque compte ; le maître en voit", () => {
    for (const n of Object.keys(KONTEN)) expect(apres[n].lignes, n).toBe(avant[n].lignes);
    expect(JSON.parse(avant.master.lignes).length).toBeGreaterThan(10);
  });
  it("l'index existe une seule fois, sur (updated_at), et la migration se rejoue sans erreur", async () => {
    await anwenden(db, "20261111425000");
    const r = (await db.query("select indexdef from pg_indexes where schemaname = 'public' and tablename = 'app_state' and indexdef ~ '\\(updated_at\\)'")).rows;
    expect(r).toHaveLength(1);
    expect(r[0].indexdef).toMatch(/app_state_updated_at_idx/);
  });
});
