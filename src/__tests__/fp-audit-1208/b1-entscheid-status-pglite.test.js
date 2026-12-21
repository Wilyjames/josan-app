// ============================================================================
//  AUDIT 08.12 (B1, décision M3) — RPC public.fuhrpark_abzug_entscheid_status(text[])
//  (migration 20261208013200). Le Fuhrpark lit le STATUT de la décision du Lohn sur sa
//  proposition (bestaetigt / abgelehnt / offen, mois Lohn, motif de refus), JAMAIS un montant ;
//  la clé state:lohnabzug_fuhrpark reste fermée pour lui. Un profil sans fuhrpark.write est
//  refusé (42501), anon n'a pas EXECUTE. DONNÉES INVENTÉES.
//  Rouge sans la migration : FP1208_OHNE=1.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261208013200_fuhrpark_abzug_entscheid_status.sql";
const OHNE = process.env.FP1208_OHNE === "1";
const FP = "00000000-0000-4000-8000-00001208f001";
const LO = "00000000-0000-4000-8000-00001208f002";
const KF = "00000000-0000-4000-8000-00001208f003";
const MA = "00000000-0000-4000-8000-00001208f004";

const ENTSCHEIDUNGEN = { entscheidungen: [
  { id: "abz-1", quelle: "fuhrpark", art: "bussgeld", ereignisId: "E1", maId: "m-x", maName: "P-Bank-Ix", betrag: 98765.43, grund: "Bußgeld Test",
    monat: "2026-12", status: "bestaetigt", dateiId: "datei-geheim" },
  { id: "abz-2", quelle: "fuhrpark", art: "unfall_selbstbeteiligung", ereignisId: "E2", maId: "m-y", betrag: 55555.55, grund: "SB Test",
    monat: "2026-12", status: "abgelehnt", abgelehntGrund: "Halterhaftung" },
  { id: "kf-9", quelle: "kraftstoff", ereignisId: "E9", maId: "m-z", betrag: 44444.44, monat: "2026-12", status: "bestaetigt" },
] };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } catch (e) { return { fehler: String(e.message || e), code: e.code || null }; } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const status = (sub, ids) => als(sub, () => q("select id, ereignis_id, status, monat, abgelehnt_grund from public.fuhrpark_abzug_entscheid_status($1::text[]) order by id", [ids]));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!(OHNE && f === NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'fp@b1.test'), ($2, 'lo@b1.test'), ($3, 'kf@b1.test'), ($4, 'ma@b1.test')", [FP, LO, KF, MA]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'fp@b1.test', 'disposition', 'fuhrpark', 'P-Bank-Fp', true), ($2, 'lo@b1.test', 'disposition', 'lohn', 'P-Bank-Lo', true), ($3, 'kf@b1.test', 'disposition', 'kraftstoff', 'P-Bank-Kf', true)", [FP, LO, KF]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'ma@b1.test', 'mitarbeiter', 'm-x', 'P-Bank-Ix', true)", [MA]);
  await q("insert into public.app_state (key, value, version) values ('state:lohnabzug_fuhrpark', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(ENTSCHEIDUNGEN)]);
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("B1 · fuhrpark_abzug_entscheid_status", () => {
  it("la fonction existe : SECURITY DEFINER, search_path vide, fermée à anon et à public", async () => {
    const [f] = await q(`select p.prosecdef sd, p.proconfig cfg, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'fuhrpark_abzug_entscheid_status'`);
    expect(f, "fonction absente (migration " + NEU + ")").toBeTruthy();
    expect(f.sd).toBe(true);
    expect(f.cfg).toEqual(['search_path=""']);
    expect(f.anon).toBe(false);
    expect(f.auth).toBe(true);
  });

  it("le Fuhrpark lit le statut, le mois et le motif — par id de proposition ou d'Ereignis ; inconnu = offen", async () => {
    const r = await status(FP, ["abz-1", "E2", "abz-neu"]);
    expect(r).toEqual([
      { id: "abz-1", ereignis_id: "E1", status: "bestaetigt", monat: "2026-12", abgelehnt_grund: null },
      { id: "abz-2", ereignis_id: "E2", status: "abgelehnt", monat: "2026-12", abgelehnt_grund: "Halterhaftung" },
      { id: "abz-neu", ereignis_id: null, status: "offen", monat: null, abgelehnt_grund: null },
    ]);
  });

  it("jamais un montant, un nom, un MA ou un fichier ; les décisions d'une autre source restent fermées", async () => {
    const t = JSON.stringify(await status(FP, ["abz-1", "abz-2", "kf-9", "E9"]));
    for (const x of ["98765", "55555", "44444", "P-Bank-Ix", "m-x", "m-y", "datei-geheim", "Bußgeld Test", "SB Test"]) expect(t, x).not.toContain(x);
    const r = await status(FP, ["kf-9"]);
    expect(r).toEqual([{ id: "kf-9", ereignis_id: null, status: "offen", monat: null, abgelehnt_grund: null }]);
  });

  it("la clé reste fermée au Fuhrpark (aucun droit de lecture donné) ; le Lohn la lit toujours", async () => {
    const fp = await als(FP, () => q("select key from public.app_state where key = 'state:lohnabzug_fuhrpark'"));
    expect(fp).toEqual([]);
    const lo = await als(LO, () => q("select key from public.app_state where key = 'state:lohnabzug_fuhrpark'"));
    expect(lo).toEqual([{ key: "state:lohnabzug_fuhrpark" }]);
  });

  it("un profil sans fuhrpark.write est refusé (Kraftstoff, MA, Lohn) ; anon n'a pas EXECUTE", async () => {
    for (const sub of [KF, MA, LO]) {
      const r = await status(sub, ["abz-1"]);
      expect(r.code, sub).toBe("42501");
    }
    await db.exec("set role anon");
    let code = null;
    try { await q("select * from public.fuhrpark_abzug_entscheid_status(array['abz-1'])"); } catch (e) { code = e.code; } finally { await db.exec("reset role"); }
    expect(code).toBe("42501");
  });

  it("bornes : liste vide = rien ; plus de 500 ids = 22023", async () => {
    expect(await status(FP, [])).toEqual([]);
    const r = await status(FP, Array.from({ length: 501 }, (_, i) => "x" + i));
    expect(r.code).toBe("22023");
  });

  it("l'inverse retire la fonction, sans DELETE, et se rejoue", async () => {
    const inv = fs.readFileSync(new URL("../../../supabase/rollback/20261208013200_fuhrpark_abzug_entscheid_status_inverse.sql", import.meta.url), "utf8");
    const mig = fs.readFileSync(new URL("../../../supabase/migrations/" + NEU, import.meta.url), "utf8");
    for (const s of [inv, mig]) expect(s.replace(/--.*$/gm, "")).not.toMatch(/\bdelete\b/i);
    await db.exec(inv); await db.exec(inv);
    const [n] = await q("select count(*)::int n from pg_proc where proname = 'fuhrpark_abzug_entscheid_status'");
    expect(n.n).toBe(0);
    await db.exec(mig); await db.exec(mig);   // idempotente
    expect((await status(FP, ["abz-1"]))[0].status).toBe("bestaetigt");
  });
});
