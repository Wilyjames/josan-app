// ============================================================
//  QCM LOS-R1B · 30.10.2026 (K1-QCM-R1B) — B7 b, Schreibteil, Server.
//  Inhaber : « la paie voit les jours des congés et peut lire et écrire ».
//   ① das neue Recht schreiben.urlaubkonto : Katalog (Standard master, chefin,
//     verwaltung, lohn) und Zeilen für den Lohn und für jeden Rolle, die heute
//     schreiben.verwaltung trägt — authorize() in der Sitzung des Lohns ;
//   ② der Server lässt den Lohn state:verwaltung schreiben (verwaltung.write,
//     n°403) — wie vorher ; die Einsatzleitung bekommt das neue Recht nicht ;
//   ③ nichts wird entzogen : schreiben.verwaltung bleibt, wo es war.
//  ROT OHNE DIE MIGRATION (QCM_R1B_OHNE=1) : ①. ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { setzen, lesen } from "../w4/_ma-schreiben.js";
import { teilAendern } from "../droits-fuites/_teil-schreiben.js";
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATION = "20261031138100_qcm_b7_urlaubkonto_recht.sql";
const OHNE = process.env.QCM_R1B_OHNE === "1";
const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000b7b${String(i).padStart(2, "0")}`;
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
const katalog = async (recht) => (await q("select standard, unentziehbar from public.rechte_katalog where recht = $1", [recht]))[0] || null;

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.qcmr1b@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4) on conflict (id) do nothing",
      [uid(i), `${r}.qcmr1b@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r]]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("QCM LOS-R1B · B7 b · Server", () => {
  it("① schreiben.urlaubkonto : Katalog, Zeilen, authorize() beim Lohn", async () => {
    const k = await katalog("schreiben.urlaubkonto");
    expect(k, "Katalogzeile").not.toBeNull();
    expect([...k.standard].sort()).toEqual(["chefin", "lohn", "master", "verwaltung"]);
    expect([...k.unentziehbar].sort()).toEqual(["chefin", "master"]);
    for (const r of ["administrator", "geschaeftsfuehrung", "verwaltung", "lohn"]) expect(await hat(r, "schreiben.urlaubkonto"), r).toBe(true);
    const halter = (await q("select rolle::text r from public.role_permissions where permission = 'schreiben.verwaltung'")).map((z) => z.r);
    for (const r of halter) expect(await hat(r, "schreiben.urlaubkonto"), r + " schrieb das Konto schon").toBe(true);
    const darf = await als("lohn", async () => (await q("select public.authorize('schreiben.urlaubkonto') a"))[0].a);
    expect(darf, "authorize in der Sitzung des Lohns").toBe(true);
  }, 120000);

  it("② der Server lässt den Lohn das Urlaubskonto in state:verwaltung schreiben ; die EL bekommt das Recht nicht", async () => {
    await setzen(db, "state:verwaltung", { urlaubKonto: { "m-erika": { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 } } });
    // DROITS-FUITES B2 (06.11.2026) : sans dokumente.medizinisch.select, le Lohn lit state:verwaltung par sa part
    // « dispo » et écrit par elle (app_state_eigen_schreiben) — le chemin du client (lib/kvEigen.js).
    const r = await teilAendern(db, (fn) => als("lohn", fn), "state:verwaltung",
      (v) => ({ ...v, urlaubKonto: { "m-erika": { anspruch: 26, genommen: 0, uebertrag: 1, jahr: 2026 } } }));
    expect(r, "geschrieben, über die Part").toMatchObject({ ok: true });
    expect((await lesen(db, "state:verwaltung")).value.urlaubKonto["m-erika"].anspruch).toBe(26);
    expect(await hat("einsatzleiter", "schreiben.urlaubkonto"), "nur wer schreiben.verwaltung trug").toBe(false);
  }, 120000);

  it("③ nichts wird entzogen : schreiben.verwaltung bleibt bei Administrator, GF und Verwaltung", async () => {
    for (const r of ["administrator", "geschaeftsfuehrung", "verwaltung"]) expect(await hat(r, "schreiben.verwaltung"), r).toBe(true);
    expect(await hat("lohn", "schreiben.verwaltung"), "der Lohn bekommt NICHT die ganze Personalakte").toBe(false);
    expect(await hat("lohn", "verwaltung.write"), "wie vorher (n°403)").toBe(true);
  }, 120000);
});
