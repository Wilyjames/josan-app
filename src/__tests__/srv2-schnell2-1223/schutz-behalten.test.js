// ============================================================
//  SRV2-SCHNELL (23.12.2026, compte 4) · 20261223636000 — le verdict de protection gardé d'une demande à l'autre.
//  PGlite, arbre entier, monde de banc.
//   ① le même verdict pour chaque sujet, clé du mot allumée et éteinte, mémoire vide PUIS mémoire pleine ; mêmes réponses de sept lectures, 4 comptes ;
//   ② la mémoire sert vraiment, et ne sert plus dès qu'une seule des choses dont dépend un verdict change (chacune des six tables, chaque fonction du juge) ;
//   ③ tout ce que le juge lit est dans l'empreinte (tables et fonctions, tirées du code de la base elle-même) ;
//   ④ annulé = rien gardé de faux ; lecture seule = rien d'écrit ; fermé à tous ; pose, rejeu, inverse à l'identique ; corps inattendu laissé tel quel.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const KATALOG = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json"), "utf8")).ablaeufe;   // sans aucun nom de personne
const N = ["20261223636000_netz_schutz_urteil_behalten_1223"];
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
const aufnahme = async (vorher = async () => {}) => {
  const out = [];
  for (const m of ["an", "aus"]) {
    await karte(m); await vorher(); const s = {};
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
  await db.exec(lies("supabase/rollback/20261224007300_geld_stufe1_behalten_1224_inverse.sql"));   // 007300 est posée après : son retour d'abord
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

const memo = async () => (await q("select count(*)::int n, count(distinct abdruck)::int a, min(abdruck) x from public.netz_schutz_urteile_1223"))[0];
const leer = () => q("delete from public.netz_schutz_urteile_1223");
const voll = async () => { await leer(); await q(URTEILE("a, n, s")); };
const ohneTrigger = (an) => db.exec(["netz_schutz_klassen", "tagesbericht_ablaeufe", "app_config", "netz_motor_einstellungen", "netz_echt_alles", "netz_steuerung_versionen"].map((t) => `alter table public.${t} ${an ? "enable" : "disable"} trigger user`).join(";"));
const URT = async () => (await q(URTEILE("a, n, s")))[0].v.map((u) => u[3]);

describe("20261223636000 : le verdict de protection gardé d'une demande à l'autre", () => {
  it("① même verdict, mêmes réponses, mémoire vide puis pleine ; ④ pose, rejeu, inverse", async () => {
    const vf = await formen(); const vor = await aufnahme(); const ff = await alle();
    for (const m of MIG) await db.exec(m);
    const nf = await formen();
    for (const [wie, vorher] of [["leer", leer], ["voll", voll]]) {
      const nach = await aufnahme(vorher);
      for (const [i, s] of vor.entries()) for (const k of Object.keys(s)) expect(nach[i][k], `${wie}/${i}/${k}`).toEqual(s[k]);
    }
    expect(vor[0].urteile.length).toBeGreaterThan(1500); expect(new Set(vor[0].urteile.map((u) => u[3])).size).toBeGreaterThan(4);
    expect(new Set(vor[0].folge).size).toBeGreaterThan(3);
    expect(LESEN.filter((f) => !vor[0][`chefin/${f}`].startsWith("fehler"))).toEqual(LESEN);
    expect(nf).toEqual(vf);
    const einmal = await alle(); for (const m of MIG) await db.exec(m); expect(await alle()).toBe(einmal);
    for (let r = 0; r < 2; r++) { for (const i of INV) await db.exec(i); expect(await alle()).toBe(ff); }
    expect((await q("select to_regclass('public.netz_schutz_urteile_1223') t, (select count(*)::int from public.tabellen_klassen where tabelle = 'netz_schutz_urteile_1223') n"))[0]).toEqual({ t: null, n: 0 });
    for (const m of MIG) await db.exec(m);
  }, 300000);

  it("② la mémoire sert, et se vide dès qu'une chose change", async () => {
    await karte("an"); await voll(); const a = await memo(); expect(a.n).toBeGreaterThan(1500); expect(a.a).toBe(1);
    // elle sert : un verdict faussé à la main ressort tel quel (preuve que le juge n'a pas été rappelé)
    await q("update public.netz_schutz_urteile_1223 set urteil = 'PROBE'"); expect(new Set(await URT())).toEqual(new Set(["PROBE"]));
    const wahr = async () => { await leer(); return URT(); };
    const A = (await q("select id from public.tagesbericht_ablaeufe where archiviert_am is null order by id limit 1"))[0].id;
    const AENDERUNGEN = {
      klassen: "update public.netz_schutz_klassen set kategorie = 'geld'",
      ablaeufe: `update public.tagesbericht_ablaeufe set name = 'Lohnabrechnung Probe' where id = '${A}'`,
      karte: `update public.app_config set value = value || '{"netz:schutz_erweitert_1202":"aus"}' where key = 'read_from'`,
      einstellungen: "update public.netz_motor_einstellungen set werte = werte || jsonb_build_object('schutz_extra', jsonb_build_array('signal=probe')) where id = 1",
      gleich: "update public.netz_motor_einstellungen set werte = werte where id = 1",   // même contenu, autre version : rejugé, jamais faux
      alles: "update public.netz_echt_alles set id = id",
      versionen: "update public.netz_steuerung_versionen set version = version",
      wortliste: "create or replace function public.netz_schutz_wortliste(p_text text) returns text language sql immutable security definer set search_path = '' as $$ select 'person'::text $$",
      kern: "do $$ begin execute replace(pg_get_functiondef('public.schutz_urteil_kern_1222(text,integer,text)'::regprocedure), 'return ''neu'';', 'return ''kunde'';'); end $$",
    };
    await ohneTrigger(false);
    try {
      const anders = [];
      for (const [n, sql] of Object.entries(AENDERUNGEN)) {
        await voll(); const alt = await URT(); await q("update public.netz_schutz_urteile_1223 set urteil = 'PROBE'");   // tout ce qui viendrait encore de la mémoire se verrait
        await db.exec("begin");
        try {
          const n0 = (await db.query(sql)).affectedRows; const neu = await URT();
          if (n === "alles" || n === "versionen") { if (!n0) continue; }   // table vide dans le monde de banc
          expect(neu.includes("PROBE"), n).toBe(false); expect(neu, n).toEqual(await wahr());
          if (JSON.stringify(neu) !== JSON.stringify(alt)) anders.push(n);
        } finally { await db.exec("rollback"); }
        expect(new Set(await URT()), `${n} annulé`).toEqual(new Set(["PROBE"]));   // annulé : l'état d'avant, sa mémoire d'avant
      }
      expect(anders).toEqual(expect.arrayContaining(["klassen", "karte", "einstellungen", "wortliste"]));   // et chacune, même sans verdict changé, a été rejugée
    } finally { await ohneTrigger(true); await leer(); }
  }, 300000);

  it("③ tout ce que le juge lit est dans l'empreinte", async () => {
    const f = await q("select proname n, prosrc s from pg_proc where pronamespace = 'public'::regnamespace"); const je = new Map(); for (const x of f) je.set(x.n, (je.get(x.n) || "") + "\n" + x.s);
    const tab = new Set((await q("select relname n from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r','p','v','m')")).map((x) => x.n));
    const nackt = (s) => s.replace(/--[^\n]*/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
    const gesehen = new Set(), offen = ["netz_motor_schutz"], tabellen = new Set();
    while (offen.length) { const n = offen.pop(); if (gesehen.has(n)) continue; gesehen.add(n); const s = nackt(je.get(n));
      for (const m of s.replace(/insert into (public\.[a-z_0-9]+)\s*\(/g, "$1 ").matchAll(/public\.([a-z_0-9]+)\s*(\()?/g)) { if (m[2] && je.has(m[1])) offen.push(m[1]); else if (tab.has(m[1])) tabellen.add(m[1]); } }
    const abdruck = je.get("netz_schutz_abdruck_1223"); const eigene = new Set(["netz_schutz_abdruck_1223", "netz_schutz_merken_1223"]);
    expect([...tabellen].filter((t) => !abdruck.includes(`public.${t}`) && !["netz_wort_memo_1221", "netz_schutz_urteile_1223"].includes(t))).toEqual([]);   // la mémoire des mots ne dépend que du texte et du code
    expect([...gesehen].filter((n) => !eigene.has(n) && !abdruck.includes(`'${n}'`))).toEqual([]);
    expect(gesehen.size).toBeGreaterThan(20); expect(tabellen.size).toBeGreaterThan(5);
    // rien qui dépende de l'heure ou de la personne
    for (const n of gesehen) if (!eigene.has(n)) expect(/auth\.uid|now\(\)|current_date|clock_timestamp|random\(/.test(nackt(je.get(n))), n).toBe(false);
  }, 60000);

  it("④ lecture seule : rien d'écrit ; fermé à tous ; corps inattendu laissé tel quel", async () => {
    await leer(); await db.exec("begin read only"); const a = await URT(); await db.exec("commit"); expect((await memo()).n).toBe(0); expect(await URT()).toEqual(a); expect((await memo()).n).toBeGreaterThan(1500);
    for (const r of ["anon", "authenticated"]) { const x = (await q(`select has_table_privilege('${r}', 'public.netz_schutz_urteile_1223', 'select,insert,update,delete') t, has_function_privilege('${r}', 'public.netz_schutz_abdruck_1223()', 'execute') f, has_function_privilege('${r}', 'public.netz_schutz_merken_1223(text,text,text)', 'execute') g`))[0]; expect(x).toEqual({ t: false, f: false, g: false }); }
    await db.exec("create or replace function public.netz_motor_schutz(p_ablauf text, p_nr int, p_signal text) returns text language plpgsql stable security definer set search_path = '' as $$ begin return 'neu'; end $$");
    for (const m of MIG) await db.exec(m);
    expect((await q("select prosrc from pg_proc where proname = 'netz_motor_schutz'"))[0].prosrc).toBe(" begin return 'neu'; end ");
  }, 120000);
});
