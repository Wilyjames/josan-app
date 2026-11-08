// ============================================================
//  EXT-04 · CH1 (28.10.2026) — 20261030040000 : WER WELCHES REALTIME-TOPIC
//  LESEN DARF, UND WER AUF IHNEN SENDET.
//
//  Staging/Prod: realtime.messages mit RLS und 0 Policies → jeder private
//  Kanal (`chat:<id>`, `anschlaege`, `user:<id>` …) wird abgewiesen
//  (CHANNEL_ERROR, „Unauthorized“), und kein Server sendet auf ihnen.
//
//  PGlite hat kein Realtime: die Bank legt das Stück des Schemas an, das
//  Realtime selbst benutzt (realtime.messages, realtime.topic() aus
//  `realtime.topic`, realtime.send), VOR allen Migrationen — so wie auf der
//  Plattform. Realtime prüft ein Abonnement als `authenticated` mit gesetztem
//  Topic gegen die SELECT-Policy; genau das spielt `darf()`.
//   ① user:<id> nur für sich; unbekannte Topics, ohne Anmeldung: nie;
//   ② chat:<uuid> nur für Teilnehmer;
//   ③ chat:<id> (KV-Faden) folgt der Leseregel des Fadens selbst: eine
//      scharfe Zeile der Lesematrix sperrt auch das Topic;
//   ④ anschlaege nach der Leseregel von state:anschlaege;
//   ⑤ niemand sendet als Client (keine INSERT-Policy);
//   ⑥ der Server sendet nach dem Schreiben eines Fadens EIN leeres Signal
//      auf `chat:<id>` (nicht für demo:), und ohne realtime.send geht das
//      Schreiben trotzdem durch.
//  ROT OHNE DIE MIGRATION: 0 Policies → ①–④ sehen nichts, ⑥ kein Signal.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-00000e040001";
const MA2 = "00000000-0000-4000-8000-00000e040002";
const KONV = "00000000-0000-4000-8000-00000e04c001";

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
  grant select, insert on realtime.messages to authenticated;
  grant usage, select on all sequences in schema realtime to authenticated;
`;

let db;
const roh = async (t, p) => (await db.query(t, p)).rows;
const alsNutzer = async (sub, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [sub ? JSON.stringify({ sub, role: "authenticated" }) : "{}"]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); }
};
/** Das Abonnement, wie Realtime es prüft: Topic gesetzt, SELECT als authenticated. */
const darf = async (sub, topic) => {
  await roh("insert into realtime.messages (topic, extension, payload) values ($1, 'broadcast', '{}')", [topic]);
  await db.query("select set_config('realtime.topic', $1, false)", [topic]);
  return alsNutzer(sub, async () => (await roh("select count(*)::int n from realtime.messages where topic = $1", [topic]))[0].n > 0);
};
const signale = async (topic) => (await roh("select payload, event, private from realtime.messages where topic = $1 and event = 'geaendert'", [topic]));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  await db.exec(REALTIME_STUECK);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(REALTIME_RECHTE);
  await roh("insert into auth.users (id, email) values ($1, 'ma1@ext04.test'), ($2, 'ma2@ext04.test')", [MA1, MA2]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@ext04.test', 'mitarbeiter', 'ma-1', 'Anna Muster'), ($2, 'ma2@ext04.test', 'mitarbeiter', 'ma-2', 'Bert Beispiel')", [MA1, MA2]);
  await roh("insert into public.konversationen (id, typ) values ($1, 'schicht')", [KONV]);
  await roh("insert into public.konversation_teilnehmer (konversation_id, profil_id) values ($1, $2)", [KONV, MA1]);
  await roh(`insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz)
    values ('chat:konv:s_gesperrt', 'ext04.niemand', true, 'Bank EXT-04')`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-04 · CH1 · Realtime-Topics lesen nach dem Leserecht der Daten", () => {
  it("① user:<id> nur für sich selbst; fremde, unbekannte Topics und Anonyme: nie", async () => {
    expect(await darf(MA1, "user:" + MA1), "das eigene user:-Topic ist abgewiesen").toBe(true);
    expect(await darf(MA1, "user:" + MA2)).toBe(false);
    expect(await darf(MA1, "geheim")).toBe(false);
    expect(await darf(null, "user:" + MA1)).toBe(false);
  });

  it("② chat:<uuid> nur für Teilnehmer der Konversation", async () => {
    expect(await darf(MA1, "chat:" + KONV), "Teilnehmer abgewiesen").toBe(true);
    expect(await darf(MA2, "chat:" + KONV), "Nicht-Teilnehmer liest mit").toBe(false);
  });

  it("③ chat:<KV-Faden> folgt der Leseregel des Fadens (Lesematrix sperrt auch das Topic)", async () => {
    expect(await darf(MA1, "chat:s_kw44_b1_t2"), "lesbarer Faden, Topic abgewiesen").toBe(true);
    expect(await darf(MA1, "chat:s_gesperrt"), "gesperrter Faden, Topic offen").toBe(false);
  });

  it("④ anschlaege nach der Leseregel von state:anschlaege", async () => {
    expect(await darf(MA1, "anschlaege")).toBe(true);
  });

  it("⑤ kein Client sendet: INSERT auf realtime.messages als authenticated scheitert", async () => {
    await db.query("select set_config('realtime.topic', $1, false)", ["user:" + MA1]);
    await expect(alsNutzer(MA1, () => roh("insert into realtime.messages (topic, extension, payload) values ($1, 'broadcast', '{}')", ["user:" + MA1])))
      .rejects.toThrow(/row-level security/);
  });

  it("⑥ ein geschriebener Faden sendet EIN leeres Signal auf chat:<id>; demo: sendet nicht", async () => {
    await alsNutzer(MA1, () => roh(`insert into public.app_state (key, value, version) values ('chat:konv:s_kw44_b9_t1', $1, 1)`,
      [JSON.stringify({ messages: [{ id: "c1", vonId: "ma-1", text: "Bin da", ts: "2026-10-28T09:00:00Z" }] })]));
    const s = await signale("chat:s_kw44_b9_t1");
    expect(s.length, "kein Server-Signal nach dem Schreiben").toBe(1);
    expect(s[0].payload, "das Signal trägt keinen Inhalt").toEqual({});
    expect(s[0].private).toBe(true);
    await alsNutzer(MA1, () => roh(`insert into public.app_state (key, value, version) values ('demo:chat:konv:s_kw44_b9_t1', '{"messages":[]}', 1)`));
    expect((await signale("chat:s_kw44_b9_t1")).length).toBe(1);
  });

  it("die Migration ist wiederholbar (zweimal gespielt: dieselbe eine Policy)", async () => {
    const f = migrationsListe().find((x) => String(x).includes("20261030040000_ext04_realtime_kanaele"));
    expect(f, "die Migration fehlt in der Liste").toBeTruthy();
    await spielen(db, f);
    expect((await roh("select count(*)::int n from pg_policies where schemaname = 'realtime' and tablename = 'messages' and policyname = 'ext04_kanal_lesen'"))[0].n).toBe(1);   // 03.11.2026 : nur SEINE Policy — 20261103140000 legt zwei für das Topic dispo-praesenz daneben (eigener Banc w4/dispo-praesenz-kanal-pglite)
    expect(await darf(MA1, "user:" + MA1)).toBe(true);
  });

  it("⑥ ohne realtime.send (Störung) geht das Schreiben trotzdem durch", async () => {
    await db.exec("alter function realtime.send(jsonb, text, text, boolean) rename to send_weg");
    try {
      await alsNutzer(MA1, () => roh(`insert into public.app_state (key, value, version) values ('chat:konv:s_kw44_b9_t2', '{"messages":[]}', 1)`));
      expect((await roh("select 1 from public.app_state where key = 'chat:konv:s_kw44_b9_t2'")).length).toBe(1);
    } finally { await db.exec("alter function realtime.send_weg(jsonb, text, text, boolean) rename to send"); }
  });
  // Koordinator 28.10 (PR #9, ②): trg_98 läuft NACH dem Spiegel trg_95, und
  // ein werfendes realtime.send lässt Schreiben UND Spiegel unverändert.
  it("⑦ trg_98 nach trg_95: realtime.send sieht die Spiegelzeile schon; wirft es, bleiben Schreiben und Spiegel", async () => {
    const namen = (await roh(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass
      and tgname in ('trg_95_kv_spiegel', 'trg_98_realtime_kanal_melden') order by tgname`)).map((r) => r.tgname);
    expect(namen, "beide Trigger auf app_state (gleiche Zeit, gleiches Ereignis → Namensordnung)")
      .toEqual(["trg_95_kv_spiegel", "trg_98_realtime_kanal_melden"]);
    await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"chat":"an"}'::jsonb)
      on conflict (key) do update set value = excluded.value`);
    // a) Reihenfolge: realtime.send protokolliert, was der Spiegel schon geschrieben hat.
    //    (Ein werfendes send rollt sein Protokoll mit zurück — daher getrennt.)
    await db.exec(`create table if not exists public.ext04_sabotage (topic text, spiegel_zeilen int);
      create or replace function realtime.send(payload jsonb, event text, topic text, private boolean default true)
        returns void language plpgsql security definer as $f$
      begin
        insert into public.ext04_sabotage values (topic,
          (select count(*)::int from public.chat_kv_nachrichten where quelle = 'chat:konv:' || substr(topic, 6)));
      end $f$;`);
    await alsNutzer(MA1, () => roh(`insert into public.app_state (key, value, version) values ('chat:konv:s_kw44_b9_t6', $1, 1)`,
      [JSON.stringify({ messages: [{ id: "c6", vonId: "ma-1", vonName: "Anna Muster", text: "Reihenfolge", ts: "2026-10-28T09:09:00Z" }] })]));
    const sab = await roh("select spiegel_zeilen from public.ext04_sabotage where topic = 'chat:s_kw44_b9_t6'");
    expect(sab.length, "realtime.send wurde nicht aufgerufen").toBe(1);
    expect(sab[0].spiegel_zeilen, "trg_98 lief VOR dem Spiegel").toBe(1);
    // b) Sabotage: realtime.send WIRFT.
    await db.exec(`create or replace function realtime.send(payload jsonb, event text, topic text, private boolean default true)
        returns void language plpgsql security definer as $f$ begin raise exception 'Sabotage: realtime.send wirft'; end $f$;`);
    try {
      const faden = { messages: [{ id: "c7", vonId: "ma-1", vonName: "Anna Muster", text: "Spiegel?", ts: "2026-10-28T09:10:00Z" }] };
      await alsNutzer(MA1, () => roh(`insert into public.app_state (key, value, version) values ('chat:konv:s_kw44_b9_t7', $1, 1)`, [JSON.stringify(faden)]));
      expect((await roh("select value from public.app_state where key = 'chat:konv:s_kw44_b9_t7'")).length, "das Schreiben ist gescheitert").toBe(1);
      const sp = await roh("select count(*)::int n from public.chat_kv_nachrichten where quelle = 'chat:konv:s_kw44_b9_t7'");
      expect(sp[0].n, "die Spiegelzeile fehlt").toBe(1);
      expect((await roh("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'chat'"))[0].n, "Spiegelfehler").toBe(0);
    } finally {
      await db.exec(`create or replace function realtime.send(payload jsonb, event text, topic text, private boolean default true)
        returns void language sql security definer
        as $f$ insert into realtime.messages (topic, extension, payload, event, private) values (topic, 'broadcast', payload, event, private) $f$;`);
    }
  });
});
