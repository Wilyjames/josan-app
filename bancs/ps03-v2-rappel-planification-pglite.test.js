// ============================================================
//  AUDIT plan-schicht · PS-03 v2 (07.11.2026) — remplace le banc de SOURCE
//  ps03-kein-automatischer-rappel (monde a1f95e4a4 : rien n'écrivait zuweisungen,
//  « bestaetigung_offen » n'existait qu'en démo). Monde du train 24 : D4 (120600 +
//  150200, rappel au MA) posé avec read_from["bestaetigung:erinnerung_server"]="aus"
//  (décision A, 07.11 01:11Z) ; PS-03 (180100, rappel à la planification) a SON
//  interrupteur. Ce que le banc juge (Wortlaut : « le Einsatzplaner … doit avoir des
//  rappels pour dire que tel mitarbeiter n'a pas bestätigt ») :
//   ① MA coupé (« aus ») : la planification est QUAND MÊME rappelée — les deux
//     interrupteurs sont indépendants ;
//   ② MA coupé : AUCUNE cloche « ma:<id> » du lauf D4 (la décision A tient) ;
//   ③ le rappel planification suit la réponse : confirmé → retiré ;
//   ④ planification coupée (« aus ») : rien — l'interrupteur de secours mord.
// ============================================================
// ============================================================
//  (décor repris de src/__tests__/ps03/ps03-einsatzplanung-erinnerung-pglite.test.js, B.ps01)
//  LAUF 4 · ps01-conf2 · PS-03 — la planification (dispo:einsatzleiter) est
//  rappelée quand « tel mitarbeiter n'a pas bestätigt » (Wortlaut). Migration
//  20261107180100, règle « offen » = bestaetigung_offen_anwesend (D4, A).
//  DONNÉES INVENTÉES.
// ============================================================
/* global process */
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db; let ver = 9900;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1,$2,$3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`,
  [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]);
}
const ID = (n) => `00000000-0000-4000-8000-0000000e5c0${n}`;
const EL = ID(8); const CHEFIN = ID(9);
const TAG = "09.11-15.11.26";
const tagRoh = () => ["07:00-15:00", "Kunde", "A-1", "", "", "", ""];
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", ...(maId ? [maId, ""] : [])];
const lauf = async (j = "2026-11-04T08:00:00Z") =>
  (await eins(`select public.bestaetigung_einsatzplanung_erinnern($1::timestamptz) r`, [j])).r;
const lebend = async () => (await q(`select empfaenger_id, quelle_id from public.notifications
  where quelle_id like 'bestaetigung-ep:%' and zurueckgezogen_am is null order by 2, 1`));
const Q = (wer, stufe) => `bestaetigung-ep:${TAG}:${wer}:${stufe}`;
const WA = {
  [`${TAG}_max muster`]: "2026-11-03T09:00:00.000Z",
  [`${TAG}_john doe`]: "2026-11-03T09:00:00.000Z",
  [`${TAG}_ida neu`]: "2026-11-03T09:00:00.000Z",
};
const als = async (sub, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
};

async function woche(tag, montag, kasten) {
  const bs = (await eins(`insert into public.baustellen (name) values ($1) returning id`, [`S ${tag}`])).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1,$2,$3) returning id`, [tag, montag, JSON.stringify({ tag })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1,0,60) returning id`, [w])).id;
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
  await supabaseTischrechte(db);
  for (const [i, [name, m]] of [["Max Muster", "h1"], ["John Doe", "m7"]].entries())
    await db.exec(`insert into auth.users (id, email) values ('${ID(i + 1)}', '${m}@s.test');
      insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values ('${ID(i + 1)}', '${m}@s.test', 'mitarbeiter', null, '{}', true, '${m}');
      insert into public.mitarbeiter (name, source_key) values ('${name}', '${m}');`);
  await db.exec(`insert into auth.users (id, email) values ('${EL}', 'el@s.test'), ('${CHEFIN}', 'chefin@s.test');
    insert into public.profiles (id, email, role, drole, aktiv) values ('${EL}', 'el@s.test', 'disposition', 'einsatzleiter', true),
      ('${CHEFIN}', 'chefin@s.test', 'disposition', 'kraftstoff', true);`);
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;`);
  await woche(TAG, "2026-11-09", [
    [0, tagRoh(), [[0, zelle("Max Muster", "h1")]]],
    [1, tagRoh(), [[0, zelle("John Doe", "m7")], [1, zelle("Ida Neu")]]],
  ]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => {
  await db.exec(`delete from public.notifications where quelle_id like 'bestaetigung-ep:%'`);
  await db.exec(`update public.app_config set value = '{}'::jsonb where key = 'read_from'`);
  await kv("state:wa", WA); await kv("state:wa_ohne", {}); await kv("state:conf2", {}); await kv("state:conf", {});
  await kv("state:antraege", []); await kv("state:verwaltung", { urlaubFreigaben: {} });
});


const MA_AUS = async (ep = null) => db.query(`update public.app_config set value = $1::jsonb where key = 'read_from'`,
  [JSON.stringify({ "bestaetigung:erinnerung_server": "aus", ...(ep ? { "bestaetigung:erinnerung_ep_server": ep } : {}) })]);
const maGlocken = async () => (await q(`select quelle_id from public.notifications
  where quelle_id like 'bestaetigung-erinnerung:%' and zurueckgezogen_am is null`)).length;

describe("PS-03 v2 · monde train 24 (D4 posé « aus »)", () => {
  it("① MA « aus » : la planification est rappelée à J+1 (une cloche par personne, dispo:einsatzleiter)", async () => {
    await MA_AUS();
    const r = await lauf();
    expect(r).toMatchObject({ lauf: "gelaufen", erinnert: 3 });
    const g = await q(`select distinct typ, an from public.notifications where quelle_id like 'bestaetigung-ep:%' and zurueckgezogen_am is null`);
    expect(g).toEqual([{ typ: "bestaetigung_offen", an: "dispo:einsatzleiter" }]);
  });

  it("② MA « aus » : le lauf D4 ne sonne chez AUCUN MA", async () => {
    await MA_AUS();
    const r = (await eins(`select public.bestaetigung_erinnern($1::timestamptz) r`, ["2026-11-04T08:00:00Z"])).r;
    expect(r).toMatchObject({ lauf: "aus" });
    expect(await maGlocken()).toBe(0);
  });

  it("③ la réponse du MA retire le rappel de la planification", async () => {
    await MA_AUS();
    await lauf();
    await kv("state:conf2", { [`${TAG}_max muster`]: { ts: "2026-11-04T09:00:00.000Z",
      schichten: { "b0:t0:p0": { st: "bestaetigt", ts: "2026-11-04T09:00:00.000Z", quelle: "app" } } } });
    await lauf("2026-11-04T10:00:00Z");
    expect((await lebend()).map((z) => z.quelle_id)).not.toContain(Q("h1", 1));
  });

  it("④ planification « aus » : aucun rappel", async () => {
    await MA_AUS("aus");
    const r = await lauf();
    expect(r).toMatchObject({ lauf: "aus" });
    expect(await lebend()).toEqual([]);
  });
});
