// ============================================================
//  T37 (12.11.2026) — LA PORTE ArbZG CÔTÉ SERVEUR (migration 20261112402110).
//
//  ① 12 h refusé : AN, une Zuweisung sur une Schicht 06:00-18:00 ne passe pas
//    (et une Schicht élargie à 12 h non plus) ; < 11 h de repos refusé.
//  ② exception GF acceptée et tracée : arbzg_ausnahme_setzen par « chefin »
//    pose la ligne (auteur, motif, base légale) et l'écriture passe ; un autre
//    profil est refusé ; la trace ne se modifie ni ne s'efface par la porte REST.
//  ③ AUS identique : sans la clé, les mêmes 12 h s'écrivent.
//  Rouges sans le correctif : sans le fichier, ① écrit et ② n'a pas de fonction.
//  ④ rejouable ×2.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../../__tests__/bugs947/l15/_pglite-dekor.js";

const DATEI = "20261112402110_t37_arbzg_streng.sql"; const HOTFIX_GF = "20261113432650_hotfix_arbzg_ausnahme_4_tage_je_baustelle.sql";
const MA = "00000000-0000-4000-8000-00000000c371";
const GF = "00000000-0000-4000-8000-00000000c3a1";
const EL = "00000000-0000-4000-8000-00000000c3a2";
const BAU = "00000000-0000-4000-8000-00000000c3b1";

async function welt({ mitFix = true, zweimal = false } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || (f !== DATEI && f !== HOTFIX_GF)) await spielen(db, f); // sans le correctif : sans 432650 non plus, qui le reprend (38)
  if (mitFix && zweimal) await spielen(db, DATEI);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, 'P-T37-MA Muster')", [MA]);
  for (const [id, drole] of [[GF, "chefin"], [EL, "einsatzleiter"]]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${drole}@t37.test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, `${drole}@t37.test`, drole]);
  }
  await db.query("insert into public.baustellen (id, name) values ($1, 'P-T37-Baustelle')", [BAU]);
  return db;
}
const schalter = (db, wert) => db.query(`update public.app_config set value = case when $1::text is null
  then value - 'planung:arbzg_streng' else value || jsonb_build_object('planung:arbzg_streng', $1::text) end where key = 'read_from'`, [wert]);
async function schicht(db, datum, von, bis, key) {
  const s = await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key)
    values ($1, $2, $3, $4, $5) returning id`, [BAU, datum, von, bis, key]);
  await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [s.rows[0].id, MA]);
  return s.rows[0].id;
}
async function als(db, konto, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };

describe("T37 serveur", () => {
  let db, ohne;
  beforeAll(async () => { db = await welt({ zweimal: true }); ohne = await welt({ mitFix: false }); }, 240000);

  it("① AN : 12 h refusé (Zuweisung neuve, puis Schicht élargie)", async () => {
    await schalter(db, "an");
    expect(await fehler(schicht(db, "2026-12-03", "06:00", "18:00", "t37:a"))).toMatch(/ArbZG: Speichern verweigert.*tag_plafond/);
    const id = await schicht(db, "2026-12-04", "07:00", "15:00", "t37:b");
    expect(await fehler(db.query("update public.schichten set bis = '19:00' where id = $1", [id]))).toMatch(/tag_plafond/);
    expect((await db.query("select bis::text from public.schichten where id = $1", [id])).rows[0].bis).toBe("15:00:00");
  });
  it("① AN : moins de 11 h de repos refusé", async () => {
    await schicht(db, "2026-12-08", "14:00", "22:00", "t37:c");
    expect(await fehler(schicht(db, "2026-12-09", "06:00", "14:00", "t37:d"))).toMatch(/ruhe/);
  });
  it("① sans le fichier : les 12 h s'écrivent (le rouge)", async () => {
    await ohne.query("update public.app_config set value = value || '{\"planung:arbzg_streng\":\"an\"}' where key = 'read_from'");
    await ohne.query("insert into public.mitarbeiter (id, name) values ($1, 'x') on conflict do nothing", [MA]);
    await ohne.query("insert into public.baustellen (id, name) values ($1, 'x') on conflict do nothing", [BAU]);
    expect(await fehler(schicht(ohne, "2026-12-03", "06:00", "18:00", "t37:a"))).toBe(null);
    expect(await fehler(ohne.query("select public.arbzg_ausnahme_setzen($1, '2026-12-03', 'x', 'y')", [MA]))).toMatch(/does not exist/);
  });
  it("② exception GF : posée par chefin, tracée, l'écriture passe", async () => {
    await schalter(db, "an");
    const id = await als(db, GF, async () => (await db.query(
      "select public.arbzg_ausnahme_setzen($1, '2026-12-10', 'Störung am Bahnübergang', '§ 14 ArbZG') as id", [MA])).rows[0].id);
    expect(id).toBeTruthy();
    expect(await fehler(schicht(db, "2026-12-10", "06:00", "18:00", "t37:e"))).toBe(null);
    const t = (await db.query("select von::text, von_drole, grund, rechtsgrundlage from public.arbzg_ausnahmen where id = $1", [id])).rows[0];
    expect(t).toEqual({ von: GF, von_drole: "chefin", grund: "Störung am Bahnübergang", rechtsgrundlage: "§ 14 ArbZG" });
  });
  it("② un autre profil ne pose pas d'exception ; la trace ne se change ni ne s'efface", async () => {
    expect(await als(db, EL, () => fehler(db.query("select public.arbzg_ausnahme_setzen($1, '2026-12-11', 'x', 'y')", [MA]))))
      .toMatch(/nur die Geschäftsführung/);
    expect(await als(db, GF, () => fehler(db.query("select public.arbzg_ausnahme_setzen($1, '2026-12-11', 'x', '')", [MA]))))
      .toMatch(/Rechtsgrundlage/);
    //  La porte REST (droits de table larges du décor, comme Supabase) : la RLS sans policy d'écriture
    //  ne laisse rien changer ni effacer, et refuse l'insertion directe.
    const avant = (await db.query("select * from public.arbzg_ausnahmen order by id")).rows;
    await als(db, GF, () => fehler(db.query("delete from public.arbzg_ausnahmen")));
    await als(db, GF, () => fehler(db.query("update public.arbzg_ausnahmen set grund = 'z'")));
    expect((await db.query("select * from public.arbzg_ausnahmen order by id")).rows).toEqual(avant);
    expect(await als(db, GF, () => fehler(db.query(
      "insert into public.arbzg_ausnahmen (mitarbeiter_id, datum, grund, rechtsgrundlage, von_drole) values ($1, '2026-12-12', 'x', 'y', 'chefin')", [MA]))))
      .toMatch(/row-level security|permission denied/);
  });
  it("③ AUS (clé absente, ou « aus ») : les 12 h s'écrivent comme hier", async () => {
    await schalter(db, null);
    expect(await fehler(schicht(db, "2026-12-15", "06:00", "18:00", "t37:f"))).toBe(null);
    await schalter(db, "aus");
    expect(await fehler(schicht(db, "2026-12-16", "06:00", "18:00", "t37:g"))).toBe(null);
  });
  it("④ le fichier : aucun DELETE, search_path fixé, rejoué ×2 (beforeAll)", () => {
    const sql = fs.readFileSync(path.join(MIG, DATEI), "utf8").replace(/--.*$/gm, "");
    expect(sql).not.toMatch(/\bdelete\b/i);
    expect((sql.match(/security definer/g) || []).length).toBe((sql.match(/set search_path = public, pg_temp/g) || []).length);
  });
});
