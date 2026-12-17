// ============================================================
//  AUTO-1214 · HOTFIX LENTEUR ① 20261214121000 (DOK 15.12, 01:34Z) — le verdict de garde-fou d'un sujet, une fois par instruction.
//  Monde PGlite : TOUTES les migrations SAUF 121000 (= la prod après 120900), _netz-volumen.js, les clés netz:* / zwilling:eskalation*
//  de la carte read_from de PROD. Puis 121000 jouée dans le MÊME monde.
//   ① le fichier : additif ; le noyau = le corps de 20261204200300 à l'octet (CRÉÉ, recopié ; REPRISE-L 15.12 : hier renommé) ; l'enveloppe EN PLACE : oid, droits, stable, definer ;
//   ② enveloppe = noyau, sujet par sujet : Abläufe × étapes (nr nul compris), signaux, triples du journal, sujets absurdes ;
//      dans UNE instruction et d'une instruction à l'autre ;
//   ③ roh 7/14/28/30 (sans sel et salé), geld_stufe1_verlauf, eskalation_ketten : md5 IDENTIQUES avant / après ; le noyau appelé
//      moins souvent que l'enveloppe ; temps avant / après ;
//   ④ une écriture DANS la même instruction (classe d'un Ablauf, nom d'un Ablauf, réglage schutz_extra) est vue : enveloppe = noyau ;
//   ⑤ garde (monde partiel, rejeu) ; inverse : netz_motor_schutz rendue EN PLACE au corps 06f428a2… (oid et droits d'avant), drop function du noyau.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "./_netz-volumen.js";

const MIG = "20261214121000_netz_schutz_einmal.sql";
const SQL = fs.readFileSync(`supabase/migrations/${MIG}`, "utf8");
const INV = fs.readFileSync("supabase/rollback/20261214121000_netz_schutz_einmal_inverse.sql", "utf8");
const M300 = fs.readFileSync("supabase/migrations/20261204200300_netz_paie_schritt.sql", "utf8");
const KERN = "06f428a26ac959fa6271d967346ac7b2";
const PROD = {"netz:antrag_art_1204": "an", "netz:audit_bild_1205": "an", "netz:audit_fix_1208": "an", "netz:cockpit_1202": "an", "netz:cockpit_alle_1204": "an", "netz:dossier_profil_aktuell_1208": "an", "netz:draht_qe_1202": "an", "netz:echt_alles_1202": "an", "netz:echt_anwenden_1202": "an", "netz:echt_fortsetzen_1202": "an", "netz:echtbetrieb_freigabe": "an", "netz:ende_fakten_1208": "an", "netz:eskalation_katalog_1213": "an", "netz:frist_mindest_1208": "an", "netz:geld_stufe1_1204": "an", "netz:kette_start_d2_1204": "an", "netz:kunde_stufe3_1204": "an", "netz:leitstand_1201": "an", "netz:leitung_bildschirm_1201": "an", "netz:leitung_entscheid_1201": "an", "netz:lese_reprise_einmal_1123": "an", "netz:material_lage_1204": "an", "netz:motor_1201": "an", "netz:paie_schritt_1204": "an", "netz:pause_fragt_1204": "an", "netz:perf_1202": "an", "netz:profil_empfang_1206": "an", "netz:profil_teile_1206": "an", "netz:profil_verteilung_1207": "an", "netz:qe_saisie_1202": "aus", "netz:qv_vorschlaege_1203": "an", "netz:regel_server_1204": "an", "netz:schritt_ende_1204": "an", "netz:schritt_profil_1207": "an", "netz:schutz_erweitert_1202": "an", "netz:schutz_liste_1202": "an", "netz:signal_einmal_1204": "an", "netz:signal_einmal_kanaele_1204": "an", "netz:signal_kanal_1204": "an", "netz:signale_server_plan_1204": "an", "netz:steuerung_1201": "an", "netz:stufe3_vorschlag_1204": "an", "netz:stufen_1201": "an", "netz:testmodus_1201": "aus", "netz:urlaub_storno_ende_1204": "an", "netz:verteilung_1204": "an", "netz:vorgang_eindeutig_1208": "an", "netz:vorschlaege_folgen_1202": "an", "netz:vorschlag_eindeutig_1208": "an", "netz:zurueck_garde_1205": "an", "netz:zwilling_verlauf_1201": "an", "zwilling:eine_verteilung_1213": "an", "zwilling:eskalation_1204": "an", "zwilling:eskalation_verantwortung_1204": "an"};
const J = JSON.stringify;
const korpus = (s, fn) => { const i = s.indexOf(`create or replace function public.${fn}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const zeit = async (sql, n = 3) => { let b = Infinity; for (let i = 0; i < n; i++) { const t = performance.now(); await q(sql); b = Math.min(b, performance.now() - t); } return Math.round(b); };
const RPC = "select md5(public.netz_perf_salzen(public.netz_zwilling_verlauf_roh(28, null), 'banc-121000')::text) a, md5(public.netz_geld_stufe1_verlauf('banc-121000')::text) b";
async function lesen() {
  const r = {};
  for (const t of [7, 14, 28, 30]) {
    r[`roh${t}`] = (await q(`select md5(public.netz_zwilling_verlauf_roh(${t}, null)::text) m`))[0].m;
    r[`salz${t}`] = (await q(`select md5(public.netz_perf_salzen(public.netz_zwilling_verlauf_roh(${t}, null), 'banc-121000')::text) m`))[0].m;
  }
  r.geld = (await q("select md5(public.netz_geld_stufe1_verlauf('banc-121000')::text) m"))[0].m;
  r.eskalation = (await q("select md5(public.netz_eskalation_ketten()::text) m"))[0].m;
  r.rpc = J((await q(RPC))[0]);
  return r;
}
async function zaehlen(fn) {
  await db.exec("begin");
  try {
    await q("set local track_functions = 'pl'");
    await q(RPC);
    return (await q(`select coalesce(pg_stat_get_xact_function_calls(to_regprocedure('public.netz_motor_schutz(text,integer,text)')), 0)::int h,
      coalesce(pg_stat_get_xact_function_calls(to_regprocedure('public.schutz_urteil_kern_1214(text,integer,text)')), 0)::int k`))[0];
  } finally { await db.exec("rollback"); }
}
let VOR, NACH, ZVOR, ZNACH, MS, RECHTE;
const SUBJ = `select x.a, x.n, x.s from (
    select a.id a, n.nr n, null::text s from public.tagesbericht_ablaeufe a cross join lateral (select null::int nr union all select (s ->> 'nr')::int
      from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s where (s ->> 'nr') ~ '^[1-8]$') n
    union select null, null, k.element from public.netz_schutz_klassen k where k.art = 'signal'
    union select distinct x.ablauf_id, x.nr, x.signal from public.netz_motor_aktionen x
    union select distinct x.ablauf_id, x.nr, x.signal from public.netz_motor_vorgaenge x
    union select distinct x.ablauf_id, x.nr, x.quelle from public.tagesbericht_netz_vorschlaege x
    union values ('gibt_es_nicht', 3, 'Lohn'), (null, 9, null), (null, null, null), ('', 0, ''), ('lohn_monat', null, 'HU-AU')) x(a, n, s)`;

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  await netzVolumen(db);
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J(PROD)]);
  RECHTE = (await q(`select prosecdef d, provolatile v, proconfig c, has_function_privilege('authenticated', oid, 'execute') a, has_function_privilege('anon', oid, 'execute') n,
    has_function_privilege('service_role', oid, 'execute') s, oid::text o from pg_proc where oid = 'public.netz_motor_schutz(text,integer,text)'::regprocedure`))[0];
  VOR = await lesen(); ZVOR = await zaehlen();
  MS = { vor: await zeit(RPC) };
  await db.exec(SQL);
  NACH = await lesen(); ZNACH = await zaehlen();
  MS.nach = await zeit(RPC);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("① le fichier", () => {
  it("additif ; le noyau = le corps de 20261204200300 à l'octet ; l'enveloppe a l'oid et les droits d'avant (remplacée en place)", async () => {
    expect(SQL.replace(/--.*$/gm, "")).not.toMatch(/\b(delete|drop|truncate|insert|update)\b/i);
    const kern = (await q("select prosrc s, md5(prosrc) m from pg_proc where oid = 'public.schutz_urteil_kern_1214(text,integer,text)'::regprocedure"))[0];
    expect(kern.s).toBe(korpus(M300, "netz_motor_schutz"));
    expect(kern.m).toBe(KERN);
    const h = (await q(`select prosecdef d, provolatile v, proconfig c, has_function_privilege('authenticated', oid, 'execute') a, has_function_privilege('anon', oid, 'execute') n,
      has_function_privilege('service_role', oid, 'execute') s, oid::text o from pg_proc where oid = 'public.netz_motor_schutz(text,integer,text)'::regprocedure`))[0];
    expect(h).toEqual(RECHTE);
    expect(h).toMatchObject({ d: true, v: "s", a: false, n: false, s: true, c: ['search_path=""'] });
    const k = (await q(`select has_function_privilege('authenticated', oid, 'execute') a, has_function_privilege('anon', oid, 'execute') n, has_function_privilege('service_role', oid, 'execute') s, prosecdef d, provolatile v, proconfig c, pg_get_function_result(oid) r from pg_proc where oid = 'public.schutz_urteil_kern_1214(text,integer,text)'::regprocedure`))[0];
    expect(k).toEqual({ a: false, n: false, s: true, d: true, v: "s", c: ['search_path=""'], r: "text" });
  });
});

describe("② enveloppe = noyau, sujet par sujet", () => {
  it("dans UNE instruction (deux passes : la seconde lit le cache)", async () => {
    const r = await q(`with s as (${SUBJ}) select s.a, s.n, s.s, public.schutz_urteil_kern_1214(s.a, s.n, s.s) k, public.netz_motor_schutz(s.a, s.n, s.s) h1, public.netz_motor_schutz(s.a, s.n, s.s) h2 from s`);
    expect(r.length).toBeGreaterThan(200);
    expect(r.filter((x) => x.k !== x.h1 || x.k !== x.h2)).toEqual([]);
    expect(new Set(r.map((x) => x.k)).size).toBeGreaterThan(3);
  });
  it("d'une instruction à l'autre, dans une transaction", async () => {
    await db.exec("begin");
    try {
      const a = await q(`with s as (${SUBJ}) select public.netz_motor_schutz(s.a, s.n, s.s) h from s`);
      const b = await q(`with s as (${SUBJ}) select public.schutz_urteil_kern_1214(s.a, s.n, s.s) h from s`);
      expect(a).toEqual(b);
    } finally { await db.exec("rollback"); }
  });
});

describe("③ la RPC : mêmes réponses, le noyau moins appelé", () => {
  it("roh 7/14/28/30, salé, geld_stufe1, eskalation, roh+geld en une instruction : md5 identiques", () => {
    expect(NACH).toEqual(VOR);
    expect(Object.keys(VOR)).toHaveLength(11);
  });
  it("appels : enveloppe autant qu'avant ; noyau moins souvent", () => {
    const z = `[121000] appels avant ${J(ZVOR)} après ${J(ZNACH)} · ms roh+geld avant ${MS.vor} après ${MS.nach}`;
    console.log(z); if (process.env.NETZ_PERF_MESSUNG) fs.appendFileSync(process.env.NETZ_PERF_MESSUNG, z + "\n");
    expect(ZNACH.h).toBe(ZVOR.h);
    expect(ZNACH.k).toBeGreaterThan(0);
    expect(ZNACH.k).toBeLessThan(ZNACH.h);
  });
});

describe("④ une écriture dans la même instruction est vue", () => {
  it("classe, nom, réglage changés au milieu d'un bloc : enveloppe = noyau après chaque geste", async () => {
    const a = (await q("select id, name from public.tagesbericht_ablaeufe where archiviert_am is null order by id collate \"C\" limit 1"))[0];
    await db.exec("begin");
    try {
      await q(`create temp table banc_121000 (schritt int, k text, h text) on commit drop`);
      await db.exec(`do $d$
      declare v_a text := '${a.id}';
      begin
        insert into banc_121000 select 0, public.schutz_urteil_kern_1214(v_a, null, null), public.netz_motor_schutz(v_a, null, null);
        insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('ablauf', v_a, 'paie', 'Banc 121000', md5((select name from public.tagesbericht_ablaeufe where id = v_a)))
          on conflict (art, element) do update set kategorie = 'paie', fingerabdruck = excluded.fingerabdruck;
        insert into banc_121000 select 1, public.schutz_urteil_kern_1214(v_a, null, null), public.netz_motor_schutz(v_a, null, null);
        update public.tagesbericht_ablaeufe set name = 'Lohnabrechnung Banc 121000' where id = v_a;
        insert into banc_121000 select 2, public.schutz_urteil_kern_1214(v_a, null, null), public.netz_motor_schutz(v_a, null, null);
        update public.netz_motor_einstellungen set werte = werte || jsonb_build_object('schutz_extra', jsonb_build_array(v_a)) where id = 1;
        insert into banc_121000 select 3, public.schutz_urteil_kern_1214(v_a, null, null), public.netz_motor_schutz(v_a, null, null);
      end $d$`);
      const r = await q("select schritt, k, h from banc_121000 order by schritt");
      expect(r).toHaveLength(4);
      for (const x of r) expect([x.schritt, x.h]).toEqual([x.schritt, x.k]);
      expect(new Set(r.map((x) => x.k)).size).toBeGreaterThan(1);
    } finally { await db.exec("rollback"); }
  });
});

describe("⑤ garde, rejeu, inverse", () => {
  it("rejouée : rien ; inverse : netz_motor_schutz rendue en place (corps 06f428a2…, oid et droits d'avant), drop function du noyau ; re-aller ; monde partiel : rien", async () => {
    const zustand = async () => (await q(`select (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.netz_motor_schutz(text,integer,text)')) h,
      (select md5(prosrc) from pg_proc where oid = to_regprocedure('public.schutz_urteil_kern_1214(text,integer,text)')) k`))[0];
    const jetzt = await zustand();
    expect(jetzt.k).toBe(KERN);
    await db.exec(SQL);
    expect(await zustand()).toEqual(jetzt);
    await db.exec("begin");
    try {
      await db.exec(INV);
      expect(await zustand()).toEqual({ h: KERN, k: null });
      expect((await q(`select prosecdef d, provolatile v, proconfig c, has_function_privilege('authenticated', oid, 'execute') a, has_function_privilege('anon', oid, 'execute') n,
        has_function_privilege('service_role', oid, 'execute') s, oid::text o from pg_proc where oid = 'public.netz_motor_schutz(text,integer,text)'::regprocedure`))[0]).toEqual(RECHTE);
      expect(J((await q(RPC))[0])).toBe(VOR.rpc);
      await db.exec(INV);   // rien à rendre
      expect(await zustand()).toEqual({ h: KERN, k: null });
      await db.exec(SQL);   // re-aller
      expect(await zustand()).toEqual(jetzt);
      await db.exec(INV);
      await db.exec("create or replace function public.netz_motor_schutz(p_ablauf text, p_nr int, p_signal text) returns text language sql stable as $$ select null::text $$");
      const teil = await zustand();
      await db.exec(SQL);   // monde partiel : corps inattendu, rien posé
      expect(await zustand()).toEqual(teil);
    } finally { await db.exec("rollback"); }
    expect(await zustand()).toEqual(jetzt);
  });
});
