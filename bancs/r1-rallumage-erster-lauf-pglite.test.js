// C.aud-notif · rallumage rappels MA serveur (erinnerung_server aus → an).
// Question : le PREMIER passage après le rallumage fait-il une rafale ?
// Décor : envois anciens (J-5), Anna avec 3 semaines envoyées non répondues, Bert 1 semaine,
// Cora : Schicht déjà commencée. DONNÉES INVENTÉES.
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let ver = 9800;
async function kv(key, wert) { ver += 1; await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), ver]); }
const ID = (n) => `00000000-0000-4000-8000-0000000e1a0${n}`;
const tagRoh = () => ["07:00-15:00", "Kunde", "A-1", "", "", "", ""];
const zelle = (gm, maId) => ["SAKRA", gm, "", "", maId, ""];
const W = [["09.11-15.11.26", "2026-11-09"], ["16.11-22.11.26", "2026-11-16"], ["23.11-29.11.26", "2026-11-23"]];
const ALT = "2026-11-03T09:00:00.000Z";   // envoyé il y a 5 jours (rappels éteints entre-temps)
const lauf = async (j) => (await eins(`select public.bestaetigung_erinnern($1::timestamptz) r`, [j])).r;
const lebend = async () => (await q(`select quelle_id, titel, empfaenger_id from public.notifications
  where quelle_id like 'bestaetigung-erinnerung:%' and zurueckgezogen_am is null order by 1`));

async function woche(tag, montag, zeilen) {
  const bs = (await eins(`insert into public.baustellen (name) values ($1) returning id`, [`S ${tag}`])).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1, $2, $3) returning id`, [tag, montag, JSON.stringify({ tag })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1, 0, 6) returning id`, [w])).id;
  for (const d of [0, 1, 2, 3, 4]) {
    const s = (await eins(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt)
      values ($1, ($2::date + $3::int), $4, $5, 0, $3, $6, true) returning id`, [bs, montag, d, w, b, JSON.stringify(tagRoh())])).id;
    for (const [pi, z] of zeilen.entries()) await db.query(`insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1, $2, $3)`, [s, pi, JSON.stringify(z)]);
  }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  for (const [i, [name, m]] of [["Anna Eins", "m1"], ["Bert Zwei", "m2"]].entries())
    await db.exec(`insert into auth.users (id, email) values ('${ID(i + 1)}', '${m}@r.test');
      insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values ('${ID(i + 1)}', '${m}@r.test', 'mitarbeiter', null, '{}', true, '${m}');
      insert into public.mitarbeiter (name, source_key) values ('${name}', '${m}');`);
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"bestaetigung:erinnerung_server":"aus"}'::jsonb)
    on conflict (key) do update set value = excluded.value;`);
  await woche(W[0][0], W[0][1], [zelle("Anna Eins", "m1"), zelle("Bert Zwei", "m2")]);
  await woche(W[1][0], W[1][1], [zelle("Anna Eins", "m1")]);
  await woche(W[2][0], W[2][1], [zelle("Anna Eins", "m1")]);
  const wa = {}; for (const [t] of W) wa[`${t}_anna eins`] = ALT; wa[`${W[0][0]}_bert zwei`] = ALT;
  await kv("state:wa", wa); await kv("state:conf2", {}); await kv("state:conf", {});
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("rallumage : premier passage", () => {
  it("éteint : rien, aucune ligne accumulée pendant l'arrêt", async () => {
    expect((await lauf("2026-11-06T06:23:00Z")).lauf).toBe("aus");
    expect(await lebend()).toEqual([]);
  });
  it("requête de comptage pour A : rend 4 cloches, 2 personnes, 4 « Letzte » directes, max 3 par personne", async () => {
    const SQL = `with k as (select
  (select regexp_replace(value, '(?<!\\\\)((?:\\\\\\\\)*)\\\\u0000', '\\1', 'g')::jsonb from public.app_state where key = 'state:wa') wa,
  (select regexp_replace(value, '(?<!\\\\)((?:\\\\\\\\)*)\\\\u0000', '\\1', 'g')::jsonb from public.app_state where key = 'state:conf2') conf2,
  coalesce((select regexp_replace(value, '(?<!\\\\)((?:\\\\\\\\)*)\\\\u0000', '\\1', 'g')::jsonb from public.app_state where key = 'state:conf'), '{}'::jsonb) conf,
  coalesce((select regexp_replace(value, '(?<!\\\\)((?:\\\\\\\\)*)\\\\u0000', '\\1', 'g')::jsonb from public.app_state where key = 'state:antraege'), '[]'::jsonb) antr,
  coalesce((select regexp_replace(value, '(?<!\\\\)((?:\\\\\\\\)*)\\\\u0000', '\\1', 'g')::jsonb -> 'urlaubFreigaben' from public.app_state where key = 'state:verwaltung'), '{}'::jsonb) frei),
p as (select o.tag, o.ma_id, min(o.gesendet) g
        from k, public.bestaetigung_offen_anwesend(now(), k.wa, k.conf2, k.conf, k.antr, k.frei) o
       where o.ma_id is not null group by o.tag, o.ma_id),
s as (select ma_id, ((now() at time zone 'Europe/Berlin')::date - (g at time zone 'Europe/Berlin')::date) tage from p)
select count(*) as cloches, count(distinct ma_id) as personnes,
       count(*) filter (where tage >= 3) as letzte_direkt, count(*) filter (where tage between 1 and 2) as stufe1,
       count(*) filter (where tage < 1) as noch_nicht,
       (select max(c) from (select count(*) c from s where tage >= 1 group by ma_id) x) as max_pro_person
  from s;
`.replace(/now\(\)/g, "'2026-11-08T06:23:00Z'::timestamptz");
    const r = (await db.query(SQL)).rows[0];
    expect(r).toMatchObject({ cloches: 4, personnes: 2, letzte_direkt: 4, stufe1: 0, max_pro_person: 4 - 1 });
  });
  it("rallumé, 1er passage 07:23 : UNE cloche par (semaine, personne) — pas de rafale, mais d'emblée la « Letzte Erinnerung »", async () => {
    await db.exec(`update public.app_config set value = value || '{"bestaetigung:erinnerung_server":"an"}'::jsonb where key = 'read_from'`);
    const r = await lauf("2026-11-08T06:23:00Z");
    const l = await lebend();
    expect(r).toMatchObject({ lauf: "gelaufen", erinnert: 4 });
    expect(l.length).toBe(4);   // Anna 3 semaines, Bert 1
    expect(l.filter((x) => x.empfaenger_id === ID(1)).length).toBe(3);
    expect(new Set(l.map((x) => x.titel))).toEqual(new Set(["Letzte Erinnerung: Schicht bestätigen"]));   // palier 2 sans palier 1
  });
  it("rejeu le même jour et le lendemain : aucune nouvelle cloche", async () => {
    expect((await lauf("2026-11-08T15:00:00Z")).erinnert).toBe(0);
    expect((await lauf("2026-11-09T06:23:00Z")).erinnert).toBe(0);
    expect((await eins(`select count(*)::int n from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'`)).n).toBe(4);
  });
  it("lancé à la main la nuit : rien", async () => {
    expect((await lauf("2026-11-09T22:30:00Z")).lauf).toBe("nacht");
  });
});
