// ============================================================
//  06.11.2026 · RELECTURE FINALE MJ-B (+ m3) — « schreibt… » et « gruppe »
//  partent en Broadcast sur le canal PRIVÉ `dispo-praesenz` (hooks.js) ; en
//  prod, l'autorisation Realtime exige une policy `extension = 'broadcast'`
//  pour émettre (INSERT) et recevoir (SELECT). 20261106150100 (non posée,
//  corrigée sur place) les ouvre, BORNÉES : topic `dispo-praesenz` seul,
//  compte Dispo ACTIF, jamais un compte test (m3), jamais un Mitarbeiter.
//  Le banc lit les VRAIES policies de realtime.messages (morceau du schéma
//  Realtime, comme w4/dispo-praesenz-kanal-pglite) — pas la démo.
//   ① Dispo actif : broadcast lire ET émettre sur dispo-praesenz ;
//   ② Mitarbeiter, anon, Dispo désactivé, compte test : refusés ;
//   ③ m3 : le compte test n'entre pas non plus en presence ;
//   ④ les autres topics restent fermés (INSERT broadcast ailleurs, user: d'autrui) ;
//   ⑤ rejouable : exactement les policies attendues.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";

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
const AUS = "00000000-0000-4000-8000-0000d1590003";
const TEST = "00000000-0000-4000-8000-0000d1590004";

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  await db.exec(REALTIME_STUECK);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(REALTIME_RECHTE);
  await roh("insert into auth.users (id, email) values ($1, 'ma@dp.test'), ($2, 'dispo@dp.test'), ($3, 'aus@dp.test'), ($4, 'p-dispo@josan-test.invalid')", [MA, DISPO, AUS, TEST]);
  await roh(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values
    ($1, 'ma@dp.test', 'mitarbeiter', null, 'ma-dp', 'Anna Muster', true),
    ($2, 'dispo@dp.test', 'disposition', 'chefin', null, 'Annie Kunz', true),
    ($3, 'aus@dp.test', 'disposition', 'teamleiter', null, 'Alt Weg', false),
    ($4, 'p-dispo@josan-test.invalid', 'disposition', 'teamleiter', null, 'Probe', true)`, [MA, DISPO, AUS, TEST]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("MJ-B · Broadcast borné sur dispo-praesenz (vraies policies)", () => {
  it("① un compte Dispo actif reçoit et émet « schreibt » / « gruppe »", async () => {
    expect(await darfLesen(DISPO, TOPIC, "broadcast"), "broadcast reçu").toBe(true);
    expect(await darfSenden(DISPO, TOPIC, "broadcast"), "broadcast émis").toBe(true);
  });
  it("② Mitarbeiter, anon, Dispo désactivé, compte test : ni recevoir ni émettre", async () => {
    for (const [wer, sub] of [["ma", MA], ["anon", null], ["aus", AUS], ["test", TEST]]) {
      expect(await darfLesen(sub, TOPIC, "broadcast"), wer + " reçoit").toBe(false);
      expect(await darfSenden(sub, TOPIC, "broadcast"), wer + " émet").toBe(false);
    }
  });
  it("③ m3 : le compte test n'entre pas en presence (ni voir, ni être vu)", async () => {
    expect(await darfLesen(TEST), "presence lue").toBe(false);
    expect(await darfSenden(TEST), "track()").toBe(false);
    expect(await darfLesen(DISPO)).toBe(true);
  });
  it("④ ailleurs rien ne s'ouvre", async () => {
    expect(await darfSenden(DISPO, "user:" + DISPO, "broadcast"), "INSERT broadcast sur un autre topic").toBe(false);
    expect(await darfSenden(DISPO, "anderes-thema", "broadcast")).toBe(false);
    expect(await darfLesen(DISPO, "user:" + MA, "broadcast"), "user: d'autrui").toBe(false);
  });
  it("⑤ rejouable : exactement les policies attendues", async () => {
    const f = migrationsListe().find((x) => String(x).includes("20261106150100_dispoteam_gruppe"));
    await spielen(db, f); await spielen(db, f);
    // 13.12 (Z1 fusion, même correction que 0b298bf0d2 sur le jumeau w4/dispo-praesenz-kanal ⑤) : + zwilling_echtzeit_lesen de
    // 20261213730500 (HF1 ligne 11) — topic « zwilling » seul, message vide {} (« relis »), lecture par compte connecté, aucune
    // écriture ; ne touche pas le topic dispo-praesenz (darfSenden(TEST) reste false ci-dessous).
    expect(await policies()).toEqual(["dispo_praesenz_broadcast_lesen", "dispo_praesenz_broadcast_senden", "dispo_praesenz_lesen", "dispo_praesenz_senden", "ext04_kanal_lesen", "zwilling_echtzeit_lesen"]);
    expect(await darfSenden(DISPO, TOPIC, "broadcast")).toBe(true);
    expect(await darfSenden(TEST, TOPIC, "broadcast")).toBe(false);
  });
});
