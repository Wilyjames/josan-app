// ============================================================
//  N1 (13.12.2026) · 20261213695100_n1_glocke_hauptprofil_einmal — zwilling_nur_hauptprofil_an garde la clé
//  fix:nur_hauptprofil_1213 pour l'instruction : glocke_empfaenger (corps inchangé) la lit UNE fois par instruction au lieu d'une fois par cloche.
//   ① mêmes destinataires : monde avec 695100 contre monde sans elle — toutes les formes d'adresse (konto:, ma:*, ma:x,
//      dispo, dispo:<chaque profil du bureau>, adresses vides ou inconnues), clé AUS et AN, avec des comptes en plus.
//   ② une clé basculée DANS la transaction : vue tout de suite, comme sans 695100.
//   ③ lectures d'app_config d'UNE instruction : 1 adresse contre 50 = le même coût ; sans 695100 il croît.
//   ④ droits : zwilling_nur_hauptprofil_an service_role seul ; glocke_empfaenger : corps et droits d'hier.
//   ⑤ l'inverse rend le corps de 20261213121300 à l'octet et n'efface rien.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = "20261213695100_n1_glocke_hauptprofil_einmal.sql";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const INV = lies("supabase/rollback/20261213695100_n1_glocke_hauptprofil_einmal_inverse.sql");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const J = JSON.stringify;
const scans = "(select sum(pg_stat_get_xact_numscans(x))::int from (select 'public.app_config'::regclass::oid x union all select i.indexrelid from pg_index i where i.indrelid = 'public.app_config'::regclass) y)";
const PROFILE = ["master", "chefin", "einsatzleiter", "lohn", "fuhrpark", "verwaltung", "qm", "material", "unterkunft", "fahrgemeinschaft", "statistiker"];
let neu; let alt;

async function decor(db) {
  for (let i = 0; i < 24; i += 1) {
    const id = `00000000-0000-4000-8000-${String(900000 + i).padStart(12, "0")}`;
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [id, `n1-${i}@banc`]);
    await db.query(`insert into public.profiles (id, email, role, drole, droles, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)`,
      [id, `n1-${i}@banc`, i % 6 === 5 ? "mitarbeiter" : "disposition", PROFILE[i % PROFILE.length], i % 3 ? [PROFILE[(i + 3) % PROFILE.length]] : [], `Banc ${i}`, i % 7 !== 6]);
  }
}
const schalter = (db, an) => db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) - 'fix:nur_hauptprofil_1213' || $1::jsonb where key = 'read_from'`,
  [J(an ? { "fix:nur_hauptprofil_1213": "an" } : {})]);
const ADRESSEN = () => [`konto:${KONTEN.chefin.sub}`, "konto:", "ma:*", "ma:anna-a", "ma:", "dispo", "dispo:", "dispo:gibtsnicht", "irgendwas", "",
  ...PROFILE.map((p) => `dispo:${p}`)];
const ALLE = `select jsonb_agg(jsonb_build_object('an', a, 'e', (select coalesce(jsonb_agg(x order by x), '[]') from public.glocke_empfaenger(a) x)) order by o) r
  from unnest($1::text[]) with ordinality u(a, o)`;
const eins = async (db, sql, p) => (await db.query(sql, p)).rows[0].r;

beforeAll(async () => {
  neu = await weltAufbauen();
  alt = await weltAufbauen({ ohne: [MIG] });
  await decor(neu); await decor(alt);
}, 1_800_000);

describe("N1 · 695100 : glocke_empfaenger, la clé du profil principal une fois par instruction", () => {
  it("① mêmes destinataires que sans 695100, pour chaque forme d'adresse, clé AUS et AN", async () => {
    for (const an of [false, true]) {
      await schalter(neu, an); await schalter(alt, an);
      const [a, b] = [await eins(neu, ALLE, [ADRESSEN()]), await eins(alt, ALLE, [ADRESSEN()])];
      expect(J(a), `clé ${an}`).toBe(J(b));
      expect(a.filter((x) => x.e.length > 0).length, `clé ${an} : des adresses ont des destinataires`).toBeGreaterThan(8);
    }
  }, 300_000);

  it("② la clé basculée DANS la transaction : vue tout de suite, comme sans 695100", async () => {
    const res = [];
    for (const db of [neu, alt]) {
      await schalter(db, false);
      await db.query("begin");
      try {
        const r = [await eins(db, ALLE, [["dispo:chefin", "dispo:lohn"]])];
        await db.query("update public.app_config set value = value || '{\"fix:nur_hauptprofil_1213\":\"an\"}' where key = 'read_from'");
        r.push(await eins(db, ALLE, [["dispo:chefin", "dispo:lohn"]]));
        res.push(r);
      } finally { await db.query("rollback"); }
    }
    expect(J(res[0])).toBe(J(res[1]));
  }, 300_000);

  it("③ lectures d'app_config d'une instruction : 1 adresse contre 50 = le même coût ; sans 695100 il croît", async () => {
    const SQL = (n) => `select count(*)::int r from generate_series(1, ${n}) g, public.glocke_empfaenger('dispo:' || (array['chefin','lohn','fuhrpark','qm','material'])[1 + g % 5]) x`;
    const messen = async (db, n) => {
      await db.query("begin");
      try {
        const v = await eins(db, `select ${scans} r`);
        const r = await eins(db, SQL(n));
        return { r, ac: (await eins(db, `select ${scans} r`)) - v, l: await eins(db, "select current_setting('josan.zwilling_nur_hauptprofil_lesungen', true) r") };
      } finally { await db.query("rollback"); }
    };
    const z = {};
    for (const an of [false, true]) {
      for (const [name, db] of [["neu", neu], ["alt", alt]]) { await schalter(db, an); z[`${name}_${an ? "an" : "aus"}`] = { klein: await messen(db, 1), gross: await messen(db, 50) }; }
    }
    fs.appendFileSync(process.env.N1_NOTIZ || "/dev/null", `[n1-glocke] ${J(z)}\n`);
    for (const k of ["an", "aus"]) {
      expect(z[`neu_${k}`].gross.r, k).toBe(z[`alt_${k}`].gross.r);
      expect(z[`neu_${k}`].gross.ac, J(z)).toBe(z[`neu_${k}`].klein.ac);
      expect(z[`neu_${k}`].gross.l, J(z)).toBe("1");
      expect(z[`alt_${k}`].gross.ac, `contrôle : sans 695100 la lecture croît ${J(z)}`).toBeGreaterThan(z[`alt_${k}`].klein.ac + 40);
    }
  }, 300_000);

  it("④ droits : zwilling_nur_hauptprofil_an service_role seul ; glocke_empfaenger : corps et droits d'hier", async () => {
    const r = (await neu.query(`select has_function_privilege('authenticated', 'public.zwilling_nur_hauptprofil_an()', 'execute') a,
      has_function_privilege('anon', 'public.zwilling_nur_hauptprofil_an()', 'execute') n, has_function_privilege('service_role', 'public.zwilling_nur_hauptprofil_an()', 'execute') s,
      (select provolatile from pg_proc where oid = 'public.zwilling_nur_hauptprofil_an()'::regprocedure) v`)).rows[0];
    expect(r).toEqual({ a: false, n: false, s: true, v: "s" });
    const glocke = async (db) => (await db.query("select prosrc, proacl::text a, prosecdef d, provolatile v from pg_proc where oid = 'public.glocke_empfaenger(text)'::regprocedure")).rows[0];
    expect(await glocke(neu)).toEqual(await glocke(alt));
  });

  it("⑤ l'inverse rend le corps de 20261213121300 à l'octet, n'efface rien", async () => {
    const M1213 = lies("supabase/migrations/20261213121300_zwilling_nur_hauptprofil.sql");
    expect(korpus(INV, "zwilling_nur_hauptprofil_an")).toBe(korpus(M1213, "zwilling_nur_hauptprofil_an"));
    expect(INV).not.toMatch(/\b(drop|delete|truncate)\b/i);
    await neu.query("begin");
    try {
      await neu.exec(INV);
      expect(await eins(neu, "select prosrc r from pg_proc where oid = 'public.zwilling_nur_hauptprofil_an()'::regprocedure")).toBe(korpus(M1213, "zwilling_nur_hauptprofil_an"));
    } finally { await neu.query("rollback"); }
  });
});
