// ============================================================
//  SRV2-SCHNELL (23.12.2026, compte 4) · 20261223621000_lesbar_plan_behalten_1223 (PGlite, arbre entier, monde de banc).
//   ① la même décision, pour TOUTES les sessions : 16 profils + service + anonyme + compte inconnu + compte inactif, sur toutes les clés de
//      app_state et des clés construites (demo:, file:, chat, backup, lohn…, null, vide, '*'), sous 5 cartes de clés : chaque fonction touchée
//      rend la même valeur avant et après ;
//   ② la RLS de app_state montre les mêmes lignes à chaque profil ;
//   ③ pose : langue, STABLE, SECURITY DEFINER, search_path, propriétaire, droits ; rejouable ; l'inverse rend TOUTES les fonctions du schéma
//      à l'identique ; un corps inattendu est laissé tel quel.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261223621000_lesbar_plan_behalten_1223.sql");
const INV = lies("supabase/rollback/20261223621000_lesbar_plan_behalten_1223_inverse.sql");
const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const HUELLE = ["_dispo_dispomsgs_testkonto_zu", "app_state_datei_waise_an", "app_state_drole", "app_state_eigen_spec_von", "app_state_lesbar", "app_state_lese_recht",
  "app_state_lese_rest_recht", "app_state_lese_urteil", "app_state_lohn_enger", "app_state_ma_lese_urteil", "c15_tuer_zu", "kv_blob_aus_an", "kv_spiegel_an", "kvl_domaene",
  "lies_zeile_an", "schreib_zeile_an"];
const EINZEILER = ["app_state_grundschluessel", "app_state_ist_lohn", "app_state_ist_personal", "c15_e16_schluessel"];
let db; let BASIS;
const q = async (s, p) => (await db.query(s, p)).rows;
const mitClaims = async (claims, f) => { await q("select set_config('request.jwt.claims', $1, false)", [claims ? JSON.stringify(claims) : ""]); return f(); };
const FREMD = "00000000-0000-4000-8000-00000000dead";
const SITZUNGEN = [...KONTEN.map((k) => [k.drole, { sub: k.id, role: "authenticated" }]), ["service", { role: "service_role" }], ["anonym", null], ["unbekannt", { sub: FREMD, role: "authenticated" }]];
const GEBAUT = ["demo:state:lohnsaetze", "demo:state:msgs", "file:abc", "file:dokp-1", "demo:file:dokp-1", "file:gesundheit-1", "chat:konv:a_lohn_1", "chat:konv:a_planung_2", "chat:konv:x", "backup:vor_wiederherstellung:t:1",
  "backup:vor_wiederherstellung:latest", "state:lohnkosten", "state:lohnkosten:2026-12", "state:lohnerfunden", "state:personalakte", "state:finanzen", "state:smart-bilanz", "state:eventlog", "state:eventlog:2026-12", "state:fileindex",
  "state:wa_ohne", "state:buero", "state:nachweis", "state:unbekannt_xyz", "plan:week:nichts", "geo:x", "geo:*", "state:*", "*", "", "state:", "demo:", "app:stammdaten", "%", "state_msgs"];
const FELDER = `public.app_state_lesbar(k), public.app_state_lese_urteil(k), public.app_state_lese_rest_recht(k), public.app_state_ma_lese_urteil(k), public.app_state_lohn_enger(k), public._dispo_dispomsgs_testkonto_zu(k),
  public.app_state_eigen_spec_von(k), public.kvl_domaene(k), public.app_state_grundschluessel(k), public.app_state_ist_lohn(k), public.app_state_ist_personal(k), public.c15_e16_schluessel(k), public.app_state_lese_rest_urteil(k),
  public.app_state_ma_lesen_urteil(k), public.app_state_drole(), public.app_state_datei_waise_an()`;
const KARTEN = [{}, { "app_state.lesbar_ohne_else": "ein", "app_state.datei_waise_eng": "ein", "smart.bilanz_lesen_recht": "ein", "verlauf:lohn_verdeckt_kv_1122": "an", "ma:wa_ohne_verbergen": "an", inaktiv_ohne_identitaet: "ein" },
  { "app_state.lesbar_ohne_else": "aus", "app_state.datei_waise_eng": "aus" }];
const urteile = async (schluessel) => {
  const out = {};
  for (const [name, claims] of SITZUNGEN) await mitClaims(claims, async () => {
    out[name] = (await q(`select md5(string_agg(coalesce(k, '∅') || jsonb_build_array(${FELDER})::text, '|' order by k collate "C")) m, count(*) filter (where public.app_state_lesbar(k))::int ja, count(*)::int n from unnest($1::text[]) k`, [schluessel]))[0];
    out[name].domaenen = (await q("select md5(string_agg(d || jsonb_build_array(public.lies_zeile_an(d), public.schreib_zeile_an(d), public.kv_blob_aus_an(d), public.kv_spiegel_an(d))::text, '|' order by d)) m from (select domaene d from public.kv_zeilen_domaenen union select spiegel from public.kv_lese_quellen where spiegel is not null) x"))[0].m;
    out[name].rechte = (await q("select md5(string_agg(p || public.app_state_lese_recht(p)::text, '|' order by p)) m from (select distinct permission p from public.role_permissions union values (''), ('plan.select|lohn.select'), ('antraege.motiv_urlaub'), (' | ')) x"))[0].m;
    out[name].tueren = (await q("select md5(string_agg(t || public.c15_tuer_zu(t)::text, '|' order by t)) m from (select tuer t from public.app_state_c15_schalter union values ('gibts_nicht')) x"))[0].m;
  });
  return out;
};
const sichtbar = async () => {
  const out = {};
  for (const [name, claims] of SITZUNGEN.filter(([, c]) => c && c.role === "authenticated")) await mitClaims(claims, async () => {
    await db.exec("set role authenticated");
    try { out[name] = (await q("select count(*)::int n, md5(string_agg(key, '|' order by key collate \"C\")) m from public.app_state"))[0]; } finally { await db.exec("reset role"); }
  });
  return out;
};
const aufnahme = async () => {
  const keys = [...(await q("select key from public.app_state")).map((r) => r.key), ...GEBAUT, null];
  const out = [];
  await mitClaims(null, () => {});
  for (const [i, k] of KARTEN.entries()) for (const scharf of i ? [i === 1] : [false]) {
    await q("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...BASIS, ...PROD, ...k })]);
    await q("update public.app_state_ma_schalter set lesen_scharf = $1", [scharf]);
    await q("update public.app_state_c15_schalter set scharf = $1", [scharf]);
    out.push(await urteile(keys), await sichtbar());
    await mitClaims(null, () => {});
  }
  return out;
};
const alleFunktionen = async () => (await q("select md5(string_agg(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, '') || p.proowner, '|' order by p.oid)) m from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'"))[0].m;
const formen = async () => q(`select p.proname, l.lanname, p.provolatile, p.prosecdef, p.proconfig, p.proacl::text acl, p.proowner::text o, pg_get_function_result(p.oid) r, pg_get_function_arguments(p.oid) a
  from pg_proc p join pg_language l on l.oid = p.prolang where p.pronamespace = 'public'::regnamespace and p.proname = any ($1) order by 1`, [[...HUELLE, ...EINZEILER]]);

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await db.exec(INV);
  BASIS = (await q("select value from public.app_config where key = 'read_from'"))[0].value;
  await q("update public.profiles set aktiv = false where drole = 'unterkunft'");   // un compte inactif parmi les profils
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261223621000 : la décision de lecture garde son plan", () => {
  it("①② même décision et mêmes lignes visibles, partout ; ③ forme, rejeu, inverse", async () => {
    const vf = await formen();
    expect(vf.map((x) => x.lanname)).toEqual(vf.map(() => "sql"));
    const vor = await aufnahme();
    const ff = await alleFunktionen();   // après le changement de carte : ses déclencheurs reposent d'autres fonctions
    await db.exec(MIG);
    const nf = await formen();
    expect(nf.filter((x) => x.lanname === "plpgsql").map((x) => x.proname).sort()).toEqual([...HUELLE].sort());
    expect(nf.map((x) => ({ ...x, lanname: "sql", proconfig: EINZEILER.includes(x.proname) ? vf.find((y) => y.proname === x.proname).proconfig : x.proconfig }))).toEqual(vf);
    expect(nf.filter((x) => EINZEILER.includes(x.proname)).map((x) => [x.proconfig, x.prosecdef])).toEqual(EINZEILER.map(() => [null, false]));
    expect(nf.filter((x) => x.prosecdef && !x.proconfig)).toEqual([]);
    expect(await aufnahme()).toEqual(vor);
    // le banc distingue bien les profils
    expect(new Set(Object.values(vor[0]).map((x) => x.m)).size).toBeGreaterThan(6);
    expect(vor[0].mitarbeiter.ja).toBeLessThan(vor[0].chefin.ja);
    const einmal = await alleFunktionen();
    await db.exec(MIG); expect(await alleFunktionen()).toBe(einmal);
    await db.exec(INV); expect(await alleFunktionen()).toBe(ff);
    await db.exec(INV); expect(await alleFunktionen()).toBe(ff);
  }, 300000);
  it("③ un corps inattendu est laissé tel quel", async () => {
    await db.exec("create or replace function public.c15_tuer_zu(p_tuer text) returns boolean language sql stable security definer set search_path = public, pg_temp as $$ select false $$");
    await db.exec(MIG);
    const r = (await formen()).find((x) => x.proname === "c15_tuer_zu");
    expect(r.lanname).toBe("sql");
    expect((await formen()).filter((x) => x.lanname === "plpgsql").length).toBe(HUELLE.length - 1);
  }, 120000);
});
