// ============================================================
//  LOT S2 (03.11.2026) — 20261103180320_s2_aufbewahrung_sechs_monate.sql
//   ① HEUTE löscht der erste Lauf nichts (die Welt ist jünger als 6 Monate) ;
//   ② p_anwenden = false : nennt, was ginge, und schreibt nichts ;
//   ③ an einem Stichtag in der Zukunft : alte Partitionen weg (detach + drop),
//      die jüngeren und DEFAULT bleiben, alte Zeilen der DEFAULT weg, alte
//      notifications weg (gelesen/quittungen per cascade), datierte
//      Sicherungen weg, undatierte bleiben ; eine Journalzeile ;
//   ④ cron monatlich ; Rechte : niemand ausser dem Eigentümer ; rejouierbar.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBisVor, uuid, konto } from "./_s2-welt.js";
import { vi as viHorloge, beforeAll as avantTout, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de 2026 ;
//  sans horloge tenue il rougit dès le 01.01.2027 (rejeu daté). Même assertions, à date fixe.
avantTout(() => { viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] }); });
apresTout(() => { viHorloge.useRealTimers(); });

const MIG = "20261103180320";
const DATEI = "20261103180320_s2_aufbewahrung_sechs_monate.sql";
let w, q;
const partitionen = async () => (await q(`select c.relname from pg_inherits i join pg_class c on c.oid = i.inhrelid
                                           where i.inhparent = 'public.event_log'::regclass order by 1`)).map((r) => r.relname);
const sicherungen = async () => (await q(`select n.nspname || '.' || c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace
                                           where n.nspname in ('s0x_sicherung','sicherung','befaehigung_sicherung') and c.relkind = 'r' order by 1`)).map((r) => r.t);
let PART_VOR;

beforeAll(async () => {
  w = await weltBisVor(MIG);
  q = w.q;
  await w.eine(DATEI);
  // eine alte Partition (Mai 2026) und eine Zeile in DEFAULT ; ein Empfänger mit zwei Avisen
  await q(`create table if not exists public.event_log_2026_05 partition of public.event_log
             for values from ('2026-05-01 00:00:00+00') to ('2026-06-01 00:00:00+00')`);
  await q(`insert into public.event_log (am, typ, domaene, aktion, demo) values ('2026-05-10', 's2.alt', 'test', 'x', false)`);
  await q(`insert into public.event_log (am, typ, domaene, aktion, demo) values ('2030-01-10', 's2.default', 'test', 'x', false)`);
  await konto(q, uuid(1), { email: "empf@s2auf.test", role: "mitarbeiter", mitarbeiter_id: "s2-empf" });
  await q(`insert into public.notifications (empfaenger_id, typ, titel, created_at) values
             ($1, 'nachricht', 'alt', '2026-04-01'), ($1, 'nachricht', 'neu', '2027-01-01')`, [uuid(1)]);
  await q(`create schema if not exists s0x_sicherung`);
  await q(`create schema if not exists befaehigung_sicherung`);
  await q(`create table s0x_sicherung._backup_s2alt_20260401 (x int)`);
  await q(`create table befaehigung_sicherung.lauf_20261027_161407 (x int)`);
  await q(`create table s0x_sicherung._ohne_datum (x int)`);
  PART_VOR = await partitionen();
}, 300000);
afterAll(async () => { if (w) await w.db.close(); });

describe("S2 · Aufbewahrung 6 Monate", () => {
  it("① heute : keine Partition ist ganz älter als 6 Monate ; nur die Proben dieser Bank wären fällig", async () => {
    const r = (await q("select public.s2_aufbewahrung_purgen(false) r"))[0].r;
    expect(r.angewendet).toBe(false);
    // Mai 2026 : obere Grenze 01.06.2026 > Grenze (heute − 6 Monate) — die Partition bleibt noch
    expect(r.event_log_partitionen).toEqual([]);
    expect(r.notifications).toBe(1);
    expect(r.sicherungen).toEqual(["s0x_sicherung._backup_s2alt_20260401"]);
    expect(r.sicherungen_ohne_datum).toEqual(["s0x_sicherung._ohne_datum"]);
  });

  it("② p_anwenden = false schreibt nichts", async () => {
    expect(await partitionen()).toEqual(PART_VOR);
    expect((await q("select count(*)::int n from public.notifications"))[0].n).toBe(2);
    expect((await q("select count(*)::int n from public.event_log where typ = 'sicherheit.aufbewahrung'"))[0].n).toBe(0);
  });

  it("③ Stichtag 15.05.2027 : alt weg, jung bleibt, DEFAULT bleibt", async () => {
    const r = (await q("select public.s2_aufbewahrung_purgen(true, '2027-05-15'::timestamptz) r"))[0].r;
    const weg = r.event_log_partitionen.map((p) => p.partition);
    const bleiben = await partitionen();
    expect(weg).toContain("event_log_2026_05");
    for (const p of weg) expect(bleiben).not.toContain(p);
    for (const p of bleiben) {
      if (p === "event_log_default") continue;
      const m = /^event_log_(\d{4})_(\d{2})$/.exec(p);
      expect(m, p).toBeTruthy();
      // obere Grenze > 15.11.2026
      expect(Number(m[1]) * 12 + Number(m[2])).toBeGreaterThanOrEqual(2026 * 12 + 11);
    }
    expect(bleiben).toContain("event_log_default");
    expect((await q("select count(*)::int n from public.event_log where typ = 's2.alt'"))[0].n).toBe(0);
    expect((await q("select count(*)::int n from public.event_log where typ = 's2.default'"))[0].n).toBe(1);
    expect((await q("select titel from public.notifications order by titel")).map((x) => x.titel)).toEqual(["neu"]);
    expect(await sicherungen()).toEqual(["s0x_sicherung._ohne_datum"]);
    const j = await q(`select payload from public.event_log where typ = 'sicherheit.aufbewahrung'`);
    expect(j.length).toBe(1);
    expect(j[0].payload.notifications).toBe(1);
  });

  it("④ cron monatlich ; nur der Eigentümer ; rejouierbar", async () => {
    expect(await q("select schedule, command from cron.job where jobname = 's2-aufbewahrung'"))
      .toEqual([{ schedule: "23 3 2 * *", command: "select public.s2_aufbewahrung_purgen()" }]);
    const r = await q(`select has_function_privilege('authenticated', 'public.s2_aufbewahrung_purgen(boolean, timestamptz)', 'execute') a,
                              has_function_privilege('anon', 'public.s2_aufbewahrung_purgen(boolean, timestamptz)', 'execute') b,
                              has_function_privilege('service_role', 'public.s2_aufbewahrung_purgen(boolean, timestamptz)', 'execute') c`);
    expect(r).toEqual([{ a: false, b: false, c: false }]);
    await w.eine(DATEI);
    expect((await q("select count(*)::int n from cron.job where jobname = 's2-aufbewahrung'"))[0].n).toBe(1);
  });
});
