// ============================================================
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

describe("PS-03 · rappel à la planification", () => {
  it("J+0 : rien ; J+1 : une cloche par personne, à l'Einsatzleitung seulement, au nom du MA", async () => {
    expect((await lauf("2026-11-03T10:00:00Z")).lauf).toBe("gelaufen");
    expect(await lebend()).toEqual([]);
    const r = await lauf();
    expect(r).toMatchObject({ lauf: "gelaufen", personen: 3, erinnert: 3 });
    expect(await lebend()).toEqual([
      { empfaenger_id: EL, quelle_id: Q("h1", 1) },
      { empfaenger_id: EL, quelle_id: Q("m7", 1) },
      { empfaenger_id: EL, quelle_id: Q("n:ida neu", 1) },   // sans maId : le MA n'a aucune cloche, la planification si
    ]);
    const g = await eins(`select typ, titel, text, ziel, an from public.notifications where quelle_id = $1`, [Q("m7", 1)]);
    expect(g).toMatchObject({ typ: "bestaetigung_offen", an: "dispo:einsatzleiter", titel: "Unbestätigt: John Doe",
      ziel: { view: "unbest", weekTag: TAG } });
    expect(g.text).toBe(`John Doe hat die Schichten der Woche ${TAG} noch nicht bestätigt.`);
  });

  it("idempotent : un second passage ne fait pas resonner (unveraendert)", async () => {
    await lauf();
    const vor = await q(`select quelle_id, created_at from public.notifications where quelle_id like 'bestaetigung-ep:%' order by 1`);
    const r = await lauf("2026-11-04T12:00:00Z");
    expect(r).toMatchObject({ erinnert: 0, unveraendert: 3 });
    expect(await q(`select quelle_id, created_at from public.notifications where quelle_id like 'bestaetigung-ep:%' order by 1`)).toEqual(vor);
  });

  it("J+3 : palier 2, le palier 1 est retiré", async () => {
    await lauf();
    await lauf("2026-11-06T08:00:00Z");
    expect((await lebend()).map((x) => x.quelle_id)).toEqual([Q("h1", 2), Q("m7", 2), Q("n:ida neu", 2)]);
    expect((await eins(`select titel from public.notifications where quelle_id = $1`, [Q("h1", 2)])).titel).toBe("Weiterhin unbestätigt: Max Muster");
  });

  it("bestätigt (conf2) ou abgelehnt → la cloche de CE MA est retirée, les autres restent", async () => {
    await lauf();
    await kv("state:conf2", { [`${TAG}_john doe`]: { schichten: { "b0:t1:p0": { st: "bestaetigt" } } },
      [`${TAG}_max muster`]: { schichten: { "b0:t0:p0": { st: "abgelehnt" } } } });
    const r = await lauf("2026-11-04T12:00:00Z");
    expect(r.zurueckgezogen).toBe(2);
    expect((await lebend()).map((x) => x.quelle_id)).toEqual([Q("n:ida neu", 1)]);
  });

  it("absence accordée (D4) : pas de rappel pour une Schicht couverte", async () => {
    await kv("state:antraege", [{ id: "k1", typ: "krank", status: "genehmigt", mitarbeiterId: "m7", name: "John Doe", von: "2026-11-10", bis: "2026-11-10" }]);
    await lauf();
    expect((await lebend()).map((x) => x.quelle_id)).toEqual([Q("h1", 1), Q("n:ida neu", 1)]);
  });

  it("Schicht commencée → plus rien d'ouvert, tout est retiré", async () => {
    await lauf();
    await lauf("2026-11-10T12:00:00Z");
    expect(await lebend()).toEqual([]);
  });

  it("nuit, interrupteur, source illisible : aucune cloche", async () => {
    expect((await lauf("2026-11-04T22:00:00Z")).lauf).toBe("nacht");
    await db.exec(`update public.app_config set value = '{"bestaetigung:erinnerung_ep_server":"aus"}'::jsonb where key = 'read_from'`);
    expect((await lauf()).lauf).toBe("aus");
    await db.exec(`update public.app_config set value = '{}'::jsonb where key = 'read_from'`);
    await kv("state:conf2", "kaputt{");
    expect((await lauf()).lauf).toBe("quelle_unlesbar");
    expect(await lebend()).toEqual([]);
  });

  it("droits : le MA ne lit pas la cloche de planification ; ni anon ni authenticated n'exécutent la fonction", async () => {
    await lauf();
    const n = await als(ID(2), async () => (await eins(`select count(*)::int n from public.notifications where quelle_id like 'bestaetigung-ep:%'`)).n);
    expect(n).toBe(0);
    const el = await als(EL, async () => (await eins(`select count(*)::int n from public.notifications where quelle_id like 'bestaetigung-ep:%'`)).n);
    expect(el).toBe(3);
    await expect(als(EL, () => q(`select public.bestaetigung_einsatzplanung_erinnern()`))).rejects.toThrow(/permission denied/);
  });
});
