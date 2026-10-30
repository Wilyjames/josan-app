// ============================================================
//  QCM LOS-A2 · 30.10.2026 (K1-QCM-LOS-B) — Migration 20261031141700, Server.
//   A5   b) « vérifier l'approbation côté serveur » + « (corbeille) »
//   A5.b a) « annulation tracée (⚠ retrait de la suppression) »
//   ① genehmigt setzen: der PM (ohne „Nachträge entscheiden“) → 42501,
//     die GF → ok;
//   ② einen genehmigten Nachtrag entfernen: refusé für jede Rolle, auch über
//     die Geste app_state_setzen_mit_entfernen und per DELETE der Zeile;
//   ③ genehmigt → storniert: der PM darf es; storniert → genehmigt nicht;
//   ④ ein Projekt löschen: nur über die Geste, und es liegt danach im
//     Papierkorb (Domäne projekte).
//  ROT OHNE DIE MIGRATION (QCM_A2_OHNE=1). ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { setzen, lesen } from "../w4/_ma-schreiben.js";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261031141700_qcm_a5_nachtraege_wache.sql";
const OHNE = process.env.QCM_A2_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000a52${String(i).padStart(2, "0")}`;
const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
const NK = "state:nachtraege";
const PK = "state:projekte";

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
async function patchAls(rolle, key, wert) {
  const v = await version(key);
  return als(rolle, async () => {
    const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [key, JSON.stringify(wert), v]);
    if (!r.length) { const e = new Error("0 Zeilen (RLS)"); e.code = "0ROWS"; throw e; }
    return r;
  });
}
const gesteAls = async (rolle, key, wert, ids) => als(rolle, async () =>
  (await q("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4) r", [key, JSON.stringify(wert), await version(key), ids]))[0].r);

const N = (id, status, projektId = "p-a") => ({ id, nr: "N-" + id, projektId, status, betrag: 100, verlauf: [] });
const START = () => [N("n1", "genehmigt"), N("n2", "eingereicht"), N("n3", "erfasst", "p-b")];

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.qcma2@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.qcma2@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("QCM A5 / A5.b · Server", () => {
  it("① genehmigt setzen: PM → 42501, GF → ok", async () => {
    await setzen(db, NK, START());
    const neu = START().map((n) => (n.id === "n2" ? { ...n, status: "genehmigt" } : n));
    const pm = await fehler(patchAls("projektmanager", NK, neu));
    expect(pm, "der PM darf nicht genehmigen").not.toBeNull();
    expect(pm.code).toBe("42501");
    expect(pm.message).toMatch(/nachtrag_entscheiden_fehlt/);
    expect(await fehler(patchAls("geschaeftsfuehrung", NK, neu)), "die GF entscheidet").toBeNull();
  }, 120000);

  it("② einen genehmigten Nachtrag entfernen: für keine Rolle, auch nicht per Geste oder DELETE", async () => {
    const ohneN1 = START().filter((n) => n.id !== "n1");
    for (const rolle of ["administrator", "geschaeftsfuehrung", "projektmanager"]) {
      await setzen(db, NK, START());
      const r = await fehler(gesteAls(rolle, NK, ohneN1, ["n1"]));
      expect(r, `${rolle} hat n1 per Geste entfernt`).not.toBeNull();
      expect(r.message).toMatch(/nachtrag_genehmigt_loeschen_verboten/);
      expect((await lesen(db, NK)).value.map((n) => n.id)).toContain("n1");
    }
    // DELETE der Zeile: refusé (Wache) oder 0 Zeilen (RLS) — die Zeile bleibt mit n1
    const d = await fehler(als("administrator", () => q("delete from public.app_state where key = $1", [NK])));
    if (d) expect(["P0001", "42501"]).toContain(d.code);
    expect((await lesen(db, NK)).value.map((n) => n.id)).toContain("n1");
  }, 120000);

  it("③ genehmigt → storniert: der PM darf; storniert → genehmigt nicht", async () => {
    await setzen(db, NK, START());
    const storno = START().map((n) => (n.id === "n1" ? { ...n, status: "storniert" } : n));
    expect(await fehler(patchAls("projektmanager", NK, storno))).toBeNull();
    const zurueck = storno.map((n) => (n.id === "n1" ? { ...n, status: "genehmigt" } : n));
    const r = await fehler(patchAls("projektmanager", NK, zurueck));
    expect(r, "storniert → genehmigt ohne Entscheid-Recht").not.toBeNull();
    // einen abgerechneten Nachtrag zurückdrehen: für niemanden
    await setzen(db, NK, [N("n9", "abgerechnet")]);
    const zr = await fehler(patchAls("geschaeftsfuehrung", NK, [N("n9", "genehmigt")]));
    expect(zr && zr.message).toMatch(/nachtrag_status_verboten/);
  }, 120000);

  it("④ ein Projekt löschen: ohne Geste refusé, mit Geste im Papierkorb", async () => {
    await setzen(db, PK, [{ id: "p-a", titel: "TEST-P-A" }, { id: "p-b", titel: "TEST-P-B" }]);
    const nur = [{ id: "p-b", titel: "TEST-P-B" }];
    const ohne = await fehler(patchAls("administrator", PK, nur));
    expect(ohne && ohne.message, "Projekt ohne Geste verloren").toMatch(/schrumpfen_verboten/);
    const r = await gesteAls("administrator", PK, nur, ["p-a"]);
    expect(r).toMatchObject({ ok: true });
    const korb = await q("select domaene, eintrag_id from public.papierkorb where schluessel = $1", [PK]);
    expect(korb).toEqual([{ domaene: "projekte", eintrag_id: "p-a" }]);
  }, 120000);
});
