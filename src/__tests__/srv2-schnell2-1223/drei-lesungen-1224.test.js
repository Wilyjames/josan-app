// SRV2-SCHNELL (24.12.2026) — 20261224001400 (tagesbericht_team), 1500 (planspiel_zeit_lesen_1223), 1600 (zwilling_stufe5_lesen) : la même question de droit posée une fois au lieu d'une fois par ligne.
//  MÊME RÉPONSE au caractère pour chaque compte, un compte éteint, un compte inconnu et personne. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";

const N = ["20261224001400_tagesbericht_team_recht_je_person_1224", "20261224001500_planspiel_zeit_tank_eine_frage_1224", "20261224001600_stufe5_nur_verankerte_1224"];
const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8"));
const hin = async () => { for (const n of N) await db.exec(lies(`supabase/migrations/${n}.sql`)); }, her = async () => { for (const n of [...N].reverse()) await db.exec(lies(`supabase/rollback/${n}_inverse.sql`)); };
const FRAGEN = ["tagesbericht_team('2026-12-01', '2026-12-31')", "tagesbericht_team('2027-01-01', '2026-12-01')", "tagesbericht_team(null, '2026-12-01')", "planspiel_zeit_lesen_1223('2027-12-31')", "planspiel_zeit_lesen_1223(null)", "zwilling_stufe5_lesen()"];
let db, chefin, aus;
const q = async (s, p) => (await db.query(s, p)).rows;
const def = async () => q("select p.proname::text n, md5(pg_get_functiondef(p.oid)) d, p.proacl::text a from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname in ('tagesbericht_team', 'planspiel_zeit_lesen_1223', 'zwilling_stufe5_lesen', 'planspiel_zeit_tank_1224') order by 1");
const als = async (id, sql) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: id ?? undefined, role: "authenticated" })]); await db.exec("set local role authenticated"); return (await q(`select (${sql})::text r`))[0].r; } catch (e) { return `${e.code} ${e.message}`; } finally { await db.exec("rollback"); } };
const alles = async () => { const o = {}; for (const k of [...KONTEN, { drole: "aus", id: aus }, { drole: "fremd", id: "11111111-1111-4111-8111-111111111111" }, { drole: "niemand", id: null }]) for (const f of FRAGEN) o[`${k.drole} ${f}`] = await als(k.id, `public.${f}`); return o; };
beforeAll(async () => {
  const w = await weltBauen({ log: () => {}, lesetuer: LESETUER_STAGING }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  chefin = KONTEN.find((k) => k.drole === "chefin").id; aus = KONTEN.find((k) => k.drole === "teamleiter").id;
  await db.exec(`update public.app_config set value = value || '{"tagesbericht:modul": "an", "zwilling:regler_1213": "an", "zwilling:stufe5_1213": "an"}'::jsonb where key = 'read_from';
    set session_replication_role = replica;
    insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, gueltig_bis, archiviert_am)
      select gen_random_uuid(), p.id, f.id, case when f.r % 2 = 0 then 'haupt' else 'vertretung' end, '2026-01-01', case when f.r % 5 = 0 then '2026-06-30'::date end, case when f.r % 7 = 0 then now() end
        from (select id, row_number() over (order by id) n from public.profiles) p join (select id, row_number() over (order by id) r from public.tagesbericht_funktionen) f on f.r % 4 = p.n % 4;
    insert into public.tagesbericht_tage (profil_id, datum, status, von, bis, geplant, archiviert_am)
      select p.id, d::date, 'buero', '08:00', '16:30', case when extract(day from d)::int % 4 = 0 then 'Test' end, case when extract(day from d)::int = 9 then now() end from public.profiles p cross join generate_series('2026-12-07'::date, '2026-12-20', interval '1 day') d;
    insert into public.kraftstoff_kv_eintraege (quelle, teil, eintrag_id, daten, updated_at)
      select q.q, t.t, 'zz' || g, '{}', '2026-12-01T22:30:00Z'::timestamptz - g * interval '1 hour' from (values ('state:fuelreq'), ('state:tankbelegzuordnung')) q(q), (values ('anfragen'), ('rest')) t(t), generate_series(1, 300) g on conflict do nothing;
    set session_replication_role = origin;`);
}, 900000);
afterAll(async () => { await db?.close(); });

it("chaque compte, chaque demande : même réponse ; droits d'exécution inchangés ; rejouable ; retour exact", async () => {
  await her(); const d0 = await def(), alt = await alles(); expect(d0.map((x) => x.n)).toEqual(["planspiel_zeit_lesen_1223", "tagesbericht_team", "zwilling_stufe5_lesen"]);
  await hin(); const d1 = await def(); for (const x of d0) { const y = d1.find((z) => z.n === x.n); expect(y.d, x.n).not.toBe(x.d); expect(y.a, x.n).toBe(x.a); }
  expect(await alles()).toEqual(alt);
  const team = JSON.parse(alt[`chefin ${FRAGEN[0]}`]), zeit = JSON.parse(alt[`chefin ${FRAGEN[3]}`]); expect(team.personen.length).toBeGreaterThan(5); expect(team.personen.some((p) => p.profil_id === chefin)).toBe(false); expect(Object.keys(zeit.tank).length).toBeGreaterThanOrEqual(300);
  expect(JSON.parse(alt["chefin zwilling_stufe5_lesen()"]).zeilen.length).toBeGreaterThan(0);
  expect(Object.values(alt).filter((v) => v.startsWith("42501")).length).toBeGreaterThan(5);
  await hin(); expect(await def()).toEqual(d1); await her(); expect(await def()).toEqual(d0); await her(); expect(await def()).toEqual(d0); await hin();
}, 900000);

it("un compte éteint : même refus avant et après ; la lecture du plein ne rend jamais plus que la table", async () => {
  await db.exec(`update public.profiles set aktiv = false where id = '${aus}'`); await her(); const alt = await alles(); await hin(); expect(await alles()).toEqual(alt); await db.exec(`update public.profiles set aktiv = true where id = '${aus}'`);
  const tabelle = "select coalesce(jsonb_object_agg(k.id, k.tag), '{}'::jsonb) from (select e.eintrag_id id, (max(e.updated_at) at time zone 'Europe/Berlin')::date tag from public.kraftstoff_kv_eintraege e where e.quelle = 'state:fuelreq' and e.teil = 'anfragen' group by 1) k";
  const gesehen = new Set(); for (const k of [...KONTEN.map((x) => x.id), "11111111-1111-4111-8111-111111111111"]) { const a = await als(k, "public.planspiel_zeit_tank_1224()"), b = await als(k, tabelle); expect(a, k).toBe(b); gesehen.add(a === "{}" ? "leer" : "voll"); }
  expect([...gesehen]).toContain("voll");
  expect(await q("select has_function_privilege('anon', 'public.planspiel_zeit_tank_1224()', 'execute') x")).toEqual([{ x: false }]);
}, 900000);

it("la garde : un autre texte reste en place, avec un avertissement", async () => {
  await her(); const d = (await q("select pg_get_functiondef('public.tagesbericht_team(date,date)'::regprocedure) d"))[0].d;
  await db.exec(d.replace("20261126100000", "20261126100001")); const vor = await def(); await db.exec(lies(`supabase/migrations/${N[0]}.sql`)); expect(await def()).toEqual(vor); await db.exec(d); await hin();
}, 900000);
