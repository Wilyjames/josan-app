// ============================================================
//  LAUF 4 · ma-erreichbarkeit · TOUR 3 — D4, sondes S1-S6 de la coordination
//  (coord/preuves-mae @ 8277e76f8, d4-sonde-pglite) reprises en bancs.
//
//  R3 : deux homonymes Max Muster h1 / h2 partagent la clé wk : `group by wk …
//       max(ma_id)` ne sonnait que chez h2. Une cloche par (semaine, maId).
//  R4 : un maId sous deux noms de cellule envoyés à des heures différentes
//       (wa.me) : P1 et P2 vivaient ensemble, et le rejeu du même jour
//       retirait puis ressuscitait P1 (un push à chaque passage). Une cloche
//       par (semaine, maId), palier compté depuis le PREMIER envoi.
//  R5 : le retrait de \u0000 était textuel : un motif tapé « C:\u0000 »
//       (JSON « C:\\u0000 ») cassait le JSON → quelle_unlesbar pour tous.
//       Seule la vraie séquence (nombre PAIR de barres avant) est retirée.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db; let ver = 9900;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1,$2,$3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`,
  [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]);
}
const ID = (n) => `00000000-0000-4000-8000-0000000e5a0${n}`;
const TAG = "09.11-15.11.26";
const tagRoh = () => ["07:00-15:00", "Kunde", "A-1", "", "", "", ""];
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", ...(maId ? [maId, ""] : [])];
const lauf = async (j) => (await eins(`select public.bestaetigung_erinnern($1::timestamptz) r`, [j])).r;
const lebend = async () => (await q(`select quelle_id from public.notifications
  where quelle_id like 'bestaetigung-erinnerung:%' and zurueckgezogen_am is null order by 1`)).map((x) => x.quelle_id);
const alle = async () => (await eins(`select count(*)::int n from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'`)).n;
const Q = (ma, stufe) => `bestaetigung-erinnerung:${TAG}:${ma}:${stufe}`;

async function woche(tag, montag, kasten) {
  const bs = (await eins(`insert into public.baustellen (name) values ($1) returning id`, [`S ${tag}`])).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1,$2,$3) returning id`, [tag, montag, JSON.stringify({ tag })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1,0,6) returning id`, [w])).id;
  for (const [d, roh, zeilen] of kasten) {
    const s = (await eins(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt)
      values ($1, ($2::date + $3::int), $4, $5, 0, $3, $6, true) returning id`, [bs, montag, d, w, b, JSON.stringify(roh)])).id;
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

describe("SONDE · renvoi quand un nom de la personne ne porte qu'une cellule refusée", () => {
  it("Jon refusée (wa reste 03.11), John renvoyée maintenant : la cloche d'avant se retire-t-elle ?", async () => {
    await db.exec(`delete from public.notifications`);
    await kv("state:conf2", { [`${TAG}_jon doe`]: { schichten: { "b0:t0:p2": { st: "abgelehnt", grund: "krank" } } } });
    await kv("state:wa", { [`${TAG}_jon doe`]: "2026-11-03T09:00:00.000Z", [`${TAG}_john doe`]: "2026-11-03T09:00:00.000Z" });
    const r1 = await lauf("2026-11-05T08:00:00Z");
    console.log("SONDE d4 r1", r1, await lebend());
    const neu = new Date(Date.now() + 1000).toISOString();
    await new Promise((res) => setTimeout(res, 1200));
    await kv("state:wa", { [`${TAG}_jon doe`]: "2026-11-03T09:00:00.000Z", [`${TAG}_john doe`]: neu });
    const r2 = await lauf("2026-11-06T09:00:00Z");
    console.log("SONDE d4 r2", r2, await lebend());
    expect((await lebend()).filter((x) => x.includes(":m7:"))).toEqual([]);
  });
  it("homonymes SANS maId de cellule (résolus par le nom) : une seule cloche ?", async () => {
    await db.exec(`delete from public.notifications`);
    await kv("state:conf2", {});
    const r = await eins(`select count(distinct ma_id)::int n, array_agg(distinct ma_id) a from public.bestaetigung_offen('2026-11-06T06:23:00Z'::timestamptz, $1::jsonb, '{}'::jsonb, '{}'::jsonb) where name='Max Muster'`,
      [JSON.stringify({ [`${TAG}_max muster`]: "2026-11-05T09:00:00.000Z" })]);
    console.log("SONDE homonymes", r);
  });
});
