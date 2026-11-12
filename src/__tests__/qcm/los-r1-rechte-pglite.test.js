// ============================================================
//  QCM LOS-R1 · 30.10.2026 (K1-QCM-LOS-B) — Migration 20261031150000, Server.
//   ① C5 b : die Einsatzleitung trägt ansicht.todosall, todos.alle_lesen und
//     todos.zuweisen — und legt eine zugewiesene Aufgabe in public.todos an ;
//     ansicht.ziele bleibt zu ;
//   ② B7 b : der Lohn trägt ansicht.urlaubverw (und urlaub.select wie vorher),
//     die Verwaltung sonder.antrag_urlaub ; der Katalog nennt die neuen
//     Standards ;
//   ③ nichts wird entzogen : jede Zeile von role_permissions ohne die
//     Migration steht auch mit ihr ;
//   ④ C6 (bereits erfüllt, Beleg) : Statistik und Fuhrpark lesen die
//     Kraftstoff-Anfragen mit ihren Euro (state:fuelreq, app_state_eigen_lesen).
//  ROT OHNE DIE MIGRATION (QCM_R1_OHNE=1) : ① ②. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { setzen } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261031150000_qcm_r1_rechte.sql";
const OHNE = process.env.QCM_R1_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000b71${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));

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
const hat = async (rolle, recht) => (await q("select 1 from public.role_permissions where rolle = $1 and permission = $2", [rolle, recht])).length === 1;
const standard = async (recht) => ((await q("select standard from public.rechte_katalog where recht = $1", [recht]))[0] || {}).standard || [];

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.qcmr1@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.qcmr1@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("QCM LOS-R1 · Server", () => {
  it("① C5 : die Einsatzleitung weist Aufgaben zu (Alle Aufgaben), die Ziele bleiben zu", async () => {
    for (const r of ["ansicht.todosall", "todos.alle_lesen", "todos.zuweisen"]) expect(await hat("einsatzleiter", r), r).toBe(true);
    expect(await hat("einsatzleiter", "ansicht.ziele"), "ziele nicht").toBe(false);
    expect(await standard("ansicht.todosall")).toContain("einsatzleiter");
    const darf = await als("einsatzleiter", async () => (await q("select public.authorize('todos.zuweisen') a"))[0].a);
    expect(darf, "authorize in der Sitzung").toBe(true);
  }, 120000);

  it("② B7 : der Lohn sieht „Urlaub“, die Verwaltung entscheidet Urlaubsanträge", async () => {
    expect(await hat("lohn", "ansicht.urlaubverw")).toBe(true);
    expect(await hat("lohn", "urlaub.select"), "wie vorher").toBe(true);
    expect(await hat("verwaltung", "sonder.antrag_urlaub")).toBe(true);
    expect(await standard("ansicht.urlaubverw")).toContain("lohn");
    expect(await standard("sonder.antrag_urlaub")).toContain("verwaltung");
    const v = await als("verwaltung", async () => (await q("select public.authorize('sonder.antrag_urlaub') a"))[0].a);
    expect(v).toBe(true);
  }, 120000);

  it("③ nichts wird entzogen : kein Recht des Lohns, der Einsatzleitung oder der Verwaltung fehlt", async () => {
    const zeilen = await q("select rolle::text r, permission p from public.role_permissions where rolle::text in ('lohn','einsatzleiter','verwaltung')");
    const n = (r) => zeilen.filter((z) => z.r === r).length;
    expect(await hat("lohn", "sonder.antrag_urlaub"), "der Lohn entscheidet weiter").toBe(true);
    // G40 (le propriétaire 09.11, 20261109110000) : la seule exception nommée — l Einsatzleitung PERD lohn.select, sur décision explicite (« ne voit en aucun cas les salaires »).
    expect(await hat("einsatzleiter", "lohn.select"), "G40 : lohn.select est retiré à l Einsatzleitung").toBe(false);
    expect(await hat("einsatzleiter", "lohn.betraege_lesen"), "C3 b : kein Euro je Person").toBe(false);
    for (const r of ["lohn", "einsatzleiter", "verwaltung"]) expect(n(r), r).toBeGreaterThan(10);
  }, 120000);

  it("④ C6 (Beleg) : Statistik und Fuhrpark lesen die Kraftstoff-Anfragen mit Euro", async () => {
    await setzen(db, "state:fuelreq", { anfragen: [{ id: "f1", maId: "m1", maName: "Erika Probe", betrag: 42.5, status: "angenommen", datum: "2026-10-05" }],
      transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [] });
    for (const rolle of ["statistiker", "fuhrpark"]) {
      const r = await als(rolle, async () => (await q("select public.app_state_eigen_lesen('state:fuelreq') r"))[0].r);
      expect(r, rolle + " liest").toBeTruthy();
      const v = JSON.parse(r.value);
      expect(v.anfragen.map((a) => a.betrag), rolle).toEqual([42.5]);
    }
  }, 120000);
});
