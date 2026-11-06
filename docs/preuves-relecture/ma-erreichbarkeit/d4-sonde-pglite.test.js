import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
const LOG = (...a) => fs.appendFileSync("/tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/sonde.log", a.join(" ") + "\n");
let db; let ver = 9900;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function kv(key, wert) { ver += 1; await db.query(`insert into public.app_state (key, value, version) values ($1,$2,$3) on conflict (key) do update set value=excluded.value, version=excluded.version`, [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]); }
const ID = (n) => `00000000-0000-4000-8000-0000000e5a0${n}`;
const TAG = "09.11-15.11.26";
const tagRoh = () => ["07:00-15:00", "Kunde", "A-1", "", "", "", ""];
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", ...(maId ? [maId, ""] : [])];
const lauf = async (j) => (await eins(`select public.bestaetigung_erinnern($1::timestamptz) r`, [j])).r;
const lebend = async () => (await q(`select quelle_id, an from public.notifications where quelle_id like 'bestaetigung-erinnerung:%' and zurueckgezogen_am is null order by 1`));
async function woche(tag, montag, kasten) {
  const bs = (await eins(`insert into public.baustellen (name) values ($1) returning id`, [`S ${tag}`])).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1,$2,$3) returning id`, [tag, montag, JSON.stringify({ tag })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1,0,6) returning id`, [w])).id;
  for (const [d, roh, zeilen] of kasten) {
    const s = (await eins(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt) values ($1, ($2::date + $3::int), $4, $5, 0, $3, $6, true) returning id`, [bs, montag, d, w, b, JSON.stringify(roh)])).id;
    for (const [pi, z] of zeilen) await db.query(`insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1,$2,$3)`, [s, pi, JSON.stringify(z)]);
  }
}
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  const leute = [["Max Muster", "h1"], ["Max Muster", "h2"], ["John Doe", "m7"]];
  for (const [i, [name, m]] of leute.entries())
    await db.exec(`insert into auth.users (id, email) values ('${ID(i + 1)}', '${m}@s.test');
      insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values ('${ID(i + 1)}', '${m}@s.test', 'mitarbeiter', null, '{}', true, '${m}');
      insert into public.mitarbeiter (name, source_key) values ('${name}', '${m}');`);
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;`);
  await woche(TAG, "2026-11-09", [
    [0, tagRoh(), [[0, zelle("Max Muster", "h1")], [1, zelle("Max Muster", "h2")], [2, zelle("Jon Doe", "m7")]]],
    [1, tagRoh(), [[2, zelle("John Doe", "m7")]]],
  ]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("SONDES D4", () => {
  it("S1 homonymes h1/h2 (même wk) : chacun reçoit-il sa cloche ?", async () => {
    await kv("state:wa", { [`${TAG}_max muster`]: "2026-11-05T09:00:00.000Z" });
    await kv("state:conf2", {});
    const r = await lauf("2026-11-06T06:23:00Z");
    LOG("S1", JSON.stringify(r), JSON.stringify(await lebend()));
  });
  it("S2 même maId m7 sous deux wk, heures d'envoi différentes : combien de cloches vivantes, et churn ?", async () => {
    await db.exec(`delete from public.notifications`);
    await kv("state:wa", { [`${TAG}_jon doe`]: "2026-11-03T09:00:00.000Z", [`${TAG}_john doe`]: "2026-11-05T09:00:00.000Z" });
    const r = await lauf("2026-11-06T06:23:00Z");
    LOG("S2a", JSON.stringify(r), JSON.stringify(await lebend()));
    const r2 = await lauf("2026-11-06T09:00:00Z");
    LOG("S2b (rejeu même jour)", JSON.stringify(r2), JSON.stringify(await lebend()));
  });
  it("S3 un texte libre contenant le littéral \\u0000 (backslash tapé) : le passage tient-il ?", async () => {
    await db.exec(`delete from public.notifications`);
    await kv("state:wa", { [`${TAG}_max muster`]: "2026-11-05T09:00:00.000Z" });
    await kv("state:conf2", { [`${TAG}_max muster`]: { schichten: { "b0:t0:p1": { st: "abgelehnt", grund: "Pfad C:\\u0000" } } } });
    const roh = (await eins(`select value from public.app_state where key='state:conf2'`)).value;
    LOG("S3 roh", roh);
    const r = await lauf("2026-11-06T06:23:00Z");
    LOG("S3", JSON.stringify(r));
  });
  it("S4 vrai \\u0000 : passe", async () => {
    await kv("state:conf2", { [`${TAG}_max muster`]: { schichten: { "b0:t0:p1": { st: "abgelehnt", grund: "x\u0000" } } } });
    LOG("S4", JSON.stringify(await lauf("2026-11-06T06:23:00Z")));
  });
  it("S5 renvoi après palier 1 → retiré ; J+1 du renvoi → palier 1 revient (push neuf)", async () => {
    await db.exec(`delete from public.notifications`);
    await kv("state:conf2", {});
    await kv("state:wa", { [`${TAG}_max muster`]: "2026-11-05T09:00:00.000Z" });
    await lauf("2026-11-06T06:23:00Z");
    const neu = new Date(Date.now() + 1000).toISOString();
    await kv("state:wa", { [`${TAG}_max muster`]: neu });
    LOG("S5a", JSON.stringify(await lauf("2026-11-06T10:00:00Z")), JSON.stringify(await lebend()));
  });
  it("S6 idempotence : rejouer la migration", async () => {
    const f = migrationsListe().find((x) => x.includes("20261106120600"));
    await spielen(db, f); await spielen(db, f);
    LOG("S6 ok", JSON.stringify(await lauf("2026-11-06T06:23:00Z")));
    for (const rolle of ["anon", "authenticated"]) for (const fn of ["public.bestaetigung_erinnern(timestamptz)", "public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb)", "public.ma_fristen_glocken(date)"])
      LOG("S6 droit", rolle, fn, (await eins(`select has_function_privilege($1,$2,'execute') ok`, [rolle, fn])).ok);
  });
});
