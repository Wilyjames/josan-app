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
process.env.TZ = "Europe/Berlin";   // m6 (tour 5) : le banc fixe son fuseau, il ne dépend pas de la commande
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

describe("R3 · deux homonymes, même clé wk : chacun sa cloche", () => {
  it("Max Muster h1 ET h2 sont rappelés", async () => {
    await kv("state:wa", { [`${TAG}_max muster`]: "2026-11-05T09:00:00.000Z" });
    await kv("state:conf2", {});
    const r = await lauf("2026-11-06T06:23:00Z");
    expect(r).toMatchObject({ lauf: "gelaufen", erinnert: 2 });
    expect(await lebend()).toEqual([Q("h1", 1), Q("h2", 1)]);
  });
  it("h2 répond : sa cloche tombe, celle de h1 reste", async () => {
    await kv("state:conf2", { [`${TAG}_max muster`]: { schichten: { "b0:t0:p1": { st: "bestaetigt" } } } });
    await lauf("2026-11-06T09:00:00Z");
    expect(await lebend()).toEqual([Q("h1", 1)]);
  });
});

describe("R4 · un maId sous deux noms de cellule, envoyés à des heures différentes : UNE cloche, sans va-et-vient", () => {
  it("palier compté depuis le PREMIER envoi (03.11 → J+3 le 06.11 : palier 2), une seule cloche vivante", async () => {
    await db.exec(`delete from public.notifications`);
    await kv("state:conf2", {});
    await kv("state:wa", { [`${TAG}_jon doe`]: "2026-11-03T09:00:00.000Z", [`${TAG}_john doe`]: "2026-11-05T09:00:00.000Z" });
    const r = await lauf("2026-11-06T06:23:00Z");
    expect(r).toMatchObject({ lauf: "gelaufen", personen: 1, erinnert: 1 });   // UNE personne, pas une par nom de cellule
    expect(await lebend()).toEqual([Q("m7", 2)]);
    expect(await alle()).toBe(1);
  });
  it("rejeu du même jour → erinnert 0, zurueckgezogen 0, rien ne renaît", async () => {
    const r = await lauf("2026-11-06T09:00:00Z");
    expect(r).toMatchObject({ erinnert: 0, zurueckgezogen: 0 });
    expect(await lebend()).toEqual([Q("m7", 2)]);
    expect(await alle()).toBe(1);
  });
  it("la cellule « Jon Doe » confirmée : la personne garde son palier (premier envoi parmi TOUTES ses cellules)", async () => {
    await kv("state:conf2", { [`${TAG}_jon doe`]: { schichten: { "b0:t0:p2": { st: "bestaetigt" } } } });
    const r = await lauf("2026-11-06T10:00:00Z");
    expect(r).toMatchObject({ erinnert: 0, zurueckgezogen: 0 });
    expect(await lebend()).toEqual([Q("m7", 2)]);
  });
  it("renvoi sous ses deux noms : la « Letzte » (palier 2) RESTE — tour 5, m5 : finale jusqu'à la réponse", async () => {
    // Tour 5 (m5, décision de la coordination) — ce banc attendait le retrait de la
    // cloche au renvoi ; c'était une Stufe 2. Elle est désormais FINALE jusqu'à la
    // réponse : le renvoi ne la retire pas et n'en pose pas d'autre.
    const neu = new Date(Date.now() + 1000).toISOString();   // après la création de la cloche (horloge réelle, comme la sonde S5)
    await kv("state:wa", { [`${TAG}_jon doe`]: neu, [`${TAG}_john doe`]: neu });
    const r = await lauf("2026-11-06T11:00:00Z");
    expect(r).toMatchObject({ erinnert: 0, zurueckgezogen: 0 });
    expect(await lebend()).toEqual([Q("m7", 2)]);
  });
});

describe("R5 · \\u0000 : seule la vraie séquence est retirée", () => {
  const unlesbar = async () => (await eins(`select count(*)::int n from public.event_log where typ = 'bestaetigung_erinnerung.quelle_unlesbar'`)).n;
  it("motif tapé « Pfad C:\\u0000 » (barre littérale) : le passage tient, le refus compte", async () => {
    await db.exec(`delete from public.notifications`);
    await kv("state:wa", { [`${TAG}_max muster`]: "2026-11-05T09:00:00.000Z" });
    await kv("state:conf2", { [`${TAG}_max muster`]: { schichten: { "b0:t0:p1": { st: "abgelehnt", grund: "Pfad C:\\u0000" } } } });
    expect((await eins(`select value from public.app_state where key = 'state:conf2'`)).value).toContain("C:\\\\u0000");
    const vorher = await unlesbar();
    const r = await lauf("2026-11-06T06:23:00Z");
    expect(r.lauf).toBe("gelaufen");
    expect(await unlesbar()).toBe(vorher);
    expect(await lebend()).toEqual([Q("h1", 1)]);   // h2 a refusé : pas de cloche
  });
  it("vrai \\u0000, seul ou après une barre échappée (« a\\\\ » + NUL) : le passage tient", async () => {
    await kv("state:conf2", { [`${TAG}_max muster`]: { schichten: { "b0:t0:p1": { st: "abgelehnt", grund: "x\u0000" } } } });
    expect((await lauf("2026-11-06T09:00:00Z")).lauf).toBe("gelaufen");
    await kv("state:conf2", { [`${TAG}_max muster`]: { schichten: { "b0:t0:p1": { st: "abgelehnt", grund: "a\\\u0000\u0000" } } } });
    expect((await lauf("2026-11-06T09:30:00Z")).lauf).toBe("gelaufen");
    expect(await lebend()).toEqual([Q("h1", 1)]);
  });
});

describe("S6 · la migration se rejoue, sans ouvrir de droit", () => {
  it("rejouée deux fois : le passage tient ; aucun EXECUTE client", async () => {
    const f = migrationsListe().find((x) => x.includes("20261106120600"));
    await spielen(db, f); await spielen(db, f);
    expect((await lauf("2026-11-06T12:00:00Z")).lauf).toBe("gelaufen");
    for (const rolle of ["anon", "authenticated"])
      for (const fn of ["public.bestaetigung_erinnern(timestamptz)", "public.bestaetigung_offen(timestamptz, jsonb, jsonb, jsonb)", "public.ma_fristen_glocken(date)"])
        expect((await eins(`select has_function_privilege($1,$2,'execute') ok`, [rolle, fn])).ok, `${rolle} · ${fn}`).toBe(false);
  });
});
