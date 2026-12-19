// ============================================================
//  C2-PATCHS-SQL (compte 2, 19.12.2026) — CORRECTIF F39 B1 (surveillance : groupes du pouls sans fait).
//  Migration 20261218595300 (+ inverse). Relecture : docs/plan-1217/audit/RELECTURE-C1-POSE-L.md ;
//  ici les « PREUVE » de son banc, devenues `it`, plus la non-régression et les inverses rejoués. Monde : _welt.js. Données inventées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const D = "dossier:schicht:schicht|kw51-2026|0|9";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (k, sql, p = []) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = await q(sql, p); await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const def = async (f) => (await q(`select pg_get_functiondef('public.${f}()'::regprocedure) d`))[0].d;
const datei = (p) => fs.readFileSync(p, "utf8");
const stand = async () => (await als("chefin", "select public.zwilling_ueberwachung_stand() r"))[0].r.quellen;

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter({ "zwilling:ein_zustand_1213": "an", "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "concept:v2_ueberwachung_1218": "an" });
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("F39 B1 · correctif 20261218595300 — un groupe mesuré sans fait apparaît dans la surveillance", () => {
  it("attendu de la relecture (PREUVE B1) : le groupe vide est listé, avec son pouls et des compteurs 0", async () => {
    await als("chefin", "select public.zwilling_fakten_melden('kompass', array['c2_leer'], '[]'::jsonb) r");
    const g = (await stand()).find((x) => x.quelle === "kompass" && x.herkunft === "c2_leer");
    expect(g).toBeTruthy();
    expect(g.zuletzt).toBeTruthy();
    expect(g).toMatchObject({ offen: 0, nicht_mehr_gemeldet: 0, geschlossen: 0, ohne_grund: 0, zuletzt_fakt: null });
  });
  it("non-régression : un groupe avec faits garde ses compteurs ; un groupe sans pouls garde zuletzt null", async () => {
    await q(`insert into public.zwilling_fakten (id, quelle, herkunft, titel, offen) values ('kompass:c2:1', 'kompass', 'c2_voll', 'x', true),
      ('kompass:c2:2', 'kompass', 'c2_voll', 'y', false)`);
    const g = (await stand()).find((x) => x.herkunft === "c2_voll");
    expect(g).toMatchObject({ quelle: "kompass", offen: 1, ohne_grund: 1, zuletzt: null });   // aucun pouls pour ce groupe : zuletzt null, comme avant
    expect(g.zuletzt_fakt).toBeTruthy();
    expect(await als("ma", "select public.zwilling_ueberwachung_stand() r")).toBe("42501");   // le contrôle d'accès est le même
  });
  it("inverse : corps de 20261218200000 rendu (le groupe vide disparaît), puis la migration se rejoue à l'identique", async () => {
    const mit = await def("zwilling_ueberwachung_stand");
    await db.exec(datei("supabase/rollback/20261218595300_v2_ueberwachung_puls_gruppen_inverse.sql"));
    expect((await stand()).find((x) => x.herkunft === "c2_leer")).toBeUndefined();
    const ohne = await def("zwilling_ueberwachung_stand");
    expect(ohne).not.toBe(mit);
    await db.exec(datei("supabase/migrations/20261218595300_v2_ueberwachung_puls_gruppen.sql"));
    expect(await def("zwilling_ueberwachung_stand")).toBe(mit);
    expect((await stand()).find((x) => x.herkunft === "c2_leer")).toBeTruthy();
  });
});
