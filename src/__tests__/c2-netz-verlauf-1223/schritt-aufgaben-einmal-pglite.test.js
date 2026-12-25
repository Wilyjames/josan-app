// ============================================================
//  C2-VITESSE-SERVEUR, d'après SRV2-SCHNELL (23.12.2026) · 20261223643000_schritt_aufgaben_einmal_1223 (PGlite, arbre entier, monde de banc).
//   ① mêmes lignes pour chaque Ablauf et chaque durée, sur des tâches de toute forme (statuts, dates étranges, sans id, pas un objet, « _ » joker) ;
//      liste vide, absente, cassée, pas un tableau, ligne absente ;
//   ② la copie suit la donnée : dans UNE instruction qui écrit la liste, l'efface, et annule une écriture, même suite de réponses ;
//   ③ zwilling_ablauf_rejeu, zwilling_regler_lesen (4 comptes) : même réponse, mêmes refus ; date illisible : même erreur ;
//   ④ pose, rejeu, inverse à l'identique ; corps inattendu laissé tel quel.  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261223643000_schritt_aufgaben_einmal_1223.sql"); const INV = lies("supabase/rollback/20261223643000_schritt_aufgaben_einmal_1223_inverse.sql");
const KATALOG = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json"), "utf8")).ablaeufe;   // sans aucun nom de personne
const PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const IDS = [...KATALOG.map((a) => a.id), "a_b", "aXb", "gibt_es_nicht", "", null];
const vor = (t) => new Date(Date.now() - t * 864e5 - 36e5).toISOString();
const T = [null, 5, "x", [], {}, { id: 7, createdAt: vor(1) }, { id: "kette:andere:a:b:folge_1", createdAt: vor(1) }];
for (const [i, id] of ["a_b", "aXb", ...KATALOG.slice(0, 25).map((a) => a.id)].entries()) for (let n = 0; n < 9; n++) T.push({ id: `kette:funktion_folge:${id}:o${i}:folge_${n}`, titel: "Probe # | „ä“", createdAt: [vor(n), vor(27), vor(40), vor(3).slice(0, 10), null, "bald"][(i + n) % 6], status: ["offen", "erledigt", "geprueft", "storniert", "verworfen", null, 3][(i * 2 + n) % 7], erledigtAm: [vor(0), "", null, "2026-12-20", undefined][(i + n) % 5] });
const FASSUNGEN = { voll: JSON.stringify({ todos: T }), leer: JSON.stringify({ todos: [] }), ohne: "{}", objekt: JSON.stringify({ todos: { a: 1 } }), kaputt: "{kaputt", nichts: "" };
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const setzen = (v) => q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [v]);
const LESEN = "select m, d, (select jsonb_agg(to_jsonb(x)) from public.zwilling_schritt_aufgaben(m, d) x) v from unnest($1::text[]) with ordinality u(m, o), unnest(array[0, 5, 28, 60, null]::int[]) with ordinality t(d, p) order by o, p";
const FOLGE = `do $$ declare o jsonb := '[]'; f constant text := 'select jsonb_agg(to_jsonb(x)) from unnest($1::text[]) m, lateral public.zwilling_schritt_aufgaben(m, 60) x'; v jsonb; i text[] := array['a_b', 'aXb']; w text;
begin
  select value into w from public.app_state where key = 'state:koordination';
  execute f into v using i; o := o || jsonb_build_array(v);
  update public.app_state set value = replace(value, ':folge_1"', ':folge_8"') where key = 'state:koordination'; execute f into v using i; o := o || jsonb_build_array(v);
  begin update public.app_state set value = '{"todos":[]}' where key = 'state:koordination'; execute f into v using i; o := o || jsonb_build_array(v); raise exception 'zurück'; exception when raise_exception then null; end;
  execute f into v using i; o := o || jsonb_build_array(v);
  delete from public.app_state where key = 'state:koordination'; execute f into v using i; o := o || jsonb_build_array(v);
  insert into public.app_state (key, value) values ('state:koordination', w); execute f into v using i; o := o || jsonb_build_array(v);
  perform set_config('srv2.folge', o::text, false);
end $$`;
const aufnahme = async () => {
  const s = {};
  for (const [n, w] of Object.entries(FASSUNGEN)) { await setzen(w); s["lesen/" + n] = await q(LESEN, [IDS]); }
  await q("delete from public.app_state where key = 'state:koordination'"); s["lesen/fehlt"] = await q(LESEN, [["a_b"]]);
  await setzen(FASSUNGEN.voll); await db.exec("begin"); try { await db.exec(FOLGE); s.folge = JSON.parse((await q("select current_setting('srv2.folge') f"))[0].f); } finally { await db.exec("rollback"); }
  s.rejeu = await q("select m, public.zwilling_ablauf_rejeu(m) v from unnest($1::text[]) m", [IDS]);
  for (const d of ["chefin", "einsatzleiter", "lohn", "mitarbeiter"]) { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === d).id, role: "authenticated" })]); await db.exec("set local role authenticated"); s["regler/" + d] = (await q("select public.zwilling_regler_lesen() v"))[0].v; } catch (e) { s["regler/" + d] = `fehler ${e.code} ${e.message}`; } finally { await db.exec("rollback"); } }
  await setzen(JSON.stringify({ todos: [{ id: "kette:funktion_folge:a_b:o:folge_1", createdAt: "2026-99-99" }] })); s.datum = await q("select * from public.zwilling_schritt_aufgaben('a_b', 28)").catch((e) => `fehler ${e.code}`); s.datumAndere = await q("select * from public.zwilling_schritt_aufgaben('andere', 28)").catch((e) => `fehler ${e.code}`);
  return s;
};
const alle = async () => (await q("select md5(string_agg(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, '') || p.proowner, '|' order by p.oid)) m from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'"))[0].m;

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(lies("supabase/rollback/20261224016500_ablauf_faecher_1225_inverse.sql")); await db.exec(lies("supabase/rollback/20261224016400_einmal_rechnen_1225_inverse.sql")); await db.exec(INV);
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(PROD)]);   // les clés de la production : la Steuerung est ouverte
  await db.exec("alter table public.app_state disable trigger user; alter table public.tagesbericht_ablaeufe disable trigger user");
  for (const a of KATALOG) await q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3::jsonb) on conflict do nothing", [a.id, a.name, JSON.stringify(a.schritte || [])]);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261223643000 : les tâches des Abläufe décodées une fois", () => {
  it.each([["1 à 40, comme en production", true, "c6908a8daa4358a5a37c8cc6872b2fc1"], ["1 à 8", false, "9ec022351b05f3f2b2eed76a551c9f4f"]])("①②③④ étapes %s", async (_, an, md5) => {
    await db.exec(INV); await q("update public.app_config set value = value || '{\"concept:jumeau_ablaeufe_1216\":\"an\"}' where key = 'read_from'"); await q("select public.jumeau_nr_filter_setzen($1)", [an]);
    expect((await q("select md5(replace(prosrc, E'\\r', '')) m from pg_proc where proname = 'zwilling_schritt_aufgaben'"))[0].m).toBe(md5);   // le corps lu en production le 23.12.
    const a = await aufnahme(); const ff = await alle();
    await db.exec(MIG); const b = await aufnahme();
    for (const k of Object.keys(a)) expect(b[k], k).toEqual(a[k]);
    expect(a["lesen/voll"].filter((x) => x.v).length).toBeGreaterThan(40); expect(a["lesen/leer"].some((x) => x.v)).toBe(false);
    expect(a.folge.length).toBe(6); expect(a.folge[0]).not.toEqual(a.folge[1]); expect(a.folge[2]).toBe(null); expect(a.folge[3]).toEqual(a.folge[1]); expect(a.folge[4]).toBe(null); expect(a.folge[5]).toEqual(a.folge[0]);   // écrit, vidé, annulé, effacé, reposé
    expect(a.datum).toMatch(/^fehler 22/); expect(a.datumAndere).toEqual([]); expect(a["regler/chefin"], String(a["regler/chefin"])).toBeTypeOf("object"); expect(a["regler/chefin"].ziele.some((z) => z.ist.anzahl > 0)).toBe(true); expect(a["regler/mitarbeiter"]).toMatch(/^fehler/);
    const einmal = await alle(); await db.exec(MIG); expect(await alle()).toBe(einmal);
    for (let r = 0; r < 2; r++) { await db.exec(INV); expect(await alle()).toBe(ff); }
    const echt = (await q("select pg_get_functiondef('public.zwilling_schritt_aufgaben(text,integer)'::regprocedure) d"))[0].d;
    await db.exec("create or replace function public.zwilling_schritt_aufgaben(p_modell text, p_tage int) returns table(nr int, erstellt timestamptz, erledigt timestamptz, storniert boolean) language plpgsql stable security definer set search_path = '' as $$ begin return; end $$");
    await db.exec(MIG); expect((await q("select prosrc from pg_proc where proname = 'zwilling_schritt_aufgaben'"))[0].prosrc).toBe(" begin return; end "); await db.exec(echt); expect(await alle()).toBe(ff);
  }, 300000);
});
