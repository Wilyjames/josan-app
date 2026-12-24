// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224011200 : l'ouverture du téléphone en une demande, la part « wochen_teil » (PGlite, monde de banc).
//   ① chaque compte : les autres parts au caractère ; « wochen_teil » = les trois lectures d'aujourd'hui, jouées seules, semaine par semaine ; la période ;
//   ② la demande entière du téléphone : chaque part répond, rien de plus que ce que le compte lit déjà ; ③ droits, rejeu, retour exact, autre texte laissé.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { buendelRufe } from "../../lib/oeffnungVorab.js";
import { maRufe } from "../../lib/oeffnungMa1224.js";

const N = "20261224011200_oeffnung_telefon_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
let db, index; const q = async (s, p) => (await db.query(s, p)).rows, UHR = Date.parse("2026-12-24T12:00:00Z"), KW = "plan:week:";
const als = async (k, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); return await fn(); } finally { await db.exec("rollback"); } };
const roh = async (r) => (await q("select public.oeffnung_buendel_lesen($1::jsonb)::text t", [JSON.stringify(r)]))[0].t, sort = (l) => [...l].sort((a, b) => (a.key < b.key ? -1 : 1));
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
const ENG = { f: "wochen_teil", von: "2026-12-20", bis: "2027-01-10" }, WEIT = maRufe(UHR).at(-1);

beforeAll(async () => { db = (await weltBauen({ log: () => {} })).db; index = JSON.parse((await q("select value from public.app_state where key = 'plan:index'"))[0].value); expect(index.length).toBeGreaterThan(5); }, 300000);
afterAll(async () => { await db?.close(); });

describe("die Öffnung auf dem Telefon", () => {
  it("①② jedes Konto", async () => {
    await db.exec(INV); const vor = {}; for (const k of KONTEN) vor[k.drole] = await als(k, () => roh(buendelRufe(UHR))); await db.exec(MIG); let mitTeil = 0;
    for (const k of KONTEN) await als(k, async () => {
      expect(await roh(buendelRufe(UHR)), k.drole).toBe(vor[k.drole]);
      for (const r of [WEIT, ENG]) {
        const [{ ok, d }] = JSON.parse(await roh([r])); expect(ok, `${k.drole} ${JSON.stringify(d).slice(0, 200)}`).toBe(true); if (r === ENG) { expect(d.tags.length).toBeGreaterThan(1); expect(d.tags.length).toBeLessThan(5); } else expect(d.tags).toEqual(index);
        const ks = d.tags.map((t) => KW + t); expect(d.plan).toEqual((await q("select public.plan_wochen_lesen($1) p", [d.tags]))[0].p); expect(d.eigen).toEqual((await q("select public.app_state_eigen_viele_lesen($1) p", [ks]))[0].p);
        expect(sort(d.kv)).toEqual(sort((await q("select coalesce(json_agg(t), '[]') j from (select key, value, version, updated_at from public.app_state where key = any ($1)) t", [ks]))[0].j)); if (k.role === "mitarbeiter") { expect(d.kv).toEqual([]); mitTeil += Object.values(d.eigen).filter(Boolean).length; }
      }
      const l = JSON.parse(await roh(maRufe(UHR))); expect(l.length).toBe(maRufe(UHR).length); if (k.role === "mitarbeiter") l.forEach((x, i) => expect(x.ok, `${MA(i)} ${x.message || ""}`).toBe(true));
    });
    expect(mitTeil).toBeGreaterThan(2);
  }, 300000);
  it("③ ohne plan:index ; noch einmal gesetzt ; zurück ; ein fremder Text bleibt", async () => {
    const ma = KONTEN.find((k) => k.role === "mitarbeiter"); await db.exec("set session_replication_role = replica"); await q("update public.app_state set value = '[\"kein Tag\"]' where key = 'plan:index'"); await db.exec("set session_replication_role = origin");
    expect(JSON.parse(await als(ma, () => roh([WEIT])))).toEqual([{ ok: true, d: { tags: [], plan: {}, kv: [], eigen: {} } }]);
    const nach = await stand(); await db.exec(MIG); expect(await stand()).toBe(nach); await db.exec(INV); const vor = await stand(); expect(JSON.parse(vor).filter((x, i) => JSON.stringify(x) !== JSON.stringify(JSON.parse(nach)[i])).map((x) => x.f)).toEqual(["oeffnung_buendel_lesen(jsonb)"]); await db.exec(INV); expect(await stand()).toBe(vor);
    expect(JSON.parse(await als(ma, () => roh([WEIT])))[0]).toMatchObject({ ok: false, code: "42883" });
    await db.exec("do $$ begin execute replace(pg_get_functiondef('public.oeffnung_buendel_lesen(jsonb)'::regprocedure), 'erg := to_json(public.zwilling_ablauf_stufen_lesen())', 'erg :=  to_json(public.zwilling_ablauf_stufen_lesen())'); end $$"); const x = await stand(); expect(x).not.toBe(vor); await db.exec(MIG); expect(await stand()).toBe(x);
  }, 300000);
});
const MA = (i) => maRufe(UHR)[i].f;
