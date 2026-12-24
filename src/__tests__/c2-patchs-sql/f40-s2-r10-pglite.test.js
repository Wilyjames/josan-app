// ============================================================
//  C2-PATCHS-SQL (compte 2, 19.12.2026) — CORRECTIF F40 S2 (R10 : schicht_offen refermé hors fenêtre de 12 Std.).
//  Migration 20261218595100 (+ inverse), bâties sur 20261218540300 (F45).
//  Relecture : docs/plan-1217/audit/RELECTURE-C1-POSE-M.md S2 ; ici les « attendus » de son banc, devenus `it`, plus la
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

describe("F40 S2 · correctif 20261218595100 — « Schicht nicht beendet » se ferme même si le Feierabend vient après 12 Std.", () => {
  const T1 = "2026-12-16T15:00:00Z";   // 16:00 Berlin : la Schicht 07:00–15:00 est finie depuis 1 Std.
  const T2 = "2026-12-17T05:00:00Z";   // le lendemain 06:00 Berlin : fin il y a 15 Std.
  const ID = "ereignis:schicht_offen:schicht:14.12-20.12.26:0:3";
  const ID2 = "ereignis:schicht_offen:schicht:14.12-20.12.26:0:4";
  const ticken = (t) => service("select public.v2_ereignisse_r10_ticken($1::timestamptz) r", [t]);
  const fakt = async (id = ID) => (await q("select offen from public.zwilling_fakten where id = $1", [id]))[0] || null;
  let woche, bs;
  beforeAll(async () => {
    await schalter("concept:v2_ereignisse_r10_1218", "an");
    woche = (await q("insert into public.plan_wochen (tag, monday) values ('14.12-20.12.26', date '2026-12-14') returning id"))[0].id;
    bs = (await q("insert into public.baustellen (name) values ('BS Patch R10') returning id"))[0].id;
    for (const [tag, d] of [[3, "2026-12-16"], [4, "2026-12-17"]]) {
      await q(`insert into public.schichten (baustelle_id, datum, von, bis, typ, status, woche_id, block_index, wochentag)
        values ($1, $2::date, '07:00'::time, '15:00'::time, 'Tag', 'geplant'::public.schicht_status, $3, 0, $4)`, [bs, d, woche, tag]);
    }
    await q(`insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, vor_ort_am) values ($1, '14.12-20.12.26:0:3:kv-1', 'anna-a', '2026-12-16T06:00:00Z')`, [sub("ma")]);
    await ticken(T1);
  });
  it("attendu de la relecture (S2) : ouvert à T1 ; Feierabend saisi la nuit ; fermé au tick de T2 (hors fenêtre)", async () => {
    expect(await fakt()).toEqual({ offen: true });
    await q("update public.ma_checkin_status set feierabend_am = '2026-12-17T04:00:00Z' where zuweisung_ref = '14.12-20.12.26:0:3:kv-1'");
    const r = await ticken(T2);
    expect(await fakt()).toEqual({ offen: false });
    expect(r.geschlossen).toBe(1);
  });
  it("non-régression : tant qu'un « vor Ort » n'a pas de Feierabend, le fait reste ouvert, même hors fenêtre", async () => {
    await q(`insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, vor_ort_am) values ($1, '14.12-20.12.26:0:4:kv-1', 'bernd-b', '2026-12-17T06:00:00Z')`, [sub("ma2")]);
    await ticken("2026-12-17T15:00:00Z");
    expect(await fakt(ID2)).toEqual({ offen: true });
    await ticken("2026-12-18T09:00:00Z");   // 18 Std. après la fin, toujours sans Feierabend
    expect(await fakt(ID2)).toEqual({ offen: true });
  });
  it("inverse : rend exactement le corps de 20261218540300, puis la migration se rejoue à l'identique", async () => {
    await W.exec(datei("supabase/migrations/20261218595100_v2_r10_schicht_offen_schliessen.sql"));   // le corps a été récrit depuis (005500, 007500) : on juge ici le correctif lui-même
    const mit = await def("v2_ereignisse_r10_ticken");
    await W.exec(datei("supabase/rollback/20261218595100_v2_r10_schicht_offen_schliessen_inverse.sql"));
    const ohne = await def("v2_ereignisse_r10_ticken");
    expect(ohne).not.toBe(mit);
    await W.exec(block540300("v2_ereignisse_r10_ticken"));
    expect(await def("v2_ereignisse_r10_ticken")).toBe(ohne);
    await W.exec(datei("supabase/migrations/20261218595100_v2_r10_schicht_offen_schliessen.sql"));
    expect(await def("v2_ereignisse_r10_ticken")).toBe(mit);
    expect(await fakt()).toEqual({ offen: false });   // aucune donnée touchée par l'aller-retour
  });
});
