// ============================================================
//  N1 (13.12.2026) · 20261213620100_n1_eine_hand_regler_einmal — zwilling_eine_hand_netz lit la clé du Regler UNE fois
//  par instruction (zwilling_regler_tx) au lieu de trois fois par élément.
//   ① même résultat : monde avec 620100 contre monde sans elle — zwilling_eine_hand_netz pour chaque ancre « modell »
//      (+ un Ablauf sans ancre), et netz_motor_stufe sur le décor de taille prod (13 Abläufe, tous les éléments × 4
//      actions × simulation oui/non), sous 4 jeux de clés, niveaux d'autonomie 1…4 posés : JSON identique à l'octet.
//   ② une clé basculée DANS la transaction (Regler, puis niveau d'autonomie) : vue tout de suite, comme hier.
//   ③ lectures d'app_config d'UNE instruction (Zwilling AN) : ne croissent plus avec le nombre d'éléments
//      (1 élément contre tous) ; avant 620100 elles croissaient. Une lecture de la clé du Regler par instruction.
//   ④ droits : zwilling_regler_tx et zwilling_eine_hand_netz — service_role seul (42501 pour le client).
//   ⑤ l'inverse rend le corps de 20261213120000 à l'octet et n'efface rien.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { netzVolumen } from "../../lib/zwilling/__tests__/_netz-volumen.js";

const MIG = "20261213620100_n1_eine_hand_regler_einmal.sql";
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const INV = lies("supabase/rollback/20261213620100_n1_eine_hand_regler_einmal_inverse.sql");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const J = JSON.stringify;
const SCHL = { "netz:stufen_1201": "an", "netz:motor_1201": "an", "zwilling:regler_1213": "an" };
const scans = "(select sum(pg_stat_get_xact_numscans(x))::int from (select 'public.app_config'::regclass::oid x union all select i.indexrelid from pg_index i where i.indrelid = 'public.app_config'::regclass) y)";
let neu; let alt;

async function decor(db) {
  await netzVolumen(db);
  // décor prod : chaque Ablauf a sa ligne du catalogue (ancre « modell » prise parmi les lignes déjà ancrées)
  await db.query(`with k as (select katalog_id, row_number() over (order by element) - 1 i from public.zwilling_anker where art = 'modell'),
      a as (select id, row_number() over (order by id) - 1 i from public.tagesbericht_ablaeufe where archiviert_am is null)
    insert into public.zwilling_anker (art, element, katalog_id, sicher, notiz)
    select 'modell', a.id, k.katalog_id, true, 'banc N1' from a join k on k.i = a.i % (select count(*) from k) on conflict do nothing`);
  // niveaux d'autonomie 1…4 sur une partie des lignes (les autres : le défaut du catalogue)
  await db.query(`insert into public.zwilling_autonomie (katalog_id, stufe)
    select katalog_id, 1 + (row_number() over (order by element))::int % 4 from public.zwilling_anker where art = 'modell' and element like 'ablauf%'
    on conflict (katalog_id) do update set stufe = excluded.stufe`);
  await db.query(`create table public.banc_n1_el as select a.id a, null::int n from public.tagesbericht_ablaeufe a where a.archiviert_am is null union all
    select a.id, (s->>'nr')::int from public.tagesbericht_ablaeufe a, jsonb_array_elements(case when jsonb_typeof(a.schritte)='array' then a.schritte else '[]' end) s
     where a.archiviert_am is null`);
  await db.query(`insert into public.netz_motor_stufen (art, element, aktion, stufe) select distinct 'ablauf', a, 'alle', 3 from public.banc_n1_el
    on conflict (art, element, aktion) do update set stufe = 3`);
}
const schalter = (db, o) => db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) - 'zwilling:alle_sinne_1213' - 'netz:schutz_erweitert_1202'
  - 'netz:stufen_1201' - 'netz:motor_1201' - 'zwilling:regler_1213' || $1::jsonb where key = 'read_from'`, [J(o)]);
const HAND = `select coalesce(jsonb_agg(jsonb_build_object('e', e, 'r', public.zwilling_eine_hand_netz(e)) order by e), '[]') r
  from (select element e from public.zwilling_anker where art = 'modell' union all select 'ohne_anker_n1') x`;
const STUFEN = (lim = 100000) => `select coalesce(jsonb_agg(jsonb_build_object('a', e.a, 'n', e.n, 'k', k, 's', sim, 'r', public.netz_motor_stufe(k, e.a, e.n, null, sim)) order by e.a, e.n nulls first, k, sim), '[]') r
  from (select * from public.banc_n1_el order by a, n nulls first limit ${lim}) e cross join unnest(array['starten','schliessen','weitergeben','erinnern']) k cross join unnest(array[false, true]) sim`;
const eins = async (db, sql) => (await db.query(sql)).rows[0].r;

beforeAll(async () => {
  neu = await weltAufbauen();
  alt = await weltAufbauen({ ohne: [MIG] });
  await decor(neu); await decor(alt);
}, 1_800_000);

describe("N1 · 620100 : zwilling_eine_hand_netz, la clé du Regler une fois par instruction", () => {
  it("① même résultat que sans 620100 (ancres, et niveaux du Netz au volume), sous 4 jeux de clés", async () => {
    for (const o of [{}, { ...SCHL, "zwilling:alle_sinne_1213": "an" }, { "zwilling:alle_sinne_1213": "an", "netz:stufen_1201": "an", "netz:motor_1201": "an" },
      { ...SCHL, "zwilling:alle_sinne_1213": "an", "netz:schutz_erweitert_1202": "an" }]) {
      await schalter(neu, o); await schalter(alt, o);
      const [hn, ha] = [await eins(neu, HAND), await eins(alt, HAND)];
      expect(J(hn), J(o)).toBe(J(ha));
      const [sn, sa] = [await eins(neu, STUFEN()), await eins(alt, STUFEN())];
      expect(J(sn), J(o)).toBe(J(sa));
      if (o["zwilling:regler_1213"] && !o["netz:schutz_erweitert_1202"]) {
        expect(sn.filter((x) => x.r.hand).length, J(o)).toBeGreaterThan(100);
        expect(new Set(hn.filter((x) => x.r).map((x) => x.r.hand.stufe)).size, "niveaux 1…4 couverts").toBeGreaterThanOrEqual(3);
        expect(hn.some((x) => x.r && x.r.hand.darf), "au moins une ligne « darf »").toBe(true);
      }
    }
  }, 900_000);

  it("② une clé ou un niveau basculés DANS la transaction : vus tout de suite, comme sans 620100", async () => {
    const res = [];
    for (const db of [neu, alt]) {
      await schalter(db, { ...SCHL, "zwilling:alle_sinne_1213": "an" });
      await db.query("begin");
      try {
        const kat = (await db.query("select katalog_id k from public.zwilling_anker where art = 'modell' and element = 'ablauf_01'")).rows[0].k;
        const r = [await eins(db, "select public.zwilling_eine_hand_netz('ablauf_01') r")];
        await db.query("update public.app_config set value = value - 'zwilling:regler_1213' where key = 'read_from'");
        r.push(await eins(db, "select public.zwilling_eine_hand_netz('ablauf_01') r"));
        await db.query("update public.app_config set value = value || '{\"zwilling:regler_1213\":\"an\"}' where key = 'read_from'");
        await db.query("insert into public.zwilling_autonomie (katalog_id, stufe) values ($1, 4) on conflict (katalog_id) do update set stufe = 4", [kat]);
        r.push(await eins(db, "select public.zwilling_eine_hand_netz('ablauf_01') r"));
        r.push(await eins(db, "select public.netz_motor_stufe('starten', 'ablauf_01', null, null) r"));
        res.push(r);
      } finally { await db.query("rollback"); }
    }
    expect(J(res[0])).toBe(J(res[1]));
    expect(res[0][1].hand.stufe).toBe(1);   // Regler AUS : rien au-dessus de 1
    expect(res[0][2].hand.stufe).toBeGreaterThanOrEqual(res[0][0].hand.stufe);
  }, 300_000);

  it("③ lectures d'app_config d'une instruction : zwilling_eine_hand_netz sur tous les éléments = un coût fixe (une lecture du Regler), plus rien par élément", async () => {
    // compté sur zwilling_eine_hand_netz appelée seule (la lecture de zwilling:alle_sinne_1213 dans netz_motor_stufe est l'affaire
    // de rouge-t4) ; netz_motor_stufe au volume est noté pour information
    const EL = (lim) => `select count(*) filter (where h is not null)::int r from (select public.zwilling_eine_hand_netz(e.a) h
      from (select * from public.banc_n1_el order by a, n nulls first limit ${lim}) e cross join generate_series(1, 4) k) x`;
    const messen = async (db, sql) => {
      await db.query("begin");
      try {
        const v = await eins(db, `select ${scans} r`);
        const n = await eins(db, sql);
        return { n, ac: (await eins(db, `select ${scans} r`)) - v, rl: await eins(db, "select current_setting('josan.zwilling_regler_lesungen', true) r") };
      } finally { await db.query("rollback"); }
    };
    const z = {};
    for (const [name, db] of [["neu", neu], ["alt", alt]]) {
      await schalter(db, { ...SCHL, "zwilling:alle_sinne_1213": "an" });
      z[name] = { klein: await messen(db, EL(1)), gross: await messen(db, EL(100000)) };
      await schalter(db, SCHL);
      const aus = (await messen(db, STUFEN())).ac;
      await schalter(db, { ...SCHL, "zwilling:alle_sinne_1213": "an" });
      z[name].stufen_an_minus_aus = (await messen(db, STUFEN())).ac - aus;
    }
    fs.appendFileSync(process.env.N1_NOTIZ || "/dev/null", `[n1-eine-hand] ${J(z)}\n`);
    expect(z.neu.gross.n).toBeGreaterThan(100);
    expect(z.neu.gross.n).toBe(z.alt.gross.n);
    expect(z.neu.gross.ac, J(z)).toBe(z.neu.klein.ac);   // un coût fixe par instruction
    expect(z.neu.gross.rl, J(z)).toBe("1");
    expect(z.alt.gross.ac, `contrôle : sans 620100 la lecture croît ${J(z)}`).toBeGreaterThan(z.alt.klein.ac + 100);
    expect(z.neu.stufen_an_minus_aus, J(z)).toBeLessThan(z.alt.stufen_an_minus_aus);
  }, 900_000);

  it("④ droits : service_role seul", async () => {
    for (const f of ["zwilling_regler_tx()", "zwilling_eine_hand_netz(text)"]) {
      const r = (await neu.query(`select has_function_privilege('authenticated', 'public.${f}', 'execute') a, has_function_privilege('anon', 'public.${f}', 'execute') n,
        has_function_privilege('service_role', 'public.${f}', 'execute') s`)).rows[0];
      expect(r, f).toEqual({ a: false, n: false, s: true });
    }
    expect(KONTEN.chefin).toBeTruthy();
  });

  it("⑤ l'inverse rend le corps de 20261213120000 à l'octet, n'efface rien", async () => {
    const F4 = lies("supabase/migrations/20261213120000_zwilling_alle_sinne.sql");
    expect(korpus(INV, "zwilling_eine_hand_netz")).toBe(korpus(F4, "zwilling_eine_hand_netz"));
    expect(INV).not.toMatch(/\b(drop|delete|truncate)\b/i);
    await neu.query("begin");
    try {
      await neu.exec(INV);
      expect(await eins(neu, "select prosrc r from pg_proc where oid = 'public.zwilling_eine_hand_netz(text)'::regprocedure")).toBe(korpus(F4, "zwilling_eine_hand_netz"));
      expect(await eins(neu, "select to_regprocedure('public.zwilling_regler_tx()') is not null r")).toBe(true);
    } finally { await neu.query("rollback"); }
  });
});
