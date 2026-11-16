// ============================================================
//  K3-COCKPIT-08 · K08.3b (30.10.2026) — DIE ERSTE HERKUNFT GING VERLOREN.
//
//  Gemessen am Schirm (Staging, Einsatzleitung, KW45, Kasten TEST-COCKPIT K08) :
//  die Ist-Zeit landet in state:ist, aber der Zusatz state:zeitbefunde (Herkunft,
//  Korrekturen) geht per REST-POST und kommt mit 403 zurück — „new row violates
//  row-level security policy“. Grund : die Zeile fehlt noch, app_state_eigen_lesen
//  rendet `null`, `eigenGelesen` bleibt leer, und `set` (src/supabase.js) nimmt
//  REST statt app_state_eigen_schreiben. Der Server legt die Zeile über die Part
//  selbst an (20261029180600_r35_ma_nur_eigene_zeilen.sql, Zeile « if not found »).
//
//  ① Server (PGlite, alle Migrationen) : EL-REST-Insert mit RETURNING abgelehnt, eigen_schreiben legt an ;
//  ② Client : nach dem REST-Refus eines Teil-Schlüssels schreibt `set` über die Part.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const EL = "00000000-0000-4000-8000-0000000c0801";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'el@k08.test')", [EL]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'el@k08.test', 'dispo', 'einsatzleiter')", [EL]);
  await q("delete from public.app_state where key = 'state:zeitbefunde'");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const ZUSATZ = JSON.stringify({ "s:TC1|p:test-cockpit tom": { sid: "TC1", tag: "2026-11-02",
  person: { name: "TEST-COCKPIT Tom", maId: null }, ort: null,
  quellen: { ist: { wer: "TEST-COCKPIT EL", wann: "2026-11-02T08:00:00Z", kanal: "einsatzleiter" } },
  korrekturen: [], klaerungRef: null } });

describe("K08.3b ① der Server : Einsatzleitung und die fehlende Zeile state:zeitbefunde", () => {
  it("REST-Insert der Einsatzleitung (insert … select(\"version\"), supabase.js) wird abgelehnt — am Schirm 403", async () => {
    // Die INSERT-Policy (app_state_schreibbar) liesse schreiben ; das RETURNING,
    // das der Client für die Version verlangt, scheitert an der SELECT-Policy
    // (app_state_lesbar = false, Lesematrix scharf) — die Anweisung fällt ganz.
    let fehler = null;
    try { await als(EL, () => q("insert into public.app_state (key, value, version) values ('state:zeitbefunde', $1, 1) returning version", [ZUSATZ])); }
    catch (e) { fehler = e; }
    expect(String((fehler && fehler.message) || "kein Fehler")).toMatch(/row-level security/);
    expect(await q("select key from public.app_state where key = 'state:zeitbefunde'")).toHaveLength(0);
  });
  it("app_state_eigen_schreiben legt die Zeile an und behält die Herkunft", async () => {
    const [r] = await als(EL, () => q("select public.app_state_eigen_schreiben('state:zeitbefunde', $1, null) r", [ZUSATZ]));
    expect(Number(r.r.version)).toBe(1);
    const [z] = await q("select value from public.app_state where key = 'state:zeitbefunde'");
    expect(JSON.parse(z.value)["s:TC1|p:test-cockpit tom"].quellen.ist.kanal).toBe("einsatzleiter");
  });
  it("ein fremder Schlüssel ohne Part bleibt zu : weder REST noch eigen_schreiben (keine Lockerung)", async () => {
    let rest = null, teil = null;
    try { await als(EL, () => q("insert into public.app_state (key, value, version) values ('state:lohnsaetze', '{}', 1) returning version")); }
    catch (e) { rest = e; }
    try { await als(EL, () => q("select public.app_state_eigen_schreiben('state:lohnsaetze', '{}', null) r")); }
    catch (e) { teil = e; }
    expect(String((rest && rest.message) || "kein Fehler")).toMatch(/row-level security/);
    expect(String((teil && teil.message) || "kein Fehler")).toMatch(/pas de part|42501/);
    expect(await q("select key from public.app_state where key = 'state:lohnsaetze' and value = '{}'")).toHaveLength(0);
  });
});
