// ============================================================
//  LAUF 4 · ma-erreichbarkeit · TOUR 4 — D4, P2 (relecture du tour 3 ; sonde
//  coord/preuves-mae @ 21c1d2a92, tour3/zz-sonde-d4-pglite).
//
//  P2 : juste après un renvoi, « Letzte Erinnerung ». planAnAlleSenden écarte
//  la cellule refusée (wa[Jon] garde le 03.11) ; la fenêtre SQL prenait le
//  premier envoi parmi TOUTES les cellules, refusée comprise. Le palier se
//  calcule sur les cellules OUVERTES : ni bestätigt/abgelehnt, ni couvertes
//  par une absence ACCORDÉE (même règle que le client, deckung.js), ni passées.
//  Un palier atteint depuis l'envoi ne redescend pas (aucune cloche 1 à côté
//  d'une 2 vivante).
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

const lebendM7 = async () => (await lebend()).filter((x) => x.includes(":m7:"));
const neuJetzt = async () => { const t = new Date(Date.now() + 1000).toISOString(); await new Promise((r) => setTimeout(r, 1200)); return t; };

describe("P2 · une cellule refusée n'ancre pas le palier", () => {
  it("Jon refusée (wa 03.11), John envoyée 03.11 : palier 1 le 05.11 ; John renvoyée → le 06.11 aucune « Letzte »", async () => {
    await kv("state:antraege", []);
    await kv("state:conf2", { [`${TAG}_jon doe`]: { schichten: { "b0:t0:p2": { st: "abgelehnt", grund: "krank" } } } });
    await kv("state:wa", { [`${TAG}_jon doe`]: "2026-11-03T09:00:00.000Z", [`${TAG}_john doe`]: "2026-11-03T09:00:00.000Z" });
    await lauf("2026-11-05T08:00:00Z");
    expect(await lebendM7()).toEqual([Q("m7", 1)]);
    const neu = await neuJetzt();
    await kv("state:wa", { [`${TAG}_jon doe`]: "2026-11-03T09:00:00.000Z", [`${TAG}_john doe`]: neu });
    await lauf("2026-11-06T09:00:00Z");
    expect(await lebendM7()).toEqual([]);
    expect((await q(`select 1 from public.notifications where quelle_id = $1`, [Q("m7", 2)])).length, "jamais de « Letzte »").toBe(0);
  });
});

describe("P2 · une absence ACCORDÉE couvre la cellule (règle du client)", () => {
  const offen = async (antraege, verwaltung) => {
    await kv("state:antraege", antraege);
    await kv("state:verwaltung", verwaltung);
    await db.exec(`delete from public.notifications`);
    await kv("state:conf2", {});
    await kv("state:wa", { [`${TAG}_max muster`]: "2026-11-05T09:00:00.000Z" });
    await lauf("2026-11-06T08:00:00Z");
    return lebend();
  };
  const urlaub = (status = "genehmigt") => [{ id: "u1", typ: "urlaub", mitarbeiterId: "h1", name: "Max Muster", von: "2026-11-09", bis: "2026-11-09", status }];
  it("Urlaub genehmigt sans saisine (h1) : h1 n'est pas rappelé, h2 si", async () => {
    expect(await offen(urlaub(), {})).toEqual([Q("h2", 1)]);
  });
  it("Urlaub genehmigt, Freigabe « abgelehnt » ou « offen » : h1 travaille → rappelé", async () => {
    for (const st of ["abgelehnt", "offen"])
      expect(await offen(urlaub(), { urlaubFreigaben: { u1: { status: st } } }), st).toEqual([Q("h1", 1), Q("h2", 1)]);
  });
  it("Freigabe « freigegeben » : couvert", async () => {
    expect(await offen(urlaub(), { urlaubFreigaben: { u1: { status: "freigegeben" } } })).toEqual([Q("h2", 1)]);
  });
  it("Antrag non accordé (offen) ou supprimé : ne couvre pas", async () => {
    expect(await offen(urlaub("offen"), {})).toEqual([Q("h1", 1), Q("h2", 1)]);
    expect(await offen([{ ...urlaub()[0], deletedAt: "2026-11-04T10:00:00Z" }], {})).toEqual([Q("h1", 1), Q("h2", 1)]);
  });
  it("Antrag SANS mitarbeiterId : par le nom de la cellule ; date illisible : ne couvre pas, le passage tient", async () => {
    const krankJon = [{ id: "k1", typ: "krank", name: "Jon Doe", von: "2026-11-09", status: "genehmigt" }];
    await kv("state:antraege", krankJon);
    await kv("state:verwaltung", {});
    await kv("state:wa", { [`${TAG}_jon doe`]: "2026-11-05T09:00:00.000Z", [`${TAG}_john doe`]: "2026-11-05T09:00:00.000Z" });
    const r = await eins(`select array_agg(wk order by wk) w from public.bestaetigung_offen('2026-11-06T08:00:00Z'::timestamptz, $1::jsonb, '{}'::jsonb, '{}'::jsonb, $2::jsonb, '{}'::jsonb) where ma_id = 'm7'`,
      [JSON.stringify({ [`${TAG}_jon doe`]: "2026-11-05T09:00:00.000Z", [`${TAG}_john doe`]: "2026-11-05T09:00:00.000Z" }), JSON.stringify(krankJon)]);
    expect(r.w).toEqual([`${TAG}_john doe`]);
    expect((await offen([{ id: "x", typ: "krank", mitarbeiterId: "h1", von: "bald", status: "genehmigt" }], {}))).toEqual([Q("h1", 1), Q("h2", 1)]);
  });
  it("state:antraege illisible : rien ne couvre, le passage tient", async () => {
    await kv("state:antraege", "kaputt{");
    await db.exec(`delete from public.notifications`);
    const r = await lauf("2026-11-06T08:00:00Z");
    expect(r.lauf).toBe("gelaufen");
    expect(await lebend()).toEqual([Q("h1", 1), Q("h2", 1)]);
  });
});
