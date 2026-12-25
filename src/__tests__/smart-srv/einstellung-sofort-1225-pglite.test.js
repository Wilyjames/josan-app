// REGLER-100 N° 2 (25.12.2026) — 20261224019100 in der PGlite-Welt (alle Migrationen) : eine geänderte Einstellung sendet EIN leeres Signal, sonst nichts ; Inverse und noch einmal.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
const N = "20261224019100_zwilling_einstellung_sofort_1225"; let W;
const q = async (sql, p) => (await W.query(sql, p)).rows, signale = async () => (await q("select payload, event, topic, privat from realtime.probe order by nr")), leer = () => q("delete from realtime.probe");
const schalter = (w) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "zwilling:einstellung_sofort_1225": w })]);
const frist = (wert) => q("insert into public.zwilling_frist (art, element, portee, wert, einheit) values ('vorwarnung', 'abfahrt', 'firma', $1, 'stunden') on conflict (art, element, portee, portee_ref) do update set wert = excluded.wert, geaendert_am = now()", [wert]);
beforeAll(async () => { W = await weltAufbauen();
  await W.exec("create schema if not exists realtime; create table realtime.probe (nr serial, payload jsonb, event text, topic text, privat boolean); create or replace function realtime.send(payload jsonb, event text, topic text, private boolean) returns void language sql as $$ insert into realtime.probe (payload, event, topic, privat) values ($1, $2, $3, $4) $$;"); }, 1_800_000);
afterAll(async () => { if (W) await W.close(); });
const nurEinstellung = async () => (await signale()).filter((s) => s.topic === "zwilling_einstellung");

describe(N, () => {
  it("Schlüssel aus : kein Signal", async () => { await schalter("aus"); await leer(); await frist(48); expect(await nurEinstellung()).toEqual([]); });
  it("ein neuer Wert : ein Signal, leer und privat ; derselbe Wert noch einmal : keines ; entfernt : wieder eines", async () => {
    await schalter("an"); await leer(); await frist(36); expect(await nurEinstellung()).toEqual([{ payload: {}, event: "geaendert", topic: "zwilling_einstellung", privat: true }]);
    await leer(); await frist(36); expect(await nurEinstellung()).toEqual([]); await q("delete from public.zwilling_frist where element = 'abfahrt'"); expect(await nurEinstellung()).toHaveLength(1);
  });
  it("mehrere Werte in einer Transaktion : ein Signal", async () => { await leer(); await W.exec("begin; insert into public.zwilling_schwelle_zahl (schluessel, wert) values ('stufe3_faelle', 12) on conflict (schluessel) do update set wert = 12; insert into public.zwilling_regler_soll (objektiv, wert) values ('probe', 80); commit;"); expect(await nurEinstellung()).toHaveLength(1); });
  it("jede Tabelle der Liste, die es gibt, trägt ihre drei Auslöser ; die fünf leeren der Produktion sind dabei", async () => {
    const liste = (await q("select public.zwilling_einstellung_tabellen() l"))[0].l, da = (await q("select c.relname t, count(*)::int n from pg_trigger g join pg_class c on c.oid = g.tgrelid where g.tgname like 'trg_97_zwilling_einstellung_%' group by 1")).map((x) => [x.t, x.n]);
    expect(da.sort()).toEqual(liste.map((t) => [t, 3]).sort()); for (const t of ["zwilling_frist", "zwilling_regler_soll", "zwilling_schwelle_zahl", "netz_motor_stufen", "zwilling_stufe5"]) expect(liste).toContain(t);
  });
  it("das Senden fällt aus : der Wert steht trotzdem", async () => {
    await W.exec("alter function realtime.send(jsonb, text, text, boolean) rename to send_weg; create function realtime.send(payload jsonb, event text, topic text, private boolean) returns void language plpgsql as $$ begin raise exception 'weg'; end $$;");
    await frist(24); expect(Number((await q("select wert from public.zwilling_frist where element = 'abfahrt'"))[0].wert)).toBe(24); await W.exec("drop function realtime.send(jsonb, text, text, boolean); alter function realtime.send_weg(jsonb, text, text, boolean) rename to send;");
  });
  it("Inverse zweimal : kein Signal, der Wert bleibt ; noch einmal hin : wieder da", async () => {
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8")); await leer(); await frist(30); expect(await nurEinstellung()).toEqual([]); expect(await q("select 1 from pg_trigger where tgname like 'trg_97_zwilling_einstellung_%'")).toEqual([]);
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8")); await leer(); await frist(31); expect(await nurEinstellung()).toHaveLength(1);
  });
});
