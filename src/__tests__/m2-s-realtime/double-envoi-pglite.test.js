// ============================================================
//  M2.s-realtime — DOUBLE ENVOI des portes du journal (domaine sans fenêtre
//  s-*) : le même appel deux fois, puis le même envoi par un second compte,
//  ne fait qu'UN effet.
//   · verlauf_anhaengen : clé d'idempotence event_idempotenz ('verlauf:<id>') ;
//   · eventlog_kv_anfuegen : dédoublonnage par id dans la tranche, compteur
//     state:eventlog_stand incrémenté une seule fois.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { welt, als } from "./_welt.js";

let db;
beforeAll(async () => { db = await welt(); }, 900000);
afterAll(async () => { if (db) await db.close(); });
const n = async (sql, p) => (await db.query(sql, p)).rows[0].n;

describe("double envoi · journal", () => {
  it("verlauf_anhaengen : 2 appels identiques puis un 2e compte avec le même id → 1 ligne dans event_log", async () => {
    const E = JSON.stringify([{ id: "ev-probe-0001", aktion: "probe.doppelt", ts: "2026-11-11T04:00:00.000Z", ref: "x" }]);
    const a1 = await als(db, "a", "select public.verlauf_anhaengen($1::jsonb) r", [E]);
    const a2 = await als(db, "a", "select public.verlauf_anhaengen($1::jsonb) r", [E]);
    const b1 = await als(db, "b", "select public.verlauf_anhaengen($1::jsonb) r", [E]);
    expect(a1.rows[0].r).toMatchObject({ neu: 1, bereits: 0 });
    expect(a2.rows[0].r).toMatchObject({ neu: 0, bereits: 1 });
    expect(b1.rows[0].r).toMatchObject({ neu: 0, bereits: 1 });
    expect(await n("select count(*)::int n from public.event_log where aktion = 'probe.doppelt'")).toBe(1);
    expect(await n("select count(*)::int n from public.event_idempotenz where idempotenz_key = 'verlauf:ev-probe-0001'")).toBe(1);
  });
  it("eventlog_kv_anfuegen : 2 appels identiques → 1 entrée, compteur +1 une seule fois", async () => {
    const heute = new Date().toISOString();
    const E = JSON.stringify([{ id: "kv-probe-0001", ts: heute, aktion: "probe" }]);
    const stand = async () => { const r = (await db.query("select value from public.app_state where key = 'state:eventlog_stand'")).rows[0]; return r ? JSON.parse(r.value).anzahl : 0; };
    const s0 = await stand();
    const r1 = (await db.query("select public.eventlog_kv_anfuegen($1::jsonb) r", [E])).rows[0].r;
    const s1 = await stand();
    const r2 = (await db.query("select public.eventlog_kv_anfuegen($1::jsonb) r", [E])).rows[0].r;
    expect(r1.neu).toBe(1); expect(r2.neu).toBe(0);
    expect(s1).toBe(s0 + 1); expect(await stand()).toBe(s1);
    const liste = JSON.parse((await db.query("select value from public.app_state where key = 'state:eventlog'")).rows[0].value);
    expect(liste.filter((x) => x.id === "kv-probe-0001").length).toBe(1);
  });
});
