// ============================================================
//  R3.4 · 27.10.2026 — 20261029165400 : VORSCHAU, NAME OHNE GROSS/KLEIN,
//  ARCHIV BLEIBT, GLOCKE DER TABELLE.
//   ① `baustelle_loeschen_vorschau` zählt wie der Trockenlauf, schreibt nichts,
//     und gibt eine Verweigerung (zwei gleichnamige Baustellen) als Daten zurück ;
//   ② der Name trifft auch in anderer Schreibweise (Client vergleicht ohne Groß/Klein) ;
//   ③ `dokument_archiv` mit dem Namen des Chantiers bleibt (S77-Archiv) ;
//   ④ Glocken, die die Baustelle per Feld nennen, werden zurückgezogen (nicht
//     gelöscht); andere bleiben offen ;
//   ⑤ die Vorschau ist STABLE und SECURITY INVOKER.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";

const SUB = "00000000-0000-4000-8000-00000000f401";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB, user_role: "administrator", role: "authenticated" })]);
  try { return await fn(); } finally { await db.query("select set_config('request.jwt.claims', '', false)").catch(() => {}); }
}
const schichten = async (id) => (await eins("select count(*)::int c from public.schichten where baustelle_id = $1", [id])).c;
let empf;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  empf = "00000000-0000-4000-8000-0000034c0001";
  await q("insert into auth.users (id, email) values ($1, 'glocke@r34.test')", [empf]);
  await q("insert into public.profiles (id, email, role, aktiv) values ($1, 'glocke@r34.test', 'mitarbeiter', true)", [empf]);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("R3.4 P4 · Server", () => {
  it("① Vorschau zählt, schreibt nichts; Verweigerung kommt als Daten", async () => {
    const b = await eins("insert into public.baustellen (name) values ('( R34 ) Vorschau A') returning id");
    await q("insert into public.schichten (baustelle_id, datum, von, bis) values ($1, '2026-10-20', '07:00', '15:00')", [b.id]);
    const v = await als(() => eins("select public.baustelle_loeschen_vorschau($1) as j", ["( R34 ) Vorschau A"]));
    expect(v.j.simulation).toBe(true);
    expect(v.j.details["id:schichten.baustelle_id"]).toBe(1);
    expect(v.j.gesperrt).toEqual([]);
    expect(await schichten(b.id)).toBe(1);
    await q("insert into public.baustellen (name) values ('( R34 ) Doppelt'), ('( r34 ) doppelt')");
    const d = await als(() => eins("select public.baustelle_loeschen_vorschau($1) as j", ["( R34 ) Doppelt"]));
    expect(d.j.verweigert).toBe(true);
    expect(d.j.grund).toContain("Mehrere Baustellen");
  });

  it("② anderer Schreibweise: die Baustelle wird gefunden und gelöscht", async () => {
    const b = await eins("insert into public.baustellen (name) values ('( R34 ) Groß Klein') returning id");
    await q("insert into public.schichten (baustelle_id, datum, von, bis) values ($1, '2026-10-21', '07:00', '15:00')", [b.id]);
    const r = await als(() => eins("select public.baustelle_tabellen_loeschen($1, null, false) as j", ["( r34 ) GROß KLEIN"]));
    expect(r.j.baustelle_id).toBe(b.id);
    expect(await schichten(b.id)).toBe(0);
  });

  it("③ das Archiv der Dokumente bleibt", async () => {
    await eins("insert into public.baustellen (name) values ('( R34 ) Archiv') returning id");
    const cols = (await q(`select column_name, is_nullable, column_default from information_schema.columns
      where table_schema='public' and table_name='dokument_archiv'`));
    const pflicht = cols.filter((c) => c.is_nullable === "NO" && c.column_default == null).map((c) => c.column_name);
    const werte = Object.fromEntries(pflicht.map((c) => [c, c === "id" ? "r34-archiv-1" : "R34"]));
    werte.entfallene_baustelle = "( R34 ) Archiv";
    werte.quell_key = "05.10-11.10.26|1";
    const spalten = Object.keys(werte);
    await q(`insert into public.dokument_archiv (${spalten.join(",")}) values (${spalten.map((_, i) => "$" + (i + 1)).join(",")})`, Object.values(werte));
    const vor = (await eins("select count(*)::int c from public.dokument_archiv where entfallene_baustelle = '( R34 ) Archiv'")).c;
    await als(() => q("select public.baustelle_tabellen_loeschen($1, null, false)", ["( R34 ) Archiv"]));
    expect(vor).toBe(1);
    expect((await eins("select count(*)::int c from public.dokument_archiv where entfallene_baustelle = '( R34 ) Archiv'")).c).toBe(1);
  });

  it("④ Glocken der Tabelle: per Feld genannt → zurückgezogen; andere bleiben", async () => {
    await eins("insert into public.baustellen (name) values ('( R34 ) Glocke') returning id");
    const neu = (ziel, daten, titel) => eins(`insert into public.notifications (empfaenger_id, typ, titel, text, ziel, daten)
      values ($1, 'info', $2, 'x', $3::jsonb, $4::jsonb) returning id`, [empf, titel, JSON.stringify(ziel), JSON.stringify(daten)]);
    const a = await neu({ view: "defizit", baustelle: "( R34 ) Glocke" }, {}, "A");
    const b = await neu({ art: "baustelle", id: "( r34 ) glocke" }, {}, "B");
    const c = await neu({ view: "plan" }, { baustelle: "( R34 ) Glocke" }, "C");
    const d = await neu({ view: "plan" }, { baustelle: "( R34 ) Andere" }, "D");
    const t = await als(() => eins("select public.baustelle_tabellen_loeschen($1, null, true) as j", ["( R34 ) Glocke"]));
    expect(t.j.details["glocke:notifications"]).toBe(3);
    await als(() => q("select public.baustelle_tabellen_loeschen($1, null, false)", ["( R34 ) Glocke"]));
    const zu = async (x) => (await eins("select zurueckgezogen_am is not null z from public.notifications where id = $1", [x.id]));
    expect([(await zu(a)).z, (await zu(b)).z, (await zu(c)).z, (await zu(d)).z]).toEqual([true, true, true, false]);
  });

  it("⑤ Vorschau ist STABLE und SECURITY INVOKER", async () => {
    const f = await eins("select provolatile, prosecdef from pg_proc where proname = 'baustelle_loeschen_vorschau'");
    expect(f).toEqual({ provolatile: "s", prosecdef: false });
  });
});
