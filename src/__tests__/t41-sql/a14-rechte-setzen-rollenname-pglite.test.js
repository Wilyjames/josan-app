// ============================================================
//  A.mig · 14.11.2026 · train 41 · A14 — 20261113433270 : le refus « Dieses Recht kann der Rolle … nicht
//  entzogen werden » nomme le rôle comme l'écran (« Geschäftsführung »), plus le profil technique (« chefin »).
//   ① le master retire à la Geschäftsführung un droit unentziehbar → 42501, message « „Geschäftsführung“ » ;
//   ② sans 433270 (corps de 433010 seul) le même geste dit « „chefin“ » (témoin : le banc est rouge sans le fichier) ;
//   ③ rejeu : une seule greffe ; aucun autre texte de rechte_setzen ne change ; droits d'exécution inchangés.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = (n) => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", n), "utf8");
const A14 = "20261113433270_a14_rechte_setzen_rollenname.sql";
const K1 = "20261113433010_e7_k1_ma_schutz_kontoart.sql";
let db, RECHT;
async function entziehen() {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.master.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    await db.query("select public.rechte_setzen($1::jsonb)", [JSON.stringify([{ rolle: "geschaeftsfuehrung", recht: RECHT, an: false }])]);
    return { code: "ok" };
  } catch (e) { return { code: e.code, msg: String(e.message) }; } finally { await db.exec("rollback"); }
}
const def = async () => (await db.query("select pg_get_functiondef('public.rechte_setzen(jsonb)'::regprocedure) d")).rows[0].d;

beforeAll(async () => {
  db = await weltAufbauen();
  RECHT = (await db.query("select recht from public.rechte_katalog where 'chefin' = any (coalesce(unentziehbar, '{}')) order by recht limit 1")).rows[0]?.recht;
  if (RECHT) await db.query("insert into public.role_permissions (rolle, permission) values ('geschaeftsfuehrung', $1) on conflict do nothing", [RECHT]);
}, 600000);

describe("A14 · 433270 · rechte_setzen nomme le rôle de l'écran", () => {
  it("⓪ témoin : un droit unentziehbar pour la Geschäftsführung existe dans le catalogue", () => {
    expect(RECHT).toBeTruthy();
  });
  it("① refus 42501 avec « Geschäftsführung », jamais « chefin »", async () => {
    const r = await entziehen();
    expect(r.code).toBe("42501");
    expect(r.msg).toContain("„Geschäftsführung“");
    expect(r.msg).not.toContain("chefin");
  });
  it("② sans 433270 (433010 rejouée) le message disait « chefin » ; 433270 rejouée le corrige à nouveau", async () => {
    await db.exec(MIG(K1));
    expect((await entziehen()).msg).toContain("„chefin“");
    await db.exec(MIG(A14));
    expect((await entziehen()).msg).toContain("„Geschäftsführung“");
  });
  it("③ rejeu : une seule greffe, le reste du corps est celui de 433010, droits d'exécution inchangés", async () => {
    await db.exec(MIG(A14));
    const d = await def();
    expect(d.split("433270 A14").length - 1).toBe(1);
    expect(d).toContain("Die Spalte „Mitarbeiter“ ist gesperrt");
    const x = (await db.query(`select r, has_function_privilege(r, 'public.rechte_setzen(jsonb)', 'EXECUTE') e
      from unnest(array['anon','authenticated','service_role']) r order by 1`)).rows.map((z) => [z.r, z.e]);
    expect(x).toEqual([["anon", false], ["authenticated", true], ["service_role", true]]);
  });
});
