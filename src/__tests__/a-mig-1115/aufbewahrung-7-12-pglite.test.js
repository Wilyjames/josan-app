// ============================================================
//  HOTFIX 20261113433830 (A.mig, 15.11.2026) · RÉTENTION DE LA BASE : 7 + 12
//  (décision M4 255g 01:53Z, option (a)).
//    ① SQL = JS (aufbewahrung(…, DB_REGEL)) sur 2 ans de jours, pour 6 « aujourd'hui »
//      différents (début, milieu et fin de mois, changement d'année) ;
//    ② on MARQUE : aucune ligne ne disparaît ; une seconde passe ne marque rien ;
//    ③ photos manuelles et filets jamais touchés ;
//    ④ le corps est celui de 432690 à une ligne près ;
//    ⑤ la règle du compartiment R2 (défaut, 30 + 12) n'a pas changé ;
//    ⑥ la migration : ni DELETE, ni DROP, ni TRUNCATE.
//  ⓪ sans 433830 (A_MIG_433830_OHNE=1) : ① rouge (la base garde 30 jours).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { aufbewahrung, DB_REGEL } from "../../../scripts/sicherung/aufbewahrung.mjs";

const DATEI = "20261113433830_sicherung_aufbewahrung_7_12.sql";
const OHNE = process.env.A_MIG_433830_OHNE === "1";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const TAGE = [];
for (let d = Date.parse("2025-01-01T00:00:00Z"); d <= Date.parse("2027-01-31T00:00:00Z"); d += 86400000) TAGE.push(new Date(d).toISOString().slice(0, 10));

async function setzen(bis) {
  // monde jetable du banc : on repart d'une table de photos neuve à chaque cas
  await q("update public.sicherungen set source_key = 'banc-alt|' || id::text where art::text = 'taeglich'");
  const tage = TAGE.filter((t) => t <= bis);
  await q(`insert into public.sicherungen (art, welt, quelle, inhalt, source_key)
    select 'taeglich', 'real', 'cron', '{}'::jsonb, 'taeglich|' || x from unnest($1::text[]) x`, [tage]);
  return tage;
}
const aktiv = async () => (await q("select split_part(source_key,'|',2) t from public.sicherungen where art::text='taeglich' and source_key like 'taeglich|%' and archiviert_am is null order by 1")).map((r) => r.t);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!(OHNE && f === DATEI)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.sicherungen (art, welt, quelle, inhalt, grund) values ('manuell', 'real', 'banc', '{}'::jsonb, 'banc 433830 manuelle')");
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("433830 · la base garde 7 quotidiennes + 12 mensuelles", () => {
  for (const heute of ["2026-11-15", "2026-11-01", "2026-11-30", "2026-12-31", "2027-01-01", "2027-01-07"]) {
    it(`① SQL = JS (DB_REGEL) au ${heute} ; ② rien ne disparaît, 2e passe = 0`, async () => {
      const tage = await setzen(heute);
      const vorher = (await q("select count(*)::int n from public.sicherungen"))[0].n;
      const n = (await q("select public.sicherung_aufbewahrung_markieren($1::date) n", [heute]))[0].n;
      const js = aufbewahrung(tage, heute, DB_REGEL);
      expect(await aktiv()).toEqual(js.behalten);
      expect(n).toBe(js.archivieren.length);
      expect((await q("select count(*)::int n from public.sicherungen"))[0].n).toBe(vorher);
      expect((await q("select public.sicherung_aufbewahrung_markieren($1::date) n", [heute]))[0].n).toBe(0);
      // forme : 7 jours au plus + 12 mois au plus
      expect(js.behalten.length).toBeLessThanOrEqual(7 + 12);
      expect(js.behalten.filter((t) => Date.parse(`${heute}T00:00:00Z`) - Date.parse(`${t}T00:00:00Z`) < 7 * 86400000)).toHaveLength(7);
    }, 120000);
  }

  it("③ les photos manuelles ne sont jamais marquées", async () => {
    const m = await q("select archiviert_am from public.sicherungen where grund = 'banc 433830 manuelle'");
    expect(m).toHaveLength(1);
    expect(m[0].archiviert_am).toBeNull();
    expect((await q("select count(*)::int n from public.sicherungen where art::text = 'manuell' and archiviert_am is not null"))[0].n).toBe(0);
  });

  it("④ le corps est celui de 432690 à une ligne près", () => {
    const fn = (f) => { const s = fs.readFileSync(path.join("supabase/migrations", f), "utf8");
      const i = s.indexOf("create or replace function public.sicherung_aufbewahrung_markieren(");
      return s.slice(i, s.indexOf("end $$;", i) + 7).split("\n"); };
    const alt = fn("20261113432690_t18_sicherung_taeglich_und_aussen.sql"), neu = fn(DATEI);
    expect(neu.length).toBe(alt.length);
    const anders = neu.map((l, i) => [l, alt[i]]).filter(([a, b]) => a !== b);
    expect(anders).toEqual([["    select id from auto where tag > p_tag - 7 and tag <= p_tag   -- 433830 : 7 quotidiennes (était 30)",
      "    select id from auto where tag > p_tag - 30 and tag <= p_tag"]]);
  });

  it("⑤ la règle du compartiment R2 (défaut) reste 30 + 12", () => {
    const r = aufbewahrung(TAGE, "2026-11-12");
    expect(r.behalten.filter((t) => t > "2026-10-13" && t <= "2026-11-12")).toHaveLength(30);
    expect(DB_REGEL).toEqual({ taeglich: 7, monate: 12 });
  });

  it("⑥ la migration : ni DELETE, ni DROP, ni TRUNCATE", () => {
    const sql = fs.readFileSync(path.join("supabase/migrations", DATEI), "utf8")
      .split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(sql).not.toMatch(/\bdelete\s+from\b/i);
    expect(sql).not.toMatch(/\bdrop\s+(table|function|column|trigger|policy|index|view|schema)\b/i);
    expect(sql).not.toMatch(/\btruncate\b/i);
  });
});
