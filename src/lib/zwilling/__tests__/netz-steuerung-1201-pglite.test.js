// ============================================================
//  NETZ · LOT E (M9, 01.12) — 20261201003100 : la Steuerung (versions, simulation préalable, retour arrière) ;
//  20261201003200 : plus de contournement (les RPC de réglage du moteur refusent l'appel direct sous la clé).
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations). Jour de Berlin fixé par tb.heute.
//   ① objets neufs : RLS sans policy, rien pour public/anon/authenticated ; definer + search_path ; 003100 ne redéfinit
//      AUCUNE fonction du moteur ; 003200 redéfinit les deux RPC de réglage = corps de 001300 + UNE ligne de garde ;
//      le nombre de fonctions netz_motor_% est celui de netz-motor-2 ;
//   ② clé AUS : les 4 RPC 55000 ; les RPC de B comme hier ;
//   ③ « pas d'application sans simulation » : sans, autre réglage, périmée (> 30 min), réutilisée, état changé → 55000 ;
//      motif obligatoire (22023) ; autre compte 42501 ; garde-fou au-dessus du plafond : 22023 et RIEN n'a changé ;
//   ④ application : version + 1, niveaux posés, instantanés « ausgangslage » + « anwenden » (qui, quand, pourquoi) ;
//   ⑤ Zurücksetzen : une NOUVELLE version, valeurs rétablies, ligne née après = niveau sûr (nicht_exakt), l'historique
//      intact ; motif obligatoire ; version courante / inconnue 22023 ;
//   ⑥ historique : « ich » / rôle, jamais un uuid ; ⑦ inverses : refusent (55000) tant que la clé est an / qu'il y a des
//      données ; l'inverse de 003200 rend les corps de 001300 à l'octet ;
//   ⑧ contournement : clé AN → appel direct des RPC du moteur 55000, par la Steuerung OK ; clé AUS → comme netz-motor-2.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (d, f) => fs.readFileSync(path.join(process.cwd(), "supabase", d, f), "utf8");
const INV = lies("rollback", "20261201003100_netz_steuerung_inverse.sql");
const INV_TOR = lies("rollback", "20261201003200_netz_steuerung_tor_inverse.sql");
const TOR = lies("migrations", "20261201003200_netz_steuerung_tor.sql");
const N13 = lies("migrations", "20261201001300_netz_motor_schutz_stufen.sql");
const N480 = fs.existsSync(path.join(process.cwd(), "supabase", "migrations", "20261202000480_netz_schutz_erweitert.sql")) ? lies("migrations", "20261202000480_netz_schutz_erweitert.sql") : "";   // M9 (02.12) netz-schutz-erweitert : netz_motor_stufe reposée (cache de l'instruction) (hier : absent)
const MOTOR = ["20261201001000_netz_motor_grund.sql", "20261201001100_netz_motor_lauf.sql", "20261201001200_netz_motor_vorschlaege_lesen.sql",
  "20261201001300_netz_motor_schutz_stufen.sql", "20261201001400_netz_motor_lauf_reserven.sql"].map((f) => lies("migrations", f)).join("\n");
const B = lies("migrations", "20261201001000_netz_motor_grund.sql") + lies("migrations", "20261201001100_netz_motor_lauf.sql");
const MIG = lies("migrations", "20261201003100_netz_steuerung.sql");
/** le corps d'une fonction tel qu'un fichier le pose */
const koerper = (src, name) => { const i = src.indexOf(`create or replace function public.${name}(`); const a = src.indexOf("as $$", i) + 5; return src.slice(a, src.indexOf("$$;", a)); };
const EL = KONTEN.einsatzleiter.sub;
const VW = KONTEN.teamleiter.sub;
const GF = KONTEN.chefin.sub;

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const J = (x) => JSON.stringify(x);
const melden = async (k, werte, stufen, version) => als(k, "select public.netz_steuerung_simulation_melden($1::jsonb, $2::jsonb, $3, $4::jsonb) r", [J(werte), J(stufen), version,
  J({ hoch: 1, ...(await stand()) })]);   // M9 (01.12) netz-steuerung-4 (2) : + l'empreinte du verlauf, celle que netz_zwilling_verlauf rendrait (hier : { hoch: 1 } seul)
/** M9 (01.12) netz-steuerung-4 (2) : l'empreinte de l'état d'entrée (20261201003300), si elle existe dans ce monde */
const stand = async () => ((await eins("select to_regprocedure('public.netz_zwilling_verlauf_roh(integer,text)') is not null d")).d
  ? { verlauf_stand: (await eins("select md5(public.netz_zwilling_verlauf_roh(28, null)::text) s")).s, verlauf_tage: 28 } : {});
const T34 = fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261201003400_netz_steuerung_4.sql")) ? lies("migrations", "20261201003400_netz_steuerung_4.sql") : "";   // M9 (01.12) netz-steuerung-4
const T39 = fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261201003900_netz_steuerung_6.sql")) ? lies("migrations", "20261201003900_netz_steuerung_6.sql") : "";   // M9 (01.12) netz-steuerung-6
/** M9 (01.12) netz-steuerung-6 : le corps posé, ramené à celui de 003400 s'il est EXACTEMENT celui de 003900 (ses deux gardes sont jugées par netz-steuerung-6-1201-pglite) */
const E0510 = fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261202000510_netz_echt_anwenden_2.sql")) ? lies("migrations", "20261202000510_netz_echt_anwenden_2.sql") : "";   // M9 (02.12) netz-echt-anwenden R2/R3 : le setter redéfini en dernier (fusion, cache), jugé par netz-echt-anwenden-1202-pglite
const E0520 = fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261202000520_netz_echt_alles.sql")) ? lies("migrations", "20261202000520_netz_echt_alles.sql") : "";   // M9 (02.12) netz-echt-alles : stufe et setter redéfinis en dernier (hier : absent)
const E1970 = fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261204201970_netz_geld_stufe_setzen.sql")) ? lies("migrations", "20261204201970_netz_geld_stufe_setzen.sql") : "";   // M10-A16b (04.12) intégration 6 : le setter redéfini en dernier par la décision M10 28 (hier : absent)
const ohne39 = (n, s) => ((T39 && T39.includes(`create or replace function public.${n}(`) && s === koerper(T39, n))
  || (E0510 && E0510.includes(`create or replace function public.${n}(`) && s === koerper(E0510, n))
  || (E0520 && E0520.includes(`create or replace function public.${n}(`) && s === koerper(E0520, n))
  || (E1970 && E1970.includes(`create or replace function public.${n}(`) && s === koerper(E1970, n)) ? koerper(T34, n) : s);   // M10-A16b (04.12) intégration 6 : + le corps de 20261204201970 (décision M10 28 : le setter = corps de 000520 À L'OCTET + une ligne « -- lot T0 », jugé par a16-geld-stufe-setzen-1204-pglite) — hier : 003900, 000510, 000520   // M9 (02.12) netz-echt-alles : + le corps de 000520 (le setter, la paie à 1 sous la décision), jugé par netz-echt-alles-1202-pglite (hier : 003900, 000510)   // M9 (02.12) netz-echt-anwenden : + le corps de 000510 (hier : 003900 seul)
const INV34 = fs.existsSync(path.join(process.cwd(), "supabase/rollback/20261201003400_netz_steuerung_4_inverse.sql")) ? lies("rollback", "20261201003400_netz_steuerung_4_inverse.sql") : "";
const INV37 = fs.existsSync(path.join(process.cwd(), "supabase/rollback/20261201003700_netz_steuerung_5_inverse.sql")) && fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261201003700_netz_steuerung_5.sql"))
  ? lies("rollback", "20261201003700_netz_steuerung_5_inverse.sql") : "";   // M9 (01.12) netz-steuerung-5
const INV39 = fs.existsSync(path.join(process.cwd(), "supabase/rollback/20261201003900_netz_steuerung_6_inverse.sql")) && fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261201003900_netz_steuerung_6.sql"))
  ? lies("rollback", "20261201003900_netz_steuerung_6_inverse.sql") : "";   // M9 (01.12) netz-steuerung-6 : l'inverse de 003400 refuse tant que 003900 est posée
const INV41 = fs.existsSync(path.join(process.cwd(), "supabase/migrations/20261201004100_netz_testmodus_freigabe.sql")) ? lies("rollback", "20261201004100_netz_testmodus_freigabe_inverse.sql") : "";   // M9 (01.12) netz-steuerung-6 (1') : l'inverse de 003900 refuse tant que 004100 est posée
const anwenden = (k, werte, stufen, grund, version, sim) => als(k, "select public.netz_steuerung_anwenden($1::jsonb, $2::jsonb, $3, $4, $5::uuid) r", [J(werte), J(stufen), grund, version, sim]);
const version = async () => (await eins("select version from public.netz_motor_einstellungen where id = 1")).version;
const zaehle = async (t) => (await eins(`select count(*)::int n from public.${t}`)).n;

beforeAll(async () => {
  db = await weltAufbauen();
  await q(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await q("select set_config('tb.heute', '2026-12-01', false)");
  await schalter({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:zwilling_verlauf_1201": "an" });   // M9 (01.12) netz-steuerung-4 (2) : la simulation exige le verlauf (hier : sans)
  await q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null)`, [EL, VW]);
  await q(`insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values
    ('arbeitsunfall', 'Arbeitsunfall', 1, '[{"nr":1,"funktion_id":"einsatzleitung","titel":"Unfall aufnehmen","frist_werktage":0},{"nr":2,"funktion_id":"verwaltung","titel":"BG melden","frist_werktage":1}]'),
    ('lohn_monat', 'Monatsabschluss', 1, '[{"nr":1,"funktion_id":"verwaltung","titel":"Abschluss","frist_werktage":2}]')
    on conflict do nothing`);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("NETZ · lot E · Steuerung (20261201003100)", () => {
  it("① objets neufs ; aucune fonction du moteur redéfinie", async () => {
    for (const t of ["netz_steuerung_versionen", "netz_steuerung_simulationen"]) {
      const r = await eins(`select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.tablename = $1) pol,
        has_table_privilege('service_role', 'public.' || $1, 'delete') del, has_table_privilege('authenticated', 'public.' || $1, 'select') auth,
        has_table_privilege('anon', 'public.' || $1, 'select') anon from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
      expect(r, t).toEqual({ rls: true, pol: 0, del: false, auth: false, anon: false });
    }
    const fns = await q(`select p.oid::regprocedure::text s, p.prosecdef d, p.proconfig c, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname like 'netz\\_steuerung\\_%'`);
    expect(fns.length).toBe(T34 ? 17 : 12);   // M9 (01.12) netz-steuerung-4 : + zurueck(int, text, uuid), hoeher, simulation_pruefen, freigabe_geben, freigabe_nehmen (hier : 12)
    const rpc = ["netz_steuerung_simulation_melden(jsonb,jsonb,integer,jsonb)", "netz_steuerung_anwenden(jsonb,jsonb,text,integer,uuid)",
      "netz_steuerung_zurueck(integer,text)", "netz_steuerung_zurueck(integer,text,uuid)", "netz_steuerung_versionen()"];
    for (const f of fns) { expect(f, f.s).toMatchObject({ d: true, c: ['search_path=""'], anon: false }); expect(f.auth, f.s).toBe(rpc.includes(f.s)); }
    expect(MIG.replace(/--[^\n]*/g, "")).not.toMatch(/create or replace function public\.netz_motor_|\bdelete\s+from\b|\btruncate\b|\bdrop\s/i);
    const E0500 = ["20261214120100_autopilot_netz.sql", "20261213122000_rouge_t4_alle_sinne_einmal.sql", "20261213120000_zwilling_alle_sinne.sql", "20261204200310_netz_kunde_stufe3.sql", "20261204200000_netz_geld_stufe1.sql", "20261202000520_netz_echt_alles.sql", "20261202000510_netz_echt_anwenden_2.sql", "20261202000500_netz_echt_anwenden.sql"].filter((f) => fs.existsSync(path.join(process.cwd(), "supabase/migrations", f))).map((f) => lies("migrations", f))[0] || "";   // M9 (02.12) R3 : 000510 redéfinit netz_motor_stufe après 000500 (hier : 000500 seule)   // M9 (02.12) netz-echt-anwenden : netz_motor_stufe redéfinie en dernier (une ligne ; banc netz-echt-anwenden-1202-pglite) (hier : N13)   // M10 (04.12) lot T0 : 20261204200000 repose netz_motor_stufe en dernier (corps de 000520 + lignes « -- lot T0 », banc netz-geld-stufe1-1204-pglite) (hier : 000520 d'abord)   // rouge-t4 (13.12) : 20261213120000 (Z1 fix 4) puis 20261213122000 (lecture unique de la clé) reposent netz_motor_stufe en dernier — en tête de la liste (ajout de liste)
    for (const [n, src] of [["netz_motor_stufe", E0500 && koerper(E0500, "netz_motor_stufe") ? E0500 : N480.includes("create or replace function public.netz_motor_stufe(") ? N480 : N13], ["netz_motor_leitung", B]]) {   // M9 (02.12) netz-echt-anwenden : 000500 d'abord, puis 000480, puis 001300 (hier : N480 ?? N13)
      expect((await eins(`select prosrc s from pg_proc where proname = $1`, [n])).s.replace(/\n[^\n]*-- Z5 1223 : Stopp(?=\n)/, ""), n).toBe(koerper(src, n));   // Z5 1223 (23.12) : une ligne ajoutée, le Stopp (20261223206000), rien d'autre
    }
    // 003200 : corps de 001300 + UNE ligne de garde, rien d'autre ; même signature, mêmes droits
    await db.exec("begin");   // 661000 (h97b, qui a le droit) ajoute sa garde par-dessus, jugée par son propre banc : ici elle est ôtée par ses inverses, puis tout est défait
    for (const r of ["661200_planspiel_stopp_saetze", "661100_planspiel_freigabe", "661000_planspiel_rechte"]) await db.exec(lies("rollback", `20261223${r}_1223_inverse.sql`));
    for (const n of ["netz_motor_einstellungen_setzen", "netz_motor_stufe_setzen"]) {
      const jetzt = ohne39(n, (await eins(`select prosrc s from pg_proc where proname = $1`, [n])).s.replace("\n  v_recht_1223 boolean := public.planspiel_tief_ok();   -- RECHTE-1223\n", "\n")).split("\n");   /* 24.12 : 20261223661000 ajoute cette seule ligne (droit planspiel.tief) */   // M9 (01.12) netz-steuerung-6 : les gardes de 003900 jugées par netz-steuerung-6-1201-pglite (hier : le corps entier)
      const alt = koerper(N13, n).split("\n");
      expect(jetzt.filter((l) => !alt.includes(l)), n).toEqual([T34   // M9 (01.12) netz-steuerung-4 (6) : la ligne de garde de 003400 (jeton) remplace celle de 003200 (hier : set_config seul)
        ? expect.stringMatching(/^ {2}if \(case when public\.netz_steuerung_an\(\) then not public\.netz_steuerung_freigabe_nehmen\('(stufe|einstellungen)'\) else false end\) then raise exception .* errcode = '55000'; end if; {3}-- M9 \(01\.12\) netz-steuerung-4 \(6\)/)
        : expect.stringMatching(/^ {2}if public\.netz_steuerung_an\(\) and current_setting\('josan\.netz_steuerung', true\) is distinct from 'an' then raise exception .* errcode = '55000'; end if; {3}-- M9 \(01\.12\) lot E/)]);
      expect(alt.filter((l) => !jetzt.includes(l)), n).toEqual([]);
      expect(jetzt.length, n).toBe(alt.length + 1);
      const acl = (await eins(`select proacl::text a from pg_proc where proname = $1`, [n])).a;
      expect(acl, n).toMatch(/authenticated=X/); expect(acl, n).not.toMatch(/anon=X/);
    }
    await db.exec("rollback");
    expect([...TOR.replace(/--[^\n]*/g, "").matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["netz_motor_stufe_setzen", "netz_motor_einstellungen_setzen"]);
    const namen = new Set(["netz_motor_empfaenger_basis" /* 24.12 : 20261223141000, le corps d'hier de netz_motor_empfaenger gardé sous ce nom */, ...[...MOTOR.matchAll(/create or replace function public\.(netz_motor_\w+)\(/g)].map((m) => m[1])]);
    namen.add("netz_motor_empfaenger_basis");   // 20261223141000 : le corps d'avant garde ce nom, une fonction de plus, nommée
    expect((await eins("select count(*)::int n from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname like 'netz\\_motor\\_%'")).n).toBe(namen.size);
  });

  it("② clé AUS : les 4 RPC 55000 ; les RPC du moteur comme hier", async () => {
    expect(await melden("chefin", {}, [], 1)).toMatch(/^55000 .*ausgeschaltet/);
    expect(await anwenden("chefin", {}, [], "Grund", 1, "00000000-0000-4000-8000-000000000001")).toMatch(/^55000 /);
    expect(await als("chefin", "select public.netz_steuerung_zurueck(1, 'Grund') r")).toMatch(/^55000 /);
    expect(await als("chefin", "select public.netz_steuerung_versionen() r")).toMatch(/^55000 /);
    expect(await als("lnb", "select public.netz_steuerung_versionen() r")).toMatch(/^42501 /);
    expect(await als("chefin", "select public.netz_motor_einstellungen_setzen('{\"einspruch_stunden\": 12}'::jsonb, 'direkt', 1) r")).toMatchObject({ version: 2 });   // ⑧ AUS : direct, comme netz-motor-2
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('signal', 'glocke:arbeitsunfall', 'alle', 1, 'direkt') r")).toMatchObject({ stufe: 1 });
    expect(await zaehle("netz_steuerung_versionen")).toBe(0);
  });

  it("③ pas d'application sans simulation ; motif ; autre compte ; garde-fou = 22023 et rien ne change", async () => {
    await schalter({ "netz:steuerung_1201": "an" });
    const V = await version();
    const W = { einspruch_stunden: 6 }; const S = [{ art: "schritt", element: "arbeitsunfall#1", aktion: "alle", stufe: 3 }];
    expect(await melden("lnb", W, S, V)).toMatch(/^42501 /);
    expect(await melden("chefin", W, S, V - 1)).toMatch(/^PT409 /);
    expect(await melden("chefin", W, [{ art: "x", element: "y", stufe: 9 }], V)).toMatch(/^22023 /);
    expect(await anwenden("chefin", W, S, "ohne Simulation", V, "00000000-0000-4000-8000-000000000001")).toMatch(/^55000 Ohne aktuelle Simulation/);
    const s1 = (await melden("chefin", W, S, V)).simulation_id;
    expect(await anwenden("chefin", W, S, "  ", V, s1)).toMatch(/^22023 Grund fehlt/);
    expect(await anwenden("chefin", { einspruch_stunden: 7 }, S, "anderer Wert", V, s1)).toMatch(/^55000 /);   // pas le réglage simulé
    expect(await anwenden("chefin", W, [{ ...S[0], stufe: 2 }], "andere Stufe", V, s1)).toMatch(/^55000 /);
    expect(await anwenden("lnb", W, S, "fremd", V, s1)).toMatch(/^42501 /);
    // une autre personne de la Leitung, si le monde en a une, ne peut pas reprendre la simulation
    const s2 = await melden("master", W, S, V);
    if (s2 && s2.simulation_id) expect(await anwenden("chefin", W, S, "fremde Simulation", V, s2.simulation_id)).toMatch(/^55000 /);
    // périmée
    await q("update public.netz_steuerung_simulationen set erstellt_am = now() - interval '31 minutes' where id = $1", [s1]);
    expect(await anwenden("chefin", W, S, "zu alt", V, s1)).toMatch(/^55000 /);
    // l'état a changé depuis la simulation (un niveau posé en direct)
    const s3 = (await melden("chefin", W, S, V)).simulation_id;
    await q("update public.netz_motor_stufen set stufe = 0 where art = 'signal' and element = 'glocke:arbeitsunfall'");   // (service_role)
    expect(await anwenden("chefin", W, S, "Stand geändert", V, s3)).toMatch(/^55000 /);
    // garde-fou au-dessus du plafond : refus, rien n'a bougé
    const P = [{ art: "ablauf", element: "lohn_monat", aktion: "alle", stufe: 3 }];
    const s4 = (await melden("chefin", {}, P, V)).simulation_id;
    expect(await anwenden("chefin", {}, P, "Lohn automatisch", V, s4)).toMatch(/^22023 Schutz/);
    expect(await version()).toBe(V);
    expect(await zaehle("netz_steuerung_versionen")).toBe(0);
    expect(await eins("select count(*)::int n from public.netz_motor_stufen where element = 'lohn_monat'")).toEqual({ n: 0 });
  });

  it("④ application : version + 1, niveaux, instantanés (qui, quand, pourquoi) ; simulation à usage unique", async () => {
    const V = await version();
    const W = { einspruch_stunden: 6 }; const S = [{ art: "schritt", element: "arbeitsunfall#1", aktion: "alle", stufe: 3 }];
    const s = (await melden("chefin", W, S, V)).simulation_id;
    const r = await anwenden("chefin", W, S, "Q-A: Schritt 1 schließt selbst", V, s);
    expect(r).toMatchObject({ version: V + 1 });
    expect(r.werte.einspruch_stunden).toBe(6);
    expect(await eins("select stufe, grund from public.netz_motor_stufen where element = 'arbeitsunfall#1'")).toEqual({ stufe: 3, grund: "Q-A: Schritt 1 schließt selbst" });
    const v = await q("select version, art, grund, geaendert_von, simulation_id, ergebnis from public.netz_steuerung_versionen order by version");
    expect(v.map((x) => [x.version, x.art])).toEqual([[V, "ausgangslage"], [V + 1, "anwenden"]]);
    expect(v[1]).toMatchObject({ grund: "Q-A: Schritt 1 schließt selbst", geaendert_von: GF, simulation_id: s, ergebnis: { hoch: 1 } });   // (toMatchObject : 003400 y ajoute l'empreinte)
    expect(v[0].grund).toBe("direkt");   // l'état d'avant, tel que le moteur l'avait (réglé en direct au ②)
    expect(await eins("select verwendet_version from public.netz_steuerung_simulationen where id = $1", [s])).toEqual({ verwendet_version: V + 1 });
    expect(await anwenden("chefin", W, S, "noch einmal", V + 1, s)).toMatch(/^55000 /);   // à usage unique
  });

  it("⑤ Zurücksetzen : nouvelle version, valeurs rétablies, ligne née après = niveau sûr ; historique intact", async () => {
    const V = await version();
    const vorher = await q("select * from public.netz_steuerung_versionen order by version");
    const ziel = vorher[0].version;
    expect(await als("chefin", "select public.netz_steuerung_zurueck($1, '') r", [ziel])).toMatch(/^22023 Grund/);
    expect(await als("chefin", "select public.netz_steuerung_zurueck($1, 'jetzt') r", [V])).toMatch(/^22023 /);
    expect(await als("chefin", "select public.netz_steuerung_zurueck(999, 'unbekannt') r")).toMatch(/^22023 /);
    const r = await als("chefin", "select public.netz_steuerung_zurueck($1, 'Simulation hat zu viele Glocken gezeigt') r", [ziel]);
    expect(r).toMatchObject({ version: V + 1, zurueck_auf: ziel });
    expect(r.nicht_exakt).toEqual([{ art: "schritt", element: "arbeitsunfall#1", aktion: "alle", stufe: 1 }]);
    expect((await eins("select public.netz_motor_werte() w")).w).toEqual(vorher[0].werte);
    expect(await eins("select stufe from public.netz_motor_stufen where element = 'arbeitsunfall#1'")).toEqual({ stufe: 1 });
    const nachher = await q("select * from public.netz_steuerung_versionen order by version");
    expect(nachher.slice(0, vorher.length)).toEqual(vorher);   // rien de réécrit
    expect(nachher.at(-1)).toMatchObject({ art: "zurueck", zurueck_auf: ziel, grund: "Simulation hat zu viele Glocken gezeigt" });
  });

  it("⑧ contournement fermé : clé AN, l'appel direct des RPC du moteur = 55000 ; par la Steuerung, il passe", async () => {
    const V = await version();
    expect(await als("chefin", "select public.netz_motor_einstellungen_setzen('{\"einspruch_stunden\": 3}'::jsonb, 'direkt', $1) r", [V])).toMatch(/^55000 Nur über die Steuerung/);
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('schritt', 'arbeitsunfall#2', 'alle', 2, 'direkt') r")).toMatch(/^55000 Nur über die Steuerung/);
    expect(await version()).toBe(V);
    const S2 = [{ art: "schritt", element: "arbeitsunfall#2", aktion: "alle", stufe: 2 }];
    const s = (await melden("chefin", { einspruch_stunden: 3 }, S2, V)).simulation_id;
    expect(await anwenden("chefin", { einspruch_stunden: 3 }, S2, "über die Steuerung", V, s)).toMatchObject({ version: V + 1 });
    expect(await eins("select stufe from public.netz_motor_stufen where element = 'arbeitsunfall#2'")).toEqual({ stufe: 2 });
    // le réglage local ne survit pas à la transaction de la Steuerung
    expect(await als("chefin", "select public.netz_motor_stufe_setzen('schritt', 'arbeitsunfall#2', 'alle', 1, 'direkt') r")).toMatch(/^55000 /);
  });

  it("⑥ historique : « ich » ou un rôle, jamais un uuid ; ⑦ inverse refuse (55000)", async () => {
    const h = await als("chefin", "select public.netz_steuerung_versionen() r");
    expect(h.version).toBe(await version());
    expect(h.mit_momentaufnahme).toBe(true);
    expect(h.liste.map((v) => v.art).slice(0, 2)).toEqual(["anwenden", "zurueck"]);   // ⑧ puis ⑤
    expect(h.liste[0]).toMatchObject({ von_ich: true });
    expect(JSON.stringify(h)).not.toContain(GF);
    for (const k of [{}, { "netz:steuerung_1201": "aus" }]) {
      await schalter(k);
      let e = null;
      try { await db.exec(INV); } catch (x) { e = x; }
      expect(e?.code).toBe("55000");
    }
    // l'inverse de 003200 : refus sous la clé, puis les corps de 001300 à l'octet ; rejoué, la garde revient
    await schalter({ "netz:steuerung_1201": "an" });
    let e = null;
    try { await db.exec(INV_TOR); } catch (x) { e = x; }
    expect(e?.code).toBe("55000");
    await schalter({ "netz:steuerung_1201": "aus" });
    if (INV34) {   // M9 (01.12) netz-steuerung-4 : l'inverse de 003200 refuse tant que 003400 est posée ; 003400 d'abord (hier : sans)
      let e2 = null;
      try { await db.exec(INV_TOR); } catch (x) { e2 = x; }
      expect(e2?.code).toBe("55000");
      if (INV37) {   // M9 (01.12) netz-steuerung-5 : l'inverse de 003400 refuse tant que 003700 est posée ; 003700 d'abord (hier : sans)
        let e3 = null;
        try { await db.exec(INV34); } catch (x) { e3 = x; }
        expect(e3?.code).toBe("55000");
        await db.exec(INV37);
      }
      if (INV39) {   // M9 (01.12) netz-steuerung-6 : l'inverse de 003400 refuse tant que 003900 est posée ; 003900 d'abord, toutes clés netz:* éteintes (hier : sans)
        const vor = (await eins("select value from public.app_config where key = 'read_from'")).value;
        let e4 = null;
        try { await db.exec(INV34); } catch (x) { e4 = x; }
        expect(e4?.code).toBe("55000");
        await q("update public.app_config set value = (select coalesce(jsonb_object_agg(k.key, case when k.key like 'netz:%' then to_jsonb('aus'::text) else k.value end), '{}'::jsonb) from jsonb_each(value) k) where key = 'read_from'");
        if (INV41) await db.exec(INV41);   // M9 (01.12) netz-steuerung-6 (1') : 004100 d'abord (hier : sans)
        await db.exec(INV39);
        await q("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(vor)]);
      }
      await db.exec(INV34);
    }
    await db.exec(INV_TOR);
    for (const n of ["netz_motor_einstellungen_setzen", "netz_motor_stufe_setzen"]) {
      expect((await eins(`select prosrc s from pg_proc where proname = $1`, [n])).s, n).toBe(koerper(N13, n));
    }
    await db.exec(TOR);
    expect((await eins("select prosrc s from pg_proc where proname = 'netz_motor_stufe_setzen'")).s).toMatch(/josan\.netz_steuerung/);
  });
});
