// ============================================================
//  10.11.2026 · KOMM-12 — 20261110110000 : les anniversaires du jour dans « Alle Mitarbeiter » (team_alle_geburtstage_heute,
//  team_geburtstag_ist), sous un vrai Postgres (PGlite), monde team-t2k. Tout est INVENTÉ.
//  ① membre (Dispo, Mitarbeiter) : l'anniversaire du jour (Berlin) et lui seul ; nom affiché (team_anzeigename d'abord) ;
//     ni date, ni âge, ni adresse dans la réponse ;
//  ② non-membre, compte inactif, Testkonto → [] ; anon → aucun droit (42501) ;
//  ③ la règle : mois/jour de l'ISO, 29.02 fêté le 28.02 hors année bissextile, rien le 01.03 ; service_role seulement ;
//  ④ la migration : additive, lecture seule (aucune table, aucune écriture), rien pour anon. Rouge sans 110000 (A_ROT=1).
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const GEB = "20261110110000_komm12_alle_geburtstage.sql";
const ROT = process.env.A_ROT === "1";
let db, heute;
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const heuteListe = (wer) => r1(wer, "select public.team_alle_geburtstage_heute() r");
const ist = async (geb, tag) => (await db.query("select public.team_geburtstag_ist($1, $2::date) r", [geb, tag])).rows[0].r;

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(GEB);
  db = await weltAufbauen({ ohne: ROT ? [GEB] : [] });
  heute = (await db.query("select to_char((now() at time zone 'Europe/Berlin')::date, 'YYYY-MM-DD') d")).rows[0].d;
  const [j, m, t] = heute.split("-");
  const morgen = (await db.query("select to_char((now() at time zone 'Europe/Berlin')::date + 1, 'YYYY-MM-DD') d")).rows[0].d;
  const sd = { mitarbeiter: [
    { id: "anna-a", name: "Anna  Arndt", geburtstag: `${+j - 30}-${m}-${t}`, notfallTel: "0170 000" },
    { id: "ben-b", name: "Ben Bauer", geburtstag: `${+j - 25}-${morgen.slice(5)}` },
    { id: "dan-d", name: "Dan Dorn", geburtstag: "" },
    { id: "eli-e", name: "Eli Ernst", geburtstag: `1990-${m}-${t}` },
  ] };
  await db.query("insert into public.app_state (key, value) values ('app:stammdaten', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(sd)]);
  // le nom affiché d'Anna (team_anzeigename, posé comme le ferait team_name_setzen) passe avant celui de la fiche
  await db.query("insert into public.team_anzeigename (profil, name, von) values ($1, 'Anna Maria Arndt', $1)", [KONTEN.anna.sub]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① membre : les anniversaires du jour, le nom seul", () => {
  it("Tom (Dispo) et Anna (Mitarbeiter) voient Anna et Eli — pas Ben (demain), pas Dan (sans date)", async () => {
    for (const wer of ["tom", "anna", "ben"]) {
      const r = await heuteListe(wer);
      expect(r).toEqual([
        { ma: "anna-a", name: "Anna Maria Arndt", vorname: "Anna" },
        { ma: "eli-e", name: "Eli Ernst", vorname: "Eli" },
      ]);
    }
  });
  it("ni date de naissance, ni âge, ni téléphone dans la réponse", async () => {
    const t = JSON.stringify(await heuteListe("tom"));
    expect(t).not.toMatch(/\d{4}-\d{2}-\d{2}|geburtstag|alter|0170|notfall/i);
  });
});

describe("② gardes", () => {
  it("compte inactif, Testkonto → [] ; anon → 42501", async () => {
    expect(await heuteListe("cem")).toEqual([]);
    expect(await heuteListe("alt")).toEqual([]);
    expect(await heuteListe("probe")).toEqual([]);
    expect(await heuteListe(null)).toBe("42501");
  });
  it("la règle n'est pas ouverte aux comptes (service_role seulement)", async () => {
    expect(await r1("tom", "select public.team_geburtstag_ist('1990-01-01', current_date) r")).toBe("42501");
    expect(await r1(null, "select public.team_geburtstag_ist('1990-01-01', current_date) r")).toBe("42501");
  });
  it("sans fiche lisible → []", async () => {
    await db.query("update public.app_state set value = 'kein json' where key = 'app:stammdaten'");
    expect(await heuteListe("tom")).toEqual([]);
  });
});

describe("③ la règle du jour (geburtstag.js)", () => {
  it("mois et jour de l'ISO ; 29.02 → 28.02 hors bissextile, 29.02 les années bissextiles, jamais le 01.03", async () => {
    expect(await ist("1988-11-10", "2026-11-10")).toBe(true);
    expect(await ist("1988-11-10", "2026-11-11")).toBe(false);
    expect(await ist("1988-02-29", "2026-02-28")).toBe(true);
    expect(await ist("1988-02-29", "2026-03-01")).toBe(false);
    expect(await ist("1988-02-29", "2028-02-28")).toBe(false);
    expect(await ist("1988-02-29", "2028-02-29")).toBe(true);
    expect(await ist("1988-02-29", "2100-02-28")).toBe(true);
    expect(await ist("", "2026-11-10")).toBe(false);
    expect(await ist("10.11.1988", "2026-11-10")).toBe(false);
  });
});

describe("④ la migration", () => {
  it("additive et en lecture seule : aucune table, aucune écriture, rien pour anon ; Berlin, pas current_date", () => {
    const roh = readFileSync(new URL("../../../supabase/migrations/" + GEB, import.meta.url), "utf8");
    const sql = roh.replace(/--[^\n]*/g, "").replace(/'(?:[^']|'')*'/g, "''");
    expect(sql).not.toMatch(/\bdelete\b|\bdrop\b|\btruncate\b|\binsert\b|\bupdate\b|create\s+table|alter\s+table/i);
    expect(sql).not.toMatch(/grant[^;]*to[^;]*\banon\b/);
    expect(sql).not.toMatch(/current_date/);
    expect(roh).toContain("(now() at time zone 'Europe/Berlin')::date");
    expect(roh).toMatch(/revoke all on function public\.team_alle_geburtstage_heute\(\) from public, anon;/);
    expect(roh).toMatch(/revoke all on function public\.team_geburtstag_ist\(text, date\) from public, anon, authenticated;/);
  });
});
