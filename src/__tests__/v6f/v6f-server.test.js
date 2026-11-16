// ============================================================
//  V6.f (16.11.2026, DIAG, R9) — CÔTÉ SERVEUR, carte ENTIÈRE (après V5b → après V6).
//  Monde : toutes les migrations du gel 8b2c35a640, seed, droits de PRODUCTION,
//  15 Dispo + 2 MA (m2-zero-lohn-srv/_lohn-srv-basis.js). DONNÉES INVENTÉES.
//  ① AUCUNE des 13 clés n'est nommée par une fonction SQL vivante : le serveur
//     ne tranche aucun geste de V6 (tout est au client, banc v6f-client).
//  ② LA POSE n'écrit rien d'autre que la carte et sa trace (app_config,
//     audit_kette, event_log) ; le retour rend l'état d'avant.
//  ③ Verdicts lesbar/schreibbar des 17 profils, sur toutes les clés du monde et
//     les clés que les gestes V6 écrivent : IDENTIQUES sous AVANT et APRÈS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { DA, KARTEN, karteSetzen, V6_KLEFS } from "./_karte.js";
import { lohnWeltAufbauen, KONTEN_LSB } from "../m2-zero-lohn-srv/_lohn-srv-basis.js";

const WARUM = "V6F_KARTEN absent (dossier des cartes cibles V5b.12/V6) : banc sauté, aucun vert inventé";
//  Les clés que les gestes V6 écrivent (client) : Fuhrpark, retenue, Büro, Freigabe, clôture, Stammdaten (Außendienst).
export const GESTE_KEYS = ["state:fuhrpark", "state:lohnabzug_fuhrpark", "state:buero", "state:lohnfreigabe", "state:monatsabschluss", "app:stammdaten"];

async function verdikte(db) {
  const keys = [...new Set([...(await db.query("select key from public.app_state")).rows.map((r) => r.key), ...GESTE_KEYS])].sort();
  const out = {};
  for (const [name, k] of Object.entries(KONTEN_LSB)) {
    await db.exec("begin");
    try {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      for (const key of keys) {
        await db.exec("savepoint v");
        try { const r = (await db.query("select public.app_state_lesbar($1) l, public.app_state_schreibbar($1) s", [key])).rows[0]; out[`${name}|${key}`] = `${r.l ? "L" : "-"}${r.s ? "S" : "-"}`; }
        catch (e) { out[`${name}|${key}`] = `ERR ${e.code || ""}`; await db.exec("rollback to savepoint v"); }
      }
    } finally { await db.exec("rollback"); }
  }
  return out;
}
const photo = async (db) => {
  const t = (await db.query("select 'public.'||table_name t from information_schema.tables where table_type='BASE TABLE' and table_schema='public' order by 1")).rows.map((r) => r.t);
  const o = {}; for (const x of t) o[x] = (await db.query(`select md5(coalesce(string_agg(r::text, '|' order by r::text), '')) h from ${x} r`)).rows[0].h;
  return o;
};

describe.skipIf(!DA)(`V6.f · serveur, carte ENTIÈRE (${DA ? "" : WARUM})`, () => {
  let db;
  beforeAll(async () => { db = await lohnWeltAufbauen(); }, 300000);
  afterAll(async () => { if (db) await db.close(); });

  it("① aucune fonction SQL vivante ne nomme une des 13 clés", async () => {
    expect(V6_KLEFS).toHaveLength(13);
    const treffer = [];
    for (const k of V6_KLEFS) {
      const r = (await db.query(`select p.oid::regprocedure::text f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname not in ('pg_catalog','information_schema') and p.prosrc like '%' || $1 || '%'`, [k])).rows;
      for (const x of r) treffer.push(`${k} ← ${x.f}`);
    }
    expect(treffer).toEqual([]);
  });

  it("② la POSE n'écrit que la carte et sa trace ; le retour rend chaque table (hors trace)", async () => {
    const kv = async () => (await db.query("select md5(string_agg(key || '=' || value::text, '|' order by key)) h from public.app_config")).rows[0].h;
    await karteSetzen(db, KARTEN.AVANT);
    const p0 = await photo(db); const kv0 = await kv();
    await karteSetzen(db, KARTEN.APRES);
    const p1 = await photo(db); const kv1 = await kv();
    const trace = (t) => /^public\.(event_log(_\d{4}_\d{2})?|audit_kette)$/.test(t);
    expect(Object.keys(p1).filter((t) => p0[t] !== p1[t] && !trace(t)).sort()).toEqual(["public.app_config"]);
    await karteSetzen(db, KARTEN.AVANT);
    const p2 = await photo(db);
    //  app_config : geaendert_am (now()) bouge à chaque pose ; la clé et la valeur reviennent.
    expect(Object.keys(p2).filter((t) => p0[t] !== p2[t] && !trace(t) && t !== "public.app_config")).toEqual([]);
    expect(kv1).not.toBe(kv0);
    expect(await kv()).toBe(kv0);
  });

  it("③ verdicts lesbar/schreibbar, 17 profils : identiques sous AVANT et APRÈS (le serveur ne voit pas V6)", async () => {
    await karteSetzen(db, KARTEN.AVANT); const a = await verdikte(db);
    await karteSetzen(db, KARTEN.APRES); const b = await verdikte(db);
    expect(Object.keys(KONTEN_LSB)).toHaveLength(17);
    expect(Object.keys(a).filter((k) => a[k] !== b[k]).map((k) => `${k} ${a[k]} → ${b[k]}`)).toEqual([]);
    expect(Object.values(a).some((v) => v.startsWith("ERR"))).toBe(false);
    //  Qui ÉCRIT les clés des gestes (le même AVANT et APRÈS) : rendu dans la console pour le RENDU.
    const tafel = {}; for (const key of GESTE_KEYS) tafel[key] = Object.keys(KONTEN_LSB).filter((n) => b[`${n}|${key}`] === "LS" || b[`${n}|${key}`] === "-S");
    if (process.env.V6F_AUS) (await import("node:fs")).writeFileSync(process.env.V6F_AUS, JSON.stringify(tafel, null, 1));
  });
});
