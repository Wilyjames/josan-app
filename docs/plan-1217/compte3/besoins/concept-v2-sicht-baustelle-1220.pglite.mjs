// NON PROUVÉE sous la garde n°46 — à jouer par COORD2 en mode autorisé AVANT la pose (PGlite refusé dans la suite et hors suite).
// BESOIN COORD2 — preuve PGlite du SQL concept-v2-sicht-baustelle-1220.sql (NON posé) et de son inverse (.down.sql) :
// `node docs/plan-1217/compte3/besoins/concept-v2-sicht-baustelle-1220.pglite.mjs` → « OK 8/8 ».
// Doublures minimales : auth.uid() (réglage t.uid) et public.hat_recht() (rechte.write = le compte ADMIN). Rien n'est écrit hors mémoire.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

const ICI = path.dirname(new URL(import.meta.url).pathname);
const SQL = fs.readFileSync(path.join(ICI, "concept-v2-sicht-baustelle-1220.sql"), "utf8");
const INVERSE = fs.readFileSync(path.join(ICI, "concept-v2-sicht-baustelle-1220.down.sql"), "utf8");
const A = "00000000-0000-0000-0000-00000000000a";   // restreint : Nord
const B = "00000000-0000-0000-0000-00000000000b";   // sans ligne : non restreint
const C = "00000000-0000-0000-0000-00000000000c";   // restreint à aucun chantier
const ADMIN = "00000000-0000-0000-0000-0000000000ad";
const db = new PGlite();
const als = async (uid) => { await db.exec(`reset role; select set_config('t.uid', '${uid}', false); set role authenticated;`); };
const rpc = async () => (await db.query("select public.v2_sichtbare_baustellen_1220() as d")).rows[0].d;
const wirft = async (f) => { let e = null; try { await f(); } catch (x) { e = x; } assert.ok(e, "erreur attendue"); return e; };
let n = 0; const ok = (t) => { n += 1; console.log(`✓ ${t}`); };

await db.exec(`
  create role anon; create role authenticated;
  create schema auth;
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('t.uid', true), '')::uuid $$;
  create function public.hat_recht(p text) returns boolean language sql stable as $$ select p = 'rechte.write' and auth.uid() = '${ADMIN}'::uuid $$;
  grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;
`);
await db.exec(SQL);
await db.exec(`insert into public.v2_baustelle_sicht_1220 (user_id, baustelle) values ('${A}', 'Nord'), ('${C}', '');`);

await als(A); assert.deepEqual(await rpc(), { eingeschraenkt: true, baustellen: ["Nord"] }); ok("compte restreint : ses seuls chantiers");
await als(B); assert.deepEqual(await rpc(), { eingeschraenkt: false }); ok("compte sans ligne : non restreint (règle d'aujourd'hui)");
await als(C); assert.deepEqual(await rpc(), { eingeschraenkt: true, baustellen: [] }); ok("restreint à aucun chantier : liste vide (fermé)");
await als(B); assert.deepEqual((await db.query("select * from public.v2_baustelle_sicht_1220")).rows, []);
await wirft(() => db.exec(`insert into public.v2_baustelle_sicht_1220 (user_id, baustelle) values ('${B}', 'Süd')`)); ok("RLS : un compte sans droit ne lit rien d'autrui, n'écrit rien");
await als(A); assert.deepEqual((await db.query("select baustelle from public.v2_baustelle_sicht_1220")).rows, [{ baustelle: "Nord" }]);
await wirft(() => db.exec(`insert into public.v2_baustelle_sicht_1220 (user_id, baustelle) values ('${A}', 'Süd')`)); ok("RLS : un compte restreint ne s'ajoute pas un chantier");
await als(ADMIN); assert.equal((await db.query("select count(*)::int n from public.v2_baustelle_sicht_1220")).rows[0].n, 2);
await db.exec(`insert into public.v2_baustelle_sicht_1220 (user_id, baustelle) values ('${A}', 'Ost')`);
await als(A); assert.deepEqual(await rpc(), { eingeschraenkt: true, baustellen: ["Nord", "Ost"] }); ok("rechte.write lit et écrit tout");
await db.exec("reset role; set role anon;");
await wirft(() => db.query("select public.v2_sichtbare_baustellen_1220()"));
await wirft(() => db.query("select * from public.v2_baustelle_sicht_1220")); ok("anon : ni la table ni la fonction");
await db.exec("reset role;"); await db.exec(INVERSE);
const r = (await db.query("select to_regclass('public.v2_baustelle_sicht_1220') t, to_regprocedure('public.v2_sichtbare_baustellen_1220()') f")).rows[0];
assert.deepEqual(r, { t: null, f: null });
const e = await wirft(() => db.query("select public.v2_sichtbare_baustellen_1220()"));
assert.equal(e.code, "42883"); ok("inverse : tout retiré ; fonction absente → code 42883 (le client garde la règle d'aujourd'hui)");
await db.close();
console.log(`OK ${n}/8`);
