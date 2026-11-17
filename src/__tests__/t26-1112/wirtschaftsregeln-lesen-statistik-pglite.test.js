// ============================================================================
//  T26 (12.11.2026) — statistik_wirtschaftsregeln : lecture réservée aux
//  profils qui ont la statistique, derrière read_from["statistik:regeln_lesen"].
//  Migration 20261112402190. DONNÉES INVENTÉES.
// ============================================================================
//  ⓪ la policy nouvelle est RESTRICTIVE, SELECT seulement ; aucune autre
//    policy de la table ne change.
//  ① AUS (absent, « aus », autre valeur) : chaque lecture = le monde sans la
//    migration.
//  ② EIN : MA, compte sans profil, Dispo sans statistique (einsatzleiter)
//    → 0 ligne ; statistiker, GF (chefin), administrator (master) lisent comme aujourd'hui.
//    ROUGE SANS LE CORRECTIF : T26_OHNE=1 joue le même banc sans la migration.
//  ③ rejouable ; rollback (valeur retirée) → comme ①.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261112402190_t26_wirtschaftsregeln_lesen_statistik.sql";
const OHNE = process.env.T26_OHNE === "1";
const SCHALTER = "statistik:regeln_lesen";
const U = {
  statistiker: "00000000-0000-4000-8000-0000000a2601",
  chefin: "00000000-0000-4000-8000-0000000a2602",
  master: "00000000-0000-4000-8000-0000000a2603",          // drole master = administrator
  einsatzleiter: "00000000-0000-4000-8000-0000000a2604",
  ma: "00000000-0000-4000-8000-0000000a2605",
  ohneprofil: "00000000-0000-4000-8000-0000000a2606",
};
const MIT_STATISTIK = ["statistiker", "chefin", "master"];
const OHNE_STATISTIK = ["einsatzleiter", "ma", "ohneprofil"];

async function bauen(mitNeu) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitNeu || f !== NEU) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  for (const [drole, id] of Object.entries(U)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, drole + "@t26.test"]);
    if (drole === "ma") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'm-1', 'Anna Muster')", [id, drole + "@t26.test"]);
    else if (drole !== "ohneprofil") await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, drole + "@t26.test", drole]);
  }
  await q("insert into public.statistik_wirtschaftsregeln (schluessel, wert_zahl) values ('t26.probe', 1) on conflict do nothing");
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  const als = async (sub, fn) => {
    await db.exec("begin");
    try {
      if (sub) {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
        await db.exec("set local role authenticated");
      }
      return await fn();
    } catch (e) { return "fehler " + (e.code || "?"); } finally { await db.exec("rollback"); }
  };
  const messen = async () => {
    const r = {};
    for (const [n, sub] of [...Object.entries(U), ["ohne-anmeldung", null]]) {
      r[n] = await als(sub, async () => (await q("select count(*)::int n from public.statistik_wirtschaftsregeln"))[0].n);
    }
    return r;
  };
  const schalte = async (wert) => {
    if (wert == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER]);
    else await q("update public.app_config set value = jsonb_set(value, array[$1], to_jsonb($2::text), true) where key = 'read_from'", [SCHALTER, wert]);
  };
  return { db, q, messen, schalte };
}

let A, heute, aus, ausWort, fremd, ein, policies, policiesHeute;
const policyListe = (q) => q("select policyname::text n, permissive::text p, cmd::text c, qual::text u from pg_policies where tablename = 'statistik_wirtschaftsregeln' order by 1");
beforeAll(async () => {
  const W = await bauen(false);
  heute = await W.messen();
  policiesHeute = await policyListe(W.q);
  await W.db.close();
  A = await bauen(!OHNE);
  aus = await A.messen();
  await A.schalte("aus"); ausWort = await A.messen();
  await A.schalte("ja"); fremd = await A.messen();
  await A.schalte("ein"); ein = await A.messen();
  await A.schalte(null);
  policies = await policyListe(A.q);
}, 900_000);
afterAll(async () => { if (A) await A.db.close(); });

describe("T26 · ⓪ forme", () => {
  it("une seule policy nouvelle, restrictive, SELECT ; les autres inchangées", () => {
    const neu = policies.filter((p) => !policiesHeute.some((h) => h.n === p.n));
    expect(neu.map(({ n, p, c }) => ({ n, p, c }))).toEqual([{ n: "t26_regeln_nur_statistik", p: "RESTRICTIVE", c: "SELECT" }]);
    expect(policies.filter((p) => p.n !== "t26_regeln_nur_statistik")).toEqual(policiesHeute);
  });
  it("aujourd'hui (sans la migration) tout compte connecté lit les seuils (le constat)", () => {
    for (const n of [...MIT_STATISTIK, ...OHNE_STATISTIK]) expect(heute[n], n).toBeGreaterThan(0);
  });
});

describe("T26 · ① AUS = l'app d'aujourd'hui", () => {
  it("absent, « aus », toute autre valeur : chaque lecture comme sans la migration", () => {
    expect(Object.keys(aus).length).toBe(Object.keys(U).length + 1);
    expect(aus).toEqual(heute);
    expect(ausWort).toEqual(heute);
    expect(fremd).toEqual(heute);
  });
});

describe("T26 · ② EIN", () => {
  it("MA, compte sans profil, Dispo sans statistique : 0 ligne", () => {
    for (const n of OHNE_STATISTIK) expect(ein[n], n).toBe(0);
  });
  it("profils avec la statistique et sans connexion : comme aujourd'hui", () => {
    for (const n of [...MIT_STATISTIK, "ohne-anmeldung"]) {
      expect(ein[n], n).toBe(heute[n]);
      expect(ein[n], n).toBeGreaterThan(0);
    }
  });
});

describe("T26 · ③ rejouable, rollback", () => {
  it("la migration rejouée : mêmes policies, même verdict sous EIN", async () => {
    if (OHNE) return expect(OHNE).toBe(false);
    await spielen(A.db, NEU);
    expect(await policyListe(A.q)).toEqual(policies);
    await A.schalte("ein");
    expect(await A.messen()).toEqual(ein);
    await A.schalte(null);
  });
  it("rollback (valeur retirée) : comme aujourd'hui", async () => {
    await A.schalte("ein"); await A.schalte(null);
    expect(await A.messen()).toEqual(heute);
  });
});
