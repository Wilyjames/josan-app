// NUIT 21.11 · R5 (n°29) — banc serveur de feat/qcm-los-b2@ae41f1e894, rejoué sur la prod 726322de76 : la règle est en
// prod par la migration 20261113432990_e7_w1d1_buero_ueberlappung_server.sql (P08), derrière
// read_from["lohn:buero_ueberlappung_server"] = "an" — le banc l'allume ; aucune migration neuve.
// ============================================================
//  QCM LOS-B2 · 30.10.2026 (K1-QCM-LOS-B) — Migration 20261031142900.
//  W1D.1 a) « Refuser au serveur » : eine überschneidende Büro-Zeile.
//   ① die Lohn-Rolle schreibt state:buero mit einer Überschneidung → P0001;
//   ② kein Refus: ein zweites Fenster ohne Überschneidung, der Papierkorb,
//     eine Zeile nur mit Stunden, ein anderer Tag;
//   ③ eine ALTE Überschneidung blockiert keine andere Schreibung (Validierung);
//   ④ der Service wird nicht beurteilt.
//  ROT OHNE DIE MIGRATION (QCM_B2_OHNE=1). ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { setzen, lesen } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261113432990_e7_w1d1_buero_ueberlappung_server.sql";   // R5 : la migration de la prod (P08)
const OHNE = process.env.QCM_B2_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000b21${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const K = "state:buero";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
const version = async (key) => Number((await q("select version from public.app_state where key = $1", [key]))[0].version);
async function patchAls(rolle, wert) {
  const v = await version(K);
  return als(rolle, async () => {
    const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [K, JSON.stringify(wert), v]);
    if (!r.length) { const e = new Error("0 Zeilen (RLS)"); e.code = "0ROWS"; throw e; }
    return r;
  });
}
const Z = (id, von, bis, patch = {}) => ({ id, maId: "m04", datum: "2026-11-26", von, bis, stunden: 4, notiz: "Büro", ...patch });

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"lohn:buero_ueberlappung_server":"an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.qcmb2@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.qcmb2@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("QCM W1D.1 · Server", () => {
  it("① Überschneidung → P0001 buero_ueberlappung, die Zeile bleibt, wie sie war", async () => {
    await setzen(db, K, [Z("a", "08:00", "12:00")]);
    const r = await fehler(patchAls("lohn", [Z("a", "08:00", "12:00"), Z("b", "11:00", "15:00")]));
    expect(r, "die Lohn-Rolle hat eine Überschneidung gebucht").not.toBeNull();
    expect(r.code).toBe("P0001");
    expect(r.message).toMatch(/buero_ueberlappung/);
    expect((await lesen(db, K)).value.map((e) => e.id)).toEqual(["a"]);
    // auch über Mitternacht
    await setzen(db, K, [Z("n", "22:00", "02:00")]);
    expect(await fehler(patchAls("lohn", [Z("n", "22:00", "02:00"), Z("m", "23:00", "23:30")]))).not.toBeNull();
  }, 120000);

  it("② kein Refus: Fenster danach, Papierkorb, nur Stunden, anderer Tag, anderer MA", async () => {
    await setzen(db, K, [Z("a", "08:00", "12:00")]);
    const neu = [Z("a", "08:00", "12:00"), Z("b", "12:00", "16:00"), Z("c", "09:00", "10:00", { geloescht: true }),
      Z("d", "", "", { stunden: 2 }), Z("e", "08:00", "12:00", { datum: "2026-11-27" }), Z("f", "08:00", "12:00", { maId: "m05" })];
    expect(await fehler(patchAls("lohn", neu))).toBeNull();
  }, 120000);

  it("③ eine alte Überschneidung blockiert die Validierung nicht", async () => {
    await setzen(db, K, [Z("a", "08:00", "12:00"), Z("b", "11:00", "15:00")]);   // Altbestand (Service)
    const geprueft = [Z("a", "08:00", "12:00", { geprueft: { von: "Lohn" } }), Z("b", "11:00", "15:00", { geprueft: { von: "Lohn" } })];
    expect(await fehler(patchAls("lohn", geprueft))).toBeNull();
    // aber eine Korrektur, die neu überschneidet, schon
    const korr = [Z("a", "08:00", "12:00"), Z("b", "10:00", "15:00")];
    expect(await fehler(patchAls("lohn", korr))).not.toBeNull();
  }, 120000);

  it("④ der Service wird nicht beurteilt", async () => {
    await setzen(db, K, [Z("a", "08:00", "12:00"), Z("b", "11:00", "15:00")]);
    expect((await lesen(db, K)).value.length).toBe(2);
  }, 120000);
});
