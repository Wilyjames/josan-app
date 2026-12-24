// ============================================================
//  C2-PATCHS-SQL (compte 2, 19.12.2026) — CORRECTIF F40 S3 (L2 : un konflikt n'est pas « Funktion ungedeckt »).
//  Migration 20261218595200 (+ inverse), bâties sur 20261218540300 (F45).
//  Relecture : docs/plan-1217/audit/RELECTURE-C1-POSE-M.md S3 ; ici les « attendus » de son banc, devenus `it`, plus la
//  non-régression et les inverses rejoués (corps de 540300 rendu à l'identique). Monde : _welt.js. Données inventées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const sub = (k) => KONTEN[k].sub;
let W;
let q;
async function service(sql, p) {
  await W.exec("begin");
  try {
    await W.exec("set local role service_role");
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
}
const schalter = (key, wert) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ [key]: wert })]);
const def = async (f) => (await q(`select pg_get_functiondef('public.${f}(timestamptz)'::regprocedure) d`))[0].d;
const datei = (p) => fs.readFileSync(p, "utf8");
const M540300 = "supabase/migrations/20261218540300_v2_ticks_datum_sicher.sql";

/** Rejoue seulement le bloc d'une fonction tel que 20261218540300 le pose (sans toucher l'autre tick). */
const block540300 = (f) => {
  const t = datei(M540300);
  const a = t.indexOf(`create or replace function public.${f}(`);
  const g = `grant execute on function public.${f}(timestamptz) to service_role;`;
  return t.slice(a, t.indexOf(g, a) + g.length);
};

beforeAll(async () => {
  W = await weltAufbauen();
  q = async (sql, p) => (await W.query(sql, p)).rows;
}, 1_800_000);
afterAll(async () => { if (W) await W.close(); });

describe("F40 S3 · correctif 20261218595200 — une fonction à deux titulaires (konflikt) n'est pas « Funktion ungedeckt »", () => {
  const JETZT = "2026-12-16T09:00:00Z";
  const ID = "ereignis:verantwortlich_fehlt:funktion:patch_dispo";
  const ticken = (t = JETZT) => service("select public.v2_befund_l2_ticken($1::timestamptz) r", [t]);
  const offen = async () => q("select offen from public.zwilling_fakten where id = $1", [ID]);
  beforeAll(async () => {
    await schalter("concept:v2_befund_l2_1218", "an");
    await q("insert into public.tagesbericht_funktionen (id, name, geteilt) values ('patch_dispo', 'Disposition Patch', false)");
    for (const k of ["teamleiter", "einsatzleiter"]) {
      await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab)
        values (gen_random_uuid(), $1, 'patch_dispo', 'haupt', date '2026-01-01')`, [sub(k)]);
    }
    await ticken();
  });
  it("attendu de la relecture (S3) : le serveur dit konflikt ; aucun fait « ungedeckt » ouvert", async () => {
    const t = await service("select public.tagesbericht_traeger_am('patch_dispo', date '2026-12-16') r");
    expect([t.konflikt, t.art]).toEqual([true, "ungedeckt"]);
    expect(await q("select 1 from public.zwilling_fakten where id = $1 and offen", [ID])).toEqual([]);
  });
  it("non-régression : une fonction sans titulaire reste « Funktion ungedeckt »", async () => {
    await q("insert into public.tagesbericht_funktionen (id, name, geteilt) values ('patch_leer', 'Leere Funktion', false)");
    await q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ('patch_leer', 'Probe', $1::jsonb)", [JSON.stringify([{ nr: 1, funktion_id: "patch_leer", titel: "A" }])]);   // 005800 : seule une fonction qu'un Ablauf emploie attend quelqu'un
    await ticken();
    const t = await service("select public.tagesbericht_traeger_am('patch_leer', date '2026-12-16') r");
    const f = await q("select offen, titel from public.zwilling_fakten where id = 'ereignis:verantwortlich_fehlt:funktion:patch_leer'");
    expect(f).toEqual(t.art === "ungedeckt" && !t.konflikt && t.werktag && t.in_kraft
      ? [{ offen: true, titel: "Funktion ungedeckt: Leere Funktion — Vertretung oder Übergabe klären" }] : []);
  });
  it("inverse : corps de 540300 rendu (le bug revient), puis la migration rejouée ferme le fait au tick suivant", async () => {
    await W.exec(datei("supabase/migrations/20261218595200_v2_l2_konflikt_gedeckt.sql"));   // le corps a été récrit depuis (005500, 005800) : on juge ici le correctif lui-même
    const mit = await def("v2_befund_l2_ticken");
    await W.exec(datei("supabase/rollback/20261218595200_v2_l2_konflikt_gedeckt_inverse.sql"));
    const ohne = await def("v2_befund_l2_ticken");
    await W.exec(block540300("v2_befund_l2_ticken"));
    expect(await def("v2_befund_l2_ticken")).toBe(ohne);
    await ticken();
    expect(await offen()).toEqual([{ offen: true }]);   // corps 540300 : le bug
    await W.exec(datei("supabase/migrations/20261218595200_v2_l2_konflikt_gedeckt.sql"));
    expect(await def("v2_befund_l2_ticken")).toBe(mit);
    await ticken();
    expect(await offen()).toEqual([{ offen: false }]);   // un fait ouvert par l'ancien corps est refermé
  });
});
