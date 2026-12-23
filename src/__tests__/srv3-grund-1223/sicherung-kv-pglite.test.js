// SRV3-GRUND (23.12.2026) · 20261223650000 : la photo de nuit prend l'ancien magasin, et on peut le remettre. DONNÉES INVENTÉES.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt } from "../lot-f-lesen-1111/_welt.js";

const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const MIG = lies("supabase/migrations/20261223650000_sicherung_altes_magasin_1223.sql");
const INV = lies("supabase/rollback/20261223650000_sicherung_altes_magasin_1223_inverse.sql");
let W, db;
const q = (s, p) => W.q(s, p);
const eins = async (s, p) => (await q(s, p))[0];
const nacht = async (tag) => (await eins("select public.sicherung_taeglich($1::date) r", [tag])).r;
const sid = async (tag) => (await eins("select id from public.sicherungen where source_key = 'taeglich|' || $1", [tag])).id;
const wert = async (k) => (await eins("select value from public.app_state where key = $1", [k]))?.value;
const code = async (p) => { try { await p; return null; } catch (e) { return String(e.code || e.message); } };
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, v]);
const A = JSON.stringify([{ id: "p1", name: "Projekt Muster" }]);

beforeAll(async () => {
  W = await welt(); db = W.db;
  await setzen("state:srv3probe", A);
  await setzen("state:srv3klein", "[]");
  await setzen("backup:srv3:latest", JSON.stringify({ alt: "x".repeat(500) }));
}, 900000);
afterAll(async () => { await db?.close(); });

describe("20261223650000 · l'ancien magasin dans la photo", () => {
  it("① la nuit prend toutes les clés sauf backup:*, et le dit", async () => {
    const r = await nacht("2026-12-01");
    const n = Number((await eins("select count(*) n from public.app_state where key not like 'backup:%'")).n);
    expect(r.kv.schluessel).toBe(n);
    expect(r.kv.ohne_backup).toBeGreaterThanOrEqual(1);
    expect(r.tabellen).toBeGreaterThanOrEqual(0);
    const v = (await eins("select verzeichnis v from public.sicherung_kv where sicherung_id = $1", [await sid("2026-12-01")])).v;
    expect(v["state:srv3probe"].s).toMatch(/^[0-9a-f]{64}$/);
    expect(v["backup:srv3:latest"]).toBeUndefined();
  });
  it("② une nuit sans changement ne prend pas de place ; une valeur changée, seulement la sienne", async () => {
    expect(Number((await nacht("2026-12-02")).kv.bytes_neu)).toBe(0);
    await setzen("state:srv3klein", "[1,2]");
    expect(Number((await nacht("2026-12-03")).kv.bytes_neu)).toBe(5);
  });
  it("③ montrer n'écrit rien ; remettre écrit seulement les clés nommées et garde l'état d'avant", async () => {
    const id = await sid("2026-12-01");
    await setzen("state:srv3probe", "[]");
    const z = await q("select * from public.wiederherstellung_kv($1) where stand <> 'gleich' order by 1", [id]);
    expect(z.map((x) => [x.schluessel, x.stand, x.geschrieben])).toEqual([["state:srv3klein", "anders", false], ["state:srv3probe", "anders", false]]);
    expect(await wert("state:srv3probe")).toBe("[]");
    const v0 = Number((await eins("select version v from public.app_state where key = 'state:srv3probe'")).v);
    const r = await q("select * from public.wiederherstellung_kv($1, array['state:srv3probe'], false)", [id]);
    expect(r.map((x) => [x.schluessel, x.geschrieben])).toEqual([["state:srv3probe", true]]);
    expect(await wert("state:srv3probe")).toBe(A);
    expect(await wert("state:srv3klein")).toBe("[1,2]");
    expect(Number((await eins("select version v from public.app_state where key = 'state:srv3probe'")).v)).toBeGreaterThan(v0);
    const vor = await eins("select id from public.sicherungen where art::text = 'vor_wiederherstellung' order by created_at desc limit 1");
    await q("select * from public.wiederherstellung_kv($1, array['state:srv3probe'], false)", [vor.id]);
    expect(await wert("state:srv3probe")).toBe("[]");
  });
  it("④ sans clés nommées, clé inconnue : refus, rien d'écrit", async () => {
    const id = await sid("2026-12-01");
    expect(await code(q("select * from public.wiederherstellung_kv($1, null, false)", [id]))).toBe("22023");
    expect(await code(q("select * from public.wiederherstellung_kv($1, array['state:gibtsnicht'], false)", [id]))).toBe("22023");
  });
  it("⑤ la rotation vide les valeurs que plus aucune photo pleine ne cite, et celle-là est refusée", async () => {
    const id = await sid("2026-12-02");
    const zeilen = Number((await eins("select count(*) n from public.sicherung_kv_werte")).n);
    await setzen("state:srv3klein", "[7]");
    await nacht("2026-12-20");   // hors des 7 jours : 02. et 03. se vident, le 01. reste (1re du mois)
    expect(await code(q("select * from public.wiederherstellung_kv($1)", [id]))).toBe("23514");
    expect((await eins("select count(*) n from public.sicherung_kv_werte where wert is null")).n).toBeTruthy();
    expect(Number((await eins("select count(*) n from public.sicherung_kv_werte")).n)).toBeGreaterThanOrEqual(zeilen);
    expect(await q("select * from public.wiederherstellung_kv($1) where stand = 'fehlt'", [await sid("2026-12-01")])).toEqual([]);
  });
  it("⑥ un échec du magasin n'emporte pas la photo des tables, et il est écrit", async () => {
    await db.exec("alter table public.sicherung_kv rename to sicherung_kv_weg");
    const r = await nacht("2026-12-21");
    await db.exec("alter table public.sicherung_kv_weg rename to sicherung_kv");
    expect(r.kv.fehler).toBeTruthy();
    const s = await eins("select ausgelassen a, ausgelassen_grund g, geleert_am l from public.sicherungen where source_key = 'taeglich|2026-12-21'");
    expect(s.a).toContain("app_state"); expect(s.g.app_state).toMatch(/^fehler/); expect(s.l).toBeNull();
  });
  it("⑥ bis un délai dépassé (57014) dans chacun des trois blocs n'emporte pas la photo des tables", async () => {
    const orte = [["sicherung_kv_schreiben(p_sicherung_id uuid, p_keys text[] default null)", "jsonb", (r) => r.kv.fehler],
      ["sicherung_einstellungen_schreiben(p_sicherung_id uuid)", "jsonb", (r) => r.einstellungen.fehler],
      ["sicherung_kv_ausduennen()", "int", (r) => r.kv.werte_geleert === null]];
    for (const [i, [f, t, spur]] of orte.entries()) {
      const tag = `2026-11-1${i}`;
      try {
        await db.exec(`create or replace function public.${f} returns ${t} language plpgsql as $$ begin raise exception 'Zeit' using errcode = '57014'; end $$`);
        const r = await nacht(tag);
        expect(spur(r)).toBeTruthy();
        expect(Number((await eins("select count(*) n from public.sicherungen where source_key = 'taeglich|' || $1", [tag])).n)).toBe(1);
        expect(Number((await eins("select count(*) n from public.sicherung_tabellen where sicherung_id = $1", [await sid(tag)])).n)).toBe(r.tabellen);
      } finally { await db.exec(MIG); }
    }
  });
  it("⑦ droits : fermé à anon et authenticated ; l'export R2 ne les prend pas ; aucun DELETE", async () => {
    await db.exec(MIG);   // le décor du banc ouvre toutes les tables après les migrations : on juge ce que pose CELLE-CI
    for (const f of ["sicherung_einstellungen_schreiben(uuid)", "sicherung_einstellung_lesen(uuid,text)", "sicherung_kv_schreiben(uuid,text[])", "sicherung_kv_ausduennen()", "wiederherstellung_kv(uuid,text[],boolean)"]) for (const rolle of ["anon", "authenticated"])
      expect((await eins("select has_function_privilege($1, $2, 'execute') x", [rolle, "public." + f])).x).toBe(false);
    for (const t of ["sicherung_kv", "sicherung_kv_werte"]) for (const rolle of ["anon", "authenticated"])
      expect((await eins("select has_table_privilege($1, $2, 'select') x", [rolle, "public." + t])).x).toBe(false);
    expect(Number((await eins("select count(*) n from pg_class where relname in ('sicherung_kv','sicherung_kv_werte') and relrowsecurity")).n)).toBe(2);
    expect((await q("select t from public.sicherung_export_tabellen() t where t like 'sicherung%'"))).toEqual([]);
    expect(MIG.replace(/--.*$/gm, "")).not.toMatch(/\b(delete\s+from|truncate|drop\s)/i);
  });
  it("⑦ bis comptes, droits et réglages sont dans la photo, sans copie dérivée ni secret, et rien ne les réécrit", async () => {
    const r = await nacht("2026-12-24"), id = await sid("2026-12-24");
    expect(r.einstellungen.tabellen).toBeGreaterThan(20);
    const t = (await eins("select tabellen t from public.sicherung_kv where sicherung_id = $1", [id])).t;
    for (const x of ["role_permissions", "app_config", "zwilling_autonomie"]) if (Number((await eins(`select count(*) n from public.${x}`)).n)) expect(Object.keys(t)).toContain(x);
    for (const x of Object.keys(t)) expect(x).not.toMatch(/geheim|_uhr$|^kv_zeilen$|^app_state$|^sicherung/);
    const [a, b] = [await q("select to_jsonb(p) j from public.role_permissions p order by to_jsonb(p)::text"), (await eins("select public.sicherung_einstellung_lesen($1, 'role_permissions') j", [id])).j];
    expect(b).toEqual(a.map((z) => z.j));
    expect((await q("select * from public.wiederherstellung_kv($1) where schluessel ~ 'role_permissions'", [id]))).toEqual([]);
  });
  it("⑧ rejouable ; le retour rend le corps d'avant et garde les photos", async () => {
    await db.exec(MIG);
    const n = (await eins("select count(*) n from public.sicherung_kv")).n;
    await db.exec(INV);
    expect((await nacht("2026-12-22")).kv).toBeUndefined();
    expect((await eins("select count(*) n from public.sicherung_kv")).n).toBe(n);
    await db.exec(MIG);
    expect((await nacht("2026-12-23")).kv.schluessel).toBeGreaterThan(0);
  });
});
