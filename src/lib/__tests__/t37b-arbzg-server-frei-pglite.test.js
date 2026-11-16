// ============================================================
//  T37b (12.11.2026) — L'EXTENSION 20261112402180 DE LA PORTE ArbZG.
//
//  ① EIN : une écriture miroir (josan.intern), service_role ou d'un déclencheur
//    passe ; une écriture utilisateur illégale est refusée.
//  ② l'exception se juge sur le droit sonder.arbzg_ausnahme (catalogue,
//    standard chefin) : un Teamleiter qui a reçu le droit la pose ; sans lui, non.
//  ③ la trace n'est lisible qu'avec le droit ; arbzg_ausnahme_setzen refuse en AUS.
//  ④ AUS : rien n'est mis en file (une écriture AUS ne se juge pas au COMMIT
//    même si la clé passe à « an » dans la même transaction).
//  Rouges sans le correctif : `ohne` = toutes les migrations sauf 402180.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../../__tests__/bugs947/l15/_pglite-dekor.js";

const DATEI = "20261112402180_t37b_arbzg_ausnahme_recht_server_frei.sql"; const HOTFIX_GF = "20261113432650_hotfix_arbzg_ausnahme_4_tage_je_baustelle.sql"; const D8_TOR = "20261113433110_d8_arbzg_schicht_zeilen.sql"; // 40 : son déclencheur WHEN appelle arbzg_tor_faellig() de 402180
const MA = "00000000-0000-4000-8000-00000000d371";
const GF = "00000000-0000-4000-8000-00000000d3a1";
const EL = "00000000-0000-4000-8000-00000000d3a2";
const TL = "00000000-0000-4000-8000-00000000d3a3";
const BAU = "00000000-0000-4000-8000-00000000d3b1";

async function welt({ mitFix = true, zweimal = false } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || (f !== DATEI && f !== HOTFIX_GF && f !== D8_TOR)) await spielen(db, f); // sans le correctif : sans 432650 non plus, qui le reprend (38), ni 433110 (D8, 40), qui le suppose
  if (mitFix && zweimal) await spielen(db, DATEI);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, 'P-T37B-MA Muster')", [MA]);
  for (const [id, drole] of [[GF, "chefin"], [EL, "einsatzleiter"], [TL, "teamleiter"]]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${drole}@t37b.test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, `${drole}@t37b.test`, drole]);
  }
  await db.query("insert into public.baustellen (id, name) values ($1, 'P-T37B-Baustelle')", [BAU]);
  return db;
}
const schalter = (db, wert) => db.query(`update public.app_config set value = case when $1::text is null
  then value - 'planung:arbzg_streng' else value || jsonb_build_object('planung:arbzg_streng', $1::text) end where key = 'read_from'`, [wert]);
const SCHICHT = (datum, von, bis, key) => `with s as (insert into public.schichten (baustelle_id, datum, von, bis, source_key)
  values ('${BAU}', '${datum}', '${von}', '${bis}', '${key}') returning id)
  insert into public.zuweisungen (schicht_id, mitarbeiter_id) select id, '${MA}' from s;`;
const claims = (c) => `select set_config('request.jwt.claims', '${JSON.stringify(c)}', true);`;
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const tx = (db, sql) => fehler(db.exec(`begin; ${sql} commit;`).catch(async (e) => { await db.exec("rollback").catch(() => {}); throw e; }));
async function als(db, konto, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

describe("T37b serveur", () => {
  let db, ohne;
  beforeAll(async () => {
    db = await welt({ zweimal: true }); ohne = await welt({ mitFix: false });
    for (const w of [db, ohne]) await w.query("insert into public.role_permissions (rolle, permission) values ('teamleiter', 'sonder.arbzg_ausnahme') on conflict do nothing");
  }, 240000);

  it("① EIN : miroir KV (josan.intern), service_role et écriture d'un déclencheur passent", async () => {
    await schalter(db, "an");
    expect(await tx(db, `select set_config('josan.intern', 'on', true); ${SCHICHT("2027-01-04", "06:00", "18:00", "t37b:a")}
      select set_config('josan.intern', '', true);`)).toBe(null);
    expect(await tx(db, `${claims({ role: "service_role" })} ${SCHICHT("2027-01-05", "06:00", "18:00", "t37b:b")}`)).toBe(null);
    expect((await db.query("select count(*)::int n from public.schichten where source_key in ('t37b:a', 't37b:b')")).rows[0].n).toBe(2);
  });
  it("① EIN : l'écriture d'un utilisateur illégale est refusée (12 h, puis Schicht élargie)", async () => {
    await schalter(db, "an");
    expect(await tx(db, `${claims({ sub: EL, role: "authenticated" })} ${SCHICHT("2027-01-06", "06:00", "18:00", "t37b:c")}`))
      .toMatch(/ArbZG: Speichern verweigert.*tag_plafond/);
    expect(await tx(db, `select set_config('josan.intern', 'on', true); ${SCHICHT("2027-01-07", "07:00", "15:00", "t37b:d")}`)).toBe(null);
    expect(await tx(db, `${claims({ sub: EL, role: "authenticated" })} update public.schichten set bis = '19:00' where source_key = 't37b:d';`))
      .toMatch(/tag_plafond/);
    expect(await tx(db, `${claims({ role: "service_role" })} update public.schichten set bis = '19:00' where source_key = 't37b:d';`)).toBe(null);
  });
  it("① sans l'extension : le miroir et service_role font échouer leur transaction (le rouge)", async () => {
    await schalter(ohne, "an");
    expect(await tx(ohne, `select set_config('josan.intern', 'on', true); ${SCHICHT("2027-01-04", "06:00", "18:00", "t37b:a")}
      select set_config('josan.intern', '', true);`)).toMatch(/tag_plafond/);
    expect(await tx(ohne, `${claims({ role: "service_role" })} ${SCHICHT("2027-01-05", "06:00", "18:00", "t37b:b")}`)).toMatch(/tag_plafond/);
  });
  it("② le droit sonder.arbzg_ausnahme : au catalogue (standard chefin), semé à la GF", async () => {
    expect((await db.query("select art, standard from public.rechte_katalog where recht = 'sonder.arbzg_ausnahme'")).rows)
      .toEqual([{ art: "sonder", standard: ["chefin"] }]);
    const rollen = (await db.query("select rolle::text from public.role_permissions where permission = 'sonder.arbzg_ausnahme' order by 1")).rows.map((r) => r.rolle);
    expect(rollen).toEqual(expect.arrayContaining(["geschaeftsfuehrung", "teamleiter"]));   // + administrator : unentziehbar master (mécanisme du catalogue)
    expect(rollen).not.toContain("einsatzleiter");
  });
  it("② un Teamleiter qui porte le droit pose l'exception ; sans le droit, refus", async () => {
    await schalter(db, "an");
    const id = await als(db, TL, async () => (await db.query(
      "select public.arbzg_ausnahme_setzen($1, '2027-01-11', 'Störung am Bahnübergang', '§ 14 ArbZG') as id", [MA])).rows[0].id);
    expect(id).toBeTruthy();
    expect(await tx(db, `${claims({ sub: TL, role: "authenticated" })} ${SCHICHT("2027-01-11", "06:00", "18:00", "t37b:e")}`)).toBe(null);
    expect(await als(db, EL, () => fehler(db.query("select public.arbzg_ausnahme_setzen($1, '2027-01-12', 'x', 'y')", [MA]))))
      .toMatch(/nur die Geschäftsführung/);
    expect(await als(db, GF, () => fehler(db.query("select public.arbzg_ausnahme_setzen($1, '2027-01-12', 'x', 'y')", [MA])))).toBe(null);
  });
  it("② sans l'extension : le Teamleiter avec le droit est refusé (drole en dur, le rouge)", async () => {
    await schalter(ohne, "an");
    expect(await als(ohne, TL, () => fehler(ohne.query("select public.arbzg_ausnahme_setzen($1, '2027-01-11', 'x', 'y')", [MA]))))
      .toMatch(/nur die Geschäftsführung/);
  });
  it("③ la trace : lisible avec le droit, pas par un autre Dispo", async () => {
    const n = (konto) => als(db, konto, async () => (await db.query("select count(*)::int n from public.arbzg_ausnahmen")).rows[0].n);
    const alle = (await db.query("select count(*)::int n from public.arbzg_ausnahmen")).rows[0].n;
    expect(alle).toBeGreaterThan(0);
    expect(await n(GF)).toBe(alle);
    expect(await n(TL)).toBe(alle);
    expect(await n(EL)).toBe(0);
  });
  it("③ sans l'extension : tout Dispo lit le grund (le rouge)", async () => {
    await schalter(ohne, "an");
    await als(ohne, GF, () => ohne.query("select public.arbzg_ausnahme_setzen($1, '2027-01-13', 'Störung', '§ 14 ArbZG')", [MA]));
    expect(await als(ohne, EL, async () => (await ohne.query("select count(*)::int n from public.arbzg_ausnahmen")).rows[0].n)).toBeGreaterThan(0);
  });
  it("③ AUS : arbzg_ausnahme_setzen refuse ; sans l'extension elle posait (le rouge)", async () => {
    await schalter(db, null);
    expect(await als(db, GF, () => fehler(db.query("select public.arbzg_ausnahme_setzen($1, '2027-01-14', 'x', 'y')", [MA]))))
      .toMatch(/ArbZG-Sperre ist aus/);
    await schalter(ohne, "aus");
    expect(await als(ohne, GF, () => fehler(ohne.query("select public.arbzg_ausnahme_setzen($1, '2027-01-14', 'x', 'y')", [MA])))).toBe(null);
  });
  it("④ AUS : rien n'est mis en file — la clé allumée avant le COMMIT ne juge pas l'écriture AUS", async () => {
    await schalter(db, null);
    expect(await tx(db, `${claims({ sub: EL, role: "authenticated" })} ${SCHICHT("2027-01-18", "06:00", "18:00", "t37b:f")}
      update public.app_config set value = value || '{"planung:arbzg_streng":"an"}' where key = 'read_from';`)).toBe(null);
    await schalter(ohne, null);
    expect(await tx(ohne, `${claims({ sub: EL, role: "authenticated" })} ${SCHICHT("2027-01-18", "06:00", "18:00", "t37b:f")}
      update public.app_config set value = value || '{"planung:arbzg_streng":"an"}' where key = 'read_from';`)).toMatch(/tag_plafond/);
    await schalter(db, null); await schalter(ohne, null);
  });
  it("⑤ le fichier : aucun DELETE, search_path fixé, rejoué ×2 (beforeAll)", () => {
    const sql = fs.readFileSync(path.join(MIG, DATEI), "utf8").replace(/--.*$/gm, "");
    expect(sql).not.toMatch(/\bdelete\b/i);
    expect((sql.match(/security definer/g) || []).length).toBe((sql.match(/set search_path = public, pg_temp/g) || []).length);
  });
});
