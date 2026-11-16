// ============================================================
//  R3.5.2 · 28.10.2026 — NOTBREMSE state:dokumente
//  (20261030250000_r352_dokumente_notbremse.sql).
//  Vorfall Prod 10:49:49Z : une écriture ENTIÈRE d'une session Disposition a
//  laissé 451 fiches sur 578, le miroir a suivi. Le banc rejoue ce geste :
//  une liste raccourcie écrite par un client est refusée (toutes rôles, master
//  compris), la base et le miroir ne bougent pas ; dokument_setzen, la garde MA
//  et une liste qui grandit passent ; le rôle de service n'est pas concerné.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, U } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";

const KEY = "state:dokumente";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[wer], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
const fiche = (i) => ({ id: "d" + i, vorlage: "checkliste", vorlageVersion: "1", zustand: "entwurf", version: 1,
  akte: "AKTE-" + i, felder: {}, tabellen: {}, umlauf: [], unterschriften: [], entscheidungen: [], verlauf: [] });
const liste = (n) => Array.from({ length: n }, (_, i) => fiche(i));
const patch = (wer, rolle, wert) => als(wer, rolle, () => q("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(wert)]));
const spiegel = async () => Number((await q("select count(*) n from public.ausgangsdokumente"))[0].n);

beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Notbremse state:dokumente", () => {
  it("Vorfall nachgestellt: 578 → 451 ganz geschrieben (master, wie das Inhaberkonto) → abgelehnt, Liste und Spiegel unverändert", async () => {
    await setzen(db, KEY, liste(578));
    const vorSpiegel = await spiegel();
    const r = await fehler(patch("master", "disposition", liste(578).slice(0, 451)));
    expect(r && r.code).toBe("P0001");
    expect(r.message).toMatch(/dokumente_schrumpfen_verboten/);
    expect((await lesen(db, KEY)).value).toHaveLength(578);
    expect(await spiegel()).toBe(vorSpiegel);
  }, 120000);

  it("gleiche Länge, aber eine Fiche ausgetauscht (alte id fehlt) → abgelehnt", async () => {
    await setzen(db, KEY, liste(10));
    const neu = [...liste(10).slice(0, 9), fiche(999)];
    const r = await fehler(patch("master", "disposition", neu));
    expect(r && r.code).toBe("P0001");
    expect((await lesen(db, KEY)).value.map((d) => d.id)).toContain("d9");
  }, 60000);

  it("Liste wächst oder ändert Inhalte (alle ids bleiben) → geht durch", async () => {
    await setzen(db, KEY, liste(10));
    expect(await fehler(patch("master", "disposition", [...liste(10), fiche(10)]))).toBeNull();
    const geaendert = (await lesen(db, KEY)).value.map((d) => (d.id === "d3" ? { ...d, zustand: "archiviert" } : d));
    expect(await fehler(patch("master", "disposition", geaendert))).toBeNull();
    expect((await lesen(db, KEY)).value).toHaveLength(11);
  }, 60000);

  it("Rolle ohne Client-Claims (Dienst, Migration) ist nicht betroffen", async () => {
    await setzen(db, KEY, liste(10));
    await setzen(db, KEY, liste(5));
    expect((await lesen(db, KEY)).value).toHaveLength(5);
  }, 60000);

  it("dokument_setzen (eine Fiche) bleibt unberührt", async () => {
    await setzen(db, KEY, liste(20));
    const v = (await lesen(db, KEY)).version;
    const r = await fehler(als("master", "disposition", () =>
      q("select public.dokument_setzen($1, $2, $3) r", [KEY, JSON.stringify({ ...fiche(4), zustand: "gesendet" }), v])));
    expect(r).toBeNull();
    const nach = (await lesen(db, KEY)).value;
    expect(nach).toHaveLength(20);
    expect(nach.find((d) => d.id === "d4").zustand).toBe("gesendet");
  }, 60000);

  it("Sabotage: ohne Trigger geht der Vorfall durch (die Bank misst die Bremse, nicht den Zufall)", async () => {
    await setzen(db, KEY, liste(578));
    await db.exec("alter table public.app_state disable trigger trg_19_app_state_dokumente_notbremse");
    try {
      expect(await fehler(patch("master", "disposition", liste(578).slice(0, 451)))).toBeNull();
      expect((await lesen(db, KEY)).value).toHaveLength(451);
    } finally {
      await db.exec("alter table public.app_state enable trigger trg_19_app_state_dokumente_notbremse");
    }
  }, 120000);

  it("Reihenfolge: trg_19 ist BEFORE UPDATE und kommt nach trg_15/trg_16", async () => {
    const t = (await q(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal
                         and tgname like 'trg_1%' order by tgname`)).map((r) => r.tgname);
    const i = t.indexOf("trg_19_app_state_dokumente_notbremse");
    expect(i).toBeGreaterThan(-1);
    expect(t.slice(0, i).some((n) => n.startsWith("trg_15"))).toBe(true);
  }, 30000);
});
