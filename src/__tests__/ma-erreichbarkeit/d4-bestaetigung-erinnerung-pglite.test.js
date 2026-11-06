// ============================================================
//  LAUF 4 · ma-erreichbarkeit · D4 — LE RAPPEL AUTOMATIQUE NE VISAIT PERSONNE.
//
//  Mesure de prod (06.11) : deadline_bestaetigung_h et
//  erinnerung_stufen_intervall_h ne servaient que sur la table zuweisungen,
//  que la prod n'écrit pas (0 ligne) ; state:erinner = 0 relance.
//  Règle : des rappels sur les données réelles — state:wa (envoyé), state:conf2
//  (répondu), les tables du plan — par la cloche, une fois par palier, sans
//  doublon, jamais la nuit, portés par la tâche quotidienne ma-fristen-glocken.
//  Migration 20261106120600. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let ver = 9700;
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), ver]);
}
const MA1 = "00000000-0000-4000-8000-0000000d4a01";
const MA2 = "00000000-0000-4000-8000-0000000d4a02";
const TAG = "09.11-15.11.26";
const GESENDET = "2026-11-06T08:00:00.000Z";
const lauf = async (jetzt) => (await eins(`select public.bestaetigung_erinnern($1::timestamptz) r`, [jetzt])).r;
const lebend = async () => (await q(`select quelle_id from public.notifications
  where quelle_id like 'bestaetigung-erinnerung:%' and zurueckgezogen_am is null order by 1`)).map((x) => x.quelle_id);
const alle = async () => (await eins(`select count(*)::int n from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'`)).n;
const tagRoh = (status = "") => ["07:00-15:00", "Kunde", "A-1", "", "", "", status];
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", ...(maId ? [maId, ""] : [])];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec(`
    insert into auth.users (id, email) values ('${MA1}', 'ma1@d4.test'), ('${MA2}', 'ma2@d4.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values
      ('${MA1}', 'ma1@d4.test', 'mitarbeiter', null, '{}', true, 'm1'),
      ('${MA2}', 'ma2@d4.test', 'mitarbeiter', null, '{}', true, 'm2');
    insert into public.mitarbeiter (name, source_key) values ('Anna Eins', 'm1'), ('Bert Zwei', 'm2');
    insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;
  `);
  const bs = (await eins(`insert into public.baustellen (name) values ('Strecke D4') returning id`)).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1, '2026-11-09', $2) returning id`,
    [TAG, JSON.stringify({ tag: TAG, monday: "2026-11-08T23:00:00.000Z" })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1, 0, 2) returning id`, [w])).id;
  const schicht = async (d, roh) => (await eins(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt)
    values ($1, ('2026-11-09'::date + $2::int), $3, $4, 0, $2, $5, true) returning id`, [bs, d, w, b, JSON.stringify(roh)])).id;
  const s0 = await schicht(0, tagRoh()); const s1 = await schicht(1, tagRoh()); const s2 = await schicht(2, tagRoh("Storniert"));
  const z = async (s, pi, roh) => db.query(`insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1, $2, $3)`, [s, pi, JSON.stringify(roh)]);
  await z(s0, 0, zelle("Anna Eins", "m1")); await z(s1, 0, zelle("Anna Eins", "m1")); await z(s2, 0, zelle("Anna Eins", "m1"));
  await z(s0, 1, zelle("Bert Zwei"));   // sans maId : la fiche se trouve par le nom
  await kv("state:wa", { [`${TAG}_anna eins`]: GESENDET, [`${TAG}_bert zwei`]: GESENDET });
  await kv("state:conf2", { [`${TAG}_bert zwei`]: { ts: GESENDET, schichten: { "b0:t0:p1": { st: "bestaetigt", ts: GESENDET } } } });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("D4 · rappels de Bestätigung sur les données réelles", () => {
  it("la clé du KV est celle du client (namens_schluessel = namensSchluessel)", async () => {
    expect((await eins(`select public.namens_schluessel('  Anna   EINS ') k`)).k).toBe("anna eins");
  });
  it("jamais la nuit : 21:00 Berlin → rien", async () => {
    expect((await lauf("2026-11-06T20:00:00Z")).lauf).toBe("nacht");
    expect(await alle()).toBe(0);
  });
  it("avant la deadline (23,5 h) → rien", async () => {
    expect((await lauf("2026-11-07T07:30:00Z")).erinnert).toBe(0);
    expect(await lebend()).toEqual([]);
  });
  it("après 24 h → palier 1 pour Anna (2 Schichten ouvertes, la stornierte ne compte pas), pas pour Bert (confirmé)", async () => {
    const r = await lauf("2026-11-07T09:00:00Z");
    expect(r).toMatchObject({ lauf: "gelaufen", erinnert: 1 });
    expect(await lebend()).toEqual([`bestaetigung-erinnerung:${TAG}:m1:1`]);
    const n = await eins(`select an, titel, text, ziel, daten, empfaenger_id from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'`);
    expect(n.an).toBe("ma:m1");
    expect(n.empfaenger_id).toBe(MA1);
    expect(n.titel).toBe("Erinnerung: Schicht bestätigen");
    expect(n.text).toMatch(/^2 Schichten warten/);
    expect(n.ziel).toEqual({ tab: "plan", weekTag: TAG });
  });
  it("rejouer le même palier n'écrit rien (pas de doublon)", async () => {
    const r = await lauf("2026-11-07T15:00:00Z");
    expect(r.erinnert).toBe(0);
    expect(await alle()).toBe(1);
  });
  it("après 24 + 12 h → palier 2, le palier 1 se retire (une seule cloche ouverte)", async () => {
    await lauf("2026-11-08T08:00:00Z");
    expect(await lebend()).toEqual([`bestaetigung-erinnerung:${TAG}:m1:2`]);
    expect((await lauf("2026-11-08T12:00:00Z")).erinnert).toBe(0);
    expect(await alle()).toBe(2);
  });
  it("la tâche quotidienne ma-fristen-glocken porte le lauf (bloc « bestaetigung »)", async () => {
    const r = (await eins(`select public.ma_fristen_glocken('2026-11-08'::date) r`)).r;
    expect(r.bestaetigung).toMatchObject({ lauf: "gelaufen" });
  });
  it("Anna répond aux deux Schichten → le rappel se retire", async () => {
    await kv("state:conf2", {
      [`${TAG}_bert zwei`]: { ts: GESENDET, schichten: { "b0:t0:p1": { st: "bestaetigt" } } },
      [`${TAG}_anna eins`]: { ts: GESENDET, schichten: { "b0:t0:p0": { st: "bestaetigt" }, "b0:t1:p0": { st: "abgelehnt", grund: "x" } } } });
    await lauf("2026-11-08T13:00:00Z");
    expect(await lebend()).toEqual([]);
  });
  it("interrupteur read_from → rien", async () => {
    await db.exec(`update public.app_config set value = '{"bestaetigung:erinnerung_server":"aus"}'::jsonb where key = 'read_from'`);
    expect((await lauf("2026-11-08T13:00:00Z")).lauf).toBe("aus");
    await db.exec(`update public.app_config set value = '{}'::jsonb where key = 'read_from'`);
  });
  it("state:wa illisible → rien envoyé, mais JOURNALISÉ et COMPTÉ (jamais silencieux)", async () => {
    const vorher = (await eins(`select count(*)::int n from public.event_log where typ = 'bestaetigung_erinnerung.quelle_unlesbar'`)).n;
    await db.query(`update public.app_state set value = 'kaputt' where key = 'state:wa'`);
    const r = await lauf("2026-11-08T13:00:00Z");
    expect(r).toMatchObject({ lauf: "quelle_unlesbar", journalisiert: true, unlesbar_7_tage: vorher + 1 });
    expect(r.grund).toBeTruthy();
    const e = await eins(`select tabelle, payload from public.event_log where typ = 'bestaetigung_erinnerung.quelle_unlesbar' order by id desc limit 1`);
    expect(e.tabelle).toBe("app_state");
    expect(e.payload.grund).toBe(r.grund);
    expect((await lauf("2026-11-08T14:00:00Z")).unlesbar_7_tage, "chaque passage illisible compte").toBe(vorher + 2);
    expect(await alle(), "et aucune cloche n'est partie").toBe(2);
  });
  it("droits-fuites (20261106120000…120500) est joué AVANT : la fonction SECURITY DEFINER lit toujours wa/conf2/conf", async () => {
    const mig = migrationsListe();
    const i = mig.indexOf("20261106120600_lauf4_bestaetigung_erinnerung.sql");
    expect(i).toBeGreaterThan(-1);
    for (const f of mig.filter((x) => x.startsWith("20261106120") && x.includes("droits_fuites")))
      expect(mig.indexOf(f), f).toBeLessThan(i);
    expect(mig.filter((x) => x.includes("droits_fuites")).length).toBe(6);
    expect((await eins(`select prosecdef from pg_proc where proname = 'bestaetigung_erinnern'`)).prosecdef).toBe(true);
  });
});
