// ============================================================
//  paie E3 (10.11.2026) · 20261110121000 — le numéro « K-AAAA-MM-NNN » d'un
//  cas de Lohn-Klärung, attribué par le SERVEUR (RPC
//  lohn_klaerung_nummer_vergeben, table lohn_klaerung_nummern).
//  Monde complet (toutes les migrations du dépôt) ; DONNÉES INVENTÉES.
//   ① un cas neuf reçoit le suivant du mois ; le même cas, le même numéro
//   ② le plancher : un numéro né chez un client (dans state:lohnklaerung)
//     n'est jamais redonné ; chaque mois a son compteur
//   ③ deux cas, deux numéros — jamais le même ; un numéro tiré dans une
//     transaction annulée n'est pas « brûlé en double »
//   ④ sans session, Mitarbeiter, profil sans lohn.write, Testkonto, compte
//     inactif : NULL (le client garde son numéro local)
//   ⑤ entrées illisibles (mois, id) : NULL ; valeur de la clé illisible : le
//     compteur de la table tient seul
//   ⑥ les droits : table fermée (RLS sans policy, aucun privilège), la RPC à
//     authenticated seulement ; la valeur de state:lohnklaerung n'est jamais écrite
//  Contre-preuves (PKN_MUTANT) : P plancher ôté → ② ; I idempotence ôtée → ① ;
//  R garde lohn.write ôtée → ④ ; T Testkonto admis → ④. (La garde `aktiv`
//  double celle de authorize() : ôtée seule, le banc reste vert — non comptée.)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261110121000";
const LOHN = "00000000-0000-4000-8000-0000000ea001";
const LOHN2 = "00000000-0000-4000-8000-0000000ea002";
const MA = "00000000-0000-4000-8000-0000000ea003";
const UK = "00000000-0000-4000-8000-0000000ea004";     // Dispo active sans lohn.write (drole unterkunft)
const TEST = "00000000-0000-4000-8000-0000000ea005";
const AUS = "00000000-0000-4000-8000-0000000ea006";
const FN = "public.lohn_klaerung_nummer_vergeben(text,text)";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const fall = (id, nummer, monat = "2026-10") => ({ id, name: "P-PKN-A", monat, grund: "Zeit unklar", status: "Klärung erforderlich", ...(nummer ? { nummer } : {}) });
// la clé existe AVANT la migration, comme en Production : deux cas numérotés chez le client, un sans numéro
const VORHER = [fall("f-alt-1", "K-2026-10-001"), fall("f-alt-2", "K-2026-10-007"), fall("f-alt-3", null), fall("f-sep", "K-2026-09-003", "2026-09")];

async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [sub ? JSON.stringify({ sub, role: "authenticated" }) : ""]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const vergeben = (wer, id, monat) => als(wer, async () => (await q("select public.lohn_klaerung_nummer_vergeben($1, $2) n", [id, monat]))[0].n);
const wert = async () => (await q("select value from public.app_state where key = 'state:lohnklaerung'"))[0].value;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  for (const f of alle.filter((f) => f.split("_")[0] < MIG)) await spielen(db, f);
  await q("insert into public.app_state (key, value, version) values ('state:lohnklaerung', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(VORHER)]);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const f of alle.filter((f) => f.split("_")[0] >= MIG)) await spielen(db, f);
  await q(`insert into auth.users (id, email) values ($1, 'lohn@pkn.test'), ($2, 'lohn2@pkn.test'), ($3, 'ma@pkn.test'),
    ($4, 'uk@pkn.test'), ($5, 'probe@josan-test.invalid'), ($6, 'aus@pkn.test')`, [LOHN, LOHN2, MA, UK, TEST, AUS]);
  await q(`insert into public.profiles (id, email, role, drole, name, aktiv) values
    ($1, 'lohn@pkn.test', 'disposition', 'lohn', 'P-PKN Lohn', true), ($2, 'lohn2@pkn.test', 'disposition', 'lohn', 'P-PKN Lohn Zwei', true),
    ($3, 'uk@pkn.test', 'disposition', 'unterkunft', 'P-PKN Unterkunft', true),
    ($4, 'probe@josan-test.invalid', 'disposition', 'lohn', 'P-PKN Test', true), ($5, 'aus@pkn.test', 'disposition', 'lohn', 'P-PKN Aus', false)`, [LOHN, LOHN2, UK, TEST, AUS]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'ma@pkn.test', 'mitarbeiter', 'm-pkn', 'P-PKN-A', true)", [MA]);
  const mutant = async (alt, neuText) => {
    const src = (await q(`select pg_get_functiondef('${FN}'::regprocedure) d`))[0].d;
    const m = src.split(alt).join(neuText); if (m === src) throw new Error("Mutant : motif introuvable " + alt); await db.exec(m);
  };
  const M = process.env.PKN_MUTANT;
  if (M === "P") await mutant("v_lauf := greatest(v_wert, v_tab) + 1;", "v_lauf := v_tab + 1;");
  if (M === "I") await mutant("  if found then return 'K-' || v_monat || '-' || lpad(v_lauf::text, 3, '0'); end if;\n  v_monat := btrim(p_monat);", "  v_monat := btrim(p_monat); v_id := v_id || '|' || clock_timestamp()::text;");
  if (M === "R") await mutant("  if not public.authorize('lohn.write') then return null; end if;\n", "");
  if (M === "T") await mutant(" or public.ist_testkonto(v_p.email)", "");}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("121000 · K-AAAA-MM-NNN — attribué par le serveur", () => {
  it("① un cas neuf reçoit le suivant du mois ; le même cas, le même numéro (rejeu, autre compte Lohn)", async () => {
    const n1 = await vergeben(LOHN, "f-neu-1", "2026-10");
    expect(n1).toBe("K-2026-10-008");
    expect(await vergeben(LOHN, "f-neu-1", "2026-10"), "rejeu").toBe(n1);
    expect(await vergeben(LOHN2, "f-neu-1", "2026-10"), "autre compte, même cas").toBe(n1);
    expect(await vergeben(LOHN, "f-neu-1", "2026-11"), "le numéro d'un cas ne change pas de mois").toBe(n1);
  });

  it("② le plancher : après 001 et 007 nés chez le client vient 008, puis 009 ; septembre et novembre ont leur compteur", async () => {
    expect(await vergeben(LOHN2, "f-neu-2", "2026-10")).toBe("K-2026-10-009");
    expect(await vergeben(LOHN, "f-sep-neu", "2026-09")).toBe("K-2026-09-004");
    expect(await vergeben(LOHN, "f-nov-neu", "2026-11")).toBe("K-2026-11-001");
    // un client hors ligne a posé 012 entre-temps (repli) : le serveur repart au-dessus
    await q("update public.app_state set value = $1 where key = 'state:lohnklaerung'", [JSON.stringify([...VORHER, fall("f-offline", "K-2026-10-012")])]);
    expect(await vergeben(LOHN, "f-neu-3", "2026-10")).toBe("K-2026-10-013");
  });

  it("③ deux cas, deux numéros ; une transaction annulée ne laisse aucun numéro pris deux fois", async () => {
    await db.exec("begin");
    const tmp = await vergeben(LOHN, "f-annule", "2026-10");
    expect(tmp).toBe("K-2026-10-014");
    await db.exec("rollback");
    expect(await vergeben(LOHN2, "f-neu-4", "2026-10")).toBe("K-2026-10-014");
    expect(await vergeben(LOHN, "f-annule", "2026-10"), "le cas annulé, rejoué, prend le suivant").toBe("K-2026-10-015");
    const [{ n, d }] = await q("select count(*)::int n, count(distinct (monat, lauf))::int d from public.lohn_klaerung_nummern");
    expect(d).toBe(n);
    expect(n).toBeGreaterThanOrEqual(7);
  });

  it("④ sans session, Mitarbeiter, sans lohn.write, Testkonto, inactif : NULL — et rien n'est écrit", async () => {
    const [{ n: vorher }] = await q("select count(*)::int n from public.lohn_klaerung_nummern");
    expect(await vergeben(null, "f-x1", "2026-10"), "sans session").toBeNull();
    expect(await vergeben(MA, "f-x2", "2026-10"), "Mitarbeiter").toBeNull();
    expect(await vergeben(UK, "f-x3", "2026-10"), "sans lohn.write").toBeNull();
    expect(await vergeben(TEST, "f-x4", "2026-10"), "Testkonto").toBeNull();
    expect(await vergeben(AUS, "f-x5", "2026-10"), "inactif").toBeNull();
    expect((await q("select count(*)::int n from public.lohn_klaerung_nummern"))[0].n).toBe(vorher);
  });

  it("⑤ mois ou id illisibles : NULL ; valeur de la clé illisible : le compteur de la table tient seul", async () => {
    for (const [id, monat] of [["", "2026-10"], ["  ", "2026-10"], ["f-y", ""], ["f-y", "2026-1"], ["f-y", "Oktober"], ["f-y", null], [null, "2026-10"]]) {
      expect(await vergeben(LOHN, id, monat), JSON.stringify([id, monat])).toBeNull();
    }
    const vorher = await wert();
    await q("update public.app_state set value = '{kaputt' where key = 'state:lohnklaerung'");
    expect(await vergeben(LOHN, "f-neu-5", "2026-10")).toBe("K-2026-10-016");
    await q("update public.app_state set value = $1 where key = 'state:lohnklaerung'", [vorher]);
    expect(await vergeben(LOHN, "f-ohne-monat", "0000-00"), "le mois nul du client (cas sans mois ni date) a son compteur").toBe("K-0000-00-001");
  });

  it("⑥ droits : table fermée, RPC à authenticated seulement ; la valeur de state:lohnklaerung n'est jamais écrite", async () => {
    const v0 = await wert();
    await vergeben(LOHN, "f-neu-6", "2026-10");
    expect(await wert(), "la fonction ne touche pas la valeur").toBe(v0);
    const rechte = await q("select grantee, privilege_type from information_schema.role_table_grants where table_schema = 'public' and table_name = 'lohn_klaerung_nummern' and grantee in ('anon', 'authenticated', 'service_role', 'PUBLIC')");
    expect(rechte).toEqual([]);
    const [{ rls, pol }] = await q("select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = 'lohn_klaerung_nummern') pol from pg_class c where c.oid = 'public.lohn_klaerung_nummern'::regclass");
    expect([rls, pol]).toEqual([true, 0]);
    const fn = await q(`select has_function_privilege('authenticated', '${FN}', 'execute') a, has_function_privilege('anon', '${FN}', 'execute') n, has_function_privilege('service_role', '${FN}', 'execute') s`);
    expect(fn[0]).toEqual({ a: true, n: false, s: false });
    expect(await als(LOHN, async () => { try { await q("select * from public.lohn_klaerung_nummern"); return "lu"; } catch { return "refusé"; } })).toBe("refusé");
    expect((await q("select klasse from public.tabellen_klassen where tabelle = 'lohn_klaerung_nummern'"))[0].klasse).toBe("betrieb");
  });
});
