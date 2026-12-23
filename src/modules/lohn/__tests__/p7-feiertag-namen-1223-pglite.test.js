// P7-LOHN · 23.12.2026 — 20261223460000 : le nom d'un Feiertag posé par le Lohn est gardé ; aucun autre rôle ne gagne ni ne perd.
// Même harnais que audit-1111/l21-lohn-stammdaten-still (PGlite, toutes les migrations, droits de production). Données inventées.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../../../__tests__/droits-fuites/_basis.js";
const MIG = fs.readFileSync("supabase/migrations/20261223460000_lohn_feiertag_namen_1223.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261223460000_lohn_feiertag_namen_1223_inverse.sql", "utf8");
const BASIS = { mitarbeiter: [{ id: "ma-t1", name: "Testperson Eins" }], kunden: ["Kunde Test"] };
const NEU = { "2027-06-16": "Betriebsfeiertag (Übung)" }, ALT = { "2027-06-16": "Alt" };
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const form = async () => (await q("select form from public.app_state_feldprojektion where grundschluessel = 'app:stammdaten'"))[0].form;
beforeAll(async () => { db = await basisAufbauen(); await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing"); }, 300000);
afterAll(async () => { if (db) await db.close(); });
async function versuch(rolle, { vorher, alt }) {
  await db.exec("begin");
  try {
    if (vorher) await db.exec(INV);
    await db.exec("set session_replication_role = replica");
    const start = { ...BASIS, ...(alt ? { feiertagNamen: ALT } : {}) };
    await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(start)]);
    await db.exec("set session_replication_role = origin");
    const c = await als(db, rolle, async () => { await db.exec("savepoint s"); try { await q("select public.app_state_eigen_schreiben('app:stammdaten', $1, 1)", [JSON.stringify({ ...start, feiertagNamen: NEU })]); return "ok"; } catch (e) { await db.exec("rollback to savepoint s"); return e.code || "?"; } });
    const r = (await q("select value from public.app_state where key = 'app:stammdaten'"))[0].value, v = typeof r === "string" ? JSON.parse(r) : r;
    return c !== "ok" ? c : JSON.stringify(v.feiertagNamen) === JSON.stringify(NEU) ? "geschrieben" : "still";
  } finally { await db.exec("rollback"); }
}
describe("P7 · le nom du Feiertag", () => {
  it("avant : perdu ou refusé pour le Lohn ; après : écrit ; les autres rôles : identiques", async () => {
    const abw = [];
    for (const rolle of [...DROLES, "ma"]) for (const alt of [false, true]) {
      const vor = await versuch(rolle, { vorher: true, alt }), nach = await versuch(rolle, { vorher: false, alt });
      if (rolle === "lohn") expect([vor, nach]).toEqual([alt ? "42501" : "still", "geschrieben"]);
      else if (vor !== nach) abw.push(`${rolle} ${alt} : ${vor} → ${nach}`);
    }
    expect(abw).toEqual([]);
  }, 300000);
  it("rejouable ; le retour rend la forme d'avant", async () => {
    const f = await form(); expect(f.teile.feiertagNamen).toEqual({ g: ["stamm", "lohn"] });
    await db.exec("begin"); try { await db.exec(MIG); expect(await form()).toEqual(f); await db.exec(INV); expect((await form()).teile.feiertagNamen).toBeUndefined(); await db.exec(MIG); expect(await form()).toEqual(f); } finally { await db.exec("rollback"); }
  }, 60000);
});
