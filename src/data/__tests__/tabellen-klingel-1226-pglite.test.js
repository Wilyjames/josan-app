// TEMPS RÉEL POUR TOUS LES PROFILS (26.12.2026, Z4) — 20261224024000 in der PGlite-Welt (alle Migrationen) : was klingelt, wohin, mit welchem Inhalt, und was nicht.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../__tests__/m2-s-droits/_welt.js";
const N = "20261224024000_tabellen_klingel_1226"; let W;
const q = async (sql, p) => (await W.query(sql, p)).rows, leer = () => q("delete from realtime.probe"), signale = () => q("select payload, event, topic, privat from realtime.probe where topic like 'tabellen%' or topic like 'user:%' order by nr");
const schalter = (w) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "echtzeit:tabellen_1226": w })]);
const S = (topic, payload) => ({ payload, event: "geaendert", topic, privat: true });
const A = "a0000000-0000-4000-8000-000000001226", B = "b0000000-0000-4000-8000-000000001226";
const glocke = (wer, id) => `insert into public.notifications (empfaenger_id, typ, titel, text, source_id) values ('${wer}', 'probe', 'Probe', 'Geheimer Text ${id}', '${id}');`;
beforeAll(async () => {
  W = await weltAufbauen();
  await W.exec("create schema if not exists realtime; create table if not exists realtime.probe (nr serial, payload jsonb, event text, topic text, privat boolean); create or replace function realtime.send(payload jsonb, event text, topic text, private boolean default true) returns void language sql as $$ insert into realtime.probe (payload, event, topic, privat) values (payload, event, topic, private) $$");
  for (const [id, m] of [[A, "a"], [B, "b"]]) { await W.exec(`insert into auth.users (id, email) values ('${id}', '${m}-1226@bank.test') on conflict do nothing; insert into public.profiles (id, email, role) values ('${id}', '${m}-1226@bank.test', 'mitarbeiter') on conflict do nothing;`); }
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe(N, () => {
  it("Schlüssel aus : nichts klingelt", async () => { await schalter("aus"); await leer(); await W.exec(glocke(A, "k0")); await W.exec("insert into public.standardwerte (schluessel, wert) values ('nacht', 1) on conflict (schluessel) do update set wert = 1"); expect(await signale()).toEqual([]); });
  it("eine Glocke : ein leeres Signal, nur an ihren Empfänger", async () => { await schalter("an"); await leer(); await W.exec(glocke(A, "k1")); expect(await signale()).toEqual([S("user:" + A, {})]); });
  it("fünfzig Glocken an zwei Personen : zwei Signale ; ein Push-Vermerk : keines ; gelesen : eines", async () => {
    await leer(); await W.exec("insert into public.notifications (empfaenger_id, typ, titel, text, source_id) select case when i % 2 = 0 then '" + A + "'::uuid else '" + B + "'::uuid end, 'probe', 'Probe', 'x', 'm' || i from generate_series(1, 50) i");
    expect((await signale()).map((x) => x.topic).sort()).toEqual(["user:" + A, "user:" + B]);
    await leer(); await W.exec("update public.notifications set push_versuche = coalesce(push_versuche, 0) + 1 where source_id = 'k1'"); expect(await signale()).toEqual([]);
    await W.exec("update public.notifications set gelesen_am = now() where source_id = 'k1'"); expect(await signale()).toEqual([S("user:" + A, {})]);
  });
  it("eine Tabelle : nur ihr Name, je Transaktion einmal ; ohne Änderung nichts", async () => {
    await leer(); await W.exec("begin; update public.standardwerte set wert = 2 where schluessel = 'nacht'; update public.standardwerte set wert = 3 where schluessel = 'nacht'; commit;");
    expect(await signale()).toEqual([S("tabellen", { t: "standardwerte" })]);
    await leer(); await W.exec("update public.standardwerte set wert = wert where schluessel = 'nacht'; update public.standardwerte set wert = 9 where schluessel = 'gibt es nicht';"); expect(await signale()).toEqual([]);
  });
  it("alles, was klingeln soll, trägt seine drei Auslöser ; kein Name verrät ein Gespräch", async () => {
    const liste = await q("select l.*, (select count(*)::int from pg_trigger t where t.tgrelid = to_regclass('public.' || l.tabelle) and t.tgname like 'trg_98_klingel_%') n, to_regclass('public.' || l.tabelle) is not null da from public.tabellen_klingel_liste() l");
    expect(liste.length).toBeGreaterThan(140); expect(new Set(liste.map((x) => x.tabelle)).size).toBe(liste.length);
    expect(liste.filter((x) => !x.da).map((x) => x.tabelle)).toEqual([]); expect(liste.filter((x) => x.n !== 3).map((x) => x.tabelle)).toEqual([]);
    expect(liste.filter((x) => /gespraech_termin/.test(x.name))).toEqual([]);
  });
  it("das Senden fällt aus : die Zeile steht trotzdem", async () => {
    await W.exec("alter function realtime.send(jsonb, text, text, boolean) rename to send_weg; create function realtime.send(payload jsonb, event text, topic text, private boolean) returns void language plpgsql as $$ begin raise exception 'weg'; end $$");
    await W.exec(glocke(B, "k5")); expect(await q("select 1 from public.notifications where source_id = 'k5'")).toHaveLength(1);
    await W.exec("drop function realtime.send(jsonb, text, text, boolean); alter function realtime.send_weg(jsonb, text, text, boolean) rename to send");
  });
  it("niemand kann die Auslöser oder die Liste selbst rufen", async () => {
    for (const f of ["tabellen_klingel_melden()", "glocke_klingel_melden()", "tabellen_klingel_liste()", "tabellen_klingel_an()"]) for (const r of ["anon", "authenticated"]) expect((await q("select has_function_privilege($1, $2, 'execute') a", [r, "public." + f]))[0].a, f + r).toBe(false);
  });
  it("Inverse zweimal : nichts klingelt ; noch einmal hin, zweimal : wieder eines", async () => {
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8"));
    await leer(); await W.exec(glocke(A, "k6")); expect(await signale()).toEqual([]);
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"));
    await W.exec(glocke(A, "k7")); expect(await signale()).toHaveLength(1);
  });
});
