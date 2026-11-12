// ============================================================
//  M2 · 12.11.2026 — « permission denied for table notifications » (prod,
//  2026-11-12T10:09:06.841Z). DATEN ERFUNDEN. Toutes les migrations, PGlite.
//  ① Le message EXACT n'est rendu qu'au rôle anon : anon n'a AUCUN grant sur
//    public.notifications (authenticated : SELECT, UPDATE ; INSERT/DELETE
//    retirés à anon et authenticated, 20260925090000:57-58).
//  ② authenticated n'y tombe jamais : sur les lignes d'un autre, la RLS filtre
//    (0 ligne, 0 erreur) ; INSERT/DELETE donnent le même message → aucun chemin
//    client n'en fait (relevé : seulement select/update).
//  ③ aucune fonction SECURITY INVOKER du schéma public ne touche notifications ;
//    les déclencheurs qui y écrivent sont SECURITY DEFINER ; la table n'est
//    plus dans la publication realtime (20261105030400).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const A = "00000000-0000-4000-8000-00000000a101";
const B = "00000000-0000-4000-8000-00000000b202";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
async function als(rolle, sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(sub ? { sub, role: rolle } : { role: rolle })]);
  await db.exec(`set role ${rolle}`);
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return { code: e.code, message: String(e.message || e) }; } };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  for (const [id, m] of [[A, "a"], [B, "b"]]) {
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [id, `${m}.notif@test`]);
    await db.query("insert into public.profiles (id, email, role) values ($1, $2, 'mitarbeiter') on conflict (id) do nothing", [id, `${m}.notif@test`]);
  }
  await db.query(`insert into public.notifications (empfaenger_id, typ, titel, text, quelle_id) values ($1, 'info', 'Testmeldung', 'erfunden', 'q-notif-1')`, [A]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("notifications · « permission denied for table notifications »", () => {
  it("① anon (requête sans jeton de session) : le message EXACT, en lecture comme en écriture", async () => {
    const lesen = await als("anon", null, () => fehler(q("select id from public.notifications where empfaenger_id = $1", [A])));
    expect(lesen).toEqual({ code: "42501", message: "permission denied for table notifications" });
    const setzen = await als("anon", null, () => fehler(q("update public.notifications set gelesen_am = now() where quelle_id = 'q-notif-1'")));
    expect(setzen).toEqual({ code: "42501", message: "permission denied for table notifications" });
  });

  it("② authenticated : jamais ce message en lecture/mise à jour (RLS filtre) ; seuls INSERT/DELETE le rendent", async () => {
    const fremd = await als("authenticated", B, async () => ({ f: await fehler(q("select id from public.notifications where empfaenger_id = $1", [A])), n: (await q("select count(*)::int n from public.notifications")).length }));
    expect(fremd.f).toBeNull();
    expect(await als("authenticated", B, () => q("select id from public.notifications where empfaenger_id = $1", [A]))).toEqual([]);
    expect(await als("authenticated", B, () => fehler(q("update public.notifications set gelesen_am = now() where quelle_id = 'q-notif-1'")))).toBeNull();
    expect((await als("authenticated", A, () => q("select quelle_id from public.notifications"))).map((r) => r.quelle_id)).toEqual(["q-notif-1"]);
    expect(await als("authenticated", A, () => fehler(q("delete from public.notifications where quelle_id = 'q-notif-1'"))))
      .toEqual({ code: "42501", message: "permission denied for table notifications" });
  });

  it("③ aucune fonction SECURITY INVOKER ne touche notifications ; triggers écrivains DEFINER ; hors publication realtime", async () => {
    expect(await q(`select p.oid::regprocedure::text f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and not p.prosecdef and p.prosrc ~* '(from|into|update|join)\\s+(public\\.)?notifications\\b'`)).toEqual([]);
    expect(await q(`select count(*)::int n from pg_publication_tables where tablename = 'notifications'`)).toEqual([{ n: 0 }]);
  });
});
