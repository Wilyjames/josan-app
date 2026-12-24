// ============================================================
//  N1 (13.12.2026) · 20261213696200_n1_eskalation_katalog — Mission A6 (tableau final l. 160 ; concept ch. 7 et ch. 10,
//  règles 1, 4, 11) : l'escalade du Netz et le Relais tirent leurs destinataires de la règle unique du catalogue.
//  Clé netz:eskalation_katalog_1213 (+ zwilling:katalog_verteilung_1213 et zwilling:eine_verteilung_1213).
//   ① AUS — et AN mais une des deux clés du catalogue AUS : netz_motor_empfaenger (paliers 1-4, chaque Funktion × 10 jours)
//      et smart_relais_meine_profile (chaque compte) = sans 696200, à l'octet.
//   ② AN : palier 2 = la Vertretung du catalogue (zwilling_vertretung) du profil de la Funktion, compte présent selon la
//      règle unique ; palier 4 = la GF selon la règle unique ; personne → hier ; paliers 1 et 3 = sans 696200.
//      netz_verteilung_konten = zwilling_verteil_konten pour chaque profil du bureau (nur_hauptprofil AUS et AN).
//   ③ Relais AN : un compte du bureau lit pour zwilling_verteil_profile(lui) + ce qu'il remplace aujourd'hui ;
//      un Mitarbeiter : hier.
//   ④ lectures d'app_config d'une instruction : 2 Funktion-jours (paliers 2 et 4) contre 200 = le même coût.
//   ⑤ droits et inverse (corps d'hier à l'octet, rien d'effacé).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN, DROLES } from "../m2-s-droits/_welt.js";

const MIG = "20261213696200_n1_eskalation_katalog.sql";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const INV = lies("supabase/rollback/20261213696200_n1_eskalation_katalog_inverse.sql");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const J = JSON.stringify;
const scans = "(select sum(pg_stat_get_xact_numscans(x))::int from (select 'public.app_config'::regclass::oid x union all select i.indexrelid from pg_index i where i.indrelid = 'public.app_config'::regclass) y)";
const TAG = "2026-12-14";
const ALLE_AN = { "netz:eskalation_katalog_1213": "an", "zwilling:katalog_verteilung_1213": "an", "zwilling:eine_verteilung_1213": "an", "smart.staffelstab_lage": "ein" };
const SCHL = ["netz:eskalation_katalog_1213", "zwilling:katalog_verteilung_1213", "zwilling:eine_verteilung_1213", "smart.staffelstab_lage", "fix:nur_hauptprofil_1213"];
let neu; let alt;

async function decor(db) {
  const q = (s, p) => db.query(s, p);
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('n1_lohn', 'Banc Lohn', 1), ('n1_ohne', 'Banc ohne', 1), ('n1_qm', 'Banc QM', 1)");
  await q("insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values ('n1_lohn', 'lohn'), ('n1_qm', 'qm')");
  for (const [f, wer, art] of [["n1_lohn", "verwaltung", "haupt"], ["n1_lohn", "material", "vertretung"], ["n1_ohne", "verwaltung", "haupt"], ["n1_ohne", "material", "vertretung"],
    ["n1_qm", "verwaltung", "haupt"], ["n1_qm", "material", "vertretung"]]) {
    await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values (gen_random_uuid(), $1, $2, $3, '2026-01-01', 1)`, [KONTEN[wer].sub, f, art]);
  }
  // le catalogue : la Vertretung de « lohn » est « qm » ; « qm » n'en a pas
  await q("insert into public.zwilling_vertretung (profil, vertretung) values ('lohn', 'qm') on conflict (profil) do update set vertretung = 'qm'");
}
const schalter = (db, o) => db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) - $2::text[] || $1::jsonb where key = 'read_from'`, [J(o), SCHL]);
const EMPF = `select jsonb_agg(jsonb_build_object('f', f.id, 't', d::date, 'p', p, 'e', public.netz_motor_empfaenger(p, f.id, d::date)) order by f.id, d, p) r
  from public.tagesbericht_funktionen f cross join generate_series(date '2026-12-10', date '2026-12-19', interval '1 day') d cross join generate_series(1, 4) p`;
const eins = async (db, sql, p) => (await db.query(sql, p)).rows[0].r;
const empf = (db, p, f) => eins(db, `select public.netz_motor_empfaenger(${p}, '${f}', '${TAG}'::date) r`);
const relais = async (db, k) => {
  await db.query("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.query("savepoint s");
    try { return (await db.query("select public.smart_relais_meine_profile() r")).rows[0].r; } catch (e) { await db.query("rollback to savepoint s"); return `ERR ${e.code}`; }
  } finally { await db.query("rollback"); }
};

beforeAll(async () => {
  neu = await weltAufbauen();
  alt = await weltAufbauen({ ohne: [MIG] });
  await decor(neu); await decor(alt);
}, 1_800_000);

describe("N1 · 696200 : l'escalade du Netz et le Relais par la règle unique du catalogue", () => {
  it("① AUS, et AN sans une des clés du catalogue : destinataires et Relais = sans 696200, à l'octet", async () => {
    for (const o of [{ "smart.staffelstab_lage": "ein" }, { ...ALLE_AN, "zwilling:katalog_verteilung_1213": "aus" }, { ...ALLE_AN, "zwilling:eine_verteilung_1213": "aus" },
      { "netz:eskalation_katalog_1213": "an", "smart.staffelstab_lage": "ein", "fix:nur_hauptprofil_1213": "an" }]) {
      await schalter(neu, o); await schalter(alt, o);
      const [a, b] = [await eins(neu, EMPF), await eins(alt, EMPF)];
      expect(a.length).toBeGreaterThan(100);
      expect(J(a), J(o)).toBe(J(b));
      const rs = [];
      for (const k of Object.keys(KONTEN)) { const r = await relais(neu, k); rs.push(r); expect(J(r), `${k} ${J(o)}`).toBe(J(await relais(alt, k))); }
      expect(rs.filter((r) => Array.isArray(r)).length, "le Relais répond (clé smart.staffelstab_lage = ein)").toBeGreaterThan(10);
    }
  }, 900_000);

  it("② AN : palier 2 = la Vertretung du catalogue, palier 4 = la GF selon la règle unique ; personne → hier ; paliers 1 et 3 inchangés", async () => {
    for (const hp of [false, true]) {
      const o = { ...ALLE_AN, ...(hp ? { "fix:nur_hauptprofil_1213": "an" } : {}) };
      await schalter(neu, o); await schalter(alt, o);
      expect(await empf(neu, 2, "n1_lohn"), "Vertretung de « lohn » = « qm »").toEqual([KONTEN.qm.sub]);
      expect(await empf(alt, 2, "n1_lohn"), "hier : la Vertretung de la Funktion").toEqual([KONTEN.material.sub]);
      const gf = await eins(neu, "select public.zwilling_verteil_konten('chefin') r");
      expect(gf.length).toBeGreaterThan(0);
      expect(await empf(neu, 4, "n1_lohn"), "la GF selon la règle unique").toEqual(gf);
      for (const f of ["n1_ohne", "n1_qm"]) expect(J(await empf(neu, 2, f)), `${f} : pas de Vertretung du catalogue → hier`).toBe(J(await empf(alt, 2, f)));
      for (const f of ["n1_lohn", "n1_ohne", "n1_qm"]) for (const p of [1, 3]) expect(J(await empf(neu, p, f)), `${f} palier ${p}`).toBe(J(await empf(alt, p, f)));
      // la règle « profil → comptes » : netz_verteilung_konten = zwilling_verteil_konten, pour chaque profil du bureau
      const k = await eins(neu, `select jsonb_agg(jsonb_build_array(b, public.netz_verteilung_konten(b) = public.zwilling_verteil_konten(b))) r from unnest(public.zwilling_buero_profile()) b`);
      expect(k.every((x) => x[1] === true), J(k)).toBe(true);
      // la Vertretung du catalogue absente ce jour : hier
      await neu.query("begin");
      try {
        await neu.query("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, $2, $2, 'leitung')", [KONTEN.qm.sub, TAG]);
        expect(J(await empf(neu, 2, "n1_lohn"))).toBe(J(await empf(alt, 2, "n1_lohn")));
      } finally { await neu.query("rollback"); }
    }
  }, 900_000);

  it("③ Relais AN : un compte du bureau = zwilling_verteil_profile + ce qu'il remplace aujourd'hui ; un Mitarbeiter : hier", async () => {
    await schalter(neu, ALLE_AN); await schalter(alt, ALLE_AN);
    for (const k of DROLES) {
      const soll = await eins(neu, `select array(select distinct d from unnest(public.zwilling_verteil_profile($1::uuid)
        || coalesce((select array_agg(e ->> 'profil') from jsonb_array_elements(public.zwilling_vertreten_von($1::uuid, (now() at time zone 'Europe/Berlin')::date)) e), '{}'::text[])) d order by d) r`, [KONTEN[k].sub]);
      const ist = await relais(neu, k);
      if (soll.length) expect(ist, k).toEqual(soll); else expect(ist, k).toBe("ERR 42501");
    }
    for (const k of ["ma", "ma2"]) expect(J(await relais(neu, k)), k).toBe(J(await relais(alt, k)));
  }, 600_000);

  it("④ lectures d'app_config d'une instruction (clé AN) : 2 Funktion-jours (paliers 2 et 4) contre 200 = le même coût", async () => {
    await schalter(neu, ALLE_AN);
    // P1 (24.12) : fix:eine_abwesenheit_1217 est relue à chaque Funktion-jour ; 20261222125500 la retient par instruction, sous sa propre clé
    await neu.query("update public.app_config set value = value || '{\"perf:schluessel_einmal_1222\":\"an\"}' where key = 'read_from'");
    const SQL = (n) => `select count(*)::int r from generate_series(1, ${n}) g, unnest(public.netz_motor_empfaenger(2 + 2 * (g % 2), 'n1_lohn', date '2026-12-01' + (g % 20))) x`;
    const messen = async (n) => {
      await neu.query("begin");
      try {
        const v = await eins(neu, `select ${scans} r`);
        const r = await eins(neu, SQL(n));
        return { r, ac: (await eins(neu, `select ${scans} r`)) - v, l: await eins(neu, "select current_setting('josan.netz_eskalation_katalog_lesungen', true) r") };
      } finally { await neu.query("rollback"); }
    };
    const z = { klein: await messen(2), gross: await messen(200) };   // 2 : un palier 2 et un palier 4, comme le gros
    fs.appendFileSync(process.env.N1_NOTIZ || "/dev/null", `[n1-eskalation-katalog] ${J(z)}\n`);
    expect(z.gross.r).toBeGreaterThan(100);
    expect(z.gross.ac, J(z)).toBe(z.klein.ac);
    expect(z.gross.l).toBe("1");
  }, 600_000);

  it("⑤ droits et inverse : corps d'hier à l'octet, rien d'effacé", async () => {
    for (const f of ["netz_eskalation_katalog_an()", "netz_motor_empfaenger(int,text,date)", "netz_verteilung_konten(text)", "smart_relais_meine_profile()"]) {
      const r = (await neu.query(`select has_function_privilege('authenticated', 'public.${f}', 'execute') a, has_function_privilege('anon', 'public.${f}', 'execute') n`)).rows[0];
      expect(r, f).toEqual({ a: false, n: false });
    }
    const M1 = lies("supabase/migrations/20261201001100_netz_motor_lauf.sql");
    const M2 = lies("supabase/migrations/20261113432290_a2_smart_relais_zweitprofile.sql");
    const M3 = lies("supabase/migrations/20261213696000_n1_netz_traeger_verteilung.sql");
    expect(korpus(INV, "netz_motor_empfaenger")).toBe(korpus(M1, "netz_motor_empfaenger"));
    expect(korpus(INV, "smart_relais_meine_profile")).toBe(korpus(M2, "smart_relais_meine_profile"));
    expect(korpus(INV, "netz_verteilung_konten")).toBe(korpus(M3, "netz_verteilung_konten"));
    expect(INV).not.toMatch(/\b(drop|delete|truncate)\b/i);
    await neu.query("begin");
    try {
      await neu.exec(INV);
      for (const [f, sig, m] of [["netz_motor_empfaenger", "int,text,date", M1], ["smart_relais_meine_profile", "", M2], ["netz_verteilung_konten", "text", M3]]) {
        expect(await eins(neu, `select prosrc r from pg_proc where oid = 'public.${f}(${sig})'::regprocedure`), f).toBe(korpus(m, f));
      }
    } finally { await neu.query("rollback"); }
  });
});
