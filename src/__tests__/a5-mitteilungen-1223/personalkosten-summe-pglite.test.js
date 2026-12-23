// @vitest-environment node
// 23.12.2026 · A5 — planspiel_personalkosten_lesen (20261223540100) : la somme par Baustelle à partir de trois personnes payées.
// Toutes les migrations dans PGlite, appels sous le rôle authenticated. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NAME = "20261223540100_a5_planspiel_personalkosten_summe_1223";
const HIN = fs.readFileSync(path.join(MIG, NAME + ".sql"), "utf8"), RETOUR = fs.readFileSync(path.join(MIG, "..", "rollback", NAME + "_inverse.sql"), "utf8");
const K1 = "planspiel:alles_lesen_1223", K2 = "planspiel:personalkosten_summe_1223", LESER = "00000000-0000-4000-8000-0000a5400001", FREMD = "00000000-0000-4000-8000-0000a5400002";
const FOTO = {
  2026: { "Probe Drei": 900000, "Probe Zwei": 600000.4, "Probe Eins": 312345, "Probe Null": 0, "Probe Ungezählt": 777777, "Probe Text": "888888", "#ohneBaustelle:kategorien": 45600, _ts: "2026-12-20T10:00:00Z",
    _koepfe: { "Probe Drei": 3, "Probe Zwei": 2, "Probe Eins": 1, "Probe Null": 0, "Probe Text": 9, "#ohneBaustelle:kategorien": 9 } },
  "2026-11": { "Probe Drei": 111111, _koepfe: { "Probe Drei": 5 } },
  2025: { "Probe Drei": 5, _ts: "2025-12-20T10:00:00Z" },
  2024: { "Probe Drei": 6, _koepfe: { "Probe Drei": "7" } },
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

describe("A5 · Personalkosten ab drei Personen", () => {
  it("clé absente : zéro ligne, même pour qui porte le droit", async () => { await schalter(K1, true); await schalter(K2, false); expect(await frage(LESER, "2026")).toEqual([]); });
  it("clé an : la somme à partir de trois ; une, deux ou nombre inconnu : le nom seul ; ni seau, ni texte, ni nombre de personnes", async () => {
    await schalter(K2, true); const stand = "2026-12-20T10:00:00Z", z = (baustelle, summe_ct, gezeigt) => ({ baustelle, jahr: "2026", summe_ct, gezeigt, stand }), r = await frage(LESER, "2026");
    expect([...r].sort((a, b) => (a.baustelle < b.baustelle ? -1 : 1))).toEqual([z("Probe Drei", 900000, true), z("Probe Eins", null, false), z("Probe Null", 0, true), z("Probe Ungezählt", null, false), z("Probe Zwei", null, false)]);
    expect(JSON.stringify(r)).not.toMatch(/312345|600000|777777|45600|koepfe/);
  });
  it("une photo sans compte, ou avec un compte qui n'est pas un nombre : tout reste fermé", async () => { for (const j of ["2025", "2024"]) expect((await frage(LESER, j)).map((x) => [x.summe_ct, x.gezeigt])).toEqual([[null, false]]); expect(await frage(LESER, "2023")).toEqual([]); });
  it("jamais un mois : seulement une année entière", async () => { for (const j of ["2026-11", "26", "", null, "2026' or '1'='1"]) expect(await frage(LESER, j), String(j)).toBe("22023"); });
  it("sans le droit, sans compte, hors du Planspiel, ou « alles lesen » éteint : refus", async () => {
    expect(await frage(FREMD, "2026")).toBe("42501"); expect(await frage("", "2026")).toBe("42501"); expect(await frage(LESER, "2026", "supabase-js-web")).toBe("42501");
    await schalter(K1, false); expect(await frage(LESER, "2026")).toBe("42501"); await schalter(K1, true);
    expect((await db.query("select has_function_privilege('anon', 'public.planspiel_personalkosten_lesen(text)', 'execute') a, p.provolatile v from pg_proc p where p.proname = 'planspiel_personalkosten_lesen'")).rows).toEqual([{ a: false, v: "s" }]);
  });
  it("la clé elle-même reste fermée à ce compte ; une photo illisible ne montre rien de son contenu", async () => {
    await db.exec("set role authenticated"); try { expect((await db.query("select 1 from public.app_state where key = 'state:lohnkosten'")).rows).toEqual([]); } finally { await db.exec("reset role"); }
    await foto("{kaputt 312345"); expect(await frage(LESER, "2026")).toBe("22P02"); await foto(JSON.stringify(FOTO));
  });
  it("retour : la fonction disparaît, la photo reste ; rejouable", async () => {
    await db.exec(RETOUR); await db.exec(RETOUR); expect(await frage(LESER, "2026")).toBe("42883"); expect(JSON.parse((await db.query("select value from public.app_state where key = 'state:lohnkosten'")).rows[0].value)).toEqual(JSON.parse(JSON.stringify(FOTO))); await db.exec(HIN); expect((await frage(LESER, "2026")).length).toBe(5);
  });
});
