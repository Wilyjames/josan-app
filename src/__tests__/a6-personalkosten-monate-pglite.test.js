// @vitest-environment node
// 23.12.2026 · A6 — planspiel_personalkosten_lesen (20261223550000) : seulement les mois finis, chacun à partir de trois personnes payées.
// Toutes les migrations dans PGlite, appels sous le rôle authenticated. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";

const NAME = "20261223550000_a6_personalkosten_abgeschlossene_monate_1223";
const HIN = fs.readFileSync(path.join(MIG, NAME + ".sql"), "utf8"), RETOUR = fs.readFileSync(path.join(MIG, "..", "rollback", NAME + "_inverse.sql"), "utf8");
const K1 = "planspiel:alles_lesen_1223", K2 = "planspiel:personalkosten_summe_1223", LESER = "00000000-0000-4000-8000-0000a5400001", FREMD = "00000000-0000-4000-8000-0000a5400002";
const heute = new Date(), Y = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit" }).format(heute).slice(0, 7), JAHR = Y.slice(0, 4), ALT = String(+JAHR - 1);
const m = (betraege, koepfe) => ({ ...betraege, "#ohneBaustelle:kategorien": 45600, _ts: "x", _koepfe: { ...koepfe, "#ohneBaustelle:kategorien": 9 } });
const FOTO = {
  [ALT]: m({ "Probe Drei": 999999, "Probe Zwei": 888888, "Probe Nur Jahr": 777777 }, { "Probe Drei": 9, "Probe Zwei": 9, "Probe Nur Jahr": 9 }),
  [`${ALT}-10`]: m({ "Probe Drei": 100000, "Probe Zwei": 50000, "Probe Null": 0, "Probe Text": "5" }, { "Probe Drei": 3, "Probe Zwei": 5, "Probe Null": 0 }),
  [`${ALT}-11`]: m({ "Probe Drei": 20000.4, "Probe Zwei": 123456, "Probe Ungezählt": 654321 }, { "Probe Drei": 4, "Probe Zwei": 2 }),
  [JAHR]: m({ "Probe Drei": 5555555 }, { "Probe Drei": 9 }),
  [Y]: m({ "Probe Drei": 4444444, "Probe Neu": 3333333 }, { "Probe Drei": 9, "Probe Neu": 9 }),
};
let db;
async function frage(wer, jahr, kopf = "josan-planspiel") {
  await db.query("select set_config('request.jwt.claims', $1, false), set_config('request.jwt.claim.sub', $2, false), set_config('request.headers', $3, false)", [JSON.stringify({ ...(wer ? { sub: wer } : {}), role: "authenticated" }), wer || "", JSON.stringify({ "x-client-info": kopf })]);
  await db.exec("set role authenticated");
  try { return (await db.query("select baustelle, jahr, summe_ct, gezeigt, stand from public.planspiel_personalkosten_lesen($1)", [jahr])).rows; } catch (e) { return e.code; } finally { await db.exec("reset role"); await db.exec("select set_config('request.jwt.claims', '', false), set_config('request.jwt.claim.sub', '', false), set_config('request.headers', '', false)"); }
}
const schalter = (k, an) => db.query("update public.app_config set value = case when $1 then value || jsonb_build_object($2::text, 'an') else value - $2::text end where key = 'read_from'", [an, k]);
const foto = async (t) => { await db.exec("set session_replication_role = replica"); await db.query("insert into public.app_state (key, value) values ('state:lohnkosten', $1) on conflict (key) do update set value = excluded.value", [t]); await db.exec("set session_replication_role = origin"); };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } }); await db.exec(DECOR); for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8")); await supabaseTischrechte(db);
  for (const id of [LESER, FREMD]) await db.query("insert into auth.users (id, email) values ($1, $2)", [id, id + "@a5.test"]);
  // le jugement du droit (20261223160000, C2-ROLLEN16) : un témoin, une seule personne le porte
  await db.exec("drop function if exists public.planspiel_darf_fuer(uuid, text)");
  await db.exec(`create function public.planspiel_darf_fuer(p_wer uuid, p_recht text) returns boolean language sql stable security definer set search_path = '' as $f$ select p_wer = '${LESER}'::uuid and p_recht = 'planspiel.lesen' $f$`);
  await db.exec("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await foto(JSON.stringify(FOTO)); await db.exec(HIN); await db.exec(HIN);
}, 600000);
afterAll(async () => { if (db) await db.close().catch(() => {}); });

const sort = (r) => Object.fromEntries(r.map((x) => [x.baustelle, [x.summe_ct == null ? null : Number(x.summe_ct), x.gezeigt]]).sort());
describe("A6 · Personalkosten nur aus abgeschlossenen Monaten", () => {
  it("clé absente : zéro ligne", async () => { await schalter(K1, true); await schalter(K2, false); expect(await frage(LESER, ALT)).toEqual([]); });
  it("la somme des mois finis ; un mois à deux personnes ou sans compte ferme la Baustelle ; la cellule de l'année ne donne qu'un nom", async () => {
    await schalter(K2, true); const r = await frage(LESER, ALT);
    expect(sort(r)).toEqual({ "Probe Drei": [120000, true], "Probe Null": [0, true], "Probe Nur Jahr": [null, false], "Probe Ungezählt": [null, false], "Probe Zwei": [null, false] });
    expect([...new Set(r.map((x) => x.stand))]).toEqual([`${ALT}-10,${ALT}-11`]); expect(JSON.stringify(r)).not.toMatch(/999999|888888|777777|50000|123456|654321|45600|koepfe/);
  });
  it("le mois en cours ne sort jamais : sa somme grandit de jour en jour, la réponse ne bouge pas", async () => {
    const vor = await frage(LESER, JAHR); expect(JSON.stringify(vor)).not.toMatch(/4444444|3333333|5555555/);
    await foto(JSON.stringify({ ...FOTO, [Y]: m({ "Probe Drei": 4460000, "Probe Neu": 3333333 }, { "Probe Drei": 9, "Probe Neu": 9 }), [JAHR]: m({ "Probe Drei": 5571111 }, { "Probe Drei": 9 }) })); expect(await frage(LESER, JAHR)).toEqual(vor); await foto(JSON.stringify(FOTO));
  });
  it("jamais un mois demandé seul ; sans le droit, sans compte, hors du Planspiel : refus", async () => {
    for (const j of [`${ALT}-11`, "26", "", null]) expect(await frage(LESER, j), String(j)).toBe("22023");
    expect(await frage(FREMD, ALT)).toBe("42501"); expect(await frage("", ALT)).toBe("42501"); expect(await frage(LESER, ALT, "supabase-js-web")).toBe("42501");
    expect((await db.query("select has_function_privilege('anon', 'public.planspiel_personalkosten_lesen(text)', 'execute') a, p.provolatile v from pg_proc p where p.proname = 'planspiel_personalkosten_lesen'")).rows).toEqual([{ a: false, v: "s" }]);
  });
  it("retour : le corps de 540100, au caractère près ; rejouable", async () => {
    const src = async () => (await db.query("select prosrc from pg_proc where proname = 'planspiel_personalkosten_lesen'")).rows[0].prosrc, A5 = fs.readFileSync(path.join(MIG, "20261223540100_a5_planspiel_personalkosten_summe_1223.sql"), "utf8");
    await db.exec(RETOUR); await db.exec(RETOUR); expect(A5).toContain(await src()); await db.exec(HIN); expect(sort(await frage(LESER, ALT))["Probe Drei"]).toEqual([120000, true]);
  });
});
