// ============================================================
//  L1 vague 2 · 30.11.2026 (C02-BEST) — « offen ohne Ersatz » et l'escalade J-1 à la Teamleitung.
//  Migration 20261130101000 (job l1-abgelehnt-ohne-ersatz, clé read_from["bestaetigung:abgelehnt_ohne_ersatz_1130"]).
//  Rouge sur 0c82b4026e : la fonction n'existe pas, aucun refus n'est rappelé. Vert : la règle ci-dessous.
//  DONNÉES INVENTÉES.
// ============================================================
// (process : global de node)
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
const ID = (n) => `00000000-0000-4000-8000-0000000l1c0${n}`.replace("l1c", "a1c");
const EL = ID(8); const TL = ID(9);
const TAG = "07.12-13.12.26";
const SCHALTER = "bestaetigung:abgelehnt_ohne_ersatz_1130";
const tagRoh = (status = "") => ["07:00-15:00", "Kunde", "A-1", "", "", "", status];
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", ...(maId ? [maId, ""] : [])];
const lauf = async (j) => (await eins(`select public.l1_abgelehnt_ohne_ersatz_ticken($1::timestamptz) r`, [j])).r;
const lebend = async () => (await q(`select empfaenger_id, typ, quelle_id from public.notifications
  where (quelle_id like 'abgelehnt-ohne-ersatz%') and zurueckgezogen_am is null order by 2, 1`));
const Q = (pos, wer) => `abgelehnt-ohne-ersatz:${TAG}:${pos}:${wer}`;
const QE = (pos, wer) => `abgelehnt-ohne-ersatz-eskalation:${TAG}:${pos}:${wer}`;
const AN = () => db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`, [JSON.stringify({ [SCHALTER]: "an" })]);
let zeileMax;

async function woche(tag, montag, kasten) {
  const bs = (await eins(`insert into public.baustellen (name) values ($1) returning id`, [`S ${tag}`])).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1,$2,$3) returning id`, [tag, montag, JSON.stringify({ tag })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1,0,60) returning id`, [w])).id;
  const ids = {};
  for (const [d, roh, zeilen] of kasten) {
    const s = (await eins(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt)
      values ($1, ($2::date + $3::int), $4, $5, 0, $3, $6, true) returning id`, [bs, montag, d, w, b, JSON.stringify(roh)])).id;
    ids[d] = s;
    for (const [pi, z] of zeilen) {
      const r = await eins(`insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1,$2,$3) returning id`, [s, pi, JSON.stringify(z)]);
      if (d === 2 && pi === 0) zeileMax = r.id;
    }
  }
  return ids;
}
let schichtMi;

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
  await db.exec(`insert into auth.users (id, email) values ('${EL}', 'el@s.test'), ('${TL}', 'tl@s.test');
    insert into public.profiles (id, email, role, drole, aktiv) values ('${EL}', 'el@s.test', 'disposition', 'einsatzleiter', true),
      ('${TL}', 'tl@s.test', 'disposition', 'teamleiter', true);`);
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;`);
  await db.exec(`do $$ begin if to_regclass('public.waechter_uhr') is not null then update public.waechter_uhr set aktiv = true where id = 1; end if; end $$;`);
  const ids = await woche(TAG, "2026-12-07", [
    [2, tagRoh(), [[0, zelle("Max Muster", "h1")]]],     // mercredi 09.12
    [4, tagRoh(), [[0, zelle("John Doe", "m7")]]],       // vendredi 11.12
  ]);
  schichtMi = ids[2];
}, 600000);
afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => {
  await db.exec(`delete from public.notifications where quelle_id like 'abgelehnt-ohne-ersatz%'`);
  await db.exec(`update public.app_config set value = '{}'::jsonb where key = 'read_from'`);
  await db.query(`update public.schicht_zeilen set roh = $1 where id = $2`, [JSON.stringify(zelle("Max Muster", "h1")), zeileMax]);
  await db.query(`update public.schichten set roh = $1 where id = $2`, [JSON.stringify(tagRoh()), schichtMi]);
  await kv("state:conf2", { [`${TAG}_max muster`]: { schichten: { "b0:t2:p0": { st: "abgelehnt", grund: "x" } } },
    [`${TAG}_john doe`]: { schichten: { "b0:t4:p0": { st: "bestaetigt" } } } });
});

describe("C02 · refus sans remplaçant : l'issue « offen ohne Ersatz » et l'escalade J-1", () => {
  it("AUS (clé absente) : rien", async () => {
    expect((await lauf("2026-12-01T09:00:00Z")).lauf).toBe("aus");
    expect(await lebend()).toEqual([]);
  });

  it("AN, J-8 : l'issue chez l'Einsatzplanung seulement ; le confirmé ne compte pas", async () => {
    await AN();
    const r = await lauf("2026-12-01T09:00:00Z");
    expect(r).toMatchObject({ lauf: "gelaufen", offen: 1, eskalation: 0 });
    expect(await lebend()).toEqual([{ empfaenger_id: EL, typ: "schicht_abgelehnt_ohne_ersatz", quelle_id: Q("b0:t2:p0", "h1") }]);
    const g = await eins(`select an, ziel, titel from public.notifications where quelle_id = $1`, [Q("b0:t2:p0", "h1")]);
    expect(g).toMatchObject({ an: "dispo:einsatzleiter", ziel: { view: "plan", weekTag: TAG, block: 0, tag: 2 } });
  });

  it("AN, J-1 : en plus, l'escalade kritisch chez la Teamleitung ; idempotent au second passage", async () => {
    await AN();
    await lauf("2026-12-08T09:00:00Z");
    expect(await lebend()).toEqual([
      { empfaenger_id: EL, typ: "schicht_abgelehnt_ohne_ersatz", quelle_id: Q("b0:t2:p0", "h1") },
      { empfaenger_id: TL, typ: "schicht_ohne_ersatz_eskalation", quelle_id: QE("b0:t2:p0", "h1") },
    ]);
    const r = await lauf("2026-12-08T10:00:00Z");
    expect(r.geschrieben).toBe(0);
    expect((await eins(`select prioritaet::text p from public.notifications where quelle_id = $1`, [QE("b0:t2:p0", "h1")])).p).toBe("kritisch");
  });

  it("un remplaçant prend la case : les deux cloches sont retirées", async () => {
    await AN();
    await lauf("2026-12-08T09:00:00Z");
    await db.query(`update public.schicht_zeilen set roh = $1 where id = $2`, [JSON.stringify(zelle("Ida Neu")), zeileMax]);
    const r = await lauf("2026-12-08T10:00:00Z");
    expect(r).toMatchObject({ offen: 0, zurueckgezogen: 2 });
    expect(await lebend()).toEqual([]);
  });

  it("refus corrigé (offen), Schicht stornée ou commencée : retiré", async () => {
    await AN();
    await lauf("2026-12-08T09:00:00Z");
    await kv("state:conf2", { [`${TAG}_max muster`]: { schichten: { "b0:t2:p0": { st: "offen" } } } });
    expect((await lauf("2026-12-08T10:00:00Z")).zurueckgezogen).toBe(2);
    await kv("state:conf2", { [`${TAG}_max muster`]: { schichten: { "b0:t2:p0": { st: "abgelehnt" } } } });
    await lauf("2026-12-08T11:00:00Z");
    await db.query(`update public.schichten set roh = $1 where id = $2`, [JSON.stringify(tagRoh("Storniert")), schichtMi]);
    expect((await lauf("2026-12-08T12:00:00Z")).zurueckgezogen).toBe(2);
    await db.query(`update public.schichten set roh = $1 where id = $2`, [JSON.stringify(tagRoh()), schichtMi]);
    await lauf("2026-12-08T13:00:00Z");
    expect((await lauf("2026-12-09T08:00:00Z")).zurueckgezogen, "Schicht commencée à 07:00").toBe(2);
  });

  it("la nuit, rien n'est posé ; source illisible : rien n'est balayé", async () => {
    await AN();
    expect((await lauf("2026-12-08T22:30:00Z")).setzen).toBe(false);
    expect(await lebend()).toEqual([]);
    await lauf("2026-12-08T09:00:00Z");
    await kv("state:conf2", "{kaputt");
    expect((await lauf("2026-12-08T10:00:00Z")).lauf).toBe("quelle_unlesbar");
    expect((await lebend()).length).toBe(2);
  });

  it("droits : personne d'autre que le job n'exécute le tick", async () => {
    const r = await q(`select has_function_privilege('authenticated', 'public.l1_abgelehnt_ohne_ersatz_ticken(timestamptz)', 'execute') a,
      has_function_privilege('anon', 'public.l1_abgelehnt_ohne_ersatz(timestamptz, jsonb)', 'execute') b`);
    expect(r[0]).toEqual({ a: false, b: false });
  });
});
