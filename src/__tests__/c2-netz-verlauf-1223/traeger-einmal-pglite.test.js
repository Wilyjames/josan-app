// C2-VITESSE-SERVEUR (23.12.2026) — 20261223642000 : netz_zwilling_verlauf lit les porteurs du mois en UNE fois. LA RÉPONSE EST LA MÊME AU CARACTÈRE.
//  Soixante mondes tirés au sort (graine fixe) : titulaires et remplaçants qui se chevauchent, rangs vides, fonctions partagées ou archivées, comptes
//  inactifs, fenêtres, jours posés, « Kann nicht », demandes accordées, trois jeux de clés. La fonction d'hier, gardée sous un autre nom, fait foi. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";

const N = "20261223642000_netz_verlauf_traeger_einmal_1223", ROH = "public.netz_zwilling_verlauf_roh(integer,text)";
const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
let db, profile, fnk, graine = 7;
const rnd = (n) => { graine = (graine * 1103515245 + 12345) % 2147483648; return Math.floor((graine / 2147483648) * n); };
const q = async (s, p) => (await db.query(s, p)).rows;
const tag = (n) => { const d = new Date(Date.now() + n * 864e5); return d.toISOString().slice(0, 10); };
const defs = async () => JSON.stringify(await q("select p.oid::regprocedure::text n, md5(pg_get_functiondef(p.oid)) d, p.proacl::text a from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and p.proname <> 'roh_gestern' order by 1"));
const carte = (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const KEYS = [{ "fix:eine_abwesenheit_1217": "an", "zwilling:eine_verteilung_1213": "an" }, { "fix:eine_abwesenheit_1217": "an", "zwilling:eine_verteilung_1213": "aus" }, { "fix:eine_abwesenheit_1217": "aus", "zwilling:eine_verteilung_1213": "an" }];
async function monde(k) {
  await carte(KEYS[k % 3]);
  await db.exec("delete from public.tagesbericht_absagen; delete from public.tagesbericht_fenster; delete from public.tagesbericht_tage; delete from public.tagesbericht_zuordnungen");
  await q("update public.tagesbericht_funktionen set geteilt = (hashtext(id || $1::text) % 3 = 0), archiviert_am = case when hashtext(id || $1::text) % 5 = 1 then now() - (abs(hashtext(id)) % 40) * interval '1 day' end", [String(k)]);
  await q("update public.profiles set aktiv = not (hashtext(id::text || $1::text) % 6 = 1 and id <> $2::uuid)", [String(k), KONTEN.find((x) => x.drole === "chefin").id]);
  const p = () => profile[rnd(profile.length)];
  for (const f of fnk) for (let i = 0; i < 1 + rnd(5); i += 1) { const ab = -45 + rnd(60);
    await q("insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, gueltig_bis, rang, archiviert_am) values (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7)", [p(), f, rnd(2) ? "haupt" : "vertretung", tag(ab), rnd(2) ? tag(ab + rnd(40)) : null, rnd(3) ? 1 + rnd(3) : null, rnd(9) ? null : new Date().toISOString()]); }
  for (let i = 0; i < 6; i += 1) { const v = -40 + rnd(40); await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle, archiviert_am) values (gen_random_uuid(), $1, $2, $3, 'selbst', $4)", [p(), tag(v), rnd(4) ? tag(v + rnd(8)) : null, rnd(5) ? null : new Date().toISOString()]); }
  for (let i = 0; i < 25; i += 1) await q("insert into public.tagesbericht_tage (id, profil_id, datum, status) values (gen_random_uuid(), $1, $2, $3) on conflict do nothing", [p(), tag(-rnd(32)), ["urlaub", "krank", "frei", "buero"][rnd(4)]]);
  for (let i = 0; i < 25; i += 1) await q("insert into public.tagesbericht_absagen (id, funktion_id, profil_id, datum, archiviert_am) select gen_random_uuid(), z.funktion_id, z.profil_id, $1, $2 from public.tagesbericht_zuordnungen z order by md5(z.id::text || $3) limit 1 on conflict do nothing", [tag(-rnd(32)), rnd(5) ? null : new Date().toISOString(), String(i)]);
  const antraege = Array.from({ length: 12 }, (_, i) => { const v = -35 + rnd(35); const m = profile[rnd(profile.length)]; return { id: `a${i}`, maId: `konto-${m}`, von: tag(v), bis: rnd(5) ? tag(v + rnd(9)) : "", typ: ["urlaub", "krank", "abwesend", "sonstiges"][rnd(4)], status: rnd(4) ? "genehmigt" : "offen" }; });
  await q("update public.profiles set mitarbeiter_id = 'konto-' || id::text, role = 'disposition' where drole is not null and drole::text <> 'mitarbeiter'");
  await q("insert into public.app_state (key, value) values ('state:antraege', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(antraege)]);
}
beforeAll(async () => {
  const w = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING }); db = w.db; await db.exec(lies("supabase/rollback/20261224015800_plaene_behalten_zwei_1224_inverse.sql"));   // posée plus tard, elle met à jour l'empreinte que ce lot vérifie
  await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  profile = (await q("select id from public.profiles where drole is not null order by id")).map((x) => x.id); fnk = (await q("select id from public.tagesbericht_funktionen order by id")).map((x) => x.id);
}, 900000);
afterAll(async () => { await db?.close(); });

describe("642000 : les porteurs du mois en une lecture", () => {
  // Le corps en base dépend d'un réglage : jumeau_nr_filter_setzen réécrit les numéros d'étape (1 à 8, ou 1 à 40 comme en production).
  it.each([["1 à 40, comme en production", true], ["1 à 8", false]])("étapes %s : soixante mondes tirés au sort, même réponse au caractère ; garde ; retour exact", async (_, an) => {
    await db.exec(lies(`supabase/rollback/${N}_inverse.sql`)); await carte({ "concept:jumeau_ablaeufe_1216": "an" }); await q("select public.jumeau_nr_filter_setzen($1)", [an]); const d0 = await defs();
    const hier = (await q(`select pg_get_functiondef('${ROH}'::regprocedure) d`))[0].d; expect(hier).not.toContain("20261223642000"); expect(hier.includes("[1-3][0-9]|40")).toBe(an);
    await db.exec(hier.replace("public.netz_zwilling_verlauf_roh(", "public.roh_gestern("));
    await db.exec(lies(`supabase/migrations/${N}.sql`)); expect(await defs()).not.toBe(d0);
    expect((await q("select has_function_privilege('authenticated', 'public.netz_traeger_tage_1223(date,date,timestamptz)', 'execute') a, has_function_privilege('anon', 'public.netz_traeger_tage_1223(date,date,timestamptz)', 'execute') b"))[0]).toEqual({ a: false, b: false });
    const chefin = KONTEN.find((x) => x.drole === "chefin").id; const gesehen = new Set(); let ohne = 0, ganz = 0;
    for (let k = 0; k < 60; k += 1) {
      await db.exec("begin; set local session_replication_role = replica"); await monde(k); await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: chefin, role: "authenticated" })]);
      const tage = [30, 1, 56][k % 7 === 0 ? 2 : k % 7 === 1 ? 1 : 0];
      // la voie courte répond (pas null) : c'est bien elle qui est comparée
      const h = (await q("select public.netz_traeger_tage_1223(current_date - $1::int, current_date, now() - interval '30 days') is not null j", [tage]))[0].j; expect(h).toBe(true);
      const neu = (await q("select public.netz_zwilling_verlauf_roh($1, null)::text r", [tage]))[0].r, alt = (await q("select public.roh_gestern($1, null)::text r", [tage]))[0].r;
      if (k % 5 === 0) expect(neu).toBe(alt); else expect(JSON.stringify(JSON.parse(neu).funktionen), `monde ${k}`).toBe(JSON.stringify(JSON.parse(alt).funktionen));
      const fu = JSON.parse(neu).funktionen; gesehen.add(JSON.stringify(fu)); for (const x of fu) { ohne += x.ohne_traeger.length; ganz += x.ohne_vertretung.length; }
      await db.exec("rollback");
    }
    expect(gesehen.size).toBeGreaterThan(55); expect(ohne).toBeGreaterThan(300); expect(ganz).toBeGreaterThan(300);   // des mondes différents, avec de vrais trous
    // GARDE : une des règles copiées change → la fonction rend null et la réponse suit la règle neuve par le chemin d'hier
    await db.exec("begin"); await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: chefin, role: "authenticated" })]);
    await db.exec("create or replace function public.tagesbericht_abwesend_am(p_profil uuid, p_datum date) returns boolean language sql stable security definer set search_path to '' as $$ select true $$");
    expect((await q("select public.netz_traeger_tage_1223(current_date - 30, current_date, now()) j"))[0].j).toBeNull();
    expect((await q("select public.netz_zwilling_verlauf_roh(30, null) = public.roh_gestern(30, null) g"))[0].g).toBe(true); await db.exec("rollback");
    await db.exec(lies(`supabase/migrations/${N}.sql`));   // rejouable
    await db.exec("drop function public.roh_gestern(integer, text)"); await db.exec(lies(`supabase/rollback/${N}_inverse.sql`)); expect(await defs()).toBe(d0);
  }, 900000);
});
