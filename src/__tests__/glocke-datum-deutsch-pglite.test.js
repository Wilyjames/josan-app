// Z5 (23.12.2026) — 20261223673100 : die Glocke von Kollege zu Kollege sagt « am 24.12.2026 », nicht « am 2026-12-24 ». PGlite, alle Migrationen. DATEN ERFUNDEN.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";

const N = "20261223673100_z5_glocke_datum_deutsch_1223", HIN = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), ZURUECK = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const FN = "public.glocke_kollegen_sachverhalt(text, text, text, text[], text)";
const P = [["pa-1", "Alba Probe", "01"], ["pa-2", "Bruno Probe", "02"]].map(([ma, name, n]) => ({ ma, name, id: `00000000-0000-4000-8000-0000d5000${n}1`, uuid: `00000000-0000-4000-8000-0000d5000${n}2` }));
let db;
const eins = async (sql, w) => (await db.query(sql, w)).rows[0];
const rumpf = () => eins(`select md5(pg_get_functiondef('${FN}'::regprocedure)) m, proacl::text acl, prosecdef sd, proconfig::text cfg from pg_proc where oid = '${FN}'::regprocedure`);
const fahrt = (datum) => db.query("insert into public.app_state (key, value) values ('state:fahrgemeinschaften', $1) on conflict (key) do update set value = excluded.value",
  [JSON.stringify({ fahrgemeinschaften: [{ id: "f1", status: "Bestätigt", baustelle: "Probe Gbf", datum, fahrer: { maId: "pa-1", name: "Alba Probe" }, mitfahrer: [{ maId: "pa-2", name: "Bruno Probe" }] }] })]);
const text = async () => (await eins("select public.glocke_kollegen_sachverhalt('fahrgemeinschaft_geaendert', 'fg-geaendert:f1:pa-2', '', array['pa-1'], 'pa-2') ->> 'text' t")).t;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR); for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8")); await supabaseTischrechte(db);
  for (const k of P) await db.query("insert into public.mitarbeiter (id, source_key, name) values ($1, $2, $3)", [k.uuid, k.ma, k.name]);
}, 300000);
afterAll(async () => { if (db) await db.close().catch(() => {}); });

describe("das Datum in der Glocke des Kollegen", () => {
  it("vorher (Rückweg gespielt) : ISO ; nachher : deutsch ; hin und zurück derselbe Rumpf, dieselben Rechte", async () => {
    const neu = await rumpf(); await fahrt("2026-12-24");
    await db.exec(ZURUECK); await db.exec(ZURUECK); const alt = await rumpf(); expect(alt.m).not.toBe(neu.m); expect(await text()).toContain("am 2026-12-24");
    await db.exec(HIN); await db.exec(HIN); expect(await rumpf()).toEqual(neu);
    expect({ ...alt, m: "" }).toEqual({ ...neu, m: "" }); expect(neu.sd).toBe(true); expect(neu.cfg).toContain("search_path");
    const t = await text(); expect(t).toContain("am 24.12.2026"); expect(t).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });
  it("kein Tag, oder kein ISO-Tag : wie gestern", async () => {
    await fahrt(""); expect(await text()).not.toContain(" am ");
    await fahrt("KW 52"); expect(await text()).toContain("am KW 52");
  });
  it("unbekannter Rumpf : hält an, ändert nichts", async () => {
    await db.exec("begin");
    await db.exec("create or replace function public.glocke_kollegen_sachverhalt(p_typ text, p_quelle text, p_text text, p_eigene text[], p_x text) returns jsonb language sql stable security definer set search_path = '' as $f$ select null::jsonb $f$");
    await expect(db.exec(HIN)).rejects.toThrow(/unbekannter Rumpf/); await db.exec("rollback");
  });
});
