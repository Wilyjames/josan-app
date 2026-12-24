// ============================================================
//  N1 (13.12.2026) · 20261213696000_n1_netz_traeger_verteilung — Mission Z1, ligne 182 : le moteur des Abläufe du Netz
//  LIT la règle unique zwilling_verteil_profile (Träger résolu) pour choisir qui porte une étape. Clé
//  zwilling:eine_verteilung_1213 (HF4), AUS par défaut.
//   ① clé AUS : netz_motor_traeger et netz_motor_empfaenger (paliers 1-4) = sans 696000, à l'octet, pour chaque Funktion
//      × 10 jours (avec et sans fix:nur_hauptprofil_1213).
//   ② clé AN : la Funktion d'Abteilung « lohn » portée par un compte qui ne porte pas « lohn » → le premier compte présent
//      qui le porte selon zwilling_verteil_profile ; le porteur qui le porte : hier ; Funktion sans Abteilung : hier ;
//      personne de présent : hier ; nur_hauptprofil AN + Träger choisi par la propriétaire : lui ; le palier 1 suit.
//   ③ lectures d'app_config d'UNE instruction (clé AN) : 1 Funktion-jour contre 200 = le même coût ; la liste des comptes
//      d'un profil calculée une fois par instruction.
//   ④ droits : service_role seul.  ⑤ l'inverse rend le corps de 20261201001100 à l'octet et n'efface rien.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = "20261213696000_n1_netz_traeger_verteilung.sql";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const INV = lies("supabase/rollback/20261213696000_n1_netz_traeger_verteilung_inverse.sql");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const J = JSON.stringify;
const scans = "(select sum(pg_stat_get_xact_numscans(x))::int from (select 'public.app_config'::regclass::oid x union all select i.indexrelid from pg_index i where i.indrelid = 'public.app_config'::regclass) y)";
const NEBEN = "ffffffff-0000-4000-8000-000000960001";   // porte « lohn » en profil secondaire ; id le plus grand : après le titulaire dans l'ordre des comptes
const TAG = "2026-12-14";   // un lundi
let neu; let alt;

async function decor(db) {
  const q = (s, p) => db.query(s, p);
  await q("insert into auth.users (id, email) values ($1, 'n1-neben@banc') on conflict do nothing", [NEBEN]);
  await q("insert into public.profiles (id, email, role, drole, droles, name, aktiv) values ($1, 'n1-neben@banc', 'disposition', 'teamleiter', '{lohn}', 'Banc Neben', true)", [NEBEN]);
  for (const [id, rolle, haupt] of [["n1_lohn_fremd", "lohn", "verwaltung"], ["n1_lohn_eigen", "lohn", "lohn"], ["n1_ohne_abt", null, "verwaltung"],
    ["n1_lnb", "lnb", "verwaltung"], ["n1_qm_eigen", "qm", "qm"]]) {
    await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, 1)", [id, `Banc ${id}`]);
    if (rolle) await q("insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values ($1, $2)", [id, rolle]);
    await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values (gen_random_uuid(), $1, $2, 'haupt', '2026-01-01', null)`,
      [KONTEN[haupt].sub, id]);
  }
}
const schalter = (db, o) => db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) - 'zwilling:eine_verteilung_1213' - 'fix:nur_hauptprofil_1213' || $1::jsonb where key = 'read_from'`, [J(o)]);
const ALLE = `select jsonb_agg(jsonb_build_object('f', f.id, 't', d::date, 'tr', public.netz_motor_traeger(f.id, d::date),
    'e', jsonb_build_array(public.netz_motor_empfaenger(1, f.id, d::date), public.netz_motor_empfaenger(2, f.id, d::date), public.netz_motor_empfaenger(3, f.id, d::date)))
    order by f.id, d) r
  from public.tagesbericht_funktionen f cross join generate_series(date '2026-12-10', date '2026-12-19', interval '1 day') d`;
const tr = async (db, f) => (await db.query("select public.netz_motor_traeger($1, $2::date) r", [f, TAG])).rows[0].r;
const eins = async (db, sql) => (await db.query(sql)).rows[0].r;

beforeAll(async () => {
  neu = await weltAufbauen();
  alt = await weltAufbauen({ ohne: [MIG, "20261213696150_n1_verteilung_an_zurueck.sql"] });   // 696150 corrige 696000 (nom netz_verteilung_an rendu à T16) : sans 696000, sans son correctif
  await decor(neu); await decor(alt);
}, 1_800_000);

describe("N1 · 696000 : netz_motor_traeger lit zwilling_verteil_profile (clé zwilling:eine_verteilung_1213)", () => {
  it("① clé AUS : porteurs et destinataires (paliers 1-3) = sans 696000, à l'octet (avec et sans nur_hauptprofil)", async () => {
    for (const o of [{}, { "fix:nur_hauptprofil_1213": "an" }]) {
      await schalter(neu, o); await schalter(alt, o);
      const [a, b] = [await eins(neu, ALLE), await eins(alt, ALLE)];
      expect(a.length).toBeGreaterThan(40);
      expect(J(a), J(o)).toBe(J(b));
    }
  }, 600_000);

  it("② clé AN : le porteur qui ne porte pas le profil de la Funktion cède au premier compte présent qui le porte ; sinon hier", async () => {
    await schalter(neu, { "zwilling:eine_verteilung_1213": "an" }); await schalter(alt, { "zwilling:eine_verteilung_1213": "an" });
    const fremd = await tr(neu, "n1_lohn_fremd");
    expect(fremd).toMatchObject({ traeger: KONTEN.lohn.sub, art: "haupt", quelle: "verteil_profile", profil: "lohn", vorher: KONTEN.verwaltung.sub });
    expect({ ...fremd, traeger: KONTEN.verwaltung.sub, quelle: undefined, profil: undefined, vorher: undefined }).toEqual({ ...(await tr(alt, "n1_lohn_fremd")), quelle: undefined, profil: undefined, vorher: undefined });
    for (const f of ["n1_lohn_eigen", "n1_ohne_abt", "n1_qm_eigen"]) expect(J(await tr(neu, f)), f).toBe(J(await tr(alt, f)));
    expect((await eins(neu, `select public.netz_motor_empfaenger(1, 'n1_lohn_fremd', '${TAG}'::date) r`))).toEqual([KONTEN.lohn.sub]);
    await neu.query("begin");
    try {
      // le premier porteur absent : le suivant (le profil secondaire, clé nur_hauptprofil AUS)
      await neu.query("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values (gen_random_uuid(), $1, $2, $2, 'leitung')", [KONTEN.lohn.sub, TAG]);
      expect(await tr(neu, "n1_lohn_fremd")).toMatchObject({ traeger: NEBEN, quelle: "verteil_profile" });
      // nur_hauptprofil AN : « lohn » = son profil principal seul (absent) → personne de présent : hier
      await neu.query("update public.app_config set value = value || '{\"fix:nur_hauptprofil_1213\":\"an\"}' where key = 'read_from'");
      expect(J(await tr(neu, "n1_lohn_fremd"))).toBe(J(await tr(alt, "n1_lohn_fremd")));
      // la propriétaire choisit le compte secondaire comme Träger de « lohn » : lui
      await neu.query("insert into public.zwilling_profil_traeger (profil, konto) values ('lohn', $1)", [NEBEN]);
      expect(await tr(neu, "n1_lohn_fremd")).toMatchObject({ traeger: NEBEN, quelle: "verteil_profile", vorher: KONTEN.verwaltung.sub });
      // personne ne porte « lnb » de présent : hier
      await neu.query("update public.profiles set aktiv = false where id = $1", [KONTEN.lnb.sub]);
      expect(J(await tr(neu, "n1_lnb"))).toBe(J(await tr(alt, "n1_lnb")));
    } finally { await neu.query("rollback"); }
  }, 600_000);

  it("③ lectures d'app_config d'une instruction (clé AN) : 1 Funktion-jour contre 200 = le même coût ; comptes d'un profil une fois", async () => {
    await schalter(neu, { "zwilling:eine_verteilung_1213": "an" });
    // P1 (24.12) : fix:eine_abwesenheit_1217 est relue à chaque Funktion-jour ; 20261222125500 la retient par instruction, sous sa propre clé
    await neu.query("update public.app_config set value = value || '{\"perf:schluessel_einmal_1222\":\"an\"}' where key = 'read_from'");
    const SQL = (n) => `select count(*) filter (where public.netz_motor_traeger('n1_lohn_fremd', date '2026-12-01' + (g % 20)) ->> 'quelle' = 'verteil_profile')::int r from generate_series(1, ${n}) g`;
    const messen = async (n) => {
      await neu.query("begin");
      try {
        const v = await eins(neu, `select ${scans} r`);
        const r = await eins(neu, SQL(n));
        return { r, ac: (await eins(neu, `select ${scans} r`)) - v, k: await eins(neu, "select current_setting('josan.netz_verteilung_konten_lesungen', true) r"),
          l: await eins(neu, "select current_setting('josan.netz_verteilung_lesungen', true) r") };
      } finally { await neu.query("rollback"); }
    };
    const z = { klein: await messen(1), gross: await messen(200) };
    fs.appendFileSync(process.env.N1_NOTIZ || "/dev/null", `[n1-netz-traeger] ${J(z)}\n`);
    expect(z.gross.r).toBeGreaterThan(100);
    expect(z.gross.ac, J(z)).toBe(z.klein.ac);
    expect({ k: z.gross.k, l: z.gross.l }, J(z)).toEqual({ k: "1", l: "1" });
  }, 600_000);

  it("④ droits : service_role seul", async () => {
    for (const f of ["netz_verteilung_an()", "netz_verteilung_konten(text)", "netz_motor_traeger(text,date)"]) {
      const r = (await neu.query(`select has_function_privilege('authenticated', 'public.${f}', 'execute') a, has_function_privilege('anon', 'public.${f}', 'execute') n,
        has_function_privilege('service_role', 'public.${f}', 'execute') s`)).rows[0];
      expect(r, f).toEqual({ a: false, n: false, s: true });
    }
  });

  it("⑤ l'inverse rend le corps de 20261201001100 à l'octet, n'efface rien", async () => {
    const M = lies("supabase/migrations/20261201001100_netz_motor_lauf.sql");
    expect(korpus(INV, "netz_motor_traeger")).toBe(korpus(M, "netz_motor_traeger"));
    expect(INV).not.toMatch(/\b(drop|delete|truncate)\b/i);
    await neu.query("begin");
    try {
      await neu.exec(INV);
      expect(await eins(neu, "select prosrc r from pg_proc where oid = 'public.netz_motor_traeger(text,date)'::regprocedure")).toBe(korpus(M, "netz_motor_traeger"));
    } finally { await neu.query("rollback"); }
  });
});
