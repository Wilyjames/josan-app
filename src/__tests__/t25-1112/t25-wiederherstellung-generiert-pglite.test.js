// ============================================================================
//  T25 · 431310 (12.11.2026) — une restauration (wiederherstellung_tabellen)
//  rend AUSSI les tables qui portent une colonne générée (deleted_at, 431300).
//  Verdict A.mig …omwq. DONNÉES INVENTÉES.
// ============================================================================
//  ① photo → restauration : CHAQUE table photographiée rentre (tabellen = nombre de tables de la photo).
//  ② datencenter_dokument_overlay retrouve exactement ses lignes (compte et empreinte),
//     sa colonne deleted_at recalculée.
//  ③ les droits de la fonction sont inchangés (authenticated, service_role ; ni anon ni public).
//  ROUGE SANS LE CORRECTIF : T25_OHNE_431310=1 pose 431300 SANS 431310 (le défaut prouvé par A.mig).
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const FIX = "20261112431310_t25_wiederherstellung_spalten_benannt.sql";
const OHNE = process.env.T25_OHNE_431310 === "1";
const ADMIN = "00000000-0000-4000-8000-0000000a2531";
let db, photo, rueck, vorher, nachher, ergebnis;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsAdmin(fn) {   // un administrator (config.write) connecté, comme l'app
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: ADMIN, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await fn();
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); throw e; }
}
const abdruck = () => q(`select count(*)::int n, md5(coalesce(string_agg(dokument_id || '|' || coalesce(name,'') || '|' || geloescht::text || '|' || coalesce(deleted_at::text,'-'), ',' order by dokument_id), '')) h
                           from public.datencenter_dokument_overlay`);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!OHNE || f !== FIX) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'admin@t25.test')", [ADMIN]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'admin@t25.test', 'dispo', 'master')", [ADMIN]);
  await q(`insert into public.datencenter_dokument_overlay (dokument_id, name, kategorie, geloescht) values
           ('t25-a', 'Plan A', 'plan', false), ('t25-b', 'Plan B', null, true), ('t25-c', null, 'foto', false)`);
  vorher = (await abdruck())[0];
  const s = await q("insert into public.sicherungen (art, quelle, grund, inhalt) values ((enum_range(null::public.sicherung_art))[1], 'banc', 't25', '{}'::jsonb) returning id");
  await alsAdmin(() => q("select public.sicherung_tabellen_schreiben($1)", [s[0].id]));
  photo = (await q("select count(*)::int n from public.sicherung_tabellen where sicherung_id = $1", [s[0].id]))[0].n;
  await q("delete from public.datencenter_dokument_overlay where dokument_id = 't25-c'");   // banc : on perd une ligne, la restauration doit la rendre
  rueck = (await alsAdmin(() => q("select public.wiederherstellung_tabellen($1) r", [s[0].id])))[0].r;
  nachher = (await abdruck())[0];
  ergebnis = await q(`select array_to_string(proacl, ' ') acl from pg_proc where proname = 'wiederherstellung_tabellen'`);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("T25 · 431310 · la restauration rend les tables à colonne générée", () => {
  it("① chaque table de la photo rentre", () => { expect(photo).toBeGreaterThan(0); expect(rueck.tabellen).toBe(photo); });
  it("② datencenter_dokument_overlay : mêmes lignes (compte et empreinte), deleted_at recalculée", () => {
    expect(vorher.n).toBe(3);
    expect(nachher).toEqual(vorher);
  });
  it("③ droits inchangés", () => {
    const acl = ergebnis[0].acl;
    expect(acl).toMatch(/authenticated=X/); expect(acl).toMatch(/service_role=X/);
    expect(acl).not.toMatch(/(^|\s)anon=X/); expect(acl).not.toMatch(/(^|\s)=X\//);
  });
});
