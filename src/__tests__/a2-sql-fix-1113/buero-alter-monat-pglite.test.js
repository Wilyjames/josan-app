// ============================================================
//  M2.a2-sql (porteur, 13.11.2026) — FAUTE-A2-sql-03 et -04 : le verrou Büro
//  juge aussi l'ANCIEN mois. Migration 20261113432280_a2_buero_alter_monat_sperre.sql.
//  Interrupteur read_from["buero:alter_monat_sperre"] = "an" (AUS par défaut).
//  ① AUS = aujourd'hui (le rouge de l'audit : la ligne sort du mois clos) ;
//  ② AN : sortir d'un mois clos, déplacer une ligne d'un salaire libéré
//    (mois ou salarié) → 23514 ; ce qui passait passe encore (mois ouverts,
//    salaire non libéré, miroir josan.intern) ; ③ aide fermée à anon (42501) ;
//  ④ rejouable ×2. DONNÉES INVENTÉES. PGlite locale.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261113432280_a2_buero_alter_monat_sperre.sql";
let db;
const schalter = (an) => db.query(an
  ? `update public.app_config set value = value || '{"buero:alter_monat_sperre":"an"}'::jsonb where key = 'read_from'`
  : `update public.app_config set value = value - 'buero:alter_monat_sperre' where key = 'read_from'`);
async function zeile(ref, datum) {
  await db.exec("select set_config('josan.intern', 'on', false)");
  const r = await db.query("insert into public.buero_zeiten (mitarbeiter_ref, datum, stunden, kategorie) values ($1, $2, 8, 'arbeit') returning id", [ref, datum]);
  await db.exec("select set_config('josan.intern', '', false)");
  return r.rows[0].id;
}
const upd = (sql, id) => code(als(db, "lohn", () => db.query(sql, [id])));
const stand = async (id) => (await db.query("select datum::text d, mitarbeiter_ref r from public.buero_zeiten where id = $1", [id])).rows[0];

describe("A2-sql-03/04 — le verrou Büro juge l'ancien mois", () => {
  beforeAll(async () => {
    db = await basisAufbauen();
    await spielen(db, MIG);   // ④ rejouable : une seconde fois
    await db.query(`insert into public.buero_monatsabschluss (monat, status, schnappschuss) values ('2026-10', 'geschlossen', '{"erfunden": true}'::jsonb)`);
    await db.query("insert into public.lohn_freigaben (monat, mitarbeiter_ref, status) values ('2026-09', 'ma-a2-fix', 'freigegeben')");
  }, 240000);
  afterAll(async () => { if (db) await db.close(); });

  it("structure : aide DEFINER, search_path figé, fermée à public/anon/authenticated ; anon → 42501", async () => {
    const r = (await db.query(`select p.prosecdef d, p.proconfig c,
      has_function_privilege('anon', p.oid, 'execute') an, has_function_privilege('authenticated', p.oid, 'execute') au
      from pg_proc p where p.proname = 'buero_alter_monat_sperre_an'`)).rows[0];
    expect(r).toEqual({ d: true, c: ["search_path=public, pg_temp"], an: false, au: false });
    await db.exec("set role anon");
    let c; try { await db.query("select public.buero_alter_monat_sperre_an()"); c = "ok"; } catch (e) { c = e.code; } finally { await db.exec("reset role"); }
    expect(c).toBe("42501");
  });

  it("① AUS = aujourd'hui : la ligne sort du mois clos et du salaire libéré", async () => {
    await schalter(false);
    const a = await zeile("ma-a2-fix", "2026-10-06");
    expect(await upd("update public.buero_zeiten set datum = '2026-11-03' where id = $1", a)).toBe("ok");
    const b = await zeile("ma-a2-fix", "2026-09-10");
    expect(await upd("update public.buero_zeiten set mitarbeiter_ref = 'ma-a2-autre' where id = $1", b)).toBe("ok");
  });

  it("② AN : sortir d'un mois clos → 23514, la ligne ne bouge pas", async () => {
    await schalter(true);
    const a = await zeile("ma-a2-fix", "2026-10-07");
    expect(await upd("update public.buero_zeiten set datum = '2026-11-04' where id = $1", a)).toBe("23514");
    expect(await stand(a)).toEqual({ d: "2026-10-07", r: "ma-a2-fix" });
    expect(await upd("update public.buero_zeiten set stunden = 9 where id = $1", a)).toBe("23514");   // comme avant
  });

  it("② AN : salaire libéré — autre mois ou autre salarié → 23514", async () => {
    await schalter(true);
    const a = await zeile("ma-a2-fix", "2026-09-11");
    expect(await upd("update public.buero_zeiten set datum = '2026-11-11' where id = $1", a)).toBe("23514");
    expect(await upd("update public.buero_zeiten set mitarbeiter_ref = 'ma-a2-autre' where id = $1", a)).toBe("23514");
    expect(await stand(a)).toEqual({ d: "2026-09-11", r: "ma-a2-fix" });
  });

  it("② AN : ce qui passait passe encore (mois ouverts, salarié non libéré, miroir josan.intern)", async () => {
    await schalter(true);
    const a = await zeile("ma-a2-libre", "2026-11-05");
    expect(await upd("update public.buero_zeiten set datum = '2026-12-01' where id = $1", a)).toBe("ok");
    expect(await upd("update public.buero_zeiten set mitarbeiter_ref = 'ma-a2-libre2' where id = $1", a)).toBe("ok");
    const b = await zeile("ma-a2-libre", "2026-09-12");   // 2026-09 libéré pour ma-a2-fix seulement
    expect(await upd("update public.buero_zeiten set datum = '2026-11-12' where id = $1", b)).toBe("ok");
    const c = await zeile("ma-a2-fix", "2026-10-08");
    await db.exec("select set_config('josan.intern', 'on', false)");
    await db.query("update public.buero_zeiten set datum = '2026-11-08' where id = $1", [c]);
    await db.exec("select set_config('josan.intern', '', false)");
    expect((await stand(c)).d).toBe("2026-11-08");
  });
});
