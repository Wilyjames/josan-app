// ============================================================
//  NON PROUVÉ (PGlite, n°46) — à jouer par COORD2 en mode autorisé AVANT la pose.
//  Lot 26 (compte 3, 20.12.2026) — PREUVE PGLITE ÉCRITE, NON LANCÉE, de la migration (pas posée) :
//  docs/plan-1217/compte3/besoins/concept-v2-pilot-passage-1220.sql (+ .down.sql).
//  NON LANCÉE : la suite et cette session refusent PGlite (ordre n°46, la base rejoue les migrations de paie). À lancer
//  SEULEMENT par qui en a l'accord (COORD2, ou mode « tout permis » décidé par le Chef), depuis la racine :
//      TZ=UTC node docs/plan-1217/compte3/besoins/concept-v2-pilot-passage-1220.pglite.mjs
//      TZ=Europe/Berlin node docs/plan-1217/compte3/besoins/concept-v2-pilot-passage-1220.pglite.mjs
//  Pas un banc vitest (aucun fichier *.test.* : la liste pglite-ausschluss-1219 reste inchangée).
//  Le monde : m2-s-droits/_welt.js (toutes les migrations de l'arbre, celles de paie appliquées SANS lecture, seed, droits de
//  production, 15 profils + Mitarbeiter, inactif, sans profil, anonyme). Données inventées.
//  ① elle s'applique (rien de ce nom n'existait avant : pas de doublon, l'erreur de 506100) ;
//  ② une 2e application ne change rien ; ③ RLS par rôle ; ④ l'inverse retire tout et la migration se repose.
//  Sortie : « OK … » par preuve, « PREUVE PGLITE : n/n » à la fin ; code 1 au premier écart.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import assert from "node:assert/strict";
import { weltAufbauen, KONTEN } from "../../../../src/__tests__/m2-s-droits/_welt.js";

const DIR = path.join(process.cwd(), "docs/plan-1217/compte3/besoins");
const UP = fs.readFileSync(path.join(DIR, "concept-v2-pilot-passage-1220.sql"), "utf8");
const DOWN = fs.readFileSync(path.join(DIR, "concept-v2-pilot-passage-1220.down.sql"), "utf8");
const T = "public.v2_pilot_passage_validierung";
const KEY = "concept:v2_pilot_passage_1220";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (w) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [KEY, w]);
/** sql dans la session REST de k (authenticated ou anon, RLS active) ; rend les lignes ou le SQLSTATE. */
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    if (k === "anon") { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "anon" })]); await db.exec("set local role anon"); }
    else { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated"); }
    const r = await q(sql, p); await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const setzen = (k, punkt, wert, profil) => als(k, `insert into ${T} (punkt, wert, profil) values ($1, $2, $3) returning punkt`, [punkt, wert, profil]);
const BILD = `select jsonb_build_object(
  'spalten', (select jsonb_agg(c.column_name || ':' || c.data_type || ':' || c.is_nullable order by c.ordinal_position) from information_schema.columns c where c.table_schema = 'public' and c.table_name = 'v2_pilot_passage_validierung'),
  'rls', (select relrowsecurity from pg_class where oid = to_regclass('${T}')),
  'politiken', (select jsonb_agg(jsonb_build_array(policyname, cmd, roles::text, qual, with_check) order by policyname) from pg_policies where tablename = 'v2_pilot_passage_validierung'),
  'rechte', (select jsonb_agg(grantee || ':' || privilege_type order by grantee, privilege_type) from information_schema.role_table_grants where table_schema = 'public' and table_name = 'v2_pilot_passage_validierung'),
  'funktionen', (select jsonb_agg(p.proname || ':' || md5(p.prosrc) || ':' || coalesce(array_to_string(p.proacl, ','), '') order by p.proname) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'v2_pilot_passage%'),
  'trigger', (select jsonb_agg(tgname order by tgname) from pg_trigger where tgrelid = to_regclass('${T}') and not tgisinternal),
  'index', (select jsonb_agg(indexname order by indexname) from pg_indexes where tablename = 'v2_pilot_passage_validierung'),
  'klasse', (select jsonb_agg(klasse) from public.tabellen_klassen where tabelle = 'v2_pilot_passage_validierung'),
  'zeilen', (select count(*) from ${T})) b`;
const SPUR = `select jsonb_build_object(
  'tabelle', to_regclass('${T}') is not null,
  'funktionen', (select count(*)::int from pg_proc where pronamespace = 'public'::regnamespace and proname like 'v2_pilot_passage%'),
  'politiken', (select count(*)::int from pg_policies where tablename = 'v2_pilot_passage_validierung'),
  'klasse', (select count(*)::int from public.tabellen_klassen where tabelle = 'v2_pilot_passage_validierung')) s`;
/** Empreinte du reste du schéma public (hors objets du lot) : l'inverse doit la rendre à l'identique. */
const AUSSEN = `select md5(coalesce((select string_agg(x, '|' order by x) from (
    select 'r:' || c.relname || ':' || c.relkind from pg_class c where c.relnamespace = 'public'::regnamespace and c.relname not like 'v2_pilot_passage%'
    union all select 'p:' || p.proname || ':' || md5(p.prosrc) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname not like 'v2_pilot_passage%'
    union all select 'pol:' || tablename || ':' || policyname from pg_policies where schemaname = 'public' and tablename <> 'v2_pilot_passage_validierung') z), '')) h`;

const PREUVEN = [];
const preuve = (name, f) => PREUVEN.push([name, f]);
let vorher, aussenVorher;

preuve("① avant : rien de ce nom (pas de doublon) ; après : table, RLS, 5 fonctions, 2 politiques, droits", async () => {
  assert.deepEqual(vorher, { tabelle: false, funktionen: 0, politiken: 0, klasse: 0 });
  const b = (await q(BILD))[0].b;
  assert.equal(b.rls, true);
  assert.deepEqual(b.politiken.map((p) => [p[0], p[1]]), [["v2_pilot_passage_lesen", "SELECT"], ["v2_pilot_passage_setzen", "INSERT"]]);
  assert.equal(b.funktionen.length, 5);
  assert.deepEqual(b.trigger, ["v2_pilot_passage_stempel"]);
  assert.deepEqual(b.rechte.filter((r) => r.startsWith("authenticated:")), ["authenticated:INSERT", "authenticated:SELECT"]);
  assert.deepEqual(b.rechte.filter((r) => r.startsWith("anon:")), []);
  assert.deepEqual(b.klasse, ["betrieb"]);
  assert.doesNotMatch(b.spalten.join(" "), /name|betrag|lohn|grund|text/i);   // aucune colonne de nom, de montant, de motif, de texte libre
});
preuve("③ RLS, clé serveur AN : le profil du point pose ; autre profil, profil usurpé, inactif, Mitarbeiter, sans profil, anonyme refusés", async () => {
  await schalter("an");
  assert.deepEqual(await setzen("einsatzleiter", "disposition_geprueft", true, "einsatzleiter"), [{ punkt: "disposition_geprueft" }]);
  assert.deepEqual(await setzen("fuhrpark", "ressourcen_bestaetigt", true, "fuhrpark"), [{ punkt: "ressourcen_bestaetigt" }]);
  assert.deepEqual(await setzen("master", "fach_validiert", true, "master"), [{ punkt: "fach_validiert" }]);
  assert.deepEqual(await setzen("chefin", "direktion_entscheidet", false, "chefin"), [{ punkt: "direktion_entscheidet" }]);
  for (const [k, punkt, profil] of [["einsatzleiter", "fach_validiert", "master"], ["einsatzleiter", "disposition_geprueft", "master"],
    ["chefin", "disposition_geprueft", "einsatzleiter"], ["teamleiter", "disposition_geprueft", "einsatzleiter"], ["statistiker", "direktion_entscheidet", "chefin"],
    ["inaktiv", "direktion_entscheidet", "chefin"], ["ma", "disposition_geprueft", "einsatzleiter"], ["ohne", "disposition_geprueft", "einsatzleiter"],
    ["anon", "disposition_geprueft", "einsatzleiter"]]) assert.equal(await setzen(k, punkt, true, profil), "42501", `${k} ${punkt}`);
  assert.equal((await q(`select count(*)::int n from ${T}`))[0].n, 4);
});
preuve("③ compte et heure posés par le serveur (faux compte / fausse date remplacés)", async () => {
  const r = await als("master", `insert into ${T} (punkt, wert, profil, von, am) values ('fach_validiert', true, 'master', $1, '2020-01-01') returning von, am`, [KONTEN.chefin.sub]);
  assert.equal(r[0].von, KONTEN.master.sub);
  assert.ok(new Date(r[0].am).getUTCFullYear() > 2020);
});
preuve("③ lecture : les quatre rôles lisent ; les autres ne voient rien ; ni UPDATE ni DELETE", async () => {
  for (const k of ["einsatzleiter", "fuhrpark", "master", "chefin"]) assert.equal((await als(k, `select punkt from ${T}`)).length, 5, k);
  for (const k of ["teamleiter", "statistiker", "inaktiv", "ma", "ohne"]) assert.deepEqual(await als(k, `select punkt from ${T}`), [], k);
  assert.equal(await als("anon", `select punkt from ${T}`), "42501");
  assert.equal(await als("chefin", `update ${T} set wert = true`), "42501");
  assert.equal(await als("chefin", `delete from ${T}`), "42501");
  assert.equal((await q(`select count(*)::int n from ${T} where punkt = 'direktion_entscheidet' and wert = false`))[0].n, 1);
});
preuve("③ clé serveur AUS : rien lisible, rien posable, même pour le bon profil", async () => {
  await schalter("aus");
  assert.deepEqual(await als("chefin", `select punkt from ${T}`), []);
  assert.equal(await setzen("chefin", "direktion_entscheidet", true, "chefin"), "42501");
  await schalter("an");
});
preuve("② une 2e application ne change rien (schéma, politiques, droits, fonctions, lignes)", async () => {
  const a = (await q(BILD))[0].b;
  await db.exec(UP);
  const b = (await q(BILD))[0].b;
  assert.deepEqual(b, a);
  assert.equal(b.zeilen, 5);
});
preuve("④ l'inverse retire tout (reste du schéma public identique), 2e fois sans erreur ; la migration se repose", async () => {
  await db.exec(DOWN);
  assert.deepEqual((await q(SPUR))[0].s, vorher);
  assert.equal((await q(AUSSEN))[0].h, aussenVorher);
  await db.exec(DOWN);
  assert.deepEqual((await q(SPUR))[0].s, vorher);
  await db.exec(UP);
  assert.deepEqual((await q(SPUR))[0].s, { tabelle: true, funktionen: 5, politiken: 2, klasse: 1 });
  assert.deepEqual(await setzen("fuhrpark", "ressourcen_bestaetigt", true, "fuhrpark"), [{ punkt: "ressourcen_bestaetigt" }]);
});

const t0 = Date.now();
db = await weltAufbauen();
vorher = (await q(SPUR))[0].s;
aussenVorher = (await q(AUSSEN))[0].h;
await db.exec(UP);
let ok = 0;
for (const [name, f] of PREUVEN) {
  try { await f(); ok += 1; console.log(`OK   ${name}`); }
  catch (e) { console.log(`ROUGE ${name}\n     ${String(e.message || e).split("\n").slice(0, 6).join("\n     ")}`); process.exitCode = 1; break; }
}
console.log(`PREUVE PGLITE : ${ok}/${PREUVEN.length} (TZ=${process.env.TZ || "?"}, ${Math.round((Date.now() - t0) / 1000)} s)`);
await db.close();
