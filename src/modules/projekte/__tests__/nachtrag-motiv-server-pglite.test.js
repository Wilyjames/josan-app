// ============================================================
//  M11 · NACHTRAG-MODELL-1203, revue M3 point 8 — 20261203004200 : le motif d'un Nachtrag abgelehnt / storniert
//  exigé AU SERVEUR, sous la clé read_from['projekte:nachtrag_motiv_server_1203'] (AUS = rien ne change).
//  Vrai Postgres (PGlite, toutes les migrations). ROUGE SANS LA MIGRATION : M11_MOTIV_OHNE=1. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
import { setzen, lesen, U } from "../../../__tests__/w4/_ma-schreiben.js";
import { r32Base } from "../../../__tests__/w4/_r32.js";

const MIG = "20261203004200_nachtrag_motiv_server.sql";
const OHNE = process.env.M11_MOTIV_OHNE === "1";
const KEY = "state:nachtraege";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(drole, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[drole], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };
const version = async () => Number((await q("select version from public.app_state where key = $1", [KEY]))[0].version);
async function patchAls(drole, wert) {
  const v = await version();
  return als(drole, async () => {
    const r = await q("update public.app_state set value = $2, version = $3 + 1 where key = $1 and version = $3 returning version", [KEY, JSON.stringify(wert), v]);
    if (!r.length) { const e = new Error("0 Zeilen (RLS)"); e.code = "0ROWS"; throw e; }
    return r;
  });
}
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'projekte:nachtrag_motiv_server_1203') || excluded.value`,
[JSON.stringify(an ? { "projekte:nachtrag_motiv_server_1203": "an" } : {})]);

const nt = (id, status, verlauf = [], x = {}) => ({ id, projektId: "P-M11", nr: id, ref: "lv:los_x", typ: "budget", betreff: `Test ${id} (erfunden)`, betrag: 100, status, verlauf, ...x });
const schritt = (von, nach, notiz = "") => ({ von, nach, akteur: "Test (erfunden)", notiz, ts: "2026-12-03T10:00:00Z" });
const weiter = (n, nach, notiz) => ({ ...n, status: nach, verlauf: [...n.verlauf, schritt(n.status, nach, notiz)] });

beforeAll(async () => { db = await r32Base(OHNE ? { ohne: [MIG] } : undefined); }, 300000);
afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => { await schalter(false); });

const START = () => [nt("a", "eingereicht", [schritt("pruefung", "eingereicht")]), nt("b", "erfasst"), nt("c", "genehmigt", [schritt("eingereicht", "genehmigt", "ok")]),
  nt("alt", "abgelehnt", [schritt("eingereicht", "abgelehnt")])];   // « alt » : décidé AVANT la garde, sans motif — jamais rejugé

describe("20261203004200 — clé AN : le motif d'un refus / d'un storno est exigé au serveur", () => {
  for (const [name, id, nach] of [["eingereicht → abgelehnt", "a", "abgelehnt"], ["erfasst → storniert", "b", "storniert"], ["genehmigt → storniert", "c", "storniert"]]) {
    it(`${name} SANS notiz (ou espaces) → 23514, la valeur ne bouge pas ; AVEC notiz → passe`, async () => {
      await setzen(db, KEY, START()); await schalter(true);
      for (const notiz of ["", "   "]) {
        const neu = START().map((n) => (n.id === id ? weiter(n, nach, notiz) : n));
        const r = await fehler(patchAls("chefin", neu));
        expect(r, "le serveur a laissé passer sans motif").not.toBeNull();
        expect(r.code, r.message).toBe("23514");
        expect(r.message).toMatch(nach === "storniert" ? /Eine Stornierung braucht ihren Grund/ : /Eine Ablehnung braucht ihren Grund/);
        expect((await lesen(db, KEY)).value).toEqual(START());
      }
      const mit = START().map((n) => (n.id === id ? weiter(n, nach, "Kunde lehnt ab (erfunden)") : n));
      expect(await fehler(patchAls("chefin", mit))).toBeNull();
      expect((await lesen(db, KEY)).value.find((n) => n.id === id).status).toBe(nach);
    });
  }
  it("un Nachtrag qui NAÎT abgelehnt sans motif → 23514", async () => {
    await setzen(db, KEY, START()); await schalter(true);
    const r = await fehler(patchAls("chefin", [...START(), nt("neu", "abgelehnt")]));
    expect(r && r.code).toBe("23514");
  });
  it("autres écritures intactes : un ancien abgelehnt sans motif n'est jamais rejugé ; Betreff modifié, statut inchangé → passe", async () => {
    await setzen(db, KEY, START()); await schalter(true);
    const neu = START().map((n) => (n.id === "alt" ? { ...n, archiviert: true } : n.id === "b" ? { ...n, betreff: "geändert (erfunden)" } : n));
    expect(await fehler(patchAls("chefin", neu))).toBeNull();
    const pruef = START().map((n) => (n.id === "b" ? weiter(n, "pruefung", "") : n));   // un pas sans motif hors abgelehnt/storniert
    await setzen(db, KEY, START());
    expect(await fehler(patchAls("chefin", pruef))).toBeNull();
  });
  it("le service (sans claims) n'est pas jugé", async () => {
    await schalter(true);
    await setzen(db, KEY, [...START(), nt("srv", "storniert", [schritt("erfasst", "storniert")])]);
    expect((await lesen(db, KEY)).value.some((n) => n.id === "srv")).toBe(true);
  });
});

describe("20261203004200 — clé AUS : rien ne change", () => {
  it("eingereicht → abgelehnt sans motif passe (comportement d'aujourd'hui)", async () => {
    await setzen(db, KEY, START());
    expect(await fehler(patchAls("chefin", START().map((n) => (n.id === "a" ? weiter(n, "abgelehnt", "") : n))))).toBeNull();
  });
  it("clé à une autre valeur que « an » : AUS", async () => {
    await setzen(db, KEY, START());
    await q(`update public.app_config set value = value || '{"projekte:nachtrag_motiv_server_1203":"aus"}'::jsonb where key = 'read_from'`);
    expect(await fehler(patchAls("chefin", START().map((n) => (n.id === "b" ? weiter(n, "storniert", "") : n))))).toBeNull();
  });
});

describe.skipIf(OHNE)("20261203004200 — inverse", () => {
  const INV = readFileSync(new URL("../../../../supabase/rollback/20261203004200_nachtrag_motiv_server_inverse.sql", import.meta.url), "utf8");
  it("refuse 55000 tant que la clé est « an » ; AUS : retire la garde et ses fonctions", async () => {
    await schalter(true);
    const r = await fehler(db.exec(INV));
    expect(r && r.code).toBe("55000");
    expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_18f_nachtrag_motiv_server'"))[0].n).toBe(1);
    await schalter(false);
    await db.exec(INV);
    expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_18f_nachtrag_motiv_server'"))[0].n).toBe(0);
    expect((await q("select to_regprocedure('public.app_state_nachtrag_motiv_server()') is null as weg"))[0].weg).toBe(true);
  });
});
