// ============================================================
//  M2.s-edge · S-EDGE-01 — la migration 20261111427000 jouée sur PGlite :
//  push_abos_archivieren sort l'abonnement mort du circuit et le range dans
//  push_subscriptions_archiv, SANS ses clés ; seul service_role l'appelle ;
//  rejouée, elle ne fait rien de plus. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const P = "00000000-0000-4000-8000-0000000e0427";
const ep = (n) => "https://fcm.googleapis.com/fcm/send/" + String(n).padEnd(40, "x");

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`insert into auth.users (id, email) values ('${P}', 's-edge@x.invalid') on conflict do nothing`);
  await db.exec(`insert into public.profiles (id, email, role, aktiv) values ('${P}', 's-edge@x.invalid', 'mitarbeiter', true) on conflict (id) do nothing`);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("S-EDGE-01 · push_abos_archivieren", () => {
  it("la ligne quitte le circuit, entre à l'archive sans ses clés ; l'autre appareil reste", async () => {
    const [a, b] = await q(`insert into public.push_subscriptions (profile_id, endpoint, keys, user_agent)
      values ($1, $2, '{"p256dh":"GEHEIM-P","auth":"GEHEIM-A"}', 'Banc A'), ($1, $3, '{"p256dh":"x","auth":"y"}', 'Banc B') returning id`, [P, ep("a"), ep("b")]);
    expect((await q(`select public.push_abos_archivieren($1::uuid[], 'tot') n`, [[a.id]]))[0].n).toBe(1);
    expect((await q(`select id from public.push_subscriptions where profile_id = $1`, [P])).map((r) => r.id)).toEqual([b.id]);
    const arch = await q(`select * from public.push_subscriptions_archiv where id = $1`, [a.id]);
    expect(arch).toHaveLength(1);
    expect(arch[0].profile_id).toBe(P);
    expect(arch[0].endpoint).toBe(ep("a"));
    expect(arch[0].grund).toBe("tot");
    expect(arch[0].archiviert_am).toBeTruthy();
    expect(JSON.stringify(arch[0])).not.toMatch(/GEHEIM/);
    expect((await q(`select column_name from information_schema.columns where table_name = 'push_subscriptions_archiv'`)).map((r) => r.column_name)).not.toContain("keys");
  });
  it("rejouée / id inconnu / liste vide : 0, rien ne bouge", async () => {
    const vor = (await q(`select count(*)::int n from public.push_subscriptions_archiv`))[0].n;
    const [a] = await q(`select id from public.push_subscriptions_archiv limit 1`);
    expect((await q(`select public.push_abos_archivieren($1::uuid[]) n`, [[a.id, "00000000-0000-4000-8000-00000000dead"]]))[0].n).toBe(0);
    expect((await q(`select public.push_abos_archivieren('{}'::uuid[]) n`))[0].n).toBe(0);
    expect((await q(`select public.push_abos_archivieren(null) n`))[0].n).toBe(0);
    expect((await q(`select count(*)::int n from public.push_subscriptions_archiv`))[0].n).toBe(vor);
  });
  it("motif inconnu : refus ; seul service_role exécute ; l'archive est fermée aux comptes", async () => {
    await expect(q(`select public.push_abos_archivieren(array['00000000-0000-4000-8000-00000000dead']::uuid[], 'laune')`)).rejects.toThrow(/Grund/);
    const r = async (rolle, was) => (await q(`select ${was} x`, []))[0].x;
    expect(await r("", `has_function_privilege('authenticated', 'public.push_abos_archivieren(uuid[],text)', 'EXECUTE')`)).toBe(false);
    expect(await r("", `has_function_privilege('anon', 'public.push_abos_archivieren(uuid[],text)', 'EXECUTE')`)).toBe(false);
    expect(await r("", `has_function_privilege('service_role', 'public.push_abos_archivieren(uuid[],text)', 'EXECUTE')`)).toBe(true);
    expect((await q(`select count(*)::int n from pg_policies where tablename = 'push_subscriptions_archiv'`))[0].n).toBe(0);   // RLS sans policy : fermée
    expect((await q(`select relrowsecurity x from pg_class where oid = 'public.push_subscriptions_archiv'::regclass`))[0].x).toBe(true);
    expect((await q(`select klasse from public.tabellen_klassen where tabelle = 'push_subscriptions_archiv'`))[0].klasse).toBe("system");
  });
});
