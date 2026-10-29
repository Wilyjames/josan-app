// ============================================================
//  K3-DUPLIKATE · 29.10.2026 — scripts/prod/duplikate-suche.mjs AUF PGlite
//  (alle Migrationen). Koordinator #36 6498374477, Teil C.
//
//  ① saubere Welt (nur verschiedene Schlüssel) : alle Zähler 0.
//  ② Welt mit Duplikaten : jede Domäne findet ihre Gruppe, mit den ids,
//     älteste zuerst ; gelöschte Zeilen zählen nicht.
//  ③ nichts geschrieben : Zeilenzahl und md5 der gelesenen Tabellen vorher =
//     nachher, und die Abfragen laufen in einer read-only-Transaktion durch.
//  ④ Ausgabe : keine Namen, keine Schlüssel, keine Werte.
//  ⑤ CLI : Exit 2 (keine Ref, fremde Ref, Produktion ohne --nur-lesen-prod),
//     Exit 1 (kein Zugang) — ohne Netz (fetch ist im Kind eine Falle).
//
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { DOMAENEN, suche, zeilen, zugangPruefen, PRODUKTION, STAGING } from "../../../scripts/prod/duplikate-suche.mjs";

const TABELLEN = ["mitarbeiter", "fahrzeuge", "baustellen", "ansprechpartner", "lohn_abrechnungen", "checkins"];
const SKRIPT = "scripts/prod/duplikate-suche.mjs";
let db;
const lesen = async (sql) => (await db.query(sql)).rows;
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const t0 = Date.parse("2026-10-01T08:00:00Z");
const zeit = (n) => new Date(t0 + n * 60000).toISOString();

async function ma(n, { name, personalnr = null, email = null, geloescht = false }) {
  await db.query(`insert into public.mitarbeiter (id, name, personalnr, email, created_at, deleted_at) values ($1, $2, $3, $4, $5, $6)`,
    [uid(n), name, personalnr, email, zeit(n), geloescht ? zeit(999) : null]);
}
async function bs(n, { name, auftrag = null }) {
  await db.query(`insert into public.baustellen (id, name, auftrag_nr, created_at) values ($1, $2, $3, $4)`, [uid(n), name, auftrag, zeit(n)]);
}
async function fz(n, kz) { await db.query(`insert into public.fahrzeuge (id, kennzeichen, created_at) values ($1, $2, $3)`, [uid(n), kz, zeit(n)]); }
async function ap(n, baustelle, name) { await db.query(`insert into public.ansprechpartner (id, baustelle_id, name, created_at) values ($1, $2, $3, $4)`, [uid(n), uid(baustelle), name, zeit(n)]); }
async function lohn(n, mitarbeiter, monat) { await db.query(`insert into public.lohn_abrechnungen (id, mitarbeiter_ref, mitarbeiter_id, monat, created_at) values ($1, $2, $3, $4, $5)`, [uid(n), uid(mitarbeiter), uid(mitarbeiter), monat, zeit(n)]); }
async function stempel() {
  const out = {};
  for (const t of TABELLEN) out[t] = (await db.query(`select count(*)::int n, coalesce(md5(string_agg(x::text, '|' order by x::text)), '') h from public.${t} x`)).rows[0];
  return out;
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const t of TABELLEN) await db.exec(`delete from public.${t}`);
}, 300_000);
afterAll(async () => { await db?.close(); });

describe("K3-DUPLIKATE · duplikate-suche auf PGlite", () => {
  it("① saubere Welt : alle Zähler 0", async () => {
    await ma(1, { name: "Erfundene Eins", personalnr: "P-1", email: "eins@example.invalid" });
    await ma(2, { name: "Erfundene Zwei", personalnr: "P-2", email: "zwei@example.invalid" });
    await bs(10, { name: "Erfundene Baustelle A", auftrag: "A-1" });
    await bs(11, { name: "Erfundene Baustelle B", auftrag: "A-2" });
    await fz(20, "XX-AB 101"); await fz(21, "XX-AB 102");
    await ap(30, 10, "Erfundener Kontakt"); await ap(31, 11, "Erfundener Kontakt");
    await lohn(40, 1, "2026-09"); await lohn(41, 1, "2026-10");
    const erg = await suche(lesen);
    expect(erg.summe).toEqual({ domaenen: Object.keys(DOMAENEN).length, gruppen: 0, ueberzaehlig: 0 });
  });

  it("② Duplikate je Domäne gefunden, ids älteste zuerst, Gelöschte zählen nicht", async () => {
    await ma(3, { name: "  erfundene   EINS ", personalnr: " p-1", email: "EINS@example.invalid " });
    await ma(4, { name: "Erfundene Zwei", personalnr: "P-2", email: "zwei@example.invalid", geloescht: true });
    await bs(12, { name: "erfundene baustelle a", auftrag: "B-9" });
    await bs(13, { name: "Erfundene Baustelle C", auftrag: " a-2" });
    await fz(22, "xx ab-101");
    await ap(32, 10, "ERFUNDENER kontakt ");
    await lohn(42, 1, "2026-10");
    const vorher = await stempel();
    const erg = await suche(lesen);
    const g = (d) => erg.befunde[d];
    expect(g("mitarbeiter_personalnr")).toEqual([{ n: 2, ids: [uid(1), uid(3)] }]);
    expect(g("mitarbeiter_email")).toEqual([{ n: 2, ids: [uid(1), uid(3)] }]);
    expect(g("mitarbeiter_name")).toEqual([{ n: 2, ids: [uid(1), uid(3)] }]);
    expect(g("baustellen_name")).toEqual([{ n: 2, ids: [uid(10), uid(12)] }]);
    expect(g("baustellen_auftrag_nr")).toEqual([{ n: 2, ids: [uid(11), uid(13)] }]);
    expect(g("fahrzeuge_kennzeichen")).toEqual([{ n: 2, ids: [uid(20), uid(22)] }]);
    expect(g("ansprechpartner_je_baustelle")).toEqual([{ n: 2, ids: [uid(30), uid(32)] }]);
    expect(g("lohn_abrechnung_je_monat")).toEqual([{ n: 2, ids: [uid(41), uid(42)] }]);
    expect(g("checkins_gleicher_zeitpunkt")).toEqual([]);
    expect(erg.summe).toEqual({ domaenen: 9, gruppen: 8, ueberzaehlig: 8 });
    // ③ nichts geschrieben — auch nicht in einer read-only-Transaktion abgelehnt
    expect(await stempel()).toEqual(vorher);
    await db.exec("begin transaction read only");
    try { await suche(lesen); } finally { await db.exec("rollback"); }
    expect(await stempel()).toEqual(vorher);
    // ④ Ausgabe ohne Namen, Schlüssel, Werte
    const aus = zeilen(erg).join("\n");
    for (const verboten of ["rfunden", "example", "P-1", "p-1", "XX", "2026-", "A-2", "B-9"]) expect(aus).not.toContain(verboten);
    expect(aus).toContain(`ids=${uid(1)},${uid(3)}`);
    expect(aus).toMatch(/SUMME domaenen=9 gruppen=8 ueberzaehlig=8$/);
  });

  it("⑤ CLI : Exit 2 / Exit 1 vor jedem Netzaufruf", () => {
    const falle = "data:text/javascript,globalThis.fetch=()=>{console.error('NETZ');process.exit(9)}";
    const lauf = (args, env = {}) => spawnSync(process.execPath, ["--import", falle, SKRIPT, ...args],
      { encoding: "utf8", env: { PATH: process.env.PATH, ...env } });
    expect(lauf([]).status).toBe(2);
    expect(lauf(["--ref", "fremdref"], { SUPABASE_ACCESS_TOKEN: "x" }).status).toBe(2);
    const prod = lauf(["--ref", PRODUKTION], { SUPABASE_ACCESS_TOKEN: "x" });
    expect(prod.status).toBe(2);
    expect(prod.stderr).toContain("--nur-lesen-prod");
    expect(lauf(["--ref", PRODUKTION, "--nur-lesen-prod"]).status).toBe(1);
    expect(lauf(["--ref", STAGING]).status).toBe(1);
    expect(zugangPruefen(["--ref", PRODUKTION, "--nur-lesen-prod"], { SUPABASE_ACCESS_TOKEN: "x" }).ref).toBe(PRODUKTION);
    for (const r of [lauf([]), prod]) expect(r.stderr + r.stdout).not.toContain("NETZ");
  });
});
