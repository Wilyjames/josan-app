// ============================================================
//  06.11.2026 · LOT « anrufen-glocke » (partie B) — LE SERVEUR NOMME LE
//  MELDER, LE PAYLOAD JAMAIS. Migration 20261106140200, jouée sur PGlite avec
//  TOUTES les migrations, par la même porte que l'app
//  (`select public.glocke_senden($1::jsonb)` en `authenticated`).
//
//   ① un MA forge `anrufen_ma` = un autre → le serveur écrit LE SIEN (le
//     source_key de sa fiche = son id dans les Stammdaten) ;
//   ② un MA forge `anrufen: [{ tel }]` → le serveur le retire ;
//   ③ une session Dispo n'obtient jamais d'anrufen_ma (même forgé) ;
//   ④ hors des trois Meldungen, rien n'est ajouté ;
//   ⑤ aucune lecture de notifications d'autrui n'est ouverte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const DISPO = "00000000-0000-4000-8000-0000a4100001";
const MA1   = "00000000-0000-4000-8000-0000a4100003";
const MA2   = "00000000-0000-4000-8000-0000a4100004";

let db, M1, M2;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const wert = async (sql, p) => Object.values((await q(sql, p))[0] || {})[0];
const als = (sub) => db.query("select set_config('request.jwt.claims', $1, false)",
  [JSON.stringify({ sub, role: "authenticated" })]);
const senden = async (liste) => (await q("select public.glocke_senden($1::jsonb) as r", [JSON.stringify(liste)]))[0].r;
const daten = async (quelle) => (await q("select daten from public.notifications where quelle_id = $1", [quelle])).map((z) => z.daten);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const liste = migrationsListe();
  expect(liste).toContain("20261106140200_anrufen_glocke_melder_vom_server.sql");
  for (const f of liste) await spielen(db, f);
  await db.exec("set timezone to 'UTC'");
  await supabaseTischrechte(db);
  M1 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-A01', 'Erster Melder') returning id");
  M2 = await wert("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-A02', 'Zweiter Mann') returning id");
  await db.exec(`insert into auth.users (id, email) values
    ('${DISPO}', 'leitung@beispiel.de'), ('${MA1}', 'ma1@beispiel.de'), ('${MA2}', 'ma2@beispiel.de');`);
  await db.query(`insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values
      ($1, 'leitung@beispiel.de', 'disposition', 'einsatzleiter', '{}', true, null, null),
      ($2, 'ma1@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-A01', $4),
      ($3, 'ma2@beispiel.de', 'mitarbeiter', null, '{}', true, 'MA-A02', $5)`,
    [DISPO, MA1, MA2, M1, M2]);
}, 300000);

afterAll(async () => { if (db) await db.close(); });
beforeEach(async () => { await db.exec("reset role"); await db.exec("delete from public.notifications"); });

const meldung = (id, extra = {}) => ({ id, an: "dispo:einsatzleiter", typ: "ma_notfall",
  prioritaet: "kritisch", titel: "🚨 Notfall-Standort", text: "Standort", ziel: { view: "msgs" }, ...extra });

describe("anrufen (B) — glocke_senden nomme le Melder", () => {
  it("① un MA forge anrufen_ma = un autre : le serveur écrit le sien", async () => {
    await als(MA1);
    await senden([meldung("ma-meldung:m1:dispo:einsatzleiter", { anrufen_ma: "MA-A02" })]);
    const d = await daten("ma-meldung:m1:dispo:einsatzleiter");
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) expect(x.anrufen_ma).toBe("MA-A01");
  });

  it("① bis — sans rien forger, les trois Meldungen portent le Melder", async () => {
    await als(MA1);
    await senden([meldung("p1", { typ: "ma_problem" }), meldung("a1", { typ: "ma_absage" }), meldung("n1")]);
    for (const id of ["p1", "a1", "n1"]) for (const x of await daten(id)) expect(x.anrufen_ma).toBe("MA-A01");
  });

  it("② un MA forge anrufen: [{ tel }] : le serveur le retire", async () => {
    await als(MA1);
    await senden([meldung("f2", { anrufen: [{ name: "X", tel: "+491701234567" }], melder: "bleibt" })]);
    const d = await daten("f2");
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) {
      expect(x).not.toHaveProperty("anrufen");
      expect(JSON.stringify(x)).not.toMatch(/1701234567/);
      expect(x.melder).toBe("bleibt");          // le reste de daten voyage comme avant
    }
  });

  it("③ une session Dispo n'obtient jamais d'anrufen_ma, même forgé", async () => {
    await als(DISPO);
    await senden([meldung("d1", { anrufen_ma: "MA-A02", anrufen: [{ tel: "+491701234567" }] })]);
    const d = await daten("d1");
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) expect(x).toBeNull();     // plus rien d'autre : daten vide → NULL
  });

  it("④ hors des trois Meldungen, rien n'est ajouté (et le forgé est retiré)", async () => {
    await als(MA1);
    await senden([{ id: "nb1", an: "dispo", typ: "nachricht", titel: "Hallo", anrufen_ma: "MA-A02" }]);
    for (const x of await daten("nb1")) expect(x).toBeNull();
  });

  it("⑤ aucune lecture de notifications d'autrui n'est ouverte", async () => {
    await als(MA1);
    await senden([meldung("v1")]);
    await als(MA2);
    await db.exec("set role authenticated");
    try {
      const sicht = await q("select quelle_id from public.notifications");
      expect(sicht).toEqual([]);
    } finally { await db.exec("reset role"); }
    const pol = await q("select count(*)::int as n from pg_policy where polrelid = 'public.notifications'::regclass and polcmd in ('r', '*')");
    expect(pol[0].n).toBe(1);
  });

  it("la fonction garde sa forme : SECURITY DEFINER, search_path fixé, même signature, pas d'anon", async () => {
    const f = (await q(`select p.prosecdef, p.proconfig, pg_get_function_identity_arguments(p.oid) as args,
        has_function_privilege('anon', p.oid, 'execute') as anon
      from pg_proc p where p.proname = 'glocke_senden' and p.pronamespace = 'public'::regnamespace`));
    expect(f).toHaveLength(1);
    expect(f[0].prosecdef).toBe(true);
    expect(f[0].args).toBe("p_liste jsonb");
    expect(String(f[0].proconfig)).toMatch(/search_path=public/);
    expect(f[0].anon).toBe(false);
  });
});
