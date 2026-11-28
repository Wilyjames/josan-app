// ============================================================
//  NETZ 1b (28.11.2026) — 20261128210000_netz_draht_entscheidungen : LES DÉCISIONS DE LA PROPRIÉTAIRE SUR LES LIENS.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations).
//   ① la Leitung décide (ja / nein / offen, niveau 0–1) ; version optimiste ; rejeu identique sans effet ;
//   ② le plafond EN BASE : niveau 2 ou 3 refusé (RPC et CHECK de la table) ; kennung, décision invalides refusées ;
//   ③ le Büro lit, ne décide pas ; module ou clé AUS → 42501 ; anon : aucun droit ;
//   ④ la table : RLS, aucune policy, aucun delete, aucune colonne de texte libre ; rejouable ; l'inverse garde la table.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { DRAHT_VORSCHLAEGE } from "../drahtVorschlaege.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261128210000_netz_draht_entscheidungen.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261128210000_netz_draht_entscheidungen_inverse.sql"), "utf8");

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const entscheiden = (k, id, e, s, v) => als(k, "select public.tagesbericht_draht_entscheiden($1, $2, $3, $4) r", [id, e, s, v]);
const lesen = (k) => als(k, "select public.tagesbericht_draehte_lesen() r");
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:ablauf": an ? "an" : "aus" })]);

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter(true);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ 1b · 20261128210000 — décisions sur les liens", () => {
  it("① la Leitung décide ; version optimiste ; rejeu identique sans effet ; les ids sont ceux du code", async () => {
    const id = DRAHT_VORSCHLAEGE.find((d) => d.id === "S07").id;
    expect(await entscheiden("chefin", id, "ja", 1, null)).toMatchObject({ draht_id: "S07", entscheidung: "ja", stufe: 1, version: 1 });
    expect(await entscheiden("chefin", id, "ja", 1, null)).toMatchObject({ version: 1 });            // rejeu
    expect(await entscheiden("chefin", id, "nein", 0, 9)).toMatch(/^PT409 /);                         // version périmée
    expect(await entscheiden("chefin", id, "nein", 0, 1)).toMatchObject({ entscheidung: "nein", stufe: 0, version: 2 });
    expect(await entscheiden("chefin", "S99", "ja", 1, 3)).toMatch(/^22023 .*unbekannt/);
    expect(await lesen("chefin")).toEqual([expect.objectContaining({ draht_id: "S07", entscheidung: "nein", version: 2 })]);
  });

  it("② le plafond est en base : niveau 2 ou 3 refusé, même par service_role ; kennung et décision invalides refusées", async () => {
    expect(await entscheiden("chefin", "S08", "ja", 2, null)).toMatch(/^22023 .*höchstens 1/);
    expect(await entscheiden("chefin", "S08", "ja", 3, null)).toMatch(/^22023 /);
    expect(await entscheiden("chefin", "s08", "ja", 1, null)).toMatch(/^22023 .*Kennung/);
    expect(await entscheiden("chefin", "S08", "vielleicht", 1, null)).toMatch(/^22023 .*Entscheidung/);
    let e = null;
    try { await q("insert into public.tagesbericht_draht_entscheidungen (draht_id, entscheidung, stufe) values ('S08', 'ja', 3)"); } catch (x) { e = x; }
    expect(e?.code).toBe("23514");
  });

  it("③ le Büro lit et ne décide pas ; clé AUS → 42501 ; anon : aucun droit", async () => {
    expect(await lesen("lnb")).toEqual(expect.arrayContaining([expect.objectContaining({ draht_id: "S07" })]));
    expect(await entscheiden("lnb", "S10", "ja", 1, null)).toMatch(/^42501 /);
    await schalter(false);
    expect(await lesen("chefin")).toMatch(/^42501 .*ausgeschaltet/);
    await schalter(true);
    const r = (await q(`select has_function_privilege('anon', 'public.tagesbericht_draht_entscheiden(text,text,int,int)', 'execute') e,
      has_function_privilege('anon', 'public.tagesbericht_draehte_lesen()', 'execute') l,
      has_function_privilege('authenticated', 'public.tagesbericht_draht_json(text)', 'execute') j,
      has_table_privilege('authenticated', 'public.tagesbericht_draht_entscheidungen', 'select') t`))[0];
    expect(r).toEqual({ e: false, l: false, j: false, t: false });
  });

  it("④ la table : RLS sans policy, aucun delete, aucune colonne de texte libre ; rejouable ; l'inverse garde la table", async () => {
    const t = (await q(`select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.tablename = 'tagesbericht_draht_entscheidungen') pol,
      has_table_privilege('service_role', 'public.tagesbericht_draht_entscheidungen', 'delete') del
      from pg_class c where c.oid = 'public.tagesbericht_draht_entscheidungen'::regclass`))[0];
    expect(t).toEqual({ rls: true, pol: 0, del: false });
    const cols = (await q(`select column_name from information_schema.columns where table_name = 'tagesbericht_draht_entscheidungen' order by 1`)).map((x) => x.column_name);
    expect(cols).toEqual(["draht_id", "entscheidung", "erstellt_am", "geaendert_am", "geaendert_von", "stufe", "version"]);
    for (const sig of ["tagesbericht_draehte_lesen()", "tagesbericht_draht_entscheiden(text,text,integer,integer)", "tagesbericht_draht_json(text)"]) {
      const f = (await q(`select prosecdef d, proconfig c from pg_proc where oid = 'public.${sig}'::regprocedure`))[0];
      expect(f, sig).toMatchObject({ d: true, c: ["search_path=\"\""] });
    }
    await db.exec(MIG);
    expect(await lesen("chefin")).toEqual(expect.arrayContaining([expect.objectContaining({ draht_id: "S07" })]));
    await db.exec(INV);
    expect((await q("select count(*)::int n from public.tagesbericht_draht_entscheidungen"))[0].n).toBeGreaterThan(0);
    expect((await q("select to_regprocedure('public.tagesbericht_draehte_lesen()') f"))[0].f).toBeNull();
    await db.exec(MIG);
    const code = MIG.replace(/^--.*$/gm, "");
    expect(code).not.toMatch(/\bdelete\s+from\b|\bdrop\s+/i);
    expect(code).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
  });
});
