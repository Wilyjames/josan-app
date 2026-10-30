// ============================================================
//  COCKPIT-TEST · K3-COCKPIT-12 · 30.10.2026 — KAPITEL 12, SERVERSEITE.
//
//  K12.8  Papierkorb → Wiederherstellen ≠ endgültig leeren : ein Dokument
//         geht zuerst in den Papierkorb ; wiederherstellen darf die
//         Geschäftsführung, endgültig leeren nur der Administrator.
//  K12.15 Der Verlauf (event_log) wird ergänzt, nie umgeschrieben : kein
//         angemeldetes Konto ändert oder löscht eine Zeile.
//  Gerüst wie src/__tests__/ext21/papierkorb-pglite.test.js.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const KEY = "state:dokumente";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000c12${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const claims = (rolle) => JSON.stringify({ sub: SUB[rolle], user_role: rolle, role: "authenticated" });
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims(rolle)]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
/** Eine Anweisung unter einer Rolle, in einer ZURÜCKGEROLLTEN Transaktion. */
async function versuch(rolle, sql, p) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [claims(rolle)]);
    await db.exec("set local role authenticated; savepoint s");
    try { const r = await db.query(sql, p); return { code: null, zeilen: r.affectedRows ?? 0 }; }
    catch (e) { return { code: e.code, zeilen: null }; }
  } finally { await db.exec("rollback"); }
}
const fiche = (i) => ({ zustand: "gesendet", id: `k12-${i}`, vorlage: "lnw", version: 1, akte: `TEST-COCKPIT-AKTE-${i}`,
  baustelle: "TEST-COCKPIT", felder: {}, umlauf: [], unterschriften: [], entscheidungen: [], verlauf: [] });
async function listeSetzen(fichen) {
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
                  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`,
  [KEY, JSON.stringify(fichen)]);
}
const version = async () => Number((await q("select version from public.app_state where key = $1", [KEY]))[0].version);

beforeAll(async () => {
  db = await r32Base();
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.k12@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.k12@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}')
                  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"dokumente":"an"}'`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K12.8 · Papierkorb, Wiederherstellung und endgültige Löschung sind drei Schritte", () => {
  it("entfernen legt in den Papierkorb, die GF stellt wieder her, der Eintrag kommt zurück", async () => {
    await listeSetzen([fiche(1), fiche(2)]);
    const r = await als("administrator", async () =>
      (await q("select public.dokumente_entfernen($1, $2, $3, $4) r", [KEY, ["k12-1"], await version(), "TEST-COCKPIT"]))[0].r);
    expect(r).toMatchObject({ ok: true });
    const [z] = await q("select id from public.papierkorb where eintrag_id = 'k12-1'");
    expect(z, "nicht im Papierkorb").toBeTruthy();
    const w = await als("geschaeftsfuehrung", async () => (await q("select public.papierkorb_wiederherstellen($1) r", [z.id]))[0].r);
    expect(w).toMatchObject({ ok: true });
    const wert = (await q("select value from public.app_state where key = $1", [KEY]))[0].value;
    expect(JSON.stringify(wert)).toContain("k12-1");
  });
  it("endgültig leeren: nur der Administrator; die Geschäftsführung und die Verwaltung nicht", async () => {
    await listeSetzen([fiche(3)]);
    await als("administrator", async () =>
      q("select public.dokumente_entfernen($1, $2, $3, $4)", [KEY, ["k12-3"], await version(), "TEST-COCKPIT"]));
    const [z] = await q("select id from public.papierkorb where eintrag_id = 'k12-3'");
    for (const r of ["geschaeftsfuehrung", "verwaltung", "mitarbeiter"]) {
      expect((await versuch(r, "select public.papierkorb_leeren($1)", [z.id])).code, r).not.toBeNull();
    }
    expect((await versuch("administrator", "select public.papierkorb_leeren($1)", [z.id])).code).toBeNull();
  });
  it("kein Konto schreibt den Papierkorb direkt", async () => {
    for (const r of ["administrator", "geschaeftsfuehrung"]) {
      const d = await versuch(r, "delete from public.papierkorb");
      expect(d.code !== null || d.zeilen === 0, r).toBe(true);
    }
  });
});

describe("K12.15 · der Verlauf wird ergänzt, nicht umgeschrieben", () => {
  it("kein angemeldetes Konto ändert oder löscht eine event_log-Zeile", async () => {
    await q(`insert into public.event_log (domaene, aktion, akteur_name, rolle)
             values ('datencenter', 'TEST-COCKPIT', 'TEST-COCKPIT Admin', 'master')`).catch(() => null);
    const n = Number((await q("select count(*)::int n from public.event_log"))[0].n);
    expect(n).toBeGreaterThan(0);
    for (const r of ["administrator", "geschaeftsfuehrung", "verwaltung", "mitarbeiter"]) {
      const u = await versuch(r, "update public.event_log set aktion = 'umgeschrieben'");
      expect(u.code !== null || u.zeilen === 0, `${r} update`).toBe(true);
      const d = await versuch(r, "delete from public.event_log");
      expect(d.code !== null || d.zeilen === 0, `${r} delete`).toBe(true);
    }
  });
});
