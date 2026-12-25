// ============================================================
//  SRV2-SCHNELL (23.12.2026, compte 4) · 20261223625000 (la mémoire du verdict en 256 cases) et 20261223626000 (le pilote garde son plan).
//  PGlite, arbre entier, monde de banc.
//   ① le même verdict pour chaque sujet (Abläufe × étapes × signaux, inconnus, vides, null), clé du mot allumée et éteinte, jugé deux fois
//      dans la même instruction, dans un ordre puis dans l'autre ;
//   ② la mémoire se vide comme hier : dans UNE instruction qui change une classe, un modèle, le réglage ou la carte des clés, le verdict suit ;
//   ③ les fonctions du pilote : même valeur pour chaque bereich et chaque ligne du catalogue ; mêmes réponses de sept lectures, 4 comptes ;
//   ④ pose, rejeu, inverse à l'identique ; corps inattendu laissé tel quel.  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const KATALOG = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json"), "utf8")).ablaeufe;   // sans aucun nom de personne
const N = ["20261223625000_netz_schutz_memo_in_faechern_1223", "20261223626000_autopilot_plan_behalten_1223"];
const MIG = N.map((n) => lies(`supabase/migrations/${n}.sql`)); const INV = N.map((n) => lies(`supabase/rollback/${n}_inverse.sql`));
const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const LESEN = ["netz_zwilling_verlauf()", "netz_automatik_heute()", "zwilling_autonomie_lesen()", "netz_eskalation_lesen()", "zwilling_regler_lesen()", "netz_schutz_einstufung()", "zwilling_mein_zwilling_spiegeln()"];
let db; let BASIS;
const q = async (s, p) => (await db.query(s, p)).rows;
const karte = (m) => q("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...BASIS, ...PROD, "netz:zwilling_verlauf_1201": "an", "perf:netz_schutz_wort_1222": m, "perf:netz_wort_memo_1221": m })]);
const URTEILE = (o) => `select jsonb_agg(jsonb_build_array(a, n, s, r, r2) order by a nulls first, n nulls first, s nulls first) v from (
  select a, n, s, public.netz_motor_schutz(a, n, s) r, public.netz_motor_schutz(a, n, s) r2 from (select * from srv2_t order by ${o} offset 0) t offset 0) x`;
// une seule instruction : jugé, écrit, rejugé, quatre fois ; tout est annulé après
const FOLGE = `do $$ declare o text := ''; a text := (select id from public.tagesbericht_ablaeufe where archiviert_am is null order by id limit 1);
  f constant text := 'select string_agg(coalesce(public.netz_motor_schutz(t.a, t.n, t.s), ''~''), '','' order by t.a nulls first, t.n nulls first, t.s nulls first) from srv2_t t'; v text;
begin
  execute f into v; o := o || md5(v);
  update public.netz_schutz_klassen set kategorie = case kategorie when 'frei' then 'geld' else 'frei' end where art = 'signal' or element = a; execute f into v; o := o || ' ' || md5(v);
  update public.tagesbericht_ablaeufe set name = 'Lohnabrechnung Probe' where id = a; execute f into v; o := o || ' ' || md5(v);
  update public.app_config set value = value || '{"netz:schutz_erweitert_1202":"aus"}' where key = 'read_from'; execute f into v; o := o || ' ' || md5(v);
  update public.netz_motor_einstellungen set werte = werte || jsonb_build_object('schutz_extra', jsonb_build_array('signal=probe')) where id = 1; execute f into v; o := o || ' ' || md5(v);
  perform set_config('srv2.folge', o, false);
end $$`;
const aufnahme = async () => {
  const out = [];
  for (const m of ["an", "aus"]) {
    await karte(m); const s = {};
    s.urteile = (await q(URTEILE("a nulls first, n, s")))[0].v; s.umgekehrt = (await q(URTEILE("s desc nulls last, n desc, a desc")))[0].v;
    await db.exec("begin; alter table public.netz_schutz_klassen disable trigger user; alter table public.tagesbericht_ablaeufe disable trigger user; alter table public.app_config disable trigger user; alter table public.netz_motor_einstellungen disable trigger user"); try { await db.exec(FOLGE); s.folge = (await q("select current_setting('srv2.folge') f"))[0].f.split(" "); } finally { await db.exec("rollback"); }
    s.pilot = await q("select b, public.autopilot_bereich(b) ab, public.autopilot_stufe(b) st, public.zwilling_selbst_wert(b) w from unnest(array['netz','plan','terrain','ln','geld','res','verw','komm','global','ablaeufe','planung','finanzen','xx','',null]) b order by 1 nulls first");
    s.katalog = await q("select k.id, public.zwilling_autopilot_projekte(k.id) p from (select id from public.zwilling_katalog union all select null union all select 'gibt_es_nicht') k order by 1 nulls first");
    s.memo = (await q("select public.perf_netz_wort_memo_1221_an() m"))[0].m;
    for (const d of ["chefin", "einsatzleiter", "lohn", "mitarbeiter"]) for (const f of LESEN) {
      await db.exec("begin");
      try {
        await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === d).id, role: "authenticated" })]); await db.exec("set local role authenticated");
        let v; try { v = (await q(`select public.${f}::text v`))[0].v; } catch (e) { v = `fehler ${e.code} ${e.message}`; }
        s[`${d}/${f}`] = String(v).replace(/pt_[0-9a-f]{12}/g, "pt_").replace(/\d{4}-\d{2}-\d{2}[T ]\d{2}:[\d:.]+([+-]\d{2}(:?\d{2})?|Z)?/g, "…").replace(/"stand": "[0-9a-f]{32}"/g, "");
      } finally { await db.exec("rollback"); await q("select set_config('request.jwt.claims', '', false)"); }
    }
    out.push(s);
  }
  return out;
};
const alle = async () => (await q("select md5(string_agg(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, '') || p.proowner, '|' order by p.oid)) m from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'"))[0].m;
const formen = async () => q("select p.proname, l.lanname, p.provolatile, p.prosecdef, p.proconfig, p.proacl::text acl, pg_get_function_result(p.oid) r from pg_proc p join pg_language l on l.oid = p.prolang where p.pronamespace = 'public'::regnamespace and p.proname in ('netz_motor_schutz','autopilot_bereich','autopilot_stufe','zwilling_autopilot_projekte','zwilling_selbst_wert','perf_netz_wort_memo_1221_an','abwesenheit_stempel_1222') order by 1");

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await db.exec(lies("supabase/rollback/20261224016500_ablauf_faecher_1225_inverse.sql")); await db.exec(lies("supabase/rollback/20261224016400_einmal_rechnen_1225_inverse.sql"));   // de même
  await db.exec(lies("supabase/rollback/20261224007300_geld_stufe1_behalten_1224_inverse.sql"));   // 007300 est posée après : son retour d'abord
  await db.exec(lies("supabase/rollback/20261223636000_netz_schutz_urteil_behalten_1223_inverse.sql"));   // 636000 est posée après : son retour d'abord
  for (const i of [...INV].reverse()) await db.exec(i);
  BASIS = (await q("select value from public.app_config where key = 'read_from'"))[0].value;
  await db.exec("alter table public.tagesbericht_ablaeufe disable trigger user");
  for (const id of new Set(KATALOG.flatMap((a) => (a.schritte || []).map((s) => s.funktion_id).filter(Boolean)))) await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, 1) on conflict do nothing", [id, `Funktion ${id}`]);
  for (const a of KATALOG) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, JSON.stringify(a.schritte || [])]);
  await db.exec("alter table public.tagesbericht_ablaeufe enable trigger user");
  await db.exec(`create table public.srv2_t as with s(s) as (select element from public.netz_schutz_klassen where art = 'signal' union select unnest(array[null, '', 'signal=probe', 'lohn abrechnung', 'rechnung neu', 'ende:unbekannt', 'zeichen:' || chr(3) || '=x']))
    select a.id a, n.n, s.s from public.tagesbericht_ablaeufe a cross join (values (null::int), (0), (1), (2), (5), (9)) n(n) cross join (select s from s order by md5(coalesce(s, '~')) limit 6) s
    union select null, n, s from s cross join (values (null::int), (1)) n(n) union select x, n, null from (values ('unbekannt'), ('')) u(x) cross join (values (null::int), (1)) n(n);
    grant select on public.srv2_t to public`);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261223625000 et 626000 : la mémoire du verdict en cases, le pilote garde son plan", () => {
  it("①②③④", async () => {
    const vf = await formen(); const vor = await aufnahme(); const ff = await alle();   // après : la carte recrée des fonctions (déclencheurs)
    for (const m of MIG) await db.exec(m);
    const nf = await formen(); const nach = await aufnahme();
    for (const [i, s] of vor.entries()) for (const k of Object.keys(s)) expect(nach[i][k], `${i}/${k}`).toEqual(s[k]);
    expect(vor[0].urteile.filter((u) => u[0]).length).toBeGreaterThan(1500);                                        // plusieurs sujets par case
    expect(new Set(vor[0].urteile.map((u) => u[3])).size).toBeGreaterThan(4);                  // le banc distingue les verdicts
    for (const u of nach[0].urteile) expect(u[3]).toBe(u[4]);
    expect(vor[0].urteile).toEqual(vor[0].umgekehrt);
    expect(vor[0].folge.length).toBe(5); expect(new Set(vor[0].folge).size).toBeGreaterThan(3);   // chaque écriture change bien des verdicts
    expect(LESEN.filter((f) => !vor[0][`chefin/${f}`].startsWith("fehler"))).toEqual(LESEN);
    expect(nf.map((x) => ({ ...x, lanname: "" }))).toEqual(vf.map((x) => ({ ...x, lanname: "" }))); expect(nf.every((x) => x.lanname === "plpgsql")).toBe(true);
    const einmal = await alle(); for (const m of MIG) await db.exec(m); expect(await alle()).toBe(einmal);
    for (let r = 0; r < 2; r++) { for (const i of [...INV].reverse()) await db.exec(i); expect(await alle()).toBe(ff); }
    await db.exec("create or replace function public.zwilling_selbst_wert(p_bereich text) returns int language sql stable security definer set search_path = '' as $$ select 1 $$; create or replace function public.netz_motor_schutz(p_ablauf text, p_nr int, p_signal text) returns text language plpgsql stable security definer set search_path = '' as $$ begin return 'neu'; end $$");
    for (const m of MIG) await db.exec(m);
    expect((await formen()).find((x) => x.proname === "zwilling_selbst_wert").lanname).toBe("sql");
    expect((await q("select prosrc from pg_proc where proname = 'netz_motor_schutz'"))[0].prosrc).toBe(" begin return 'neu'; end ");
  }, 300000);
});
