// ============================================================
//  SRV2-SCHNELL (23.12.2026, compte 4) · 20261223624000_verlauf_hp_plan_behalten_1223 (PGlite, arbre entier, monde de banc).
//   ① le journal : mêmes lignes de event_log visibles pour chaque profil (lignes inventées de chaque sorte : salaire, sortie avec taux,
//      correction, dossier médical, payload vide / tableau / null), masques allumés et éteints ; chaque fonction rend la même valeur ;
//   ② les profils du Zwilling : mêmes titulaires pour chaque profil et chaque compte (titulaire posé, profil secondaire, compte inactif,
//      profil inconnu, null), règle « profil principal » allumée et éteinte ; mêmes réponses de sept lectures du Zwilling, 4 comptes ;
//   ③ pose : forme, droits, rejeu, inverse à l'identique ; corps inattendu laissé tel quel.  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261223624000_verlauf_hp_plan_behalten_1223.sql");
const INV = lies("supabase/rollback/20261223624000_verlauf_hp_plan_behalten_1223_inverse.sql");
const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const HUELLE = ["verlauf_austritt_satz_maske_an", "verlauf_direkt_verdeckt", "verlauf_lohnsatz_maske_an", "zwilling_hp_konten", "zwilling_hp_konto_profile", "zwilling_hp_traeger", "zwilling_konto_profile"];
const REIN = ["verlauf_austritt_satz_zeile", "verlauf_korrigierte_aktion", "verlauf_lohnsatz_zeile", "verlauf_stundensatz_aktion"];
let db; let BASIS; let MASKEN;
const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (id, f) => { await q("select set_config('request.jwt.claims', $1, false)", [id ? JSON.stringify({ sub: id, role: "authenticated" }) : ""]); await db.exec("set role authenticated"); try { return await f(); } finally { await db.exec("reset role"); await q("select set_config('request.jwt.claims', '', false)"); } };
const AKTIONEN = ["buero_kondition", "buero_kondition_entfernt", "grundlohn_geaendert", "lohn_kondition_gesetzt", "mitarbeiter_entfernt", "eintrag_richtiggestellt", "dokument_neu", "medizinisch_gelesen", "plan_geaendert", null, ""];
const LADUNGEN = [{}, null, [], "text", { details: null }, { details: [] }, { details: { stundenlohn: 17 } }, { details: { stundenlohn: null } }, { details: { vorher: { aktion: "buero_kondition" } } }, { details: { vorher: { aktion: "plan_geaendert" }, korrigierteAktion: "grundlohn_geaendert" } },
  { details: { vorher: "x", korrigierteAktion: "grundlohn_geaendert" } }, { details: { korrigierteAktion: "dokument_neu" } }, { details: { medizinisch: true } }, { details: { kategorie: "medizinisch" } }];
const LESEN = ["zwilling_fakten_lesen()", "zwilling_regler_lesen()", "zwilling_meine_ablaeufe()", "zwilling_mein_zwilling_profil_lesen()", "zwilling_mein_zwilling_spiegeln()", "zwilling_autonomie_lesen()", "zwilling_selbststaendigkeit_lesen()"];
const aufnahme = async () => {
  const out = [];
  for (const m of ["an", "ein", "aus"]) {
    await q("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...BASIS, ...PROD, ...Object.fromEntries(MASKEN.map((k) => [k, m])), "zwilling:ein_zustand_1213": "an", "fix:nur_hauptprofil_1213": m === "aus" ? "aus" : "an" })]);
    const s = {};
    for (const k of KONTEN) {
      s["log/" + k.drole] = (await als(k.id, () => q("select count(*)::int n, md5(string_agg(id::text, ',' order by id)) h from public.event_log where typ is distinct from 'app_config.update'")))[0];
      s["f/" + k.drole] = await als(null, async () => { await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("reset role"); return (await q("select md5(string_agg(jsonb_build_array(public.verlauf_direkt_verdeckt(aktion, payload), public.verlauf_lohnsatz_zeile(aktion, payload), public.verlauf_austritt_satz_zeile(aktion, payload), public.verlauf_korrigierte_aktion(aktion, payload), public.verlauf_stundensatz_aktion(aktion))::text, '|' order by id)) h, public.zwilling_hp_konto_profile($1) hp, public.zwilling_konto_profile($1) kp, public.verlauf_lohnsatz_maske_an() a, public.verlauf_austritt_satz_maske_an() b from public.event_log where typ is distinct from 'app_config.update'", [k.id]))[0]; });
    }
    s.traeger = await q("select p, t.quelle, t.konten, public.zwilling_hp_konten(p) k from unnest(public.zwilling_buero_profile() || array['mitarbeiter', 'gibt_es_nicht', '', null]) with ordinality u(p, n) left join lateral public.zwilling_hp_traeger(p) t on true order by n");
    s.fremd = await q("select public.zwilling_hp_konto_profile(null) a, public.zwilling_konto_profile('00000000-0000-4000-8000-00000000dead') b");
    for (const d of ["chefin", "einsatzleiter", "lohn", "mitarbeiter"]) for (const f of LESEN) {
      await db.exec("begin");   // annulé : ces lectures recopient des faits, chaque passage part du même état
      try { s[`${d}/${f}`] = String(await als(KONTEN.find((k) => k.drole === d).id, async () => { try { return (await q(`select public.${f}::text v`))[0].v; } catch (e) { await db.exec("rollback; begin"); return `fehler ${e.code} ${e.message}`; } })).replace(/\d{4}-\d{2}-\d{2}[T ]\d{2}:[\d:.]+([+-]\d{2}(:?\d{2})?|Z)?/g, "…"); } finally { await db.exec("rollback"); }
    }
    out.push(s);
  }
  return out;
};
const alle = async () => (await q("select md5(string_agg(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, '') || p.proowner, '|' order by p.oid)) m from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'"))[0].m;
const formen = async () => q("select p.proname, l.lanname, p.provolatile, p.prosecdef, p.proretset, p.prorows, p.proconfig, p.proacl::text acl, pg_get_function_result(p.oid) r from pg_proc p join pg_language l on l.oid = p.prolang where p.pronamespace = 'public'::regnamespace and p.proname = any ($1) order by 1", [[...HUELLE, ...REIN]]);

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  for (const m of ["20261224016500_ablauf_faecher_1225", "20261224016400_einmal_rechnen_1225", "20261224008000_verlauf_direkt_schnell_1224", "20261223520300_verlauf_personendaten_ohne_wert_1223"]) await db.exec(lies(`supabase/rollback/${m}_inverse.sql`));   // A3 23.12 : en production 624000 passe AVANT ces deux-là ; le numéro les range avant. Le banc juge l'ordre de la production.
  await db.exec(INV);
  BASIS = (await q("select value from public.app_config where key = 'read_from'"))[0].value;
  MASKEN = [...new Set((await q("select prosrc from pg_proc where proname in ('verlauf_lohnsatz_maske_an', 'verlauf_austritt_satz_maske_an')")).flatMap((r) => [...r.prosrc.matchAll(/->>\s*'([^']+)'/g)].map((m) => m[1])))];
  await db.exec("alter table public.event_log disable trigger user");
  for (const [i, a] of AKTIONEN.entries()) for (const [j, l] of LADUNGEN.entries()) await q("insert into public.event_log (typ, tabelle, aktion, payload, ref_text) values ('srv2.probe', $1, $2, $3::jsonb, $4)", [j % 5 === 4 ? "ma_dokumente" : "mitarbeiter", a, l === null ? null : JSON.stringify(l), `r-${i}-${j}`]);
  await db.exec("alter table public.event_log enable trigger user");
  await q("update public.profiles set droles = array['lohn', 'einsatzleiter'] where drole = 'chefin'");
  await q("update public.profiles set aktiv = false where drole = 'unterkunft'");
  await q("insert into public.zwilling_profil_traeger (profil, konto) values ('einsatzleiter', $1)", [KONTEN.find((k) => k.drole === "chefin").id]);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261223624000 : le journal et les profils du Zwilling gardent leur plan", () => {
  it("①②③", async () => {
    expect(MASKEN.length).toBeGreaterThan(0);
    const vf = await formen(); const vor = await aufnahme(); const ff = await alle();
    await db.exec(MIG);
    const nf = await formen(); const nach = await aufnahme();
    for (const [i, s] of vor.entries()) for (const k of Object.keys(s)) expect(nach[i][k], `${i}/${k}`).toEqual(s[k]);
    expect(vor.some((s) => new Set(KONTEN.map((k) => s["log/" + k.drole].n)).size > 1)).toBe(true);   // le banc distingue les profils
    expect(new Set(vor[0].traeger.map((t) => t.quelle)).size).toBeGreaterThan(2);
    expect(LESEN.filter((f) => !vor[0][`chefin/${f}`].startsWith("fehler")).length).toBe(LESEN.length);
    expect(nf.filter((x) => x.lanname === "plpgsql").map((x) => x.proname)).toEqual([...HUELLE].sort());
    expect(nf.map((x) => ({ ...x, lanname: "sql", proconfig: REIN.includes(x.proname) ? vf.find((y) => y.proname === x.proname).proconfig : x.proconfig }))).toEqual(vf);
    expect(nf.filter((x) => x.prosecdef && !x.proconfig)).toEqual([]);
    const einmal = await alle(); await db.exec(MIG); expect(await alle()).toBe(einmal);
    await db.exec(INV); expect(await alle()).toBe(ff); await db.exec(INV); expect(await alle()).toBe(ff);
    await db.exec("create or replace function public.zwilling_hp_konten(p_profil text) returns uuid[] language sql stable security definer set search_path = '' as $$ select '{}'::uuid[] $$");
    await db.exec(MIG);
    expect((await formen()).find((x) => x.proname === "zwilling_hp_konten").lanname).toBe("sql");
  }, 300000);
});
