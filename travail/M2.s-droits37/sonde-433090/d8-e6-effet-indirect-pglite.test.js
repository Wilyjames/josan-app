// SONDE DE RELECTURE (M2.s-droits37, non committée) — 433090 : effet indirect sur schichten. Données inventées.
import { it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
const MA = "00000000-0000-4000-8000-0000000d9001", BAU = "00000000-0000-4000-8000-0000000d9b01";
const SCH = "00000000-0000-4000-8000-0000000d9501", ZW = "00000000-0000-4000-8000-0000000d9209";
const CLIENT = '{"role":"authenticated","sub":"00000000-0000-4000-8000-0000000d9a01"}';
let db;
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 600000);
afterAll(async () => db?.close());
async function monde(zu, ohne) {
  await db.exec("begin"); await db.exec("set local session_replication_role = replica");
  await db.query("delete from public.zuweisungen where id = $1", [ZW]);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, 'D9 Anna') on conflict do nothing", [MA]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'D9 Bau') on conflict do nothing", [BAU]);
  await db.query("insert into public.schichten (id, baustelle_id, datum, status, version) values ($1, $2, '2026-12-02', 'geplant', 1) on conflict (id) do update set version = 1, status = 'geplant'", [SCH, BAU]);
  await db.query("insert into public.zuweisungen (id, schicht_id, mitarbeiter_id, status) values ($1, $2, $3, 'offen')", [ZW, SCH, MA]);
  const v = {}; if (zu) v["d8:zuweisungen_zu"] = "an"; if (ohne) v["d8:ohne_zuweisungen"] = "an";
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'd8:zuweisungen_zu' - 'd8:ohne_zuweisungen') || excluded.value", [JSON.stringify(v)]);
  await db.exec("commit");
}
async function client(sql, args) {
  await db.exec("begin");
  try { await db.query("select set_config('request.jwt.claims', $1, true)", [CLIENT]); await db.query(sql, args); await db.exec("rollback"); return "ok"; }
  catch (e) { await db.exec("rollback"); return e.code; }
}
const versionHoch = () => client("update public.schichten set version = version + 1 where id = $1", [SCH]);
const loeschen = () => client("delete from public.schichten where id = $1", [SCH]);
it("mesure : update de version et delete d'une Schicht qui a une zuweisung, selon les deux clés", async () => {
  const r = {};
  for (const [n, zu, ohne] of [["AUS/AUS", false, false], ["zu AN / ohne AUS", true, false], ["zu AN / ohne AN", true, true]]) {
    await monde(zu, ohne); r[n] = { version: await versionHoch(), loeschen: await loeschen() };
  }
  console.log("[sonde 433090]", JSON.stringify(r));
  expect(r).toBeTruthy();
}, 600000);
