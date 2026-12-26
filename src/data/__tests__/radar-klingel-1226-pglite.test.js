// COMPLIANCE-RADAR LIVE (Z4, 26.12.2026) — 20261226011400 in der PGlite-Welt : eine Audit-Probe klingelt einmal, ohne Ort und ohne Ergebnis.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../__tests__/m2-s-droits/_welt.js";
const N = "20261226011400_radar_klingel_1226"; let W;
const q = async (sql, p) => (await W.query(sql, p)).rows, leer = () => q("delete from realtime.probe"), signale = () => q("select payload, topic from realtime.probe where topic like 'tabellen%' order by nr");
const schalter = (w) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "echtzeit:tabellen_1226": w })]);
/** Comme audit_probe_ablegen : une seule écriture, qui insère ou remplace. */
const probe = (gedeckt) => W.exec(`insert into public.audit_probe_ablage as a (ziel_art, ziel_id, bezeichnung, punkte, gedeckt, offen, nicht_bewertet, gesamt, score, luecken, gemessen_am)
  values ('akte', 'B-1226', 'Geheimer Ort', '[]', ${gedeckt}, ${6 - gedeckt}, 0, 6, ${Math.round(100 * gedeckt / 6)}, ${6 - gedeckt}, clock_timestamp())
  on conflict (ziel_art, ziel_id) do update set gedeckt = excluded.gedeckt, offen = excluded.offen, score = excluded.score, luecken = excluded.luecken, gemessen_am = excluded.gemessen_am`);
const EINS = [{ payload: { t: "audit_probe_ablage" }, topic: "tabellen" }];
beforeAll(async () => {
  W = await weltAufbauen();
  await W.exec("create schema if not exists realtime; create table if not exists realtime.probe (nr serial, payload jsonb, event text, topic text, privat boolean); create or replace function realtime.send(payload jsonb, event text, topic text, private boolean default true) returns void language sql as $$ insert into realtime.probe (payload, event, topic, privat) values ($1, $2, $3, $4) $$");
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe(N, () => {
  it("Schlüssel aus : nichts klingelt", async () => { await schalter("aus"); await leer(); await probe(1); expect(await signale()).toEqual([]); });
  it("an : ein neues Ergebnis klingelt einmal, nur mit dem Namen der Tabelle", async () => { await schalter("an"); await leer(); await probe(3); expect(await signale()).toEqual(EINS); });
  it("dasselbe Ergebnis noch einmal : still", async () => { await leer(); await probe(3); expect(await signale()).toEqual([]); });
  it("eine erste Probe und eine gelöschte klingeln", async () => { await leer(); await W.exec("delete from public.audit_probe_ablage"); expect(await signale()).toEqual(EINS); await leer(); await probe(2); expect(await signale()).toEqual(EINS); });
  it("Inverse zweimal : still ; Migration zweimal : wieder ein Signal ; keine Zeile verloren", async () => {
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8"));
    await leer(); await probe(4); expect(await signale()).toEqual([]);
    for (let i = 0; i < 2; i++) await W.exec(fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"));
    await probe(5); expect(await signale()).toEqual(EINS); expect(await q("select gedeckt from public.audit_probe_ablage")).toEqual([{ gedeckt: 5 }]);
  });
});
