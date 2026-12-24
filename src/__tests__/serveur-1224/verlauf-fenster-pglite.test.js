// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224006000 : l'historique d'un profil par fenêtres de temps (PGlite, monde de banc).
//   ① la même page au caractère, pour chaque compte : période, fin, curseur, domaine, référence, taille ; lignes à la même heure exacte ;
//   ② pages suivantes par curseur : aucune ligne perdue ni double ;
//   ③ signature et droits inchangés, le réglage du chemin rendu, rejouable, inverse au caractère, corps inattendu laissé.
//  DONNÉES INVENTÉES. Tirage au sort sur PostgreSQL 17 : scripts/z1-serveur-1224/verlauf17.mjs.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const NAME = "20261224006000_verlauf_seite_brut_fenster_1224";
const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`);
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (k, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); return await fn(); } finally { await db.exec("rollback"); } };
const seite = (p) => q("select t::text t, t.server_id, t.ts::text ts from public.verlauf_seite_brut($1, $2, $3, $4, $5, $6, $7) t", p);
let FAELLE;
const alle = async () => { const o = {}; for (const k of KONTEN) for (const [i, p] of FAELLE.entries()) o[k.drole + " " + i] = await als(k, async () => { const r = (await seite(p)).map((z) => z.t); expect((await q("select current_setting('enable_bitmapscan') b"))[0].b).toBe("on"); return r; }); return o; };
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a, proowner o from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(INV);
  await db.exec(`set session_replication_role = replica;
    insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, grund, payload, demo, idempotenz_key, quelle_key)
    select case when g % 3 = 0 then date_trunc('hour', t) else t end, d || '.' || a, d, a, (array(select id from public.profiles order by id))[1 + g % 16], 'Person ' || g % 16, 'disposition', 'ref-' || g % 90, null, 'neu ' || g, null,
      jsonb_build_object('id', 'v' || g, 'details', jsonb_build_object('maId', 'ma-' || g % 60, 'nr', g)), false, 'verlauf:v' || g, 'verlauf'
    from (select g, now() - g * interval '3 minutes' t, (array['plan','durchfuehrung','antraege','ln','fuhrpark','lohn','verwaltung','notifications','material','app','plan','plan'])[1 + g % 12] d, (array['geaendert','bestaetigt','gestellt','gesendet'])[1 + g % 4] a from generate_series(1, 6000) g) x;
    set session_replication_role = origin; analyze public.event_log;`);
  const z = (await q("select id, am::text am from public.event_log where quelle_key = 'verlauf' order by am desc, id desc offset 700 limit 1"))[0], y = (await q("select am::text am from public.event_log where quelle_key = 'verlauf' order by am desc offset 5500 limit 1"))[0].am;
  FAELLE = [[null, y, null, null, null, null, 500], [null, null, null, null, null, null, null], ["plan", y, null, null, null, null, 500], ["gibts_nicht", y, null, null, null, null, 500], [null, y, z.am, null, null, null, 60], [null, y, null, null, z.am, z.id, 500],
    [null, null, null, null, z.am, null, 9999], [null, z.am, null, null, null, null, 500], [null, null, null, "ref-7", null, null, 50], ["antraege", null, null, null, null, null, 0]];
}, 300000);
afterAll(async () => { await db?.close(); });

describe("verlauf_seite_brut par fenêtres de temps", () => {
  it("①③ les mêmes pages, partout ; formes, rejeu, inverse", async () => {
    const vorF = await stand(), vor = await alle(); await db.exec(MIG); const nachF = await stand();
    expect(await alle()).toEqual(vor); expect(nachF).not.toBe(vorF); expect(JSON.parse(nachF).filter((x, i) => JSON.stringify(x) !== JSON.stringify(JSON.parse(vorF)[i])).map((x) => x.f)).toEqual([expect.stringMatching(/^verlauf_seite_brut\(/)]);
    expect(Object.values(vor).filter((r) => r.length === 500).length).toBeGreaterThan(20); expect(vor["mitarbeiter 0"].length).toBeLessThan(vor["chefin 0"].length);
    await db.exec(MIG); expect(await stand()).toBe(nachF); await db.exec(INV); expect(await stand()).toBe(vorF); await db.exec(MIG);
  }, 300000);
  it("② page après page : chaque ligne une fois, comme en une lecture", async () => {
    for (const d of ["einsatzleiter", "verwaltung", "mitarbeiter"]) await als(KONTEN.find((k) => k.drole === d), async () => {
      const ids = []; let am = null, id = null;
      for (;;) { const r = await seite([null, null, null, null, am, id, 200]); ids.push(...r.map((z) => z.server_id)); if (r.length < 200) break; am = r.at(-1).ts; id = r.at(-1).server_id; }
      expect(new Set(ids).size).toBe(ids.length); let n = 0; am = null; id = null;
      for (;;) { const r = await q("select server_id, ts::text ts from public.verlauf_seite(null, null, null, null, $1, $2, 500)", [am, id]); expect(ids.slice(n, n + r.length)).toEqual(r.map((z) => z.server_id)); n += r.length; if (r.length < 500) break; am = r.at(-1).ts; id = r.at(-1).server_id; }
      expect(n).toBe(ids.length);
    });
  }, 120000);
  it("③ un corps inattendu est laissé tel quel", async () => {
    await db.exec(INV); await db.exec(`do $$ begin execute replace(pg_get_functiondef('public.verlauf_seite_brut(text,timestamptz,timestamptz,text,timestamptz,bigint,integer)'::regprocedure), '20261223663000', 'anders'); end $$`);
    const s = await stand(); await db.exec(MIG); expect(await stand()).toBe(s);
  }, 60000);
});
