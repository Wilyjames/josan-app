// ============================================================
//  C2-PATCHS-SQL (compte 2, 19.12.2026) — CORRECTIF F39 B2 (marques V2 datées par la base).
//  Migration 20261218595400 (+ inverse). Relecture : docs/plan-1217/audit/RELECTURE-C1-POSE-L.md ;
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

describe("F39 B2 · correctif 20261218595400 — une marque qui naît prend l'heure de la base", () => {
  it("attendu de la relecture (PREUVE B2) : 2000 et 2099 envoyés → les deux marques datées de « maintenant »", async () => {
    const r = await als("einsatzleiter", "insert into public.v2_signal_marken (dossier_id, profil, gelesen_am, ausgefuehrt_am) values ($1, 'einsatzleiter', '2000-01-01T00:00:00Z', '2099-12-31T00:00:00Z') returning profil, geaendert_von", [D]);
    expect(r).toEqual([{ profil: "einsatzleiter", geaendert_von: KONTEN.einsatzleiter.sub }]);
    const s = await q(`select gelesen_am > now() - interval '1 hour' as g_ok, ausgefuehrt_am <= now() + interval '1 minute' as a_ok,
                              uebernommen_am is null as u_leer from public.v2_signal_marken where dossier_id = $1 and profil = 'einsatzleiter'`, [D]);
    expect(s).toEqual([{ g_ok: true, a_ok: true, u_leer: true }]);
  });
  it("à l'UPDATE : une marque qui naît = maintenant ; une marque posée ne bouge pas (ni avance, ni recul, ni effacement)", async () => {
    const vor = (await q("select gelesen_am from public.v2_signal_marken where dossier_id = $1", [D]))[0].gelesen_am;
    await als("einsatzleiter", "update public.v2_signal_marken set uebernommen_am = '1999-01-01T00:00:00Z', gelesen_am = '2099-01-01T00:00:00Z' where dossier_id = $1", [D]);
    await als("einsatzleiter", "update public.v2_signal_marken set gelesen_am = null where dossier_id = $1", [D]);
    const s = await q(`select gelesen_am, uebernommen_am > now() - interval '1 hour' as u_ok from public.v2_signal_marken where dossier_id = $1`, [D]);
    expect(s).toEqual([{ gelesen_am: vor, u_ok: true }]);
  });
  it("inverse : corps de 20261218170000 rendu (la date du client revient), puis la migration se rejoue à l'identique", async () => {
    const mit = await def("v2_signal_marken_vorwaerts");
    await db.exec(datei("supabase/rollback/20261218595400_v2_signal_marken_serverzeit_inverse.sql"));
    await als("einsatzleiter", "insert into public.v2_signal_marken (dossier_id, profil, gelesen_am) values ('d:inverse', 'einsatzleiter', '2000-01-01T00:00:00Z')");
    expect(await q("select gelesen_am < '2001-01-01' as alt from public.v2_signal_marken where dossier_id = 'd:inverse'")).toEqual([{ alt: true }]);
    await db.exec(datei("supabase/migrations/20261218595400_v2_signal_marken_serverzeit.sql"));
    expect(await def("v2_signal_marken_vorwaerts")).toBe(mit);
    expect(await q("select gelesen_am < '2001-01-01' as alt from public.v2_signal_marken where dossier_id = 'd:inverse'")).toEqual([{ alt: true }]);   // aucune donnée touchée
    expect(await q("select count(*)::int n from pg_trigger where tgname = 'trg_v2_signal_marken_vorwaerts'")).toEqual([{ n: 1 }]);
  });
});
