// ============================================================
//  M2.a2-sql (13.11.2026) — MINEURE FAUTE-A2-sql-06 : rechnung_zeitraum_zuordnen ne rattache
//  que les Baustellen du client de la Rechnung ; rechnung_zuordnen ne double plus une paire.
//  Migration 20261113432860_a2m_rechnung_zuordnen.sql. Code mort aujourd'hui (service_role seul,
//  ext05) : le banc appelle en superutilisateur, au nom d'un compte qui a ln.bearbeiten.
//  ① deux clients dans la période : seule la Baustelle du client est rattachée ;
//  ② Rechnung sans client : 22023 ; ③ deux appels sans request_id : une seule ligne ;
//  ④ toujours fermées à anon et authenticated (ext05 inchangé) ; ⑤ rejouable.
//  DONNÉES INVENTÉES, PGlite locale. Rouge sans la migration : M_ROT=1.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, code, KONTEN } from "../droits-fuites/_basis.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

export const MIG = "20261113432860_a2m_rechnung_zuordnen.sql";
const ROT = process.env.M_ROT === "1";
let db;
const eins = async (sql, p) => (await db.query(sql, p)).rows[0];
const claims = (sub) => db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
const bs = async (name, kunde) => (await eins("insert into public.baustellen (name, kunde) values ($1, $2) returning id", [name, kunde])).id;
const schicht = (b, datum) => db.query("insert into public.schichten (baustelle_id, datum) values ($1, $2)", [b, datum]);
const rechnung = async (nr, kunde) => (await eins("insert into public.rechnungen (nummer, kunde, betrag) values ($1, $2, 1000) returning id", [nr, kunde])).id;

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MIG);
  db = await basisAufbauen({ ohne: ROT ? [MIG] : [] });
  if (!ROT) await spielen(db, MIG);   // ⑤ rejouable
  // un compte qui a ln.bearbeiten (lu dans la matrice de prod du banc, pas supposé)
  let sub = null;
  for (const k of Object.values(KONTEN)) {
    await claims(k.sub);
    if ((await eins("select public.authorize('ln.bearbeiten') ok")).ok) { sub = k.sub; break; }
  }
  expect(sub, "un compte avec ln.bearbeiten").not.toBeNull();
  await claims(sub);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("06 — Rechnungen et Baustellen", () => {
  it("① seule la Baustelle du client de la Rechnung est rattachée", async () => {
    const a = await bs("BS-A2M-06a erfunden", "Kunde Alpha");
    const b = await bs("BS-A2M-06b erfunden", "Kunde Beta");
    await schicht(a, "2026-10-05"); await schicht(b, "2026-10-06");
    const r = await rechnung("RE-A2M-06-1", "Kunde Alpha");
    await db.query("select public.rechnung_zeitraum_zuordnen($1, '2026-10-01', '2026-10-31')", [r]);
    const z = (await db.query("select baustelle_id from public.rechnung_zuordnungen where rechnung_id = $1", [r])).rows.map((x) => x.baustelle_id);
    expect(z).toEqual([a]);
  });
  it("② Rechnung sans client : 22023", async () => {
    const r = await rechnung("RE-A2M-06-2", null);
    expect(await code(db.query("select public.rechnung_zeitraum_zuordnen($1, '2026-10-01', '2026-10-31')", [r]))).toBe("22023");
  });
  it("③ deux appels sans request_id : une seule ligne", async () => {
    const a = await bs("BS-A2M-06c erfunden", "Kunde Gamma");
    const r = await rechnung("RE-A2M-06-3", "Kunde Gamma");
    await db.query("select public.rechnung_zuordnen($1, $2)", [r, a]);
    await db.query("select public.rechnung_zuordnen($1, $2)", [r, a]);
    expect((await eins("select count(*)::int n from public.rechnung_zuordnungen where rechnung_id = $1 and typ = 'manuell'", [r])).n).toBe(1);   // (un « auto_vorschlag » vient d'ailleurs, inchangé)
  });
  it("④ fermées à anon et authenticated (ext05 inchangé)", async () => {
    const g = (await db.query(`select p.proname n, has_function_privilege('anon', p.oid, 'execute') an, has_function_privilege('authenticated', p.oid, 'execute') au
      from pg_proc p where p.proname in ('rechnung_zeitraum_zuordnen', 'rechnung_zuordnen') order by 1`)).rows;
    expect(g).toEqual([{ n: "rechnung_zeitraum_zuordnen", an: false, au: false }, { n: "rechnung_zuordnen", an: false, au: false }]);
  });
});
