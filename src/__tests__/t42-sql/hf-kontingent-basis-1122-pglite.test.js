// ============================================================
//  HOTFIX 22.11 — 20261122090000 : le réglage « Gezählt wird nach » (semaine / mois / les deux /
//  selon le contrat) de « Planung nach Vertrag », écrit par la RPC existante
//  vertrag_kontingent_regelung_setzen. Monde PGlite : toutes les migrations, 15 profils Dispo.
//   ① clé du mois ÉTEINTE : la clé neuve n'existe pas (22023), comme hier ;
//   ② allumée : l'Einsatzleitung pose woche / monat / beide ; « vertrag » ou null retire la clé ;
//      valeur inconnue : 22023 ; sans le droit : 42501 ; Sperre et Toleranz comme hier ;
//   ③ AUS (clé durchgehend absente) : rien ;
//   ④ rejouable ; le fichier : aucun DELETE, aucun DROP, greffe gardée.
//   ⑤ l'inverse (supabase/rollback) rend le corps d'avant : md5 + ACL.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { U } from "../w4/_ma-schreiben.js";

const DATEI = "20261122090000_hf_vertrag_kontingent_basis.sql";
const ROH = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", DATEI), "utf8");
const RECHT = "sonder.vertrag_kontingent_freigabe";
const DURCH = "planung:vertrag_kontingent_durchgehend_1120", MONAT = "planung:vertrag_kontingent_monat_1122", BASIS = "planung:vertrag_kontingent_basis_1122";
// md5 de pg_get_functiondef, mesurés au PGlite (toutes les migrations de la pile v8j 1b24a72e31) — à confirmer sur la base réelle avant la pose
const MD5_VORHER = "a6f49d5189a678ef90d27043b2e34e7a", MD5_NACHHER = "7a023889f4a62fc89685a353b78c485c";
const SPERRE = "planung:vertrag_kontingent_sperre_1119", TOL = "planung:vertrag_kontingent_toleranz_1120";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (wer, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const regel = (wer, k, w) => als(wer, async () => (await q("select public.vertrag_kontingent_regelung_setzen($1, $2) as r", [k, w]))[0].r);
const karte = async () => (await q("select value from public.app_config where key = 'read_from'"))[0]?.value || {};
const lese = async (k, wert) => {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  else await q("update public.app_config set value = jsonb_set(value, array[$1], to_jsonb($2::text), true) where key = 'read_from'", [k, wert]);
};

beforeAll(async () => {
  db = await r32Base();
  await db.query("insert into public.role_permissions (rolle, permission) values ('administrator', $1), ('einsatzleiter', $1), ('geschaeftsfuehrung', $1) on conflict do nothing", [RECHT]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("20261122090000 · le réglage « Gezählt wird nach »", () => {
  it("① clé du mois éteinte : la clé neuve n'existe pas, comme hier", async () => {
    await lese(DURCH, "an"); await lese(MONAT, null);
    expect(await regel("einsatzleiter", BASIS, "monat").catch((e) => e.code)).toBe("22023");
    expect((await karte())[BASIS]).toBeUndefined();
  });
  it("② allumée : woche / monat / beide ; « vertrag » ou null retire la clé ; garde et droit", async () => {
    await lese(DURCH, "an"); await lese(MONAT, "an");
    expect(await regel("einsatzleiter", BASIS, "monat")).toEqual({ schluessel: BASIS, vorher: null, nachher: "monat" });
    expect((await karte())[BASIS]).toBe("monat");
    expect(await regel("einsatzleiter", BASIS, "beide")).toMatchObject({ vorher: "monat", nachher: "beide" });
    expect(await regel("einsatzleiter", BASIS, "woche")).toMatchObject({ vorher: "beide", nachher: "woche" });
    expect(await regel("einsatzleiter", BASIS, "vertrag")).toMatchObject({ vorher: "woche", nachher: null });
    expect(BASIS in (await karte())).toBe(false);
    await regel("einsatzleiter", BASIS, "monat");
    expect(await regel("einsatzleiter", BASIS, null)).toMatchObject({ vorher: "monat", nachher: null });
    expect(await regel("einsatzleiter", BASIS, "quatsch").catch((e) => e.code)).toBe("22023");
    expect(await regel("teamleiter", BASIS, "monat").catch((e) => e.code)).toBe("42501");
    expect(await regel("einsatzleiter", SPERRE, "an")).toMatchObject({ nachher: "an" });
    expect(await regel("einsatzleiter", TOL, "25")).toMatchObject({ nachher: "25" });
    expect(await regel("einsatzleiter", "andere:taste", "an").catch((e) => e.code)).toBe("22023");
    const v = await q("select eintrag from public.verlauf where eintrag ->> 'aktion' = 'vertrag_kontingent_regelung' and eintrag ->> 'ref' = $1", [BASIS]).catch(() => null);
    if (v) expect(v.length).toBeGreaterThan(0);
  });
  it("③ AUS (clé durchgehend absente) : rien", async () => {
    await lese(DURCH, null); await lese(MONAT, "an");
    expect(await regel("einsatzleiter", BASIS, "monat")).toBe(null);
    expect((await karte())[BASIS]).toBeUndefined();
  });
  it("④ rejouable ; le fichier : aucun DELETE, aucun DROP, une greffe gardée (motif unique, fonction absente = rien)", async () => {
    await db.exec(ROH);
    const def = (await q("select pg_get_functiondef(to_regprocedure('public.vertrag_kontingent_regelung_setzen(text,text)')) as d"))[0].d;
    expect(def.split("/* 20261122090000 */")).toHaveLength(2);
    expect(def).toMatch(/search_path/i);
    const sql = ROH.replace(/--.*$/gm, "");
    expect(/\bdelete\s+from\b/i.test(sql)).toBe(false);
    expect(/\bdrop\b/i.test(sql)).toBe(false);
    expect(sql).toMatch(/if v_def is null then/);
    expect(sql).toMatch(/motif de greffe introuvable ou multiple/);
  });
  it("⑤ l'inverse (supabase/rollback) : le corps d'avant, md5 et ACL retrouvés ; rejouable ; la greffe se repose", async () => {
    const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261122090000_hf_vertrag_kontingent_basis_inverse.sql"), "utf8");
    const stand = async () => (await q("select md5(pg_get_functiondef(p.oid)) as m, p.proacl::text as acl from pg_proc p where p.oid = to_regprocedure('public.vertrag_kontingent_regelung_setzen(text,text)')"))[0];
    const mit = await stand();
    await db.exec(INV);
    const ohne = await stand();
    expect(ohne.m).toBe(MD5_VORHER); expect(mit.m).toBe(MD5_NACHHER);
    expect(ohne.acl).toBe(mit.acl); expect(ohne.acl).not.toMatch(/anon|(^|[{,])=/);
    await lese(DURCH, "an"); await lese(MONAT, "an");
    expect(await regel("einsatzleiter", BASIS, "monat").catch((e) => e.code)).toBe("22023");
    await db.exec(INV); expect((await stand()).m).toBe(MD5_VORHER);
    await db.exec(ROH); expect((await stand()).m).toBe(MD5_NACHHER);
    expect(/\bdelete\s+from\b/i.test(INV.replace(/--.*$/gm, ""))).toBe(false);
  });
});
