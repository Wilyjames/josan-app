// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224010000 : la part « wochen » de oeffnung_buendel_lesen prend les copies par leur clé (PGlite, monde de banc).
//   ① chaque compte : mêmes semaines, mêmes lignes, même contenu, avec et sans copie, une période vide ; ② app_state n'est plus parcourue en entier ;
//   ③ droits, rejeu, retour exact, autre texte laissé.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261224010000_oeffnung_wochen_index_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
let db, wochen; const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (k, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); return await fn(); } finally { await db.exec("rollback"); } };
const FENSTER = [["2020-01-01", "2030-01-01"], ["2026-12-01", "2026-12-31"], ["2001-01-01", "2001-02-01"]];
const lesen = async () => { const o = {}; for (const k of KONTEN) for (const [von, bis] of FENSTER) o[`${k.drole} ${von}`] = await als(k, async () => { const [x] = (await q("select public.oeffnung_buendel_lesen($1::jsonb) d", [JSON.stringify([{ f: "wochen", von, bis }])]))[0].d; if (x.ok) x.d.kv.sort((a, b) => (a.key < b.key ? -1 : 1)); return JSON.stringify(x); }); return o; };
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; wochen = (await q("select tag from public.plan_wochen where kopf is not null and deleted_at is null order by monday")).map((x) => x.tag); expect(wochen.length).toBeGreaterThan(3);
  await db.exec("set session_replication_role = replica"); for (const [i, t] of wochen.entries()) if (i % 3) await q("insert into public.app_state (key, value, version) values ($1, $2, $3) on conflict (key) do update set value = excluded.value", ["plan:week:" + t, JSON.stringify({ blocks: [], probe: i }), i + 1]); else await q("delete from public.app_state where key = $1", ["plan:week:" + t]);
  await db.exec("set session_replication_role = origin");
}, 300000);
afterAll(async () => { await db?.close(); });

describe("die Kopien der Wochen, nach ihrem Schlüssel", () => {
  it("① dieselbe Antwort für jedes Konto ; ② kein Lauf über das ganze Magasin", async () => {
    await db.exec(INV); const vor = await lesen(); await db.exec(MIG); expect(await lesen()).toEqual(vor);
    const c = JSON.parse(vor["chefin 2020-01-01"]); expect(c.ok).toBe(true); expect(c.d.tags).toEqual(wochen); expect(c.d.kv.length).toBeGreaterThan(1); expect(c.d.kv.length).toBeLessThan(wochen.length);
    const laeufe = (k) => als(k, async () => { await q("select public.oeffnung_buendel_lesen($1::jsonb)", [JSON.stringify([{ f: "wochen", von: "2026-12-01", bis: "2026-12-31" }])]); await db.exec("set local enable_seqscan = off"); return (await q("explain (format text) select s.key from public.app_state s where s.key = any (array(select 'plan:week:' || x from unnest($1::text[]) x))", [wochen])).map((x) => x["QUERY PLAN"]).join("\n"); });
    expect(await laeufe(KONTEN.find((k) => k.drole === "chefin"))).toMatch(/Index Cond: \(key = ANY/); expect((await q("select pg_get_functiondef('public.oeffnung_buendel_lesen(jsonb)'::regprocedure) d"))[0].d).toContain("any (array(select 'plan:week:'");
  }, 300000);
  it("③ noch einmal gesetzt ; zurück ; ein fremder Text bleibt", async () => {
    const nach = await stand(); await db.exec(MIG); expect(await stand()).toBe(nach); await db.exec(INV); const vor = await stand(); expect(JSON.parse(vor).filter((x, i) => JSON.stringify(x) !== JSON.stringify(JSON.parse(nach)[i])).map((x) => x.f)).toEqual(["oeffnung_buendel_lesen(jsonb)"]); await db.exec(INV); expect(await stand()).toBe(vor);
    await db.exec("do $$ begin execute replace(pg_get_functiondef('public.oeffnung_buendel_lesen(jsonb)'::regprocedure), 'from unnest(k) x)) t)) into erg', 'from unnest(k)  x)) t)) into erg'); end $$"); const x = await stand(); expect(x).not.toBe(vor); await db.exec(MIG); expect(await stand()).toBe(x);
  }, 300000);
});
