// ============================================================
//  TRAIN 42 · 20261113433850 — ist_person_zuordnen (433120) : une collision lève PT409,
//  plus 40001 (PostgREST 14 rejoue 40001 sans fin). DONNÉES INVENTÉES.
//  Monde : toutes les migrations SAUF 433850, puis 433850 au milieu du banc.
//  (0) AVANT : la collision de version lève 40001 (le banc est rouge sans 433850).
//  (1) APRÈS : la même collision lève PT409, même message, rien n'est écrit.
//  (2) le corps est celui d'avant à l'octet, aux 2 codes près ; 0 « 40001 » ; 2 « PT409 ».
//  (3) les autres refus gardent leur code (42501 interrupteur, 42501 droit, 22023 entrée).
//  (4) droits identiques (authenticated EXECUTE ; anon non).
//  (5) rejouable : 2e passage, corps inchangé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const HF = "20261113433850_ist_person_zuordnen_pt409.sql";
const CHEF = "00000000-0000-4000-8000-0000a1150850";
const t = (x) => JSON.stringify(x);
let db, hfDa, srcVor;
const admin = async (s, p) => {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claims', '', false)");
  return (await db.query(s, p)).rows;
};
const als = async (sub, s, p) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return { rows: (await db.query(s, p)).rows, fehler: null }; }
  catch (e) { return { rows: null, fehler: { code: e.code, message: String(e.message || e) } }; }
  finally { await db.exec("reset role"); }
};
const src = async () => (await admin("select p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'ist_person_zuordnen'"))[0].prosrc;
const IST = { "2026-W46_ma-x_0_1": { stunden: 8 } };
const zuordnen = (version) => als(CHEF, "select public.ist_person_zuordnen($1::bigint, $2::jsonb) r", [version, t([{ key: "2026-W46_ma-x_0_1", maId: "ma-x" }])]);
const schalter = (an) => admin("update public.app_config set value = case when $1 then value || '{\"zeit:ist_person_zuordnen\":\"an\"}'::jsonb else value - 'zeit:ist_person_zuordnen' end where key = 'read_from'", [an]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  hfDa = fs.existsSync(path.join(MIG, HF));
  for (const f of migrationsListe()) if (f !== HF) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await admin("insert into auth.users (id, email) values ($1, 'chef@a850.test') on conflict do nothing", [CHEF]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'chef@a850.test', 'administrator', 'master') on conflict (id) do update set role = excluded.role, drole = excluded.drole", [CHEF]);
  await admin("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await admin("insert into public.app_state (key, value, version) values ('state:ist', $1, 5) on conflict (key) do update set value = excluded.value, version = 5", [t(IST)]);
  await schalter(true);
  srcVor = await src();
}, 900000);
afterAll(async () => { if (db) await db.close(); });

const zustand = async () => (await admin("select md5(value) m, version from public.app_state where key = 'state:ist'"))[0];

describe("433850 · ist_person_zuordnen : PT409 au lieu de 40001", () => {
  it("(0) avant : la collision de version lève 40001", async () => {
    const z0 = await zustand();
    const r = await zuordnen(4);
    expect(r.fehler, t(r)).not.toBeNull();
    expect(r.fehler.message).toMatch(/IST_INZWISCHEN_GEAENDERT/);
    expect(r.fehler.code).toBe("40001");
    expect(await zustand()).toEqual(z0);
    expect((srcVor.match(/'40001'/g) || []).length).toBe(2);
  });

  it("(1) après 433850 : la même collision lève PT409, même message, rien n'est écrit", async () => {
    expect(hfDa, `Migration ${HF} fehlt`).toBe(true);
    await spielen(db, HF);
    const z0 = await zustand();
    const r = await zuordnen(4);
    expect(r.fehler, t(r)).not.toBeNull();
    expect(r.fehler.code).toBe("PT409");
    expect(r.fehler.message).toMatch(/IST_INZWISCHEN_GEAENDERT : die Stunden wurden inzwischen geändert \(Version 5, erwartet 4\)/);
    expect(await zustand()).toEqual(z0);
  });

  it("(2) le corps est celui d'avant à l'octet, aux 2 codes près", async () => {
    const nach = await src();
    expect(nach).toBe(srcVor.split("errcode = '40001'").join("errcode = 'PT409'"));
    expect(/40001/.test(nach)).toBe(false);
    expect((nach.match(/PT409/g) || []).length).toBe(2);
  });

  it("(3) les autres refus gardent leur code", async () => {
    await schalter(false);
    expect((await zuordnen(5)).fehler.code).toBe("42501");
    await schalter(true);
    const r = await als(CHEF, "select public.ist_person_zuordnen($1::bigint, $2::jsonb) r", [5, "[]"]);
    expect(r.fehler.code).toBe("22023");
    const fremd = "00000000-0000-4000-8000-0000a1150851";
    await admin("insert into auth.users (id, email) values ($1, 'ma@a850.test') on conflict do nothing", [fremd]);
    await admin("insert into public.profiles (id, email, role, drole) values ($1, 'ma@a850.test', 'mitarbeiter', 'mitarbeiter') on conflict (id) do nothing", [fremd]);
    const r2 = await als(fremd, "select public.ist_person_zuordnen($1::bigint, $2::jsonb) r", [5, t([{ key: "k", maId: "ma-x" }])]);
    expect(r2.fehler.code).toBe("42501");
  });

  it("(4) droits identiques : authenticated EXECUTE, anon non", async () => {
    const g = (await admin(`select has_function_privilege('authenticated', 'public.ist_person_zuordnen(bigint, jsonb)', 'EXECUTE') a,
                                   has_function_privilege('anon', 'public.ist_person_zuordnen(bigint, jsonb)', 'EXECUTE') n`))[0];
    expect(g).toEqual({ a: true, n: false });
  });

  it("(5) rejouable : un 2e passage ne change rien", async () => {
    const s1 = await src();
    await spielen(db, HF);
    expect(await src()).toBe(s1);
  });

  it("(6) 0 DELETE / TRUNCATE / DROP dans le fichier", () => {
    const code = fs.readFileSync(path.join(MIG, HF), "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(/\b(delete|truncate|drop)\b/i.test(code)).toBe(false);
  });
});
