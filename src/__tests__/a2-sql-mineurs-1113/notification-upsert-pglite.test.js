// ============================================================
//  M2.a2-sql (13.11.2026) — MINEURES FAUTE-A2-sql-16 (N1) et -17 (N2) : notification_upsert.
//  Migration 20261113432830_a2m_notification_upsert.sql. DONNÉES INVENTÉES, PGlite locale.
//  ① N2 : un avis refusé puis réémis avec un contenu CHANGÉ revient non lu ET non refusé ;
//    réémis à l'identique : rien ne bouge (inchangé) ;
//  ② N1 : la branche sans quelle_id prend un verrou consultatif AVANT de chercher le doublon ;
//    le doublon non lu est toujours absorbé (inchangé) ;
//  ③ droits de la fonction inchangés (anon/authenticated sans EXECUTE) ; ④ rejouable.
//  Rouge sans la migration : M_ROT=1.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

export const MIG = "20261113432830_a2m_notification_upsert.sql";
const ROT = process.env.M_ROT === "1";
let db;
const upsert = async (text, quelle) => (await db.query(
  "select public.notification_upsert($1, 'hinweis', 'info', 'Dokument läuft ab (erfunden)', $2, null, $3) id", [KONTEN.tom.sub, text, quelle])).rows[0].id;
const zeile = async (id) => (await db.query("select gelesen_am, abgelehnt_am, ablehnung_grund, text from public.notifications where id = $1", [id])).rows[0];

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ROT ? [MIG] : [] });
  if (!ROT) await spielen(db, MIG);   // ④ rejouable
}, 600000);
afterAll(async () => { await db?.close(); });

describe("N2 — l'avis changé repart non refusé", () => {
  it("refusé, puis réémis avec une nouvelle date : non lu, non refusé, nouveau texte", async () => {
    const id = await upsert("bis 20.11.", "a2m-n2");
    await db.query("update public.notifications set gelesen_am = now(), abgelehnt_am = now(), ablehnung_grund = 'erledigt (erfunden)' where id = $1", [id]);
    expect(await upsert("bis 27.11.", "a2m-n2")).toBe(id);
    expect(await zeile(id)).toEqual({ gelesen_am: null, abgelehnt_am: null, ablehnung_grund: null, text: "bis 27.11." });
  });
  it("réémis à l'identique : rien ne bouge (le refus reste)", async () => {
    const id = await upsert("bis 04.12.", "a2m-n2b");
    await db.query("update public.notifications set abgelehnt_am = now(), ablehnung_grund = 'nein (erfunden)' where id = $1", [id]);
    expect(await upsert("bis 04.12.", "a2m-n2b")).toBe(id);
    expect((await zeile(id)).ablehnung_grund).toBe("nein (erfunden)");
  });
});

describe("N1 — la branche sans quelle_id sous verrou", () => {
  it("le verrou consultatif précède la recherche du doublon", async () => {
    const src = (await db.query("select prosrc from pg_proc where proname = 'notification_upsert'")).rows.map((r) => r.prosrc);
    expect(src).toHaveLength(1);
    const lock = src[0].indexOf("pg_advisory_xact_lock(");
    expect(lock).toBeGreaterThan(-1);
    expect(lock).toBeLessThan(src[0].indexOf("and x.quelle_id is null"));
  });
  it("le doublon non lu est absorbé, comme avant", async () => {
    const a = await upsert("TÜV XY-123 am 20.11. (erfunden)", null);
    expect(await upsert("TÜV XY-123 am 20.11. (erfunden)", null)).toBe(a);
    expect((await db.query("select count(*)::int n from public.notifications where text = 'TÜV XY-123 am 20.11. (erfunden)'")).rows[0].n).toBe(1);
  });
});

describe("droits", () => {
  it("anon et authenticated n'ont pas EXECUTE (inchangé)", async () => {
    const g = (await db.query(`select bool_or(has_function_privilege('anon', p.oid, 'execute')) an,
      bool_or(has_function_privilege('authenticated', p.oid, 'execute')) au from pg_proc p where p.proname = 'notification_upsert'`)).rows[0];
    expect(g).toEqual({ an: false, au: false });
  });
});
