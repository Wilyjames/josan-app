// ============================================================
//  HOTFIX ArbZG GF (13.11.2026) — LA MIGRATION 20261113432610.
//
//  ① arbzg_ausnahme_setzen_ref : la GF pose l'exception par la RÉFÉRENCE du
//    plan (mitarbeiter.source_key = id de app:stammdaten), puis l'écriture
//    utilisateur du jour (12 h) passe ; ref inconnue → 22023 ; sans le droit
//    → 42501 ; interrupteur AUS → 55000 (contrôles de arbzg_ausnahme_setzen).
//  ② arbzg_ausnahmen_tage : un Dispo qui écrit le plan (schreiben.plan) lit
//    (ref, jour) — ni motif ni auteur ; un compte sans droit → 42501 ;
//    intervalle > 90 jours → 22023.
//  ③ anon : 42501 sur les deux fonctions (REVOKE public, anon).
//  ④ le fichier : aucun DELETE, search_path fixé, rejoué ×2.
//  Rouges sans le correctif : `ohne` = toutes les migrations sauf ce fichier.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { setzenSql } from "../../../scripts/hotfix-arbzg-gf/ausnahmen-erfassen.mjs";

const DATEI = "20261113432610_hotfix_arbzg_ausnahme_gf_ref_und_tage.sql";
const MA = "00000000-0000-4000-8000-00000000e471";
const REF = "ma-hfgf-1";
const GF = "00000000-0000-4000-8000-00000000e4a1";
const EL = "00000000-0000-4000-8000-00000000e4a2";
const MAK = "00000000-0000-4000-8000-00000000e4a3";
const BAU = "00000000-0000-4000-8000-00000000e4b1";

async function welt({ mitFix = true, zweimal = false } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f < DATEI) await spielen(db, f);   // sans le correctif : rien de 432610 ni d'après (432650 redéfinit arbzg_ausnahme_setzen)
  if (mitFix && zweimal) await spielen(db, DATEI);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name, source_key) values ($1, 'P-HFGF Muster', $2)", [MA, REF]);
  for (const [id, role, drole] of [[GF, "dispo", "chefin"], [EL, "dispo", "einsatzleiter"], [MAK, "mitarbeiter", "mitarbeiter"]]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${drole}@hfgf.test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, $3, $4)", [id, `${drole}@hfgf.test`, role, drole]);
  }
  await db.query("insert into public.baustellen (id, name) values ($1, 'P-HFGF-Baustelle')", [BAU]);
  return db;
}
const schalter = (db, wert) => db.query(`update public.app_config set value = case when $1::text is null
  then value - 'planung:arbzg_streng' else value || jsonb_build_object('planung:arbzg_streng', $1::text) end where key = 'read_from'`, [wert]);
const SCHICHT = (datum, key) => `with s as (insert into public.schichten (baustelle_id, datum, von, bis, source_key)
  values ('${BAU}', '${datum}', '06:00', '18:00', '${key}') returning id)
  insert into public.zuweisungen (schicht_id, mitarbeiter_id) select id, '${MA}' from s;`;
const claims = (c) => `select set_config('request.jwt.claims', '${JSON.stringify(c)}', true);`;
const fehler = async (p) => { try { await p; return null; } catch (e) { return `${e.code || ""} ${e.message || e}`; } };
const tx = (db, sql) => fehler(db.exec(`begin; ${sql} commit;`).catch(async (e) => { await db.exec("rollback").catch(() => {}); throw e; }));
async function als(db, konto, fn, rolle = "authenticated") {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(konto ? { sub: konto, role: rolle } : { role: rolle })]);
  await db.exec(`set role ${rolle}`);
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const setzen = (db, ref, datum) => db.query("select public.arbzg_ausnahme_setzen_ref($1, $2, 'KW-Test Main, Anordnung GF', '§ 14 ArbZG') as id", [ref, datum]);

describe("hotfix ArbZG GF — serveur", () => {
  let db, ohne;
  beforeAll(async () => { db = await welt({ zweimal: true }); ohne = await welt({ mitFix: false }); }, 240000);

  it("① la GF pose l'exception par la référence du plan ; le jour de 12 h passe ensuite", async () => {
    await schalter(db, "an");
    expect(await tx(db, `${claims({ sub: EL, role: "authenticated" })} ${SCHICHT("2027-02-01", "hfgf:a")}`)).toMatch(/tag_plafond/);
    const id = await als(db, GF, async () => (await setzen(db, REF, "2027-02-01")).rows[0].id);
    expect(id).toBeTruthy();
    expect((await db.query("select mitarbeiter_id, grund, rechtsgrundlage from public.arbzg_ausnahmen where id = $1", [id])).rows)
      .toEqual([{ mitarbeiter_id: MA, grund: "KW-Test Main, Anordnung GF", rechtsgrundlage: "§ 14 ArbZG" }]);
    expect(await tx(db, `${claims({ sub: EL, role: "authenticated" })} ${SCHICHT("2027-02-01", "hfgf:a")}`)).toBe(null);
    expect(await tx(db, `${claims({ sub: EL, role: "authenticated" })} ${SCHICHT("2027-02-02", "hfgf:b")}`)).toMatch(/tag_plafond/);
  });
  it("① l'uuid du mitarbeiter vaut aussi référence ; une référence inconnue est refusée (22023)", async () => {
    await schalter(db, "an");
    expect(await als(db, GF, () => fehler(setzen(db, MA, "2027-02-03")))).toBe(null);
    expect(await als(db, GF, () => fehler(setzen(db, "ma-inconnu", "2027-02-03")))).toMatch(/22023.*nicht gefunden/);
    expect(await als(db, GF, () => fehler(setzen(db, " ", "2027-02-03")))).toMatch(/22023/);
  });
  it("① les contrôles d'arbzg_ausnahme_setzen restent : sans le droit 42501, AUS 55000", async () => {
    await schalter(db, "an");
    expect(await als(db, EL, () => fehler(setzen(db, REF, "2027-02-04")))).toMatch(/42501.*Geschäftsführung/);
    expect(await als(db, EL, () => fehler(setzen(db, "ma-inconnu", "2027-02-04")))).toMatch(/42501.*Geschäftsführung/);   // A.mig …ld2n : pas de fuite d'existence
    await schalter(db, null);
    expect(await als(db, GF, () => fehler(setzen(db, REF, "2027-02-04")))).toMatch(/55000/);
    await schalter(db, "an");
  });
  it("① sans le correctif : la fonction n'existe pas (le rouge)", async () => {
    await schalter(ohne, "an");
    expect(await als(ohne, GF, () => fehler(setzen(ohne, REF, "2027-02-01")))).toMatch(/arbzg_ausnahme_setzen_ref/);
  });
  it("② un Dispo qui écrit le plan lit (ref, jour), sans motif ; sans droit 42501 ; > 90 jours 22023", async () => {
    const tage = await als(db, EL, async () => (await db.query("select * from public.arbzg_ausnahmen_tage('2027-02-01', '2027-02-07') order by 2")).rows);
    expect(tage.map((t) => [t.ma_ref, String(t.datum instanceof Date ? t.datum.toISOString().slice(0, 10) : t.datum).slice(0, 10)]))
      .toEqual([[REF, "2027-02-01"], [REF, "2027-02-03"]]);
    expect(Object.keys(tage[0]).sort()).toEqual(["datum", "ma_ref"]);
    expect(await als(db, MAK, () => fehler(db.query("select * from public.arbzg_ausnahmen_tage('2027-02-01', '2027-02-07')")))).toMatch(/42501/);
    expect(await als(db, EL, () => fehler(db.query("select * from public.arbzg_ausnahmen_tage('2027-01-01', '2027-06-01')")))).toMatch(/22023/);
  });
  it("③ anon : 42501 sur les deux fonctions", async () => {
    expect(await als(db, null, () => fehler(setzen(db, REF, "2027-02-05")), "anon")).toMatch(/42501|permission denied/);
    expect(await als(db, null, () => fehler(db.query("select * from public.arbzg_ausnahmen_tage('2027-02-01', '2027-02-07')")), "anon"))
      .toMatch(/42501|permission denied/);
  });
  it("⑤ l'outil : sa transaction signe par le profil GF (auteur = GF), un profil sans droit est refusé", async () => {
    await schalter(db, "an");
    await db.exec(setzenSql({ gf: GF, ref: REF, datum: "2027-02-10", grund: "KW-Test Main, Anordnung GF", rechtsgrundlage: "§ 14 ArbZG", baustelle: "Main KORIDOR" }));
    expect((await db.query("select von::text, von_drole, baustelle from public.arbzg_ausnahmen where datum = '2027-02-10'")).rows).toEqual([{ von: GF, von_drole: "chefin", baustelle: "Main KORIDOR" }]);
    expect(await fehler(db.exec(setzenSql({ gf: EL, ref: REF, datum: "2027-02-11", grund: "x", rechtsgrundlage: "y" })))).toMatch(/Geschäftsführung/);
    await db.exec("rollback").catch(() => {});
    expect((await db.query("select current_user::text u")).rows[0].u).not.toBe("authenticated");
    expect(await fehler(db.exec(setzenSql({ gf: GF, ref: "x'); drop table public.arbzg_ausnahmen; --", datum: "2027-02-12", grund: "x", rechtsgrundlage: "y" })))).toMatch(/nicht gefunden/);
    await db.exec("rollback").catch(() => {});
    expect((await db.query("select count(*)::int n from public.arbzg_ausnahmen")).rows[0].n).toBeGreaterThan(0);
  });
  it("④ le fichier : aucun DELETE, search_path fixé, REVOKE anon, rejoué ×2 (beforeAll)", () => {
    const sql = fs.readFileSync(path.join(MIG, DATEI), "utf8").replace(/--.*$/gm, "");
    expect(sql).not.toMatch(/\bdelete\b/i);
    expect((sql.match(/security definer/g) || []).length).toBe((sql.match(/set search_path = public, pg_temp/g) || []).length);
    expect((sql.match(/from public, anon;/g) || []).length).toBe(2);
  });
});
