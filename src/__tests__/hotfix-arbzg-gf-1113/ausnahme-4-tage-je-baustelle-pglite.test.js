// ============================================================
//  HOTFIX ArbZG GF — CORRECTION DU PROPRIÉTAIRE (13.11 17:11Z) : AU PLUS 4 JOURS
//  DE SUITE PAR PERSONNE ET PAR BAUSTELLE (migration 20261113432650 ; 432640 retirée, jamais posée).
//
//  ① 4 jours sur la même Baustelle = OK ; le 5e sur la même = 22023 « … auf
//    derselben Baustelle » ; la Baustelle se compare normalisée (casse, espaces).
//  ② 4 jours sur A + des jours sur B (voisins) = OK.
//  ③ un trou puis 4 = OK ; pont 2 + 1 + 2 sur la même Baustelle = refus.
//  ④ le même jour deux fois sur la même Baustelle n'est pas un jour de plus.
//  ⑤ appel DIRECT (uuid, 5 args) et par _ref (5 args) : même règle ; la 4-arg
//    (sans Baustelle) reste bornée entre jours sans Baustelle.
//  ⑥ arbzg_ausnahmen_tage_bs : (ref, jour, Baustelle) ; sans droit 42501 ; anon 42501.
//  ⑦ le fichier : aucun DELETE, search_path, REVOKE anon, rejoué ×2.
//  Rouge sans le correctif : ② (sans 432650, la Baustelle ne peut pas être donnée : _ref_bs absente).
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const DATEI = "20261113432650_hotfix_arbzg_ausnahme_4_tage_je_baustelle.sql";
const A = "00000000-0000-4000-8000-00000000e671";
const GF = "00000000-0000-4000-8000-00000000e6a1";
const MAK = "00000000-0000-4000-8000-00000000e6a3";

async function welt({ mitFix = true, zweimal = false } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f < DATEI) await spielen(db, f);
  if (mitFix && zweimal) await spielen(db, DATEI);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name, source_key) values ($1, 'P-BS A', 'ma-bs-a')", [A]);
  for (const [id, role, drole] of [[GF, "dispo", "chefin"], [MAK, "mitarbeiter", "mitarbeiter"]]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${drole}@bs.test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)", [id, `${drole}@bs.test`, role, drole]);
  }
  await db.query(`update public.app_config set value = value || '{"planung:arbzg_streng":"an"}' where key = 'read_from'`);
  return db;
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return `${e.code || ""} ${e.message || e}`; } };
async function als(db, konto, fn, rolle = "authenticated") {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(konto ? { sub: konto, role: rolle } : { role: rolle })]);
  await db.exec(`set role ${rolle}`);
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const ref = (db, datum, bs) => als(db, GF, () => fehler(db.query("select public.arbzg_ausnahme_setzen_ref_bs('ma-bs-a', $1, 'KW47', '§ 14 ArbZG', $2)", [datum, bs])));
const direkt = (db, datum, bs) => als(db, GF, () => fehler(db.query("select public.arbzg_ausnahme_setzen_bs($1, $2, 'KW47', '§ 14 ArbZG', $3)", [A, datum, bs])));
const vier = (db, datum) => als(db, GF, () => fehler(db.query("select public.arbzg_ausnahme_setzen($1, $2, 'KW47', '§ 14 ArbZG')", [A, datum])));
const BS = /22023.*höchstens 4 Tage am Stück auf derselben Baustelle/;

describe("hotfix ArbZG GF — 4 jours de suite par Baustelle", () => {
  let db, ohne;
  beforeAll(async () => { db = await welt({ zweimal: true }); ohne = await welt({ mitFix: false }); }, 240000);

  it("① 4 jours sur la même Baustelle = OK ; le 5e = refus (Baustelle normalisée)", async () => {
    for (const [d, bs] of [["2027-05-03", "Main KORIDOR"], ["2027-05-04", "main  koridor"], ["2027-05-05", " MAIN KORIDOR "], ["2027-05-06", "Main KORIDOR"]])
      expect(await ref(db, d, bs)).toBe(null);
    expect(await ref(db, "2027-05-07", "Main Koridor")).toMatch(BS);
    expect((await db.query("select baustelle from public.arbzg_ausnahmen where datum = '2027-05-03'")).rows).toEqual([{ baustelle: "Main KORIDOR" }]);
  });
  it("② 4 jours sur A + des jours voisins sur B = OK", async () => {
    expect(await ref(db, "2027-05-07", "Baustelle B")).toBe(null);
    expect(await ref(db, "2027-05-02", "Baustelle B")).toBe(null);
  });
  it("② sans le correctif : A et B comptent ensemble (le rouge)", async () => {
    for (const d of ["2027-05-03", "2027-05-04", "2027-05-05", "2027-05-06"]) await als(ohne, GF, () => ohne.query("select public.arbzg_ausnahme_setzen_ref('ma-bs-a', $1, 'KW47', '§ 14 ArbZG')", [d]));
    expect(await als(ohne, GF, () => fehler(ohne.query("select public.arbzg_ausnahme_setzen_ref_bs('ma-bs-a', '2027-05-07', 'KW47', '§ 14 ArbZG', 'Baustelle B')"))))
      .toMatch(/function|does not exist|höchstens 4 Tage/);
  });
  it("③ trou puis 4 = OK ; pont 2 + 1 + 2 = refus", async () => {
    for (const d of ["2027-05-09", "2027-05-10", "2027-05-11", "2027-05-12"]) expect(await ref(db, d, "Main KORIDOR")).toBe(null);   // 07, 08 libres sur Main
    for (const d of ["2027-06-01", "2027-06-02", "2027-06-04", "2027-06-05"]) expect(await ref(db, d, "Brücke C")).toBe(null);
    expect(await ref(db, "2027-06-03", "Brücke C")).toMatch(BS);
    expect(await ref(db, "2027-06-03", "Baustelle B")).toBe(null);   // le même jour sur une autre Baustelle ne relie rien
  });
  it("④ le même jour deux fois sur la même Baustelle n'est pas un jour de plus", async () => {
    expect(await ref(db, "2027-05-04", "Main KORIDOR")).toBe(null);
    expect(await ref(db, "2027-05-07", "Main KORIDOR")).toMatch(BS);
  });
  it("⑤ appel DIRECT (5 args) : même règle ; la 4-arg sans Baustelle reste bornée entre elles", async () => {
    expect(await direkt(db, "2027-05-07", "main koridor")).toMatch(BS);
    for (const d of ["2027-07-01", "2027-07-02", "2027-07-03", "2027-07-04"]) expect(await vier(db, d)).toBe(null);
    expect(await vier(db, "2027-07-05")).toMatch(BS);
    expect(await direkt(db, "2027-07-05", "Main KORIDOR")).toBe(null);
    expect(await als(db, GF, () => fehler(db.query("select public.arbzg_ausnahme_setzen_ref('ma-bs-a', '2027-07-05', 'KW47', '§ 14 ArbZG')")))).toMatch(BS);   // _ref 4-arg (432610) : sans Baustelle, bornée
    expect(await als(db, GF, () => fehler(db.query("select public.arbzg_ausnahme_setzen_ref('ma-bs-a', '2027-06-30', 'KW47', '§ 14 ArbZG')")))).toMatch(BS);
  });
  it("⑥ arbzg_ausnahmen_tage_bs : (ref, jour, Baustelle) ; sans droit 42501 ; anon 42501", async () => {
    const z = await als(db, GF, async () => (await db.query("select * from public.arbzg_ausnahmen_tage_bs('2027-05-02', '2027-05-03') order by 2")).rows);
    expect(z.map((r) => [r.ma_ref, r.baustelle])).toEqual([["ma-bs-a", "Baustelle B"], ["ma-bs-a", "Main KORIDOR"]]);
    expect(await als(db, MAK, () => fehler(db.query("select * from public.arbzg_ausnahmen_tage_bs('2027-05-01', '2027-05-07')")))).toMatch(/42501/);
    expect(await als(db, null, () => fehler(db.query("select * from public.arbzg_ausnahmen_tage_bs('2027-05-01', '2027-05-07')")), "anon")).toMatch(/42501|permission denied/);
    expect(await als(db, null, () => fehler(db.query("select public.arbzg_ausnahme_setzen_ref_bs('ma-bs-a', '2027-08-01', 'x', 'y', 'B')")), "anon")).toMatch(/42501|permission denied/);
    expect(await als(db, null, () => fehler(db.query(`select public.arbzg_ausnahme_setzen_bs('${A}', '2027-08-01', 'x', 'y', 'B')`)), "anon")).toMatch(/42501|permission denied/);
  });
  it("⑦ le fichier : aucun DELETE, search_path, REVOKE anon ; contrôles de 402180 mot pour mot", () => {
    const sql = fs.readFileSync(path.join(MIG, DATEI), "utf8").replace(/--.*$/gm, "");
    expect(sql).not.toMatch(/\bdelete\b/i);
    expect((sql.match(/security definer/g) || []).length).toBe(4);
    expect((sql.match(/set search_path = public, pg_temp/g) || []).length).toBe(4);
    expect((sql.match(/from public, anon;/g) || []).length).toBe(4);
    expect(sql).toMatch(/pg_advisory_xact_lock\(hashtextextended\('arbzg_ausnahme:'/);
    for (const z of ["'ArbZG-Sperre ist aus: keine Ausnahme nötig.' using errcode = '55000'", "'Eine Ausnahme braucht ihre schriftliche Begründung.'", "'Eine Ausnahme braucht die Angabe ihrer Rechtsgrundlage.'"]) expect(sql).toContain(z);
  });
});
