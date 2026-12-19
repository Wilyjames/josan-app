// ============================================================
//  C2-PATCHS-SQL (compte 2, 19.12.2026) — CORRECTIF F44 (deux appareils) : zwilling_ereignis_melden ne fait plus reculer la frist
//  et ne rouvre un fait fermé que si la frist AVANCE. Migration 20261218595600 (+ inverse). Relecture : C2-ZWEI-TABS-C2 (F44),
//  banc zwei-tabs-c2-server-1219-pglite (2 it.fails, devenus `it` ici), plus le titre, la non-régression et l'inverse rejoué.
//  Monde : _welt.js (pose n, avec chat_problem 20261219503600). Données inventées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const melden = (ref, frist) => als("einsatzleiter", "select public.zwilling_ereignis_melden('chat_problem', 'baustelle', $1, 'x', $2::date) r", [ref, frist]);
const fakt = async (ref) => (await q("select frist::text frist, offen, titel from public.zwilling_fakten where id = $1", [`ereignis:chat_problem:baustelle:${ref}`]))[0];
const schliessen = (ref) => q(`update public.zwilling_fakten set offen = false, geschlossen_am = now() where id = 'ereignis:chat_problem:baustelle:${ref}'`);
const def = async () => (await q("select pg_get_functiondef('public.zwilling_ereignis_melden(text,text,text,text,date)'::regprocedure) d"))[0].d;
const datei = (p) => fs.readFileSync(p, "utf8");

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ "zwilling:ein_zustand_1213": "an", "zwilling:chat_ereignis_1219": "an", "fix:ereignis_frist_vorwaerts_1219": "an" })]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("F44 · correctif 20261218595600 — la frist ne recule pas, un fait fermé ne se rouvre que si elle avance", () => {
  it("attendu de la relecture : la frist ne recule pas quand un second appareil écrit une frist plus ancienne (titre compris)", async () => {
    await melden("geraet02", "2026-12-18");
    await melden("geraet02", "2026-12-11");
    const f = await fakt("geraet02");
    expect([f.frist, f.offen, f.titel.includes("18.12.2026"), f.titel.includes("11.12.2026")]).toEqual(["2026-12-18", true, true, false]);
  });
  it("attendu de la relecture : un fait fermé n'est pas rouvert par une frist plus ancienne (ni par la même, ni par aucune)", async () => {
    await melden("geraet03", "2026-12-18");
    await schliessen("geraet03");
    await melden("geraet03", "2026-12-11");
    expect(await fakt("geraet03")).toMatchObject({ frist: "2026-12-18", offen: false });
    await melden("geraet03", null);
    expect(await fakt("geraet03")).toMatchObject({ frist: "2026-12-18", offen: false });
  });
  it("non-régression : une frist plus RÉCENTE rouvre (nouveau problème) ; la même frist ne rouvre pas ; null → date rouvre", async () => {
    await melden("geraet04", "2026-12-11");
    await schliessen("geraet04");
    await melden("geraet04", "2026-12-11");
    expect(await fakt("geraet04")).toMatchObject({ frist: "2026-12-11", offen: false });
    await melden("geraet04", "2026-12-18");
    const f = await fakt("geraet04");
    expect([f.frist, f.offen, f.titel.includes("18.12.2026")]).toEqual(["2026-12-18", true, true]);
    await melden("geraet05", null);
    await schliessen("geraet05");
    await melden("geraet05", "2026-12-20");
    expect(await fakt("geraet05")).toMatchObject({ frist: "2026-12-20", offen: true });
    expect(await als("einsatzleiter", "select public.zwilling_ereignis_melden('krankmeldung', 'person', 'p1', 'x', null) r")).toBe("42501");   // santé : jamais (inchangé)
  });
  it("clé fix:ereignis_frist_vorwaerts_1219 AUS : la porte fait EXACTEMENT ce qu'elle faisait (frist recule, fait fermé rouvert)", async () => {
    await q(`update public.app_config set value = value - 'fix:ereignis_frist_vorwaerts_1219' where key = 'read_from'`);
    try {
      await melden("geraet07", "2026-12-18");
      await schliessen("geraet07");
      await melden("geraet07", "2026-12-11");
      const f = await fakt("geraet07");
      expect([f.frist, f.offen, f.titel.includes("11.12.2026")]).toEqual(["2026-12-11", true, true]);   // comportement de 730700
      await schliessen("geraet07");
      await melden("geraet07", "2026-12-11");
      expect(await fakt("geraet07")).toMatchObject({ frist: "2026-12-11", offen: false });   // même frist : pas de réouverture (730700)
    } finally {
      await q(`update public.app_config set value = value || '{"fix:ereignis_frist_vorwaerts_1219":"an"}'::jsonb where key = 'read_from'`);
    }
  });
  it("inverse : corps de 20261213730700 rendu (la frist recule de nouveau), puis la migration se rejoue à l'identique", async () => {
    const mit = await def();
    await W.exec(datei("supabase/rollback/20261218595600_zwilling_ereignis_frist_vorwaerts_inverse.sql"));
    const ohne = await def();
    expect(ohne).not.toBe(mit);
    await melden("geraet06", "2026-12-18");
    await melden("geraet06", "2026-12-11");
    expect(await fakt("geraet06")).toMatchObject({ frist: "2026-12-11" });   // le bug revient
    await W.exec(datei("supabase/migrations/20261218595600_zwilling_ereignis_frist_vorwaerts.sql"));
    expect(await def()).toBe(mit);
    expect(await fakt("geraet02")).toMatchObject({ frist: "2026-12-18" });   // aucune donnée touchée
  });
});
