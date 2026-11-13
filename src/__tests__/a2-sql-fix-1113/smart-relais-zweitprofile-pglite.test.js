// ============================================================
//  M2.a2-sql (porteur, 13.11.2026) — FAUTE-A2-sql-05 : le Relais Smart connaît
//  les profils secondaires (profiles.droles).
//  Migration 20261113433110_a2_smart_relais_zweitprofile.sql.
//  ① le profil secondaire répond, et sa Lage montre la question (le rouge de
//    l'audit) ; ② le principal comme avant ; un compte sans le profil → 42501 ;
//  ③ interrupteur AUS → 42501 comme avant ; ④ anon → 42501, aide fermée ;
//  ⑤ rejouable ×2. DONNÉES INVENTÉES. PGlite locale.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, KONTEN } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261113433110_a2_smart_relais_zweitprofile.sql";
let db;
const schalter = (an) => db.query(an
  ? `update public.app_config set value = value || '{"smart.staffelstab_lage":"ein"}'::jsonb where key = 'read_from'`
  : `update public.app_config set value = value - 'smart.staffelstab_lage' where key = 'read_from'`);
const antwort = async (wer, id) => {
  let r = null;
  const c = await code(als(db, wer, async () => { r = (await db.query("select public.smart_relais_beantworten($1, 'Antwort erfunden') r", [id])).rows[0].r; }));
  return { c, beantwortet: r && r.beantwortet };
};

describe("A2-sql-05 — smart_relais et les profils secondaires", () => {
  beforeAll(async () => {
    db = await basisAufbauen();
    await spielen(db, MIG);   // ⑤ rejouable : une seconde fois
    await db.query("update public.profiles set droles = array['verwaltung'] where id = $1", [KONTEN.lohn.sub]);
    for (const [id, an] of [["a2f-1", "verwaltung"], ["a2f-2", "lohn"], ["a2f-3", "verwaltung"], ["a2f-4", "fuhrpark"]])
      await db.query("insert into public.smart_relais (id, von_konto, von_profil, an_profil, frage) values ($1, $2, 'teamleiter', $3, 'Frage erfunden?')", [id, KONTEN.teamleiter.sub, an]);
  }, 240000);
  afterAll(async () => { if (db) await db.close(); });

  it("③ AUS : les deux RPC refusent (42501), comme avant", async () => {
    await schalter(false);
    expect(await antwort("lohn", "a2f-2")).toEqual({ c: "42501", beantwortet: null });
    expect(await code(als(db, "lohn", () => db.query("select public.smart_relais_lage()")))).toBe("42501");
  });

  it("① le profil SECONDAIRE voit la question dans sa Lage et y répond", async () => {
    await schalter(true);
    const lage = (await als(db, "lohn", () => db.query("select public.smart_relais_lage() l"))).rows[0].l;
    expect(lage.wartet.map((w) => w.id).sort()).toEqual(["a2f-1", "a2f-2", "a2f-3"]);
    expect(await antwort("lohn", "a2f-1")).toEqual({ c: "ok", beantwortet: 1 });
    expect(await antwort("verwaltung", "a2f-3")).toEqual({ c: "ok", beantwortet: 1 });   // le titulaire principal, comme avant
  });

  it("② le principal comme avant ; un compte sans le profil → 42501", async () => {
    await schalter(true);
    expect(await antwort("lohn", "a2f-2")).toEqual({ c: "ok", beantwortet: 1 });
    expect(await antwort("lohn", "a2f-4")).toEqual({ c: "42501", beantwortet: null });
    expect(await antwort("material", "a2f-4")).toEqual({ c: "42501", beantwortet: null });
  });

  it("④ anon → 42501 ; aide fermée à public/anon/authenticated ; grants des RPC inchangés", async () => {
    await schalter(true);
    const g = (await db.query(`select p.proname n, has_function_privilege('anon', p.oid, 'execute') an,
      has_function_privilege('authenticated', p.oid, 'execute') au from pg_proc p
      where p.proname in ('smart_relais_meine_profile', 'smart_relais_beantworten', 'smart_relais_lage') order by 1`)).rows;
    expect(g).toEqual([
      { n: "smart_relais_beantworten", an: false, au: true },
      { n: "smart_relais_lage", an: false, au: true },
      { n: "smart_relais_meine_profile", an: false, au: false },
    ]);
    for (const q of ["select public.smart_relais_lage()", "select public.smart_relais_beantworten('a2f-4', 'x')", "select public.smart_relais_meine_profile()"]) {
      await db.exec("set role anon");
      let c; try { await db.query(q); c = "ok"; } catch (e) { c = e.code; } finally { await db.exec("reset role"); }
      expect(c).toBe("42501");
    }
  });
});
