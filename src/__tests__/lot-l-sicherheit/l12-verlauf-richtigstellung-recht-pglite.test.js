// ============================================================
//  LOT L · 13 (11.11.2026) — Verlauf : par verlauf_anhaengen, un Mitarbeiter
//  écrivait une « eintrag_richtiggestellt » (l'écran barre alors la ligne
//  visée). 20261111111930 : seulement qui lit le journal entier — derrière
//  l'interrupteur read_from.verlauf_richtigstellung_recht (AUS par défaut).
//  `LOTL_OHNE=1` : sans la migration, ② est rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als, code } from "./_welt.js";

const MIGRATION = "20261111111930_lot_l_verlauf_richtigstellung_nur_wer_alles_liest.sql";
let db;
const eintrag = (id, aktion = "eintrag_richtiggestellt") => JSON.stringify([{ id, aktion, domaene: "app", ref: JSON.stringify({ korrigiert: "ev-ziel-1" }), grund: "bank" }]);
const sende = (wer, id, aktion) => code(als(db, wer, () => db.query("select public.verlauf_anhaengen($1::jsonb)", [eintrag(id, aktion)])));
const da = async (id) => (await db.query("select 1 from public.event_log where idempotenz_key = $1", ["verlauf:" + id])).rows.length;
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"verlauf_richtigstellung_recht": "ein"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'verlauf_richtigstellung_recht' where key = 'read_from'");

beforeAll(async () => { db = await welt([MIGRATION]); }, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("lot L 13 · Verlauf — la Richtigstellung réservée à qui lit le journal entier", () => {
  it("① interrupteur AUS (défaut) : comme avant, la ligne s'écrit", async () => {
    expect(await sende("anna", "lotl-r-aus1")).toBe("ok");
    expect(await da("lotl-r-aus1")).toBe(1);
  });

  it("② EIN : un Mitarbeiter ne fait plus barrer une ligne du journal (42501, rien d'écrit)", async () => {
    await schalter(true);
    expect(await sende("anna", "lotl-r-ein1")).toBe("42501");
    expect(await da("lotl-r-ein1")).toBe(0);
  });

  it("③ EIN : le Teamleiter (droit « verlauf » de l'écran) corrige toujours", async () => {
    expect(await sende("tom", "lotl-r-ein2")).toBe("ok");
    expect(await da("lotl-r-ein2")).toBe(1);
  });

  it("④ EIN : le journal ordinaire du Mitarbeiter s'écrit toujours", async () => {
    expect(await sende("anna", "lotl-r-ein3", "zeit_gebucht")).toBe("ok");
    expect(await da("lotl-r-ein3")).toBe(1);
  });

  it("⑤ EIN : la reprise du KV et le service ne sont pas jugés (akteur null)", async () => {
    await db.query("insert into public.event_log (am, typ, domaene, aktion, akteur, quelle_key, idempotenz_key) values (now(), 'app.eintrag_richtiggestellt', 'app', 'eintrag_richtiggestellt', null, 'verlauf', 'verlauf:lotl-r-svc')");
    expect(await da("lotl-r-svc")).toBe(1);
  });

  it("⑥ bascule arrière : AUS rend le comportement d'avant", async () => {
    await schalter(false);
    expect(await sende("anna", "lotl-r-aus2")).toBe("ok");
  });
});
