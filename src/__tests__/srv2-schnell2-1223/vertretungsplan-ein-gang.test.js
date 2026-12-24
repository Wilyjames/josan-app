// SRV2-SCHNELL (24.12.2026) — 20261223668000 : tagesbericht_vertretungsplan lit tous les porteurs en UNE fois. LA RÉPONSE EST LA MÊME AU CARACTÈRE.
//  Quarante-cinq mondes tirés au sort (graine fixe) : titulaires et remplaçants qui se chevauchent, rangs vides, fonctions partagées ou archivées, comptes
//  inactifs, fenêtres, jours posés, « Kann nicht », demandes accordées, la clé des absences allumée ou éteinte. La fonction d'hier fait foi. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";

const N = "20261223668000_vertretungsplan_ein_gang_1224", PLAN = "public.tagesbericht_vertretungsplan(date,date)";
const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
let db, profile, fnk, graine = 11;
const rnd = (n) => { graine = (graine * 1103515245 + 12345) % 2147483648; return Math.floor((graine / 2147483648) * n); };
const q = async (s, p) => (await db.query(s, p)).rows;
// fenêtre du 21.12. au 17.01. : Noël, le Nouvel An et le changement d'année en font partie
const tag = (n) => new Date(Date.UTC(2026, 11, 21) + n * 864e5).toISOString().slice(0, 10);
const defs = async () => JSON.stringify(await q("select p.oid::regprocedure::text n, md5(pg_get_functiondef(p.oid)) d, p.proacl::text a from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and p.proname <> 'plan_gestern' order by 1"));
const als = (drole) => q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.find((x) => x.drole === drole).id, role: "authenticated" })]);
const fehler = async (sql, p) => { await db.exec("savepoint s"); try { return (await q(sql, p))[0].r; } catch (e) { await db.exec("rollback to savepoint s"); return `${e.code} ${e.message}`; } };
async function monde(k) {
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ "fix:eine_abwesenheit_1217": k % 3 ? "an" : "aus" })]);
  await db.exec("delete from public.tagesbericht_absagen; delete from public.tagesbericht_fenster; delete from public.tagesbericht_tage; delete from public.tagesbericht_zuordnungen");
  await q("update public.tagesbericht_funktionen set geteilt = (hashtext(id || $1::text) % 3 = 0), archiviert_am = case when hashtext(id || $1::text) % 5 = 1 then timestamptz '2026-12-19 23:30:00+00' + (abs(hashtext(id)) % 34) * interval '1 day' end", [String(k)]);
  await q("update public.profiles set aktiv = not (hashtext(id::text || $1::text) % 6 = 1 and id <> $2::uuid)", [String(k), KONTEN.find((x) => x.drole === "chefin").id]);
  const p = () => profile[rnd(profile.length)];
  for (const f of fnk) for (let i = 0; i < rnd(6); i += 1) { const ab = -20 + rnd(45);
    await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, gueltig_bis, rang, archiviert_am) values (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7)", [p(), f, rnd(2) ? "haupt" : "vertretung", tag(ab), rnd(2) ? tag(ab + rnd(40)) : null, rnd(3) ? 1 + rnd(3) : null, rnd(9) ? null : new Date().toISOString()]); }
  for (let i = 0; i < 6; i += 1) { const v = -10 + rnd(38); await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle, archiviert_am) values (gen_random_uuid(), $1, $2, $3, 'selbst', $4)", [p(), tag(v), rnd(4) ? tag(v + rnd(8)) : null, rnd(5) ? null : new Date().toISOString()]); }
  for (let i = 0; i < 30; i += 1) await q("insert into public.tagesbericht_tage (id, profil_id, datum, status) values (gen_random_uuid(), $1, $2, $3) on conflict do nothing", [p(), tag(rnd(28)), ["urlaub", "krank", "frei", "buero"][rnd(4)]]);
  for (let i = 0; i < 40; i += 1) await q("insert into public.tagesbericht_absagen (id, funktion_id, profil_id, datum, archiviert_am) select gen_random_uuid(), z.funktion_id, z.profil_id, $1, $2 from public.tagesbericht_zuordnungen z order by md5(z.id::text || $3) limit 1 on conflict do nothing", [tag(rnd(28)), rnd(5) ? null : new Date().toISOString(), String(i)]);
  const antraege = Array.from({ length: 12 }, (_, i) => { const v = -5 + rnd(33); return { id: `a${i}`, maId: `konto-${p()}`, von: tag(v), bis: rnd(5) ? tag(v + rnd(9)) : "", typ: ["urlaub", "krank", "abwesend", "sonstiges"][rnd(4)], status: rnd(4) ? "genehmigt" : "offen" }; });
  await q("update public.profiles set mitarbeiter_id = 'konto-' || id::text, role = 'disposition' where drole is not null and drole::text <> 'mitarbeiter'");
  await q("insert into public.app_state (key, value) values ('state:antraege', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(antraege)]);
}
beforeAll(async () => {
  const w = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING }); db = w.db; await db.exec(lies("supabase/rollback/20261224015800_plaene_behalten_zwei_1224_inverse.sql"));   // posée plus tard, elle met à jour l'empreinte que ce lot vérifie
  await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  await q("update public.app_config set value = value || '{\"tagesbericht:modul\": \"an\", \"tagesbericht:vertretung\": \"an\"}'::jsonb where key = 'read_from'");
  profile = (await q("select id from public.profiles where drole is not null order by id")).map((x) => x.id); fnk = (await q("select id from public.tagesbericht_funktionen order by id")).map((x) => x.id);
}, 900000);
afterAll(async () => { await db?.close(); });

it("quarante-cinq mondes, trois fenêtres : même réponse au caractère ; mêmes refus ; garde ; rejouable ; retour exact", async () => {
  await db.exec(lies(`supabase/rollback/${N}_inverse.sql`)); const d0 = await defs(), hier = (await q(`select pg_get_functiondef('${PLAN}'::regprocedure) d`))[0].d; expect(hier).not.toContain("traeger_tage_1224");
  await db.exec(hier.replace("public.tagesbericht_vertretungsplan(", "public.plan_gestern(")); await db.exec(lies(`supabase/migrations/${N}.sql`)); expect(await defs()).not.toBe(d0);
  expect((await q("select has_function_privilege('authenticated', 'public.tagesbericht_traeger_tage_1224(date,date)', 'execute') a, has_function_privilege('anon', 'public.tagesbericht_traeger_tage_1224(date,date)', 'execute') b"))[0]).toEqual({ a: false, b: false });
  const art = {}, gesehen = new Set(); let konflikt = 0;
  for (let k = 0; k < 45; k += 1) {
    await db.exec("begin; set local session_replication_role = replica"); await monde(k); await als("chefin");
    const von = tag(k % 4), bis = tag([27, 0, 13][k % 3] + (k % 4)); expect((await q("select public.tagesbericht_traeger_tage_1224($1, $2) is not null j", [von, bis]))[0].j).toBe(true);
    const neu = (await q("select public.tagesbericht_vertretungsplan($1, $2)::text r", [von, bis]))[0].r; expect(neu, `monde ${k}`).toBe((await q("select public.plan_gestern($1, $2)::text r", [von, bis]))[0].r); gesehen.add(neu);
    for (const t of JSON.parse(neu).tage) { art[t.art] = (art[t.art] || 0) + 1; if (t.konflikt) konflikt += 1; }
    await db.exec("rollback");
  }
  expect(gesehen.size).toBeGreaterThan(40); for (const a of ["haupt", "vertretung", "ungedeckt"]) expect(art[a], a).toBeGreaterThan(100); expect(konflikt).toBeGreaterThan(50);
  await db.exec("begin");
  for (const d of [...new Set(KONTEN.map((x) => x.drole))]) for (const [a, b] of [[tag(0), tag(27)], [tag(3), tag(0)], [tag(0), tag(70)], [null, tag(1)]]) { await als(d); expect(await fehler("select public.tagesbericht_vertretungsplan($1, $2)::text r", [a, b]), `${d} ${a} ${b}`).toBe(await fehler("select public.plan_gestern($1, $2)::text r", [a, b])); }
  // GARDE : une des règles copiées change → null, et la réponse suit la règle neuve par le chemin d'hier
  await als("chefin"); await db.exec("create or replace function public.tagesbericht_abwesend_am(p_profil uuid, p_datum date) returns boolean language sql stable security definer set search_path to '' as $$ select true $$");
  expect((await q("select public.tagesbericht_traeger_tage_1224($1, $2) j", [tag(0), tag(27)]))[0].j).toBeNull(); expect((await q("select public.tagesbericht_vertretungsplan($1, $2) = public.plan_gestern($1, $2) g", [tag(0), tag(27)]))[0].g).toBe(true); await db.exec("rollback");
  const d1 = await defs(); await db.exec(lies(`supabase/migrations/${N}.sql`)); expect(await defs()).toBe(d1);
  await db.exec("drop function public.plan_gestern(date, date)"); await db.exec(lies(`supabase/rollback/${N}_inverse.sql`)); expect(await defs()).toBe(d0);
}, 900000);
