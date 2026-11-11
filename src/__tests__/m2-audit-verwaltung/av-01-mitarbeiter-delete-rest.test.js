// ============================================================
//  M2.audit-verwaltung · AV-01 (11.11.2026) — corrigé par M2.chef-serveur-2,
//  migration 20261111429200_m2_mitarbeiter_delete_zu_schalter.sql.
//
//  La policy `mitarbeiter_schreiben` (20260717000005_rls.sql:304) est
//  `for all` sur `mitarbeiter.write` : le droit « pflegen » (fiche, nom,
//  téléphone) ouvre AUSSI le DELETE physique par REST. Aucun chemin de l'app
//  ne supprime une ligne `mitarbeiter` (le départ est un Austritt archivé),
//  mais Teamleiter, Verwaltung, GF et Admin peuvent la supprimer, et la
//  suppression emporte en cascade les miroirs de l'homme (ma_dokumente,
//  ma_funktionen, urlaub_konto, urlaub_buchungen, ma_nachweise…).
//
//  Correction : policy RESTRICTIVE `mitarbeiter_delete_zu` (for delete), sous
//  l'interrupteur read_from["mitarbeiter.delete_zu"] = 'ein'. AUS = aujourd'hui.
//  Ce banc : ① AUS = le rouge de l'audit (documenté), ② EIN = le DELETE REST du
//  Teamleiter est refusé (0 ligne) et la fiche reste, ③ matrice des 16 comptes :
//  select/insert/update identiques AUS/EIN, delete fermé pour tous sous EIN,
//  ④ une fonction DEFINER propriétaire de la table supprime toujours, ⑤ les
//  autres policies ne bougent pas, ⑥ rejouable, ⑦ ROLLBACK.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { basisAufbauen, als, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111429200_m2_mitarbeiter_delete_zu_schalter.sql";
const EIN = `insert into public.app_config (key, value) values ('read_from', '{"mitarbeiter.delete_zu": "ein"}')
             on conflict (key) do update set value = public.app_config.value || excluded.value`;
const AUS = "update public.app_config set value = value - 'mitarbeiter.delete_zu' where key = 'read_from'";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;

async function neueFiche(tag) {
  return (await q("insert into public.mitarbeiter (name, source_key) values ($1, $2) returning id", [`Erfunden ${tag}`, `AV01-${tag}`]))[0].id;
}
async function da(id) { return (await q("select count(*)::int n from public.mitarbeiter where id = $1", [id]))[0].n; }

/** DELETE REST de `konto` sur une fiche neuve, dans une transaction annulée. Rend le nombre de lignes parties. */
async function loeschen(konto, tag = konto) {
  await db.exec("begin");
  try {
    const id = await neueFiche(`del-${tag}`);
    let n;
    try {
      n = await als(db, konto, async () => (await db.query("delete from public.mitarbeiter where id = $1", [id])).affectedRows ?? 0);
    } catch (e) { n = `err:${e.code}`; }
    const rest = await da(id);
    if (typeof n === "number") expect(n + rest).toBe(1);
    return n;
  } finally { await db.exec("rollback"); }
}

/** Ce que `konto` obtient en select / insert / update (transaction annulée). */
async function sonstiges(konto) {
  const r = {};
  await db.exec("begin");
  try {
    const id = await neueFiche(`son-${konto}`);
    await als(db, konto, async () => {
      const lauf = async (k, s, p) => {
        await db.exec("savepoint s");
        try { const x = await db.query(s, p); r[k] = k === "select" ? x.rows.length : x.affectedRows; await db.exec("release savepoint s"); }
        catch (e) { r[k] = `err:${e.code}`; await db.exec("rollback to savepoint s"); }
      };
      await lauf("select", "select id from public.mitarbeiter");
      await lauf("insert", "insert into public.mitarbeiter (name, source_key) values ('Erfunden Neu', $1)", [`AV01-ins-${konto}`]);
      await lauf("insertMig", "insert into public.mitarbeiter (name, source_key, quelle, migration_status) values ('Erfunden Mig', $1, 'migration', 'review')", [`AV01-mig-${konto}`]);
      await lauf("update", "update public.mitarbeiter set name = 'Erfunden Umbenannt' where id = $1", [id]);
    });
  } finally { await db.exec("rollback"); }
  return r;
}

async function matrix() {
  const m = {};
  for (const k of Object.keys(KONTEN)) m[k] = { ...(await sonstiges(k)), delete: await loeschen(k) };
  return m;
}

describe("AV-01 — DELETE REST d'une fiche mitarbeiter derrière mitarbeiter.delete_zu", () => {
  let vorher;
  beforeAll(async () => {
    db = await basisAufbauen();
    vorher = await q("select policyname, permissive, cmd, roles::text, qual, with_check from pg_policies where schemaname = 'public' and tablename = 'mitarbeiter' and policyname <> 'mitarbeiter_delete_zu' order by 1");
  }, 300000);
  afterAll(async () => { if (db) await db.close(); });

  it("la policy est restrictive, for delete, to authenticated ; les autres sont celles de 000005, intactes", async () => {
    const p = await q("select permissive, cmd, roles::text r, qual from pg_policies where schemaname = 'public' and tablename = 'mitarbeiter' and policyname = 'mitarbeiter_delete_zu'");
    expect(p).toEqual([{ permissive: "RESTRICTIVE", cmd: "DELETE", r: "{authenticated}", qual: "(NOT ( SELECT mitarbeiter_delete_zu() AS mitarbeiter_delete_zu))" }]);
    expect(vorher.map((x) => x.policyname)).toEqual(["mitarbeiter_migration_insert", "mitarbeiter_schreiben", "mitarbeiter_select"]);
    expect(vorher.find((x) => x.policyname === "mitarbeiter_schreiben")).toMatchObject({ cmd: "ALL", qual: "( SELECT authorize('mitarbeiter.write'::text) AS authorize)" });
    const f = (await q("select prosecdef, proconfig::text c from pg_proc where proname = 'mitarbeiter_delete_zu'"))[0];
    expect(f).toEqual({ prosecdef: true, c: "{\"search_path=public, pg_temp\"}" });
    expect((await q("select has_function_privilege('anon', 'public.mitarbeiter_delete_zu()', 'execute') a"))[0].a).toBe(false);
  });

  it("AUS (défaut) : le rouge de l'audit — le Teamleiter supprime une fiche (1 ligne)", async () => {
    expect((await q("select public.mitarbeiter_delete_zu() z"))[0].z).toBe(false);
    expect(await loeschen("teamleiter")).toBe(1);
  });

  it("EIN : le DELETE REST du Teamleiter est refusé (0 ligne) et la fiche reste", async () => {
    await db.exec(EIN);
    try {
      expect((await q("select public.mitarbeiter_delete_zu() z"))[0].z).toBe(true);
      expect(await loeschen("teamleiter")).toBe(0);
    } finally { await db.exec(AUS); }
  });

  it("matrice des 16 comptes : select/insert/update identiques AUS et EIN ; delete fermé pour tous sous EIN", async () => {
    const aus = await matrix();
    await db.exec(EIN);
    let ein;
    try { ein = await matrix(); } finally { await db.exec(AUS); }
    const ohneDel = (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, { ...v, delete: undefined }]));
    expect(ohneDel(ein)).toEqual(ohneDel(aus));
    // AUS : exactement les 4 porteurs de mitarbeiter.write de la prod suppriment (Admin, GF, Teamleiter, Verwaltung).
    const loescherAus = Object.keys(aus).filter((k) => aus[k].delete === 1).sort();
    expect(loescherAus).toEqual(["chefin", "master", "teamleiter", "verwaltung"]);
    expect(Object.keys(ein).filter((k) => ein[k].delete !== 0)).toEqual([]);
    // un écrivain garde insert et update sous EIN (témoin)
    expect(ein.teamleiter).toMatchObject({ insert: 1, update: 1 });
    expect(ein.verwaltung).toMatchObject({ insert: 1, update: 1 });
  }, 120000);

  it("EIN : une fonction SECURITY DEFINER propriétaire de la table supprime toujours (les portes serveur ne changent pas)", async () => {
    await db.exec(EIN);
    await db.exec("begin");
    try {
      await db.exec(`create function public.av01_definer_loeschen(p uuid) returns int language plpgsql security definer set search_path = public, pg_temp
                     as $$ declare n int; begin delete from public.mitarbeiter where id = p; get diagnostics n = row_count; return n; end $$;
                     grant execute on function public.av01_definer_loeschen(uuid) to authenticated;`);
      const id = await neueFiche("definer");
      const n = await als(db, "teamleiter", async () => (await db.query("select public.av01_definer_loeschen($1) n", [id])).rows[0].n);
      expect(n).toBe(1);
      expect(await da(id)).toBe(0);
    } finally { await db.exec("rollback"); await db.exec(AUS); }
  });

  it("aucune fonction de public ne supprime une fiche mitarbeiter en SECURITY INVOKER", async () => {
    const invoker = await q(`select p.oid::regprocedure::text f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and not p.prosecdef
        and (p.prosrc ~* 'delete\\s+from\\s+(public\\.)?mitarbeiter\\M' or p.prosrc ~* '(delete\\s+from|truncate)\\s+[^;]*(%I|%s)')`);
    expect(invoker).toEqual([]);
  });

  it("rejouable, puis ROLLBACK complet = l'état d'avant", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    await db.exec(sql);
    expect((await q("select count(*)::int n from pg_policies where tablename = 'mitarbeiter'"))[0].n).toBe(4);
    await db.exec("begin");
    try {
      await db.exec("drop policy if exists mitarbeiter_delete_zu on public.mitarbeiter; drop function if exists public.mitarbeiter_delete_zu();");
      expect(await q("select policyname, permissive, cmd, roles::text, qual, with_check from pg_policies where schemaname = 'public' and tablename = 'mitarbeiter' order by 1")).toEqual(vorher);
      await db.exec(EIN);   // l'interrupteur seul ne ferme plus rien sans la policy
      const id = await neueFiche("rb");
      const n = await als(db, "teamleiter", async () => (await db.query("delete from public.mitarbeiter where id = $1", [id])).affectedRows);
      expect(n).toBe(1);
      expect(await da(id)).toBe(0);
    } finally { await db.exec("rollback"); }
  });
});
