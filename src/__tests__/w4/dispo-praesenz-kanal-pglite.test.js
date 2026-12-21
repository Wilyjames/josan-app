// ============================================================
//  DISPO-TEAM (03.11.2026) — 20261103140000 : DER PRIVATE PRÄSENZ-KANAL
//  `dispo-praesenz` NUR FÜR DIE DISPOSITION.
//
//  Die Präsenz wird nicht geschrieben (src/modules/dispoteam/hooks.js) : sie
//  lebt in einem PRIVATEN Realtime-Presence-Kanal. Realtime prüft das
//  Abonnement (SELECT) und `track()` (INSERT) als `authenticated` mit gesetztem
//  Topic gegen die Policies von realtime.messages — genau das spielen
//  `darfLesen` / `darfSenden`, auf dem Stück des Realtime-Schemas, das
//  PGlite fehlt (wie ext04-realtime-kanaele-pglite).
//   ① ein Mitarbeiter : abgewiesen (lesen UND senden) ;
//   ② ein Dispo-Konto : zugelassen (lesen UND senden) ;
//   ③ anon (ohne Anmeldung) : abgewiesen ;
//   ④ andere Topics und andere Extensions bleiben, wie sie waren (user:<id>
//      nach ext04, `broadcast` auf dispo-praesenz zu, INSERT anderswo zu) ;
//   ⑤ wiederholbar, und es kommen GENAU zwei Policies dazu.
//  ROT OHNE DIE MIGRATION : ② sieht nichts. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA = "00000000-0000-4000-8000-0000d1590001";
const DISPO = "00000000-0000-4000-8000-0000d1590002";
const TOPIC = "dispo-praesenz";

const REALTIME_STUECK = `
  create schema if not exists realtime;
  create table if not exists realtime.messages (
    id bigserial primary key, topic text not null, extension text not null,
    payload jsonb, event text, private boolean default true, inserted_at timestamptz default now());
  alter table realtime.messages enable row level security;
  create or replace function realtime.topic() returns text language sql stable
    as $$ select nullif(current_setting('realtime.topic', true), '') $$;
  create or replace function realtime.send(payload jsonb, event text, topic text, private boolean default true)
    returns void language sql security definer
    as $$ insert into realtime.messages (topic, extension, payload, event, private) values (topic, 'broadcast', payload, event, private) $$;
`;
const REALTIME_RECHTE = `
  grant usage on schema realtime to authenticated, anon;
  grant select, insert on realtime.messages to authenticated, anon;
  grant usage, select on all sequences in schema realtime to authenticated, anon;
`;

let db;
const roh = async (t, p) => (await db.query(t, p)).rows;
const als = async (sub, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [sub ? JSON.stringify({ sub, role: "authenticated" }) : JSON.stringify({ role: "anon" })]);
  await db.exec(sub ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally { await db.exec("reset role"); }
};
const themaSetzen = (topic) => db.query("select set_config('realtime.topic', $1, false)", [topic]);
/** Beitreten/empfangen, wie Realtime es prüft : Topic gesetzt, SELECT. */
const darfLesen = async (sub, topic = TOPIC, extension = "presence") => {
  await roh("insert into realtime.messages (topic, extension, payload) values ($1, $2, '{}')", [topic, extension]);
  await themaSetzen(topic);
  return als(sub, async () => (await roh("select count(*)::int n from realtime.messages where topic = $1 and extension = $2", [topic, extension]))[0].n > 0);
};
/** `track()` : INSERT als Nutzer. */
const darfSenden = async (sub, topic = TOPIC, extension = "presence") => {
  await themaSetzen(topic);
  try {
    await als(sub, () => roh("insert into realtime.messages (topic, extension, payload) values ($1, $2, '{\"name\":\"x\"}')", [topic, extension]));
    return true;
  } catch (e) {
    if (/row-level security|permission denied/.test(String(e && e.message))) return false;
    throw e;
  }
};
const policies = async () => (await roh("select policyname from pg_policies where schemaname = 'realtime' and tablename = 'messages' order by 1")).map((r) => r.policyname);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  await db.exec(REALTIME_STUECK);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(REALTIME_RECHTE);
  await roh("insert into auth.users (id, email) values ($1, 'ma@dp.test'), ($2, 'dispo@dp.test')", [MA, DISPO]);
  await roh(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values
    ($1, 'ma@dp.test', 'mitarbeiter', null, 'ma-dp', 'Anna Muster'),
    ($2, 'dispo@dp.test', 'disposition', 'chefin', null, 'Annie Kunz')`, [MA, DISPO]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Dispo-Team · privater Präsenz-Kanal nur für die Disposition", () => {
  it("Vorbedingung : das Dispo-Konto hat Rechte, der Mitarbeiter keine (app_state_ma_sitzung)", async () => {
    const ma = await als(MA, async () => (await roh("select public.dispo_praesenz_kanal_darf() d"))[0].d);
    const dispo = await als(DISPO, async () => (await roh("select public.dispo_praesenz_kanal_darf() d"))[0].d);
    expect({ ma, dispo }).toEqual({ ma: false, dispo: true });
  });

  it("① ein Mitarbeiter : weder beitreten noch senden", async () => {
    expect(await darfLesen(MA)).toBe(false);
    expect(await darfSenden(MA)).toBe(false);
  });

  it("② ein Dispo-Konto : beitreten und die eigene Präsenz senden", async () => {
    expect(await darfLesen(DISPO), "Dispo abgewiesen").toBe(true);
    expect(await darfSenden(DISPO), "track() abgewiesen").toBe(true);
  });

  it("③ anon (nur der anon-Schlüssel) : abgewiesen", async () => {
    expect(await darfLesen(null)).toBe(false);
    expect(await darfSenden(null)).toBe(false);
    await expect(als(null, () => roh("select public.dispo_praesenz_kanal_darf()"))).rejects.toThrow(/permission denied/);
  });

  it("④ andere Topics und Extensions bleiben unberührt", async () => {
    expect(await darfLesen(DISPO, "user:" + DISPO, "broadcast"), "ext04 : das eigene user:-Topic").toBe(true);
    expect(await darfLesen(DISPO, "user:" + MA, "broadcast"), "fremdes user:-Topic").toBe(false);
    expect(await darfLesen(DISPO, "anderes-thema"), "ein anderes Presence-Topic").toBe(false);
    // 06.11 (relecture finale MJ-B, 20261106150100) : Broadcast sur dispo-praesenz OUVERT et BORNÉ
    // (Dispo actif, jamais test ni MA) — tenu par src/__tests__/dispoteam-praesenz-broadcast-pglite.test.js.
    expect(await darfLesen(DISPO, TOPIC, "broadcast"), "Broadcast auf dispo-praesenz (borné, MJ-B)").toBe(true);
    expect(await darfLesen(MA, TOPIC, "broadcast"), "Broadcast : jamais un Mitarbeiter").toBe(false);
    expect(await darfSenden(DISPO, "user:" + DISPO, "broadcast"), "INSERT bleibt anderswo zu").toBe(false);
    expect(await darfSenden(DISPO, "anderes-thema"), "INSERT auf ein anderes Presence-Topic").toBe(false);
  });

  it("⑤ wiederholbar : zweimal gespielt, genau zwei Policies dazu, gleiche Urteile", async () => {
    const f = migrationsListe().find((x) => String(x).includes("20261103140000_dispo_praesenz_kanal"));
    expect(f, "die Migration fehlt in der Liste").toBeTruthy();
    await spielen(db, f);
    // 06.11 (MJ-B) : + les deux policies Broadcast bornées de 20261106150100.
    // 13.12 (Z1 fusion) : + zwilling_echtzeit_lesen de 20261213730500 (HF1 ligne 11) — topic « zwilling » seul, message vide {} (« relis »),
    // lecture par compte connecté, aucune écriture ; ne touche pas le topic dispo-praesenz (darfLesen(MA) reste false ci-dessous).
    expect(await policies()).toEqual(["dispo_praesenz_broadcast_lesen", "dispo_praesenz_broadcast_senden", "dispo_praesenz_lesen", "dispo_praesenz_senden", "ext04_kanal_lesen", "zwilling_echtzeit_lesen"]);
    expect(await darfLesen(DISPO)).toBe(true);
    expect(await darfLesen(MA)).toBe(false);
  });
});
