// ============================================================
//  KOLLISIONS-SPUR · ID-FALTUNG UND DROSSEL (29.10.2026, K3-KOLLISION-SPUR ;
//  Koordinator #36 6494162564, Plan 6494172155) — Migration 20261031090100
//  auf einer PGlite aller Migrationen :
//   ① Id-Faltung : ab dem dritten Segment wird jedes Segment mit einer Ziffer
//     zu <id> ; Ziffernfolgen ab 2 Stellen werden überall zu <n> ; bekannte
//     Wörter bleiben (state:eventlog_stand, app:stammdaten, state:conf2) ;
//   ② Drossel (a) : höchstens 500 verschiedene gefaltete Schlüssel je Tag ;
//     neue darüber hinaus werden nicht angelegt, bestehende zählen weiter ;
//   ③ Drossel (b) : n je Zeile höchstens 1 000 000 ;
//   ④ Drossel (c) : höchstens 600 Aufrufe je Minute insgesamt ; darüber
//     antwortet die RPC `gedrosselt` und schreibt nichts ; die Minutentabelle
//     trägt nur (minute, n), keine uid, Klasse system ;
//   ⑤ AUS bleibt AUS : 0 Zeilen, auch nicht in der Minutentabelle.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const SUB = "00000000-0000-4000-8000-00000000d0a1";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const zaehlen = (keys) => als(async () => (await q("select public.kollision_zaehlen($1::text[]) r", [keys]))[0].r);
const schalter = (w) => q("insert into public.app_config (key, value) values ('kollision_spur', to_jsonb($1::text)) on conflict (key) do update set value = excluded.value", [w]);
const falten = async (k) => (await q("select public.kollision_schluessel_falten($1) f", [k]))[0].f;
const heute = "(now() at time zone 'Europe/Berlin')::date";
const leeren = async () => { await q("delete from public.kv_kollision_zaehler"); await q("delete from public.kv_kollision_drossel").catch(() => {}); };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 300000);
afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => { await leeren(); await schalter("an"); });

describe("Kollisions-Spur · Id-Faltung und Drossel", () => {
  it("① Id-Faltung : kurze Kennungen werden gefaltet, bekannte Wörter bleiben", async () => {
    const faelle = {
      "app:ma_17": "app:ma_<n>",
      "state:nachweis:d1x9": "state:nachweis:<id>",
      "state:akte:KW44-a": "state:akte:<id>",
      "state:ln:m3:2026": "state:ln:<id>:<id>",
      "demo:state:x:42": "demo:state:x:<id>",
      "state:eventlog_stand": "state:eventlog_stand",
      "app:stammdaten": "app:stammdaten",
      "state:conf2": "state:conf2",
      "state:notifv2": "state:notifv2",
      "plan:praesenz:26.10-01.11.2026": "plan:praesenz:<Woche>",
      "chat:konv:abc": "chat:konv:<id>",
      // ab dem dritten Segment auch OHNE Ziffer (PRÜFER-4 6494928967 : ein Name bliebe sonst im Klartext)
      "ln:sakra:Mueller": "ln:sakra:<id>",
      "plan:week:aktuell": "plan:week:<id>",
      "unterkunft:ist:Haus-Sonne": "unterkunft:ist:<id>",
      "backup:excel-import:latest": "backup:excel-import:<id>",
      "state:mail:hans@example.com": "state:mail:<mail>",
    };
    for (const [k, f] of Object.entries(faelle)) expect(await falten(k), k).toBe(f);
  });

  it("② (a) höchstens 500 Schlüssel je Tag : neue darüber hinaus nicht, bestehende zählen weiter", async () => {
    for (let i = 0; i < 25; i++) await zaehlen(Array.from({ length: 20 }, (_, j) => `state:s${String.fromCharCode(97 + i)}${String.fromCharCode(97 + j)}`));
    expect((await q(`select count(*)::int n from public.kv_kollision_zaehler where tag = ${heute}`))[0].n).toBe(500);
    const r = await zaehlen(["state:neu", "state:saa"]);
    expect(r).toMatchObject({ ok: true, gezaehlt: 1 });
    expect((await q(`select count(*)::int n from public.kv_kollision_zaehler where tag = ${heute}`))[0].n).toBe(500);
    expect((await q("select n::int from public.kv_kollision_zaehler where schluessel_gefaltet = 'state:saa'"))[0].n).toBe(2);
    expect(await q("select 1 from public.kv_kollision_zaehler where schluessel_gefaltet = 'state:neu'")).toEqual([]);
  });

  it("③ (b) n je Zeile höchstens 1 000 000", async () => {
    await zaehlen(["state:dossiers"]);
    await q("update public.kv_kollision_zaehler set n = 999999 where schluessel_gefaltet = 'state:dossiers'");
    await zaehlen(["state:dossiers"]);
    await zaehlen(["state:dossiers"]);
    expect((await q("select n::int from public.kv_kollision_zaehler where schluessel_gefaltet = 'state:dossiers'"))[0].n).toBe(1000000);
  });

  it("④ (c) höchstens 600 Aufrufe je Minute ; darüber `gedrosselt`, nichts geschrieben ; Minutentabelle ohne uid, Klasse system", async () => {
    for (let i = 0; i < 5; i++) expect(await zaehlen(["state:dossiers"])).toMatchObject({ spur: "an" });
    // 599 Aufrufe in dieser und der nächsten Minute (gegen den Minutenwechsel mitten im Banc) : der 600. zählt, der 601. nicht
    await q(`insert into public.kv_kollision_drossel (minute, n) select date_trunc('minute', now()) + m * interval '1 minute', 599
      from generate_series(0, 1) m on conflict (minute) do update set n = 599`);
    expect(await zaehlen(["state:dossiers"])).toMatchObject({ spur: "an", gezaehlt: 1 });
    const r = await zaehlen(["state:dossiers"]);
    expect(r).toMatchObject({ ok: true, spur: "gedrosselt", gezaehlt: 0 });
    expect((await q("select n::int from public.kv_kollision_zaehler where schluessel_gefaltet = 'state:dossiers'"))[0].n).toBe(6);
    expect((await q("select column_name c from information_schema.columns where table_schema = 'public' and table_name = 'kv_kollision_drossel' order by ordinal_position")).map((z) => z.c))
      .toEqual(["minute", "n"]);
    expect(JSON.stringify(await q("select * from public.kv_kollision_drossel"))).not.toContain(SUB);
    expect(await q("select klasse from public.tabellen_klassen where tabelle = 'kv_kollision_drossel'")).toEqual([{ klasse: "system" }]);
    await expect(als(() => q("select * from public.kv_kollision_drossel"))).resolves.toEqual([]);
    // eine Minute später : wieder offen ; alte Minuten (> 1 Tag) werden geleert
    await q("update public.kv_kollision_drossel set minute = minute - interval '2 days'");
    expect(await zaehlen(["state:dossiers"])).toMatchObject({ spur: "an", gezaehlt: 1 });
    expect((await q("select count(*)::int n from public.kv_kollision_drossel where minute < now() - interval '1 day'"))[0].n).toBe(0);
  });

  it("⑤ AUS bleibt AUS : nichts in Zähler und Minutentabelle", async () => {
    await schalter("aus");
    expect(await zaehlen(["state:dossiers"])).toMatchObject({ spur: "aus", gezaehlt: 0 });
    expect(await q("select 1 from public.kv_kollision_zaehler")).toEqual([]);
    expect(await q("select 1 from public.kv_kollision_drossel")).toEqual([]);
  });
});
