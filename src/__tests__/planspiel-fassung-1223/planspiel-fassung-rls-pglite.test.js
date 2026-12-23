// ============================================================
//  PLANSPIEL-FASSUNG 1223 — 20261223005900 : la table public.planspiel_fassung, serveur.
//  Monde PGlite : toutes les migrations + seed (droits du code : sonder.vollzugriff à Administrator et Geschäftsführung).
//   ① le monde : la table naît vide, classée « system » ; le droit de lecture est celui de la Leitung, aucun droit neuf ;
//   ② le propriétaire dépose les trois blocs d'une version (comme à la pose) ; les contraintes refusent un bloc étranger ;
//   ③ la Leitung (Geschäftsführung, Administrator) lit les trois blocs de SA version demandée ;
//   ④ tout autre compte (Einsatzleitung, Lohn, Mitarbeiter, session sans compte) : zéro ligne ; anon : refusé ;
//   ⑤ personne n'écrit par l'API : même avec les droits de table que Supabase pose par défaut, la RLS seule refuse
//      (aucune politique d'écriture) — la Leitung comprise ; rien n'a bougé ;
//   ⑥ le fichier : rejoué ×2 sans erreur ; ses propres droits (REVOKE) ferment en plus la table en écriture (42501) ;
//      aucun DELETE, aucune fonction, une seule politique, de lecture.
//  Hors suite par défaut (liste PGlite n°48) : se joue à la demande. Aucune donnée réelle : les blocs sont des lettres.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const DATEI = "20261223005900_planspiel_fassung_1223.sql";
const K = { GF: "00000000-0000-4000-8000-00000000f1a1", MASTER: "00000000-0000-4000-8000-00000000f1a2", EL: "00000000-0000-4000-8000-00000000f1a3",
  LOHN: "00000000-0000-4000-8000-00000000f1a4", MA: "00000000-0000-4000-8000-00000000f1a5" };
const CODE = "ca316418", ANDERE = "0000beef";

async function welt() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [id, role, drole] of [[K.GF, "dispo", "chefin"], [K.MASTER, "dispo", "master"], [K.EL, "dispo", "einsatzleiter"], [K.LOHN, "dispo", "lohn"], [K.MA, "mitarbeiter", "mitarbeiter"]]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${drole}@psf.test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)", [id, `${drole}@psf.test`, role, drole]);
  }
  return db;
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return `${e.code || ""} ${e.message || e}`; } };
async function als(db, konto, fn, rolle = "authenticated") {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(konto ? { sub: konto, role: rolle } : { role: rolle })]);
  await db.exec(`set role ${rolle}`);
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const lesen = (db, code = CODE) => db.query("select teil, inhalt from public.planspiel_fassung where fassung = $1 order by teil", [code]);
const alles = async (db) => (await db.query("select fassung, teil, inhalt from public.planspiel_fassung order by 1, 2")).rows;

describe("PLANSPIEL-FASSUNG 1223 · public.planspiel_fassung (PGlite, toutes les migrations)", () => {
  let db;
  beforeAll(async () => { db = await welt(); }, 900000);

  it("① le monde : table vide, classée « system », RLS active, une politique de lecture, le droit de la Leitung", async () => {
    expect((await db.query("select count(*)::int n from public.planspiel_fassung")).rows[0].n).toBe(0);
    expect((await db.query("select klasse from public.tabellen_klassen where tabelle = 'planspiel_fassung'")).rows).toEqual([{ klasse: "system" }]);
    expect((await db.query("select relrowsecurity r from pg_class where oid = 'public.planspiel_fassung'::regclass")).rows[0].r).toBe(true);
    const pol = (await db.query("select policyname, cmd, roles::text as roles from pg_policies where schemaname = 'public' and tablename = 'planspiel_fassung'")).rows;
    expect(pol).toEqual([{ policyname: "planspiel_fassung_lesen", cmd: "SELECT", roles: "{authenticated}" }]);
    const rp = (await db.query("select rolle::text as r from public.role_permissions where permission = 'sonder.vollzugriff' order by 1")).rows.map((x) => x.r);
    expect(rp).toEqual(["administrator", "geschaeftsfuehrung"]);
    expect((await db.query("select count(*)::int n from public.rechte_katalog where recht ilike '%planspiel_fassung%'")).rows[0].n).toBe(0);
  });

  it("② le propriétaire dépose les blocs ; les contraintes refusent ce qui n'est pas un bloc", async () => {
    for (const [f, t, i] of [[CODE, "d1", "AAA"], [CODE, "d2", "BBB"], [CODE, "d3", "CCC"], [ANDERE, "d1", "XXX"], [ANDERE, "d2", "YYY"], [ANDERE, "d3", "ZZZ"]]) {
      await db.query("insert into public.planspiel_fassung (fassung, teil, inhalt) values ($1, $2, $3)", [f, t, i]);
    }
    expect(await fehler(db.query("insert into public.planspiel_fassung (fassung, teil, inhalt) values ($1, 'd4', 'X')", [CODE]))).toMatch(/^23514/);
    expect(await fehler(db.query("insert into public.planspiel_fassung (fassung, teil, inhalt) values ('../x', 'd1', 'X')"))).toMatch(/^23514/);
    expect(await fehler(db.query("insert into public.planspiel_fassung (fassung, teil, inhalt) values ('abc', 'd1', 'X')"))).toMatch(/^23514/);
    expect(await fehler(db.query("insert into public.planspiel_fassung (fassung, teil, inhalt) values ($1, 'd1', '')", ["neu12345"]))).toMatch(/^23514/);
    expect(await fehler(db.query("insert into public.planspiel_fassung (fassung, teil, inhalt) values ($1, 'd1', 'DOUBLE')", [CODE]))).toMatch(/^23505/);
    expect(await alles(db)).toHaveLength(6);
  });

  it("③ la Leitung lit les trois blocs de la version demandée, et eux seuls", async () => {
    for (const k of [K.GF, K.MASTER]) {
      expect((await als(db, k, () => lesen(db))).rows).toEqual([{ teil: "d1", inhalt: "AAA" }, { teil: "d2", inhalt: "BBB" }, { teil: "d3", inhalt: "CCC" }]);
      expect((await als(db, k, () => lesen(db, ANDERE))).rows.map((z) => z.inhalt)).toEqual(["XXX", "YYY", "ZZZ"]);
      expect((await als(db, k, () => lesen(db, "nichtda1"))).rows).toEqual([]);
    }
  });

  it("④ tout autre compte : zéro ligne ; session sans compte : zéro ligne ; anon : refusé", async () => {
    for (const k of [K.EL, K.LOHN, K.MA, null, "00000000-0000-4000-8000-0000000000ff"]) {
      expect((await als(db, k, () => lesen(db))).rows, String(k)).toEqual([]);
      expect((await als(db, k, () => db.query("select count(*)::int n from public.planspiel_fassung"))).rows[0].n, String(k)).toBe(0);
    }
    expect(await als(db, null, () => fehler(lesen(db)), "anon")).toMatch(/^42501/);
  });

  it("⑤ personne n'écrit par l'API, la Leitung comprise : la RLS seule refuse, rien n'a bougé", async () => {
    const vorher = await alles(db);
    for (const k of [K.GF, K.MASTER, K.EL, K.MA]) {
      expect(await als(db, k, () => fehler(db.query("insert into public.planspiel_fassung (fassung, teil, inhalt) values ('neu12345', 'd1', 'X')"))), k).toMatch(/^42501/);
      expect((await als(db, k, () => db.query("update public.planspiel_fassung set inhalt = 'GEAENDERT' where fassung = $1", [CODE]))).affectedRows, k).toBe(0);
      expect((await als(db, k, () => db.query("delete from public.planspiel_fassung where fassung = $1", [CODE]))).affectedRows, k).toBe(0);
    }
    expect(await alles(db)).toEqual(vorher);
  });

  it("⑥ le fichier rejoué ×2 : aucune erreur, les blocs restent ; ses REVOKE ferment la table en écriture (42501)", async () => {
    const vorher = await alles(db);
    await spielen(db, DATEI); await spielen(db, DATEI);
    expect(await alles(db)).toEqual(vorher);
    expect((await db.query("select count(*)::int n from pg_policies where schemaname = 'public' and tablename = 'planspiel_fassung'")).rows[0].n).toBe(1);
    expect((await db.query("select count(*)::int n from public.tabellen_klassen where tabelle = 'planspiel_fassung'")).rows[0].n).toBe(1);
    for (const k of [K.GF, K.EL]) {
      expect(await als(db, k, () => fehler(db.query("insert into public.planspiel_fassung (fassung, teil, inhalt) values ('neu12345', 'd1', 'X')"))), k).toMatch(/^42501/);
      expect(await als(db, k, () => fehler(db.query("update public.planspiel_fassung set inhalt = 'X' where fassung = $1", [CODE]))), k).toMatch(/^42501/);
      expect(await als(db, k, () => fehler(db.query("delete from public.planspiel_fassung where fassung = $1", [CODE]))), k).toMatch(/^42501/);
    }
    expect((await als(db, K.GF, () => lesen(db))).rows).toHaveLength(3);
    expect((await als(db, K.EL, () => lesen(db))).rows).toEqual([]);
    expect(await als(db, null, () => fehler(lesen(db)), "anon")).toMatch(/^42501/);
    expect(await alles(db)).toEqual(vorher);
  });

  it("⑥ le texte du fichier : aucun DELETE ni TRUNCATE, aucune fonction, une politique de lecture, REVOKE public/anon/authenticated", () => {
    const sql = fs.readFileSync(path.join(MIG, DATEI), "utf8").split("\n").filter((z) => !z.trim().startsWith("--")).join("\n").toLowerCase();
    expect(sql).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+table\b/);
    expect(sql).not.toMatch(/\bcreate\s+(or\s+replace\s+)?function\b|\bsecurity\s+definer\b/);
    expect(sql.match(/\bcreate\s+policy\b/g)).toHaveLength(1);
    expect(sql).toMatch(/create policy planspiel_fassung_lesen on public\.planspiel_fassung for select to authenticated\s+using \(\(select public\.hat_recht\('sonder\.vollzugriff'\)\)\);/);
    expect(sql).toContain("alter table public.planspiel_fassung enable row level security;");
    expect(sql).toContain("revoke all on table public.planspiel_fassung from public, anon, authenticated;");
    expect(sql).toContain("grant select on table public.planspiel_fassung to authenticated;");
    expect(sql).not.toMatch(/grant\s+(insert|update|delete|all)/);
    expect(sql).not.toMatch(/app_config|read_from/);
  });
});
