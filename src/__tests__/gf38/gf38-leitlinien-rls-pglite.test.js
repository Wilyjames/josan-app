// gf38 L5 (13.11.2026) — condition de M1 (…pr6g) : la RLS de state:gfleitlinien.
// master et chefin écrivent ; les 14 autres (13 profils Dispo + un Mitarbeiter)
// sont refusés en écriture ; la lecture reste comme aujourd'hui (la règle
// commune `app_state_lesbar`, identique AVEC et SANS la migration).
// ⑦ (432620, décision ba-24 …v29v) : sous l'interrupteur AUS-06 « ein », la clé
// garde sa lecture (ligne app_state_lese_rest '*') — AUS = EIN.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { schreiben, setzen, U } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE, ok, abgewiesen } from "../w4/_r32.js";
import { SCHREIB_BEREICHE } from "../../lib/roles.js";
import { rechteKatalog } from "../../lib/rechteKatalog.js";

const MIGRATION = "20261113432570_gf38_leitlinien_schreibmatrix.sql";
const KEY = "state:gfleitlinien";
const SCHREIBER = ["master", "chefin"];
const MA = "anna";   // le Mitarbeiter du décor W4
const wert = (n) => ({ leitlinien: [{ id: "ll-1", titel: "Sicherheit zuerst " + n, text: "", prioritaet: 1 }], schwerpunkte: [], schwellen: {}, verlauf: [] });

let mit, ohne;
const q = async (db, sql, p) => (await db.query(sql, p)).rows;
async function lesbarAls(db, wer) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await q(db, "select public.app_state_lesbar($1) l", [KEY]))[0].l; } finally {
    await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

beforeAll(async () => {
  ohne = await r32Base({ ohne: [MIGRATION] });
  const ohneU = { ...U };
  mit = await r32Base();
  expect(U).toEqual(ohneU);   // les mêmes comptes dans les deux bases
}, 600000);
afterAll(async () => { if (mit) await mit.close(); if (ohne) await ohne.close(); });

describe("gf38 · state:gfleitlinien — RLS", () => {
  it("① le droit : catalogue = code (rechteKatalog), lignes administrator + geschaeftsfuehrung seulement", async () => {
    const code = rechteKatalog().find((k) => k.recht === "schreiben.leitlinien");
    expect(code, "roles.js SCHREIB_BEREICHE.leitlinien").toBeTruthy();
    expect(SCHREIB_BEREICHE.leitlinien.standard).toEqual(SCHREIBER);
    const k = (await q(mit, "select gruppe, label, erklaerung, standard, unentziehbar from public.rechte_katalog where recht = 'schreiben.leitlinien'"))[0];
    expect(k).toBeTruthy();
    expect({ gruppe: k.gruppe, label: k.label, erklaerung: k.erklaerung }).toEqual({ gruppe: code.gruppe, label: code.label, erklaerung: code.erklaerung });
    expect([...k.standard].sort()).toEqual([...code.standard].sort());
    expect([...k.unentziehbar].sort()).toEqual([...code.unentziehbar].sort());
    const rollen = (await q(mit, "select rolle::text r from public.role_permissions where permission = 'schreiben.leitlinien' order by 1")).map((z) => z.r);
    expect(rollen).toEqual(["administrator", "geschaeftsfuehrung"]);
    expect((await q(mit, "select bereich from public.app_state_schreibmatrix where grundschluessel = $1", [KEY])).map((z) => z.bereich)).toEqual(["leitlinien"]);
  }, 120000);

  it("② master et chefin écrivent", async () => {
    for (const wer of SCHREIBER) ok(await schreiben(mit, wer, KEY, wert(wer)), wer);
  }, 120000);

  it("③ les 14 autres sont refusés en écriture (13 profils Dispo + Mitarbeiter)", async () => {
    await setzen(mit, KEY, wert("basis"));
    const andere = [...PROFILE.filter((p) => !SCHREIBER.includes(p)), MA];
    expect(andere.length).toBe(14);
    for (const wer of andere) abgewiesen(await schreiben(mit, wer, KEY, wert(wer)), wer);
    const v = (await q(mit, "select value from public.app_state where key = $1", [KEY]))[0].value;
    expect(JSON.parse(v).leitlinien[0].titel).toBe("Sicherheit zuerst basis");
  }, 300000);

  it("④ la lecture reste comme aujourd'hui : app_state_lesbar identique avec et sans la migration", async () => {
    for (const wer of [...PROFILE, MA]) expect(await lesbarAls(mit, wer), wer).toBe(await lesbarAls(ohne, wer));
  }, 300000);

  it("⑤ contre-épreuve : sans la migration, la clé neuve est fermée à tous — même master et chefin (d'où la migration)", async () => {
    for (const wer of [...PROFILE, MA]) abgewiesen(await schreiben(ohne, wer, KEY, wert(wer)), wer);
  }, 300000);

  it("⑥ la lecture : les 15 profils Dispo lisent (la GF lit sa vision), le Mitarbeiter non — comme toute clé state:*", async () => {
    for (const wer of PROFILE) expect(await lesbarAls(mit, wer), wer).toBe(true);
    expect(await lesbarAls(mit, MA), MA).toBe(false);
  }, 300000);

  it("⑦ AUS-06 « ein » : la clé garde sa lecture (ligne app_state_lese_rest '*', migration 432620) — AUS = EIN, pour les 15 profils et le MA", async () => {
    const zeile = (await q(mit, "select permission from public.app_state_lese_rest where muster = $1", [KEY]))[0];
    expect(zeile && zeile.permission).toBe("*");
    const schalter = (an) => mit.query(an
      ? "update public.app_config set value = value || jsonb_build_object('app_state.lesbar_ohne_else', 'ein') where key = 'read_from'"
      : "update public.app_config set value = value - 'app_state.lesbar_ohne_else' where key = 'read_from'");
    const aus = {};
    for (const wer of [...PROFILE, MA]) aus[wer] = await lesbarAls(mit, wer);
    try {
      await schalter(true);
      for (const wer of [...PROFILE, MA]) expect(await lesbarAls(mit, wer), wer).toBe(aus[wer]);
    } finally { await schalter(false); }
  }, 300000);
});
