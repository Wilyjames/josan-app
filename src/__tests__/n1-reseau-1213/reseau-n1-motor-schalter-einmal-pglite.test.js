// ============================================================
//  N1 (13.12.2026) · 20261213620200_n1_motor_schalter_einmal — netz_motor_schalter lit les clés du moteur UNE fois par
//  instruction (cache d'instruction) ; sous netz:schutz_erweitert_1202 AUS, netz_motor_stufe ne relit plus read_from à
//  chaque niveau.
//   ① même résultat : monde avec 620200 contre monde sans elle — netz_motor_schalter (3 clés, une clé inconnue, null) et
//      netz_motor_stufe sur le décor de taille prod (13 Abläufe, tous les éléments × 4 actions × simulation oui/non),
//      sous 6 jeux de clés : JSON identique à l'octet.
//   ② une clé basculée DANS la transaction (et dans la même instruction d'une fonction qui écrit) : vue tout de suite.
//   ③ lectures d'app_config d'UNE instruction (schutz AUS, moteur AN) : ne croissent plus avec le nombre d'éléments ;
//      sans 620200 elles croissent.
//   ④ droits : service_role seul.  ⑤ l'inverse rend le corps de 20261201001000 à l'octet et n'efface rien.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
import { netzVolumen } from "../../lib/zwilling/__tests__/_netz-volumen.js";

const MIG = "20261213620200_n1_motor_schalter_einmal.sql";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const INV = lies("supabase/rollback/20261213620200_n1_motor_schalter_einmal_inverse.sql");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const J = JSON.stringify;
const scans = "(select sum(pg_stat_get_xact_numscans(x))::int from (select 'public.app_config'::regclass::oid x union all select i.indexrelid from pg_index i where i.indrelid = 'public.app_config'::regclass) y)";
const SCHLUESSEL = ["zwilling:alle_sinne_1213", "netz:schutz_erweitert_1202", "netz:stufen_1201", "netz:motor_1201", "zwilling:regler_1213"];
let neu; let alt;

async function decor(db) {
  await netzVolumen(db);
  await db.query(`create table public.banc_n1_el as select a.id a, null::int n from public.tagesbericht_ablaeufe a where a.archiviert_am is null union all
    select a.id, (s->>'nr')::int from public.tagesbericht_ablaeufe a, jsonb_array_elements(case when jsonb_typeof(a.schritte)='array' then a.schritte else '[]' end) s
     where a.archiviert_am is null`);
  await db.query(`insert into public.netz_motor_stufen (art, element, aktion, stufe) select distinct 'ablauf', a, 'alle', 1 + abs(hashtext(a)) % 3 from public.banc_n1_el
    on conflict (art, element, aktion) do update set stufe = excluded.stufe`);
}
const schalter = (db, o) => db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) - $2::text[] || $1::jsonb where key = 'read_from'`, [J(o), SCHLUESSEL]);
const SCHALTER = `select jsonb_agg(jsonb_build_object('k', k, 'r', public.netz_motor_schalter(k)) order by o) r
  from unnest(array['netz:motor_1201', 'netz:stufen_1201', 'netz:testmodus_1201', 'netz:unbekannt', null]) with ordinality x(k, o)`;
const STUFEN = (lim = 100000) => `select coalesce(jsonb_agg(jsonb_build_object('a', e.a, 'n', e.n, 'k', k, 's', sim, 'r', public.netz_motor_stufe(k, e.a, e.n, null, sim)) order by e.a, e.n nulls first, k, sim), '[]') r
  from (select * from public.banc_n1_el order by a, n nulls first limit ${lim}) e cross join unnest(array['starten','schliessen','weitergeben','erinnern']) k cross join unnest(array[false, true]) sim`;
const eins = async (db, sql) => (await db.query(sql)).rows[0].r;

beforeAll(async () => {
  neu = await weltAufbauen();
  alt = await weltAufbauen({ ohne: [MIG] });
  await decor(neu); await decor(alt);
}, 1_800_000);

describe("N1 · 620200 : netz_motor_schalter, les clés du moteur une fois par instruction", () => {
  it("① même résultat que sans 620200 (les clés, et les niveaux du Netz au volume), sous 6 jeux de clés", async () => {
    for (const o of [{}, { "netz:motor_1201": "an" }, { "netz:stufen_1201": "an", "netz:motor_1201": "an" }, { "netz:stufen_1201": "aus", "netz:motor_1201": "an" },
      { "netz:stufen_1201": "an", "netz:motor_1201": "an", "zwilling:regler_1213": "an", "zwilling:alle_sinne_1213": "an" },
      { "netz:stufen_1201": "an", "netz:motor_1201": "an", "netz:schutz_erweitert_1202": "an" }]) {
      await schalter(neu, o); await schalter(alt, o);
      expect(J(await eins(neu, SCHALTER)), J(o)).toBe(J(await eins(alt, SCHALTER)));
      const [sn, sa] = [await eins(neu, STUFEN()), await eins(alt, STUFEN())];
      expect(sn.length).toBeGreaterThan(400);
      expect(J(sn), J(o)).toBe(J(sa));
    }
  }, 900_000);

  it("② une clé basculée DANS la transaction, et dans la même instruction : vue tout de suite, comme sans 620200", async () => {
    const res = [];
    for (const db of [neu, alt]) {
      await schalter(db, { "netz:motor_1201": "an" });
      await db.query("begin");
      try {
        await db.query(`create function pg_temp.n1_kippen() returns jsonb language plpgsql volatile as $k$ declare a boolean; b boolean; begin
          a := public.netz_motor_schalter('netz:stufen_1201');
          update public.app_config set value = value || '{"netz:stufen_1201":"an"}' where key = 'read_from';
          b := public.netz_motor_schalter('netz:stufen_1201');
          return jsonb_build_array(a, b); end $k$`);
        const r = [await eins(db, "select pg_temp.n1_kippen() r")];
        r.push(await eins(db, "select public.netz_motor_schalter('netz:stufen_1201') r"));
        await db.query("update public.app_config set value = value - 'netz:motor_1201' where key = 'read_from'");
        r.push(await eins(db, "select public.netz_motor_schalter('netz:motor_1201') r"));
        r.push(await eins(db, "select public.netz_motor_stufe('starten', 'ablauf_01', null, null) r"));
        res.push(r);
      } finally { await db.query("rollback"); }
    }
    expect(J(res[0])).toBe(J(res[1]));
    expect(res[0].slice(0, 3)).toEqual([[false, true], true, false]);
  }, 300_000);

  it("③ lectures d'app_config d'une instruction (schutz AUS, moteur AN) : netz_motor_schalter = un coût fixe ; netz_motor_stufe économise une lecture par niveau", async () => {
    // netz_motor_schalter compté seule ; sur netz_motor_stufe, ce que 620200 économise (la lecture de zwilling:alle_sinne_1213
    // par élément, s'il en reste, est l'affaire de rouge-t4 et pèse pareil des deux côtés)
    const SCH = (lim) => `select count(*) filter (where public.netz_motor_schalter('netz:stufen_1201'))::int r from (select * from public.banc_n1_el order by a, n nulls first limit ${lim}) e
      cross join unnest(array['starten','schliessen','weitergeben','erinnern']) k`;
    const messen = async (db, sql) => {
      await db.query("begin");
      try {
        const v = await eins(db, `select ${scans} r`);
        const r = await eins(db, sql);
        return { n: Array.isArray(r) ? r.filter((x) => !x.s).length : r, ac: (await eins(db, `select ${scans} r`)) - v,
          l: await eins(db, "select current_setting('josan.netz_motor_schalter_lesungen', true) r") };
      } finally { await db.query("rollback"); }
    };
    const z = {};
    for (const [name, db] of [["neu", neu], ["alt", alt]]) {
      await schalter(db, { "netz:stufen_1201": "an", "netz:motor_1201": "an" });
      z[name] = { klein: await messen(db, SCH(1)), gross: await messen(db, SCH(100000)), stufen: await messen(db, STUFEN()) };
    }
    fs.appendFileSync(process.env.N1_NOTIZ || "/dev/null", `[n1-motor-schalter] ${J(z)}\n`);
    expect(z.neu.gross.n).toBeGreaterThan(z.neu.klein.n * 20);
    expect(z.neu.gross.ac, J(z)).toBe(z.neu.klein.ac);   // un coût fixe par instruction
    expect(z.neu.gross.l, J(z)).toBe("1");
    expect(z.alt.gross.ac, `contrôle : sans 620200 la lecture croît ${J(z)}`).toBeGreaterThan(z.alt.klein.ac + 100);
    expect(z.alt.stufen.ac - z.neu.stufen.ac, J(z)).toBe(z.neu.stufen.n - 1);   // netz_motor_stufe : une lecture de moins par niveau non simulé
    expect(z.neu.stufen.l).toBe("1");
  }, 900_000);

  it("④ droits : service_role seul", async () => {
    const r = (await neu.query(`select has_function_privilege('authenticated', 'public.netz_motor_schalter(text)', 'execute') a,
      has_function_privilege('anon', 'public.netz_motor_schalter(text)', 'execute') n, has_function_privilege('service_role', 'public.netz_motor_schalter(text)', 'execute') s`)).rows[0];
    expect(r).toEqual({ a: false, n: false, s: true });
  });

  it("⑤ l'inverse rend le corps de 20261201001000 à l'octet, n'efface rien", async () => {
    const GRUND = lies("supabase/migrations/20261201001000_netz_motor_grund.sql");
    expect(korpus(INV, "netz_motor_schalter")).toBe(korpus(GRUND, "netz_motor_schalter"));
    expect(INV).not.toMatch(/\b(drop|delete|truncate)\b/i);
    await neu.query("begin");
    try {
      await neu.exec(INV);
      expect(await eins(neu, "select prosrc r from pg_proc where oid = 'public.netz_motor_schalter(text)'::regprocedure")).toBe(korpus(GRUND, "netz_motor_schalter"));
    } finally { await neu.query("rollback"); }
  });
});
