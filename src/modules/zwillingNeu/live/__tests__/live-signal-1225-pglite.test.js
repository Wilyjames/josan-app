// LIVE (25.12.2026, ZWILLING-SMART-2) — 20261224022400 in der PGlite-Welt (alle Migrationen) : eine neue Zeile im Journal sendet EIN leeres Signal, sonst nichts ; jedes Profil liest danach nur das Seine.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../../__tests__/m2-s-droits/_welt.js";
const N = "20261224022400_live_signal_1225"; let W;
const q = async (sql, p) => (await W.query(sql, p)).rows, leer = () => q("delete from realtime.probe"), signale = () => q("select payload, event, topic, privat from realtime.probe where topic = 'verlauf' order by nr");
const schalter = (w) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "zwilling:live_1225": w })]);
const zeile = (id, quelle = "verlauf") => `insert into public.event_log (am, typ, domaene, aktion, akteur_name, payload, quelle_key) values (now(), 'plan.probe', 'plan', 'probe', 'Ada Beispiel', '{"id":"${id}"}', '${quelle}');`;
beforeAll(async () => { W = await weltAufbauen();
  await W.exec("create schema if not exists realtime; create table realtime.probe (nr serial, payload jsonb, event text, topic text, privat boolean); create or replace function realtime.send(payload jsonb, event text, topic text, private boolean) returns void language sql security definer as $$ insert into realtime.probe (payload, event, topic, privat) values (payload, event, topic, private) $$;"); }, 600000);
afterAll(async () => { if (W) await W.close(); });
const S = { payload: {}, event: "neu", topic: "verlauf", privat: true };
describe(N, () => {
  it("Schlüssel aus : kein Signal", async () => { await schalter("aus"); await leer(); await W.exec(zeile("l1")); expect(await signale()).toEqual([]); });
  it("eine Zeile : ein Signal, leer und privat ; eine Zeile, die nicht zum Verlauf gehört : keines", async () => { await schalter("an"); await leer(); await W.exec(zeile("l2")); expect(await signale()).toEqual([S]); await leer(); await W.exec(zeile("l3", "andere")); expect(await signale()).toEqual([]); });
  it("fünfzig Zeilen in einer Transaktion : ein Signal ; die nächste Transaktion : wieder eines", async () => { await leer(); await W.exec(`begin; ${Array.from({ length: 50 }, (_, i) => zeile("m" + i)).join(" ")} commit;`); expect(await signale()).toHaveLength(1); await W.exec(zeile("l4")); expect(await signale()).toHaveLength(2); });
  it("das Senden fällt aus : die Zeile steht trotzdem", async () => {
    await W.exec("alter function realtime.send(jsonb, text, text, boolean) rename to send_weg; create function realtime.send(payload jsonb, event text, topic text, private boolean) returns void language plpgsql as $$ begin raise exception 'weg'; end $$;"); await W.exec(zeile("l5"));
    expect(await q("select 1 from public.event_log where payload ->> 'id' = 'l5'")).toHaveLength(1); await W.exec("drop function realtime.send(jsonb, text, text, boolean); alter function realtime.send_weg(jsonb, text, text, boolean) rename to send;");
  });
  it("niemand kann den Auslöser selbst rufen", async () => { expect((await q("select has_function_privilege('authenticated', 'public.verlauf_live_melden()', 'execute') a, has_function_privilege('anon', 'public.verlauf_live_melden()', 'execute') b"))[0]).toEqual({ a: false, b: false }); });
  it("Inverse zweimal : kein Signal, die Zeilen bleiben ; noch einmal hin : wieder da", async () => {
    const n = (await q("select count(*)::int n from public.event_log"))[0].n; for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8")); await leer(); await W.exec(zeile("l6")); expect(await signale()).toEqual([]); expect((await q("select count(*)::int n from public.event_log"))[0].n).toBe(n + 1);
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8")); await W.exec(zeile("l7")); expect(await signale()).toHaveLength(1);
  });
});
