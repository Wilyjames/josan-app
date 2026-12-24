// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224005200, 005300, 005400 (PGlite, arbre entier, monde de banc).
//   ① les mêmes droits avant et après, pour chaque profil, la session du serveur, l'anonyme et un inconnu : toutes les clés, tous les droits,
//      les lignes visibles de app_state ; réglages et portes changés ;
//   ② le souvenir se tait quand la même transaction change le profil, un droit ou un réglage ;
//   ③ signature, volatilité, SECURITY DEFINER, search_path, droits d'exécution inchangés ; rejouable ; l'inverse rend tout au caractère ;
//      un corps inattendu est laissé tel quel.
//  Le grand tirage au sort (PostgreSQL 17) : scripts/z1-serveur-1224/gleich17.mjs. DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const NAMEN = ["20261224005200_rollen_einmal_1224", "20261224005300_lesbar_ohne_umweg_1224", "20261224005400_grosse_antwort_im_speicher_1224"];
const MIG = NAMEN.map((n) => lies(`migrations/${n}.sql`)); const INV = NAMEN.map((n) => lies(`rollback/${n}_inverse.sql`)).reverse();
const FREMD = "00000000-0000-4000-8000-00000000dead";
const SITZUNGEN = [...KONTEN.map((k) => [k.drole, { sub: k.id, role: "authenticated" }]), ["service", { role: "service_role" }], ["anonym", null], ["unbekannt", { sub: FREMD, role: "authenticated" }]];
const GEBAUT = ["demo:state:lohnsaetze", "demo:state:msgs", "file:abc", "demo:file:dokp-1", "chat:konv:a_lohn_1", "chat:konv:a_chefin_2", "chat:konv:x", "backup:vor_wiederherstellung:t:1", "backup:x", "state:lohnkosten", "state:personalakte", "state:finanzen",
  "state:smart-bilanz", "state:eventlog:2026-12", "state:fileindex", "state:dispomsgs", "state:wa_ohne", "state:buero", "state:unbekannt_xyz", "plan:week:nichts", "geo:x", "geo:*", "*", "", "demo:", "state:unterkunft_x", "projektierung:dossier:7", null];
let db; let keys; let rechte;
const q = async (s, p) => (await db.query(s, p)).rows;
const sitzung = (cl) => q("select set_config('request.jwt.claims', $1, true)", [cl ? JSON.stringify(cl) : ""]);
const spiel = async (f) => { await db.exec("begin"); try { return await f(); } finally { await db.exec("rollback"); } };
const antwort = async () => {
  const [a] = await q(`select md5(string_agg(coalesce(k, '∅') || jsonb_build_array(public.app_state_lesbar(k), public.app_state_lese_urteil(k), public.app_state_lese_rest_recht(k), public.app_state_ma_lese_urteil(k), public.app_state_lohn_enger(k),
    public._dispo_dispomsgs_testkonto_zu(k), public.app_state_lese_rest_urteil(k), public.app_state_ma_lesen_urteil(k), public.app_state_datei_waise_urteil(k))::text, '|' order by k collate "C")) m, count(*) filter (where public.app_state_lesbar(k))::int ja from unnest($1::text[]) k`, [keys]);
  const [b] = await q("select md5(string_agg(p || jsonb_build_array(public.authorize(p), public.hat_recht(p), public.app_state_lese_recht(p))::text, '|' order by p)) m, public.aktuelle_rollen_enum()::text r, public.app_state_ma_sitzung() ma from unnest($1::text[]) p", [rechte]);
  return { ...a, ...b, rechte: b.m, m: a.m };
};
const alle = async () => {
  const out = {};
  for (const [name, cl] of SITZUNGEN) {
    await sitzung(cl); out[name] = await antwort(); expect(await antwort()).toEqual(out[name]);   // la deuxième fois lit le souvenir
    if (cl?.role === "authenticated") { await db.exec("set local role authenticated"); out[name].zeilen = (await q("select md5(string_agg(key, '|' order by key collate \"C\")) m, count(*)::int n from public.app_state"))[0]; await db.exec("reset role"); }
  }
  out.personen = (await q("select md5(string_agg(coalesce(u::text, '∅') || coalesce(public.rollen_von(u)::text, '∅') || coalesce(public.hat_recht_fuer(u, p)::text, '∅'), '|' order by u, p)) m from unnest($1::uuid[]) u, unnest($2::text[]) p", [[...KONTEN.map((k) => k.id), FREMD, null], [...rechte.filter((_, i) => i % 12 === 0), "planspiel.lesen"]]))[0].m;
  return out;
};
const LAGEN = [[], [["update public.app_config set value = value || '{\"app_state.lesbar_ohne_else\":\"ein\",\"app_state.datei_waise_eng\":\"ein\",\"ma:schutz_kontoart\":\"an\",\"fix:vertretung_recht_1217\":\"an\"}' where key = 'read_from'"],
  ["update public.app_state_c15_schalter set scharf = true"], ["update public.app_state_ma_schalter set lesen_scharf = true"], ["update public.profiles set aktiv = false where drole = 'unterkunft'"], ["update public.profiles set droles = '{lohn,qm}' where drole = 'verwaltung'"]]];
const aufnahme = async () => { const out = []; for (const L of LAGEN) { out.push(await spiel(async () => { await db.exec("set local session_replication_role = 'replica'"); for (const [s] of L) await q(s); await db.exec("set local session_replication_role = 'origin'"); return alle(); })); } return out; };
const funktionen = async () => (await q("select p.oid::regprocedure::text s, pg_get_functiondef(p.oid) || coalesce(p.proacl::text, '') || p.proowner d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' order by 1")).map((x) => x.s + x.d);
const formen = () => q("select p.oid::regprocedure::text s, p.provolatile, p.prosecdef, array(select c from unnest(p.proconfig) c where c not like 'work_mem%') k, p.proacl::text a, p.proowner::text o, pg_get_function_result(p.oid) r, pg_get_function_arguments(p.oid) g from pg_proc p where p.pronamespace = 'public'::regnamespace order by 1");

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  for (const i of INV) await db.exec(i);
  keys = [...(await q("select key from public.app_state order by 1")).map((r) => r.key), ...GEBAUT];
  rechte = [...(await q("select distinct permission p from public.role_permissions order by 1")).map((r) => r.p), "gibts.nicht", "", " plan.select ", "plan.select|lohn.select", "antraege.motiv_urlaub"];
}, 300000);
afterAll(async () => { await db?.close(); });

describe("audit du serveur : les droits relus moins souvent, les mêmes droits", () => {
  it("①③ mêmes réponses partout, mêmes signatures, rejouable, inverse au caractère", async () => {
    const vorF = await funktionen(), vorForm = await formen(), vor = await aufnahme();
    for (const m of MIG) await db.exec(m);
    expect(await aufnahme()).toEqual(vor);
    expect(await formen()).toEqual(vorForm);
    const nach = await funktionen(); expect(nach.filter((x, i) => x !== vorF[i]).length).toBe(20);
    for (const m of MIG) await db.exec(m); expect(await funktionen()).toEqual(nach);
    for (const i of INV) await db.exec(i); expect(await funktionen()).toEqual(vorF);
    for (const m of MIG) await db.exec(m);
    expect(new Set(Object.values(vor[0]).map((x) => x.m)).size).toBeGreaterThan(6);   // le banc distingue bien les profils
    expect(vor[0].mitarbeiter.ja).toBeLessThan(vor[0].chefin.ja); expect(vor[1]).not.toEqual(vor[0]);
  }, 300000);
  it("② un changement dans la même transaction compte tout de suite", async () => {
    const k = KONTEN.find((x) => x.drole === "lohn");
    await spiel(async () => {
      await sitzung({ sub: k.id, role: "authenticated" });
      const recht = async (p) => (await q("select public.authorize($1) a, public.hat_recht_fuer($2, $1) b, public.app_state_lesbar('state:lohnsaetze') l", [p, k.id]))[0];
      expect(await recht("lohn.select")).toEqual({ a: true, b: true, l: true });
      await db.exec("set local session_replication_role = 'replica'");
      await q("update public.profiles set drole = 'qm', rolle = 'qualitaetsmanagement' where id = $1", [k.id]);
      expect(await recht("lohn.select")).toEqual({ a: false, b: false, l: false });
      await q("insert into public.role_permissions (rolle, permission) values ('qualitaetsmanagement', 'lohn.select') on conflict do nothing");
      expect((await recht("lohn.select")).a).toBe(true);
      await sitzung({ sub: FREMD, role: "authenticated" }); expect((await recht("lohn.select")).a).toBe(false);
    });
  }, 120000);
  it("③ un corps inattendu est laissé tel quel", async () => {
    await db.exec("create or replace function public.c15_tuer_zu(p_tuer text) returns boolean language plpgsql stable security definer set search_path = public, pg_temp as $$ begin return false; end $$");
    await db.exec(MIG[1]); expect((await q("select prosrc s from pg_proc where proname = 'c15_tuer_zu'"))[0].s).toBe(" begin return false; end ");
  }, 60000);
});
