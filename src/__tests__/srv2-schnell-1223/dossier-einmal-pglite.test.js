// ============================================================
//  SRV2-SCHNELL (23.12.2026, compte 4) · 20261223628000_dossier_profil_einmal_1223 (PGlite, arbre entier, monde de banc).
//   ① netz_dossier_folge_mit : même réponse pour chaque Ablauf, avec étapes déplacées, doublées, renommées, sans titre, déjà pourvues d'un profil,
//      modèle étrange (étape qui n'est pas un objet, étape double, sans numéro), tâches null / vides / déjà posées ;
//   ② netz_dossier_profil_lesen : même réponse, tous les dossiers et un seul, 4 comptes, clés allumées et éteintes, mêmes refus ;
//   ③ les cinq petites fonctions : même valeur, étapes Lohn comprises ; pose, rejeu, inverse à l'identique ; corps inattendu laissé tel quel.
//   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261223628000_dossier_profil_einmal_1223.sql"); const INV = lies("supabase/rollback/20261223628000_dossier_profil_einmal_1223_inverse.sql");
const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const KATALOG = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json"), "utf8")).ablaeufe;   // sans aucun nom de personne
const KEYS = ["netz:dossier_profil_aktuell_1208", "netz:profil_empfang_1206", "netz:profil_teile_1206"];
let db; let BASIS; let FAELLE;
const q = async (s, p) => (await db.query(s, p)).rows;
const karte = (an) => q("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...BASIS, ...PROD, ...Object.fromEntries(KEYS.map((k, i) => [k, an[i] ? "an" : "aus"])) })]);
const ohne = (s) => Object.fromEntries(Object.entries(s).filter(([k]) => k !== "profil" && k !== "teile"));
const varianten = (s) => { const n = s.map(ohne); return [n, s, [...n].reverse(), [...n, n[0]], n.map((x, i) => (i ? x : { ...x, titel: `  ${x.titel} ` })), n.map((x) => ({ ...x, titel: "Neu" })), n.map((x, i) => (i ? x : { nr: 1 })), [null, 3, "x", { nr: "1", funktion_id: n[0].funktion_id, titel: n[0].titel }, ...n], n.map((x) => ({ ...x, profil: null, teile: null })), []]; };
const aufnahme = async () => {
  const out = [];
  for (const an of [[1, 1, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1]]) {
    await karte(an); const s = {};
    for (const [name, todos] of [["null", null], ["leer", []], ["da", FAELLE.map((f) => ({ id: `kette:${f.d?.id}:folge_2` }))]])
      s["mit/" + name] = (await q("select jsonb_agg(public.netz_dossier_folge_mit(x -> 'd', x -> 'f', $2::jsonb) order by n) v from jsonb_array_elements($1::jsonb) with ordinality t(x, n)", [JSON.stringify(FAELLE), todos && JSON.stringify(todos)]))[0].v;
    s.klein = await q(`select a.id, s, public.netz_teile_abdruck(s) a, public.netz_verteilung_lohn_funktion(s ->> 'funktion_id') l, public.netz_teile_lohn_schritt(a.id, 1, s) ls, (select jsonb_agg(jsonb_build_array(public.netz_teile_lohn_darf(a.id, s, p, true), public.netz_teile_lohn_darf(a.id, s, p, false), public.netz_teile_lohn_darf(a.id, s, p, null)) order by p) from unnest(public.netz_profil_liste() || null::text) p) d
      from public.tagesbericht_ablaeufe a, jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]' end || '[null, {}]'::jsonb) with ordinality t(s, o) order by a.id, o`);
    s.an = await q("select public.netz_dossier_profil_an() a, public.netz_profil_empfang_an() b, public.netz_verteilung_lohn_funktion(null) c, public.netz_verteilung_lohn_funktion('lohnbuero') d, public.netz_teile_abdruck(null) e");
    for (const d of ["chefin", "einsatzleiter", "lohn", "mitarbeiter"]) for (const id of [null, FAELLE[0].d.id, "funktion_folge:gibt:es_nicht", "falsch"]) {
      await db.exec("begin");
      try { await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === d).id, role: "authenticated" })]); await db.exec("set local role authenticated"); try { s[`${d}/${id}`] = (await q("select public.netz_dossier_profil_lesen($1) v", [id]))[0].v; } catch (e) { s[`${d}/${id}`] = `fehler ${e.code} ${e.message}`; } } finally { await db.exec("rollback"); await q("select set_config('request.jwt.claims', '', false)"); }
    }
    out.push(s);
  }
  return out;
};
const alle = async () => (await q("select md5(string_agg(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, '') || p.proowner, '|' order by p.oid)) m from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'"))[0].m;
const formen = async () => q("select p.proname, p.provolatile, p.prosecdef, p.proconfig, p.proacl::text acl, pg_get_function_result(p.oid) r from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('netz_dossier_profil_lesen','netz_dossier_folge_mit','netz_verteilung_lohn_funktion','netz_profil_empfang_an','netz_dossier_profil_an','netz_teile_abdruck','netz_teile_lohn_darf') order by 1");

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(lies("supabase/rollback/20261223638000_dossier_lohn_einmal_1223_inverse.sql")); await db.exec(INV);   // 638000 est posée après : son retour d'abord
  BASIS = (await q("select value from public.app_config where key = 'read_from'"))[0].value;
  await db.exec("alter table public.tagesbericht_ablaeufe disable trigger user");
  for (const id of new Set(KATALOG.flatMap((a) => (a.schritte || []).map((s) => s.funktion_id).filter(Boolean)))) await q("insert into public.tagesbericht_funktionen (id, name, position) values ($1, $2, 1) on conflict do nothing", [id, `Funktion ${id}`]);
  for (const a of KATALOG) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, JSON.stringify(a.schritte || [])]);
  await db.exec("alter table public.app_state disable trigger user");
  const mitProfil = (await q("select id, schritte from public.tagesbericht_ablaeufe where archiviert_am is null and schritte::text like '%\"profil\"%' order by id limit 2")).map((r) => r);
  for (const [i, r] of mitProfil.entries()) await q("update public.tagesbericht_ablaeufe set schritte = $2::jsonb where id = $1", [r.id, JSON.stringify(i ? [...r.schritte, r.schritte[0]] : [null, 5, ...r.schritte, { titel: "ohne Nummer", funktion_id: "x", profil: "lohn" }])]).catch(() => {});   // un modèle étrange, si la table l'accepte
  const A = await q("select id, schritte from public.tagesbericht_ablaeufe where jsonb_typeof(schritte) = 'array' and jsonb_array_length(schritte) > 0 order by id");
  const dossier = (id, n, f) => ({ id: `funktion_folge:${id}:${n}`, kette: "funktion_folge", kontext: { folge: { modell: { id }, schritte: f } } });
  FAELLE = A.flatMap((a) => varianten(a.schritte.filter((s) => s && typeof s === "object")).map((f, n) => ({ d: dossier(a.id, n, f), f })));
  FAELLE.push({ d: dossier("unbekannt", 1, []), f: FAELLE[0].f }, { d: {}, f: [] }, { d: null, f: null }, { d: FAELLE[0].d, f: { a: 1 } });
  const ketten = [...FAELLE.map((f) => f.d).filter(Boolean), { ...FAELLE[0].d, id: "funktion_folge:a:zu", abgebrochen: "ja" }, { kette: "andere" }];
  for (const [k, v] of [["state:ketten", ketten], ["state:koordination", { todos: [{ id: `kette:${FAELLE[0].d.id}:folge_1` }] }]]) await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  await db.exec("alter table public.tagesbericht_ablaeufe enable trigger user; alter table public.app_state enable trigger user");
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261223628000 : les profils d'un dossier, chaque dossier une fois", () => {
  it("①②③", async () => {
    const vf = await formen(); const vor = await aufnahme(); const ff = await alle();
    await db.exec(MIG); const nach = await aufnahme();
    for (const [i, s] of vor.entries()) for (const k of Object.keys(s)) expect(nach[i][k], `${i}/${k}`).toEqual(s[k]);
    const t = JSON.stringify(vor[0]["mit/leer"]); expect(t).toContain('"teile"'); expect(t).toContain('"profil"');   // le banc remplit vraiment des profils et des parts
    expect(vor[0]["mit/leer"]).not.toEqual(vor[0]["mit/da"]); expect(vor[0].klein.some((x) => x.ls) && vor[0].klein.some((x) => !x.ls)).toBe(true);
    expect(vor[0]["chefin/null"].ketten.length).toBeGreaterThan(20); expect(vor[0]["chefin/falsch"]).toMatch(/22023/); expect(vor[3]["chefin/null"]).toMatch(/55000/);
    expect(await formen()).toEqual(vf);
    const einmal = await alle(); await db.exec(MIG); expect(await alle()).toBe(einmal);
    for (let r = 0; r < 2; r++) { await db.exec(INV); expect(await alle()).toBe(ff); }
    await db.exec("create or replace function public.netz_dossier_folge_mit(p_d jsonb, p_folge jsonb, p_todos jsonb) returns jsonb language plpgsql stable security definer set search_path = '' as $$ begin return p_folge; end $$");
    await db.exec(MIG); expect((await q("select prosrc from pg_proc where proname = 'netz_dossier_folge_mit'"))[0].prosrc).toBe(" begin return p_folge; end ");
  }, 300000);
});
