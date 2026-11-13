// ============================================================
//  HOTFIX ArbZG GF — RÈGLE DU PROPRIÉTAIRE (13.11 16:59Z) : UNE EXCEPTION
//  COUVRE AU PLUS 4 JOURS DE SUITE PAR PERSONNE (migration 20261113432640, dans arbzg_ausnahme_setzen).
//
//  ① 4 jours de suite = OK ; le 5e (après, ou avant) = 22023 « höchstens 4
//    Tage am Stück » ; rien n'est écrit.
//  ② un trou d'un jour, puis 4 jours = OK.
//  ③ le même jour deux fois n'est pas un jour de plus (passe, pas de refus).
//  ④ boucher un trou qui ferait 2 + 1 + 2 = 5 → refus.
//  ⑤ une autre personne n'entre pas dans la suite ; le droit reste jugé
//    d'abord (42501 sans droit, même au 5e jour).
//  ⑥ le fichier : aucun DELETE, search_path, REVOKE anon, rejoué ×2.
//  Rouge sans le correctif : ① (432610 seule accepte le 5e jour).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const DATEI = "20261113432640_hotfix_arbzg_ausnahme_hoechstens_4_tage.sql";
const A = "00000000-0000-4000-8000-00000000e571";
const B = "00000000-0000-4000-8000-00000000e572";
const GF = "00000000-0000-4000-8000-00000000e5a1";
const EL = "00000000-0000-4000-8000-00000000e5a2";

async function welt({ mitFix = true, zweimal = false } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f !== DATEI) await spielen(db, f);   // sans : 432610 posée, 432640 non
  if (mitFix && zweimal) await spielen(db, DATEI);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name, source_key) values ($1, 'P-4T A', 'ma-4t-a'), ($2, 'P-4T B', 'ma-4t-b')", [A, B]);
  for (const [id, drole] of [[GF, "chefin"], [EL, "einsatzleiter"]]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${drole}@4t.test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, `${drole}@4t.test`, drole]);
  }
  await db.query(`update public.app_config set value = value || '{"planung:arbzg_streng":"an"}' where key = 'read_from'`);
  return db;
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return `${e.code || ""} ${e.message || e}`; } };
async function als(db, konto, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const setzen = (db, ref, datum, konto = GF) => als(db, konto, () => fehler(db.query(
  "select public.arbzg_ausnahme_setzen_ref($1, $2, 'KW47 Main KORIDOR, Anordnung GF', '§ 14 ArbZG')", [ref, datum])));
const tage = async (db, ma) => (await db.query("select count(distinct datum)::int n from public.arbzg_ausnahmen where mitarbeiter_id = $1", [ma])).rows[0].n;

describe("hotfix ArbZG GF — au plus 4 jours de suite", () => {
  let db, ohne;
  beforeAll(async () => { db = await welt({ zweimal: true }); ohne = await welt({ mitFix: false }); }, 240000);

  it("① 4 jours de suite = OK ; le 5e après ou avant = 22023, rien n'est écrit", async () => {
    for (const d of ["2027-03-01", "2027-03-02", "2027-03-03", "2027-03-04"]) expect(await setzen(db, "ma-4t-a", d)).toBe(null);
    expect(await setzen(db, "ma-4t-a", "2027-03-05")).toMatch(/22023.*Eine ArbZG-Ausnahme gilt höchstens 4 Tage am Stück/);
    expect(await setzen(db, "ma-4t-a", "2027-02-28")).toMatch(/22023.*höchstens 4 Tage am Stück/);
    expect(await tage(db, A)).toBe(4);
  });
  it("① sans le correctif : le 5e jour passe (le rouge)", async () => {
    for (const d of ["2027-03-01", "2027-03-02", "2027-03-03", "2027-03-04"]) await setzen(ohne, "ma-4t-a", d);
    expect(await setzen(ohne, "ma-4t-a", "2027-03-05")).toBe(null);
  });
  it("② un trou d'un jour, puis 4 jours = OK", async () => {
    for (const d of ["2027-03-06", "2027-03-07", "2027-03-08", "2027-03-09"]) expect(await setzen(db, "ma-4t-a", d)).toBe(null);
    expect(await tage(db, A)).toBe(8);
  });
  it("③ le même jour deux fois n'est pas un jour de plus", async () => {
    expect(await setzen(db, "ma-4t-a", "2027-03-02")).toBe(null);
    expect(await setzen(db, "ma-4t-a", "2027-03-09")).toBe(null);
    expect(await tage(db, A)).toBe(8);
  });
  it("④ boucher un trou qui ferait 2 + 1 + 2 = 5 → refus", async () => {
    for (const d of ["2027-04-01", "2027-04-02", "2027-04-04", "2027-04-05"]) expect(await setzen(db, "ma-4t-a", d)).toBe(null);
    expect(await setzen(db, "ma-4t-a", "2027-04-03")).toMatch(/höchstens 4 Tage am Stück/);
  });
  it("⑤bis l'appel DIRECT arbzg_ausnahme_setzen(uuid) voit la même règle ; anon toujours 42501", async () => {
    const direkt = (datum, rolle = "authenticated") => (async () => {
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(rolle === "anon" ? { role: "anon" } : { sub: GF, role: rolle })]);
      await db.exec(`set role ${rolle}`);
      try { return await fehler(db.query("select public.arbzg_ausnahme_setzen($1, $2, 'KW47', '§ 14 ArbZG')", [A, datum])); }
      finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    })();
    expect(await direkt("2027-03-10")).toMatch(/22023.*höchstens 4 Tage am Stück/);   // 06–09 déjà là
    expect(await direkt("2027-03-11")).toBe(null);                                      // 10 refusé → trou : 11 seul
    expect(await direkt("2027-03-12", "anon")).toMatch(/42501|permission denied/);
  });
  it("⑤ une autre personne n'entre pas dans la suite ; sans droit : 42501 d'abord", async () => {
    expect(await setzen(db, "ma-4t-b", "2027-03-05")).toBe(null);
    expect(await setzen(db, "ma-4t-a", "2027-03-05", EL)).toMatch(/42501/);
  });
  it("⑥ le fichier : aucun DELETE, search_path, REVOKE anon (rejoué ×2 au beforeAll)", () => {
    const sql = fs.readFileSync(path.join(MIG, DATEI), "utf8").replace(/--.*$/gm, "");
    expect(sql).not.toMatch(/\bdelete\b/i);
    expect((sql.match(/security definer/g) || []).length).toBe((sql.match(/set search_path = public, pg_temp/g) || []).length);
    expect(sql).toMatch(/from public, anon;/);
    expect(sql).toMatch(/pg_advisory_xact_lock\(hashtextextended\('arbzg_ausnahme:'/);
    const vor402180 = fs.readFileSync(path.join(MIG, "20261112402180_t37b_arbzg_ausnahme_recht_server_frei.sql"), "utf8");
    for (const z of ["'ArbZG-Sperre ist aus: keine Ausnahme nötig.' using errcode = '55000'", "using errcode = '42501'", "'Eine Ausnahme braucht ihre schriftliche Begründung.'", "'Eine Ausnahme braucht die Angabe ihrer Rechtsgrundlage.'"])
      { expect(vor402180).toContain(z); expect(sql).toContain(z); }
  });
});
