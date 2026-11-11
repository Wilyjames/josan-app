// ============================================================
//  REV-RECHTE-1111 · décision n° 29 — 20261111303000_rechte_setzen_rollenname.sql
//
//  Le refus « Dieses Recht kann der Rolle „%“ nicht entzogen werden » disait
//  « chefin » (code interne) ; il dit « Geschäftsführung ». Rien d'autre ne change :
//  mêmes gardes, même journal, même SECURITY/search_path/EXECUTE, idempotente.
//  Toutes les migrations dans PGlite (en processus, aucune base touchée), monde inventé.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261111303000_rechte_setzen_rollenname.sql";
const ADMIN = "00000000-0000-4000-8000-000000011101";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsAdmin(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ADMIN, user_role: "administrator", role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const setzen = (liste) => alsAdmin(() => q("select public.rechte_setzen($1::jsonb) as r", [JSON.stringify(liste)]));
const gfEntzug = () => setzen([{ rolle: "geschaeftsfuehrung", recht: "schreiben.plan", an: false }]);
const form = async () => (await q(`select p.prosecdef, p.proconfig, pg_get_function_identity_arguments(p.oid) as sig,
    has_function_privilege('authenticated', p.oid, 'execute') as auth, has_function_privilege('anon', p.oid, 'execute') as anon,
    obj_description(p.oid, 'pg_proc') as kommentar
  from pg_proc p where p.proname = 'rechte_setzen' and p.pronamespace = 'public'::regnamespace`))[0];
const vorher = {};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe().filter((x) => x < NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`insert into auth.users (id, email) values ('${ADMIN}', 'admin.rev@test');
    insert into public.profiles (id, email, role, drole) values ('${ADMIN}', 'admin.rev@test', 'disposition', 'master');`);
  vorher.meldung = await fehler(gfEntzug());
  vorher.form = await form();
  vorher.zeilen = await q("select rolle::text, permission from public.role_permissions order by 1, 2");
  await spielen(db, NEU);
}, 300000);

describe("20261111303000 — der Rollenname im Refus", () => {
  it("vorher « chefin », nachher « Geschäftsführung »", async () => {
    expect(vorher.meldung).toMatch(/Rolle „chefin“ nicht entzogen/);
    const nach = await fehler(gfEntzug());
    expect(nach).toMatch(/Dieses Recht kann der Rolle „Geschäftsführung“ nicht entzogen werden\./);
    expect(nach).not.toMatch(/chefin/);
  });

  it("keine Zeile von role_permissions ändert sich durch die Migration ; Form der Funktion gleich", async () => {
    expect(await q("select rolle::text, permission from public.role_permissions order by 1, 2")).toEqual(vorher.zeilen);
    expect(await form()).toEqual(vorher.form);
    expect(vorher.form.prosecdef).toBe(true);
    expect(vorher.form.anon).toBe(false);
    expect(vorher.form.auth).toBe(true);
  });

  it("die anderen Gardes und der Weg eines Hakens bleiben", async () => {
    expect(await fehler(setzen([{ rolle: "lohn", recht: "rechte.write", an: true }]))).toMatch(/nur der Administrator/);
    expect(await fehler(setzen([{ rolle: "administrator", recht: "schreiben.plan", an: false }]))).toMatch(/Administrator behält/);
    expect(await fehler(setzen([{ rolle: "lohn", recht: "gibt.es.nicht", an: true }]))).toMatch(/Unbekanntes Recht/);
    const [frei] = await q(`select k.recht from public.rechte_katalog k where k.recht <> 'rechte.write' and not exists
      (select 1 from public.role_permissions rp where rp.rolle = 'kraftstoff' and rp.permission = k.recht) and k.art = 'sonder' limit 1`);
    expect(frei).toBeTruthy();
    expect((await setzen([{ rolle: "kraftstoff", recht: frei.recht, an: true }]))[0].r).toEqual({ geaendert: 1 });
    expect((await setzen([{ rolle: "kraftstoff", recht: frei.recht, an: false }]))[0].r).toEqual({ geaendert: 1 });
  });

  it("idempotent : ein zweites Einspielen ändert nichts", async () => {
    await spielen(db, NEU);
    expect(await form()).toEqual(vorher.form);
    expect(await fehler(gfEntzug())).toMatch(/„Geschäftsführung“/);
  });
});
