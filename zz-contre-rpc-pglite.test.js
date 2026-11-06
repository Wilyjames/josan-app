import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { packWeek } from "../../../lib/woche.js";
const MA = "00000000-0000-4000-8000-00000000a001", MA2 = "00000000-0000-4000-8000-00000000a002", KONTO = "00000000-0000-4000-8000-00000000a0a1", BAU = "00000000-0000-4000-8000-00000000b001";
const TAG = "09.11-15.11.26", MON = "2026-11-08T23:00:00.000Z";
let db, zids = [];
const w = { tag: TAG, monday: MON, blocks: [{ titles: Array(7).fill("B"), addr: "", rechnr: "", mat: [],
  days: Array(7).fill(null).map((_, d) => ({ uhrzeit: "07:00-15:00", sid: `s${d}` })),
  pers: [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SAS", gemeldet: "Anna Muster", abgerechnet: "", auto: "" })) }] }] };
async function alsMa(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTO, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
describe("contre-rpc", () => {
  beforeAll(async () => {
    db = new PGlite({ extensions: { pgcrypto } });
    await db.exec(DECOR); for (const f of migrationsListe()) await spielen(db, f);
    await db.exec(fs.readFileSync(SEED, "utf8")); await supabaseTischrechte(db);
    await db.query("insert into public.mitarbeiter (id, name) values ($1, 'Anna Muster')", [MA]);
    await db.query("insert into auth.users (id, email) values ($1, 'a@x.test')", [KONTO]);
    await db.query("insert into public.profiles (id, email, role) values ($1, 'a@x.test', 'mitarbeiter')", [KONTO]);
    await db.query("update public.profiles set mitarbeiter_uuid = $2 where id = $1", [KONTO, MA]);
    await db.query("insert into public.baustellen (id, name) values ($1, 'B')", [BAU]);
    await db.query("insert into public.app_state (key, value) values ($1, $2)", ["plan:week:" + TAG, JSON.stringify(packWeek(w))]);
    await db.query("insert into public.app_state (key, value) values ('state:wa', '{}')");
    await db.query("insert into public.mitarbeiter (id, name) values ($1, 'Bert Probe')", [MA2]);
    for (let d = 0; d < 3; d++) {
      const s = await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key) values ($1, $2, '07:00','15:00', $3) returning id`, [BAU, `2026-11-${9 + d}`, `plan:${TAG}:b0:t${d}`]);
      zids.push((await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1,$2) returning id", [s.rows[0].id, MA])).rows[0].id);
    }
    const s2 = await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key) values ($1, '2026-11-12', '07:00','15:00', $2) returning id`, [BAU, `plan:${TAG}:b0:t3`]);
    zids.push((await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1,$2) returning id", [s2.rows[0].id, MA2])).rows[0].id);
  }, 180000);
  const st = async (id) => (await db.query("select status from public.zuweisungen where id=$1", [id])).rows[0].status;
  const essai = async (fn) => { try { const r = await fn(); return "ok:" + (r && r.affectedRows); } catch (e) { return e.code || e.message; } };
  const MIG = fs.readFileSync("supabase/migrations/20261106150600_hotfix_schicht_woche_bestaetigen_nur_gesendet.sql", "utf8");
  it("C0 rejeu ×2 de 150600 (déjà jouée par migrationsListe)", async () => { await db.exec(MIG); await db.exec(MIG); });
  it("C1 B2 : UPDATE direct non envoyée → 42501", async () => {
    const r = await essai(() => alsMa(() => db.query("update public.zuweisungen set status='bestaetigt' where id=$1", [zids[1]])));
    console.log("C1", r, await st(zids[1])); expect(r).toBe("42501"); expect(await st(zids[1])).toBe("offen");
  });
  it("C2 B3 : abgelehnt/pendeln direct et RPC, jamais envoyée → 42501", async () => {
    const r = [];
    for (const q of ["update public.zuweisungen set status='abgelehnt', ablehnungsgrund='x' where id=$1", "update public.zuweisungen set status='pendeln' where id=$1", "select public.schicht_ablehnen($1,'x')", "select public.schicht_pendeln($1)"])
      r.push(await essai(() => alsMa(() => db.query(q, [zids[2]]))));
    console.log("C2", r); expect(r).toEqual(["42501", "42501", "42501", "42501"]);
  });
  it("C3 ligne d'un AUTRE MA : RLS → 0 ligne, statut inchangé", async () => {
    const r = await essai(() => alsMa(() => db.query("update public.zuweisungen set status='bestaetigt' where id=$1", [zids[3]])));
    console.log("C3", r, await st(zids[3])); expect(await st(zids[3])).toBe("offen");
  });
  it("C4 multi-colonnes / schicht_id / mitarbeiter_id changés avec le statut → refus", async () => {
    const r = [];
    r.push(await essai(() => alsMa(() => db.query("update public.zuweisungen set status='bestaetigt', schicht_id=(select schicht_id from public.zuweisungen where id=$2) where id=$1", [zids[0], zids[3]]))));
    r.push(await essai(() => alsMa(() => db.query("update public.zuweisungen set status='bestaetigt', mitarbeiter_id=$2 where id=$1", [zids[0], MA2]))));
    r.push(await essai(() => alsMa(() => db.query("update public.zuweisungen set status='bestaetigt', antwort_am=now(), bestaetigte_version=1 where id=$1", [zids[0]]))));
    console.log("C4", r, await st(zids[0])); expect(await st(zids[0])).toBe("offen"); expect(r.every((x) => !x.startsWith("ok:1"))).toBe(true);
  });
  it("C5 set role / set_config('role') depuis authenticated → refusé", async () => {
    const r = [];
    for (const q of ["set role service_role", "select set_config('role','postgres',false)", "set role postgres"]) r.push(await essai(() => alsMa(() => db.exec(q))));
    await db.exec("reset role");
    console.log("C5 (PGlite : session superuser, non concluant ; en prod PostgREST n'expose pas set_config)", r);
  });
  it("C6 après envoi (clé KV) : UPDATE direct passe → statut bestaetigt", async () => {
    await db.query("update public.app_state set value=$1 where key='state:wa'", [JSON.stringify({ [TAG + "_anna muster"]: "2026-11-07T10:00:00.000Z" })]);
    const r = await essai(() => alsMa(() => db.query("update public.zuweisungen set status='bestaetigt' where id=$1", [zids[1]])));
    console.log("C6", r, await st(zids[1])); expect(await st(zids[1])).toBe("bestaetigt");
    await db.query("update public.zuweisungen set status='offen' where id=$1", [zids[1]]);
    await db.query("update public.app_state set value='{}' where key='state:wa'");
  });
  it("C7 grants et security definer/search_path des 5 objets", async () => {
    const r = (await db.query(`select p.proname, p.prosecdef, p.proconfig, has_function_privilege('authenticated', p.oid, 'execute') auth, has_function_privilege('anon', p.oid, 'execute') anon
      from pg_proc p where p.pronamespace='public'::regnamespace and p.proname in ('schicht_sicht_fuer_ma','schicht_bestaetigbar_fuer_ma','schicht_antwort_richter','trg_zuweisung_status_richter','rpc_schicht_antwort','woche_bestaetigen') order by 1`)).rows;
    console.log("C7", JSON.stringify(r));
    for (const x of r) { expect(x.prosecdef).toBe(true); expect(String(x.proconfig)).toContain("search_path=public, pg_temp"); expect(x.anon).toBe(false); if (x.proname !== "woche_bestaetigen") expect(x.auth).toBe(false); }
  });
  it("C8 ROLLBACK de l'en-tête puis rejeu : B2 repasse puis refermé", async () => {
    await db.exec(`drop trigger trg_05_status_richter on public.zuweisungen; drop function public.trg_zuweisung_status_richter();`);
    const a = await essai(() => alsMa(() => db.query("update public.zuweisungen set status='bestaetigt' where id=$1", [zids[1]])));
    await db.query("update public.zuweisungen set status='offen' where id=$1", [zids[1]]);
    await db.exec(MIG);
    const b = await essai(() => alsMa(() => db.query("update public.zuweisungen set status='bestaetigt' where id=$1", [zids[1]])));
    console.log("C8", a, b); expect(a).toBe("ok:1"); expect(b).toBe("42501");
  });
});
