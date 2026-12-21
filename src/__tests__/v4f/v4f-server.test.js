// ============================================================
//  V4.f (16.11.2026, DIAG, R9) — CÔTÉ SERVEUR. Les 33 clés de V4 ne sont lues
//  par AUCUN objet SQL (fonction, trigger, policy, vue) du gel : on le PROUVE sur
//  la base migrée, puis on prouve que, sous la carte ENTIÈRE, AVANT = APRÈS pour
//  chaque profil (15 Dispo + 2 Mitarbeiter) et chaque clé du monde :
//  app_state_lesbar et app_state_schreibbar rendent le même verdict.
//  Monde : toutes les migrations, seed, droits de PRODUCTION
//  (m2-zero-lohn-srv/_lohn-srv-basis.js). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { DA, KARTEN, karteSetzen, V4_KLEFS } from "./_karte.js";
import { lohnWeltAufbauen, KONTEN_LSB } from "../m2-zero-lohn-srv/_lohn-srv-basis.js";

const WARUM = "V4F_KARTEN absent (dossier des cartes cibles V3/V4) : banc sauté, aucun vert inventé";
//  Clés de paie que les modules touchés par V4 lisent ou écrivent (en plus de celles du monde).
const EXTRA = ["state:lohn", "state:lohnabzuege", "state:zeitbefunde", "state:abschluss", "state:buero", "state:antraege",
  "state:ist", "state:wa", "state:conf", "state:lohnklaerung", "app:stammdaten", "state:verf", "state:wa_ohne", "plan:index"];

async function verdikte(db) {
  const keys = [...new Set([...(await db.query("select key from public.app_state")).rows.map((r) => r.key), ...EXTRA])].sort();
  const out = {};
  for (const [name, k] of Object.entries(KONTEN_LSB)) {
    await db.exec("begin");
    try {
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const z = [];
      for (const key of keys) {
        await db.exec("savepoint v");
        try { const r = (await db.query("select public.app_state_lesbar($1) l, public.app_state_schreibbar($1) s", [key])).rows[0]; z.push(`${key}:${r.l ? "L" : "-"}${r.s ? "S" : "-"}`); }
        catch (e) { z.push(`${key}:ERR ${e.code || e.message}`); await db.exec("rollback to savepoint v"); }
      }
      out[name] = z;
    } finally { await db.exec("rollback"); }
  }
  return out;
}

describe.skipIf(!DA)(`V4.f · serveur, carte ENTIÈRE (${DA ? "" : WARUM})`, () => {
  let db;
  beforeAll(async () => { db = await lohnWeltAufbauen(); }, 300000);
  afterAll(async () => { if (db) await db.close(); });

  it("la carte : 33 clés posées par V4, toutes « an », et rien d'autre ne change", () => {
    expect(V4_KLEFS).toHaveLength(33);
    for (const k of V4_KLEFS) { expect(KARTEN.AVANT[k], k).toBeUndefined(); expect(KARTEN.APRES[k], k).toBe("an"); }
    expect(V4_KLEFS.every((k) => /^(lohn|zeitbefund):/.test(k))).toBe(true);
  });

  it("aucune fonction, aucun trigger, aucune policy, aucune vue de la base migrée ne nomme une des 33 clés", async () => {
    const treffer = [];
    for (const k of V4_KLEFS) {
      const r = (await db.query(`
        select 'fn ' || p.oid::regprocedure::text t from pg_proc p join pg_namespace n on n.oid = p.pronamespace
          where n.nspname not in ('pg_catalog','information_schema') and p.prosrc like '%' || $1 || '%'
        union all select 'policy ' || polname from pg_policy where coalesce(pg_get_expr(polqual, polrelid),'') || coalesce(pg_get_expr(polwithcheck, polrelid),'') like '%' || $1 || '%'
        union all select 'view ' || viewname from pg_views where schemaname = 'public' and definition like '%' || $1 || '%'`, [k])).rows;
      for (const x of r) treffer.push(`${k} ← ${x.t}`);
    }
    expect(treffer).toEqual([]);
  });

  it("témoin : la recherche TROUVE une clé lue par le serveur (stunden_ohne_plan_write)", async () => {
    const r = (await db.query("select count(*)::int n from pg_proc where prosrc like '%stunden_ohne_plan_write%'")).rows[0].n;
    expect(r).toBeGreaterThan(0);
  });

  it("sous la carte ENTIÈRE, AVANT = APRÈS : mêmes verdicts lesbar / schreibbar, pour 17 profils et chaque clé", async () => {
    await karteSetzen(db, KARTEN.AVANT); const a = await verdikte(db);
    await karteSetzen(db, KARTEN.APRES); const b = await verdikte(db);
    expect(Object.keys(a)).toHaveLength(17);
    expect(a.lohn.length).toBeGreaterThan(EXTRA.length - 1);
    expect(b).toEqual(a);
    //  Et ce ne sont pas des verdicts vides : au moins un profil écrit, au moins un est refusé.
    const alle = Object.values(b).flat();
    expect(alle.some((z) => z.endsWith(":LS"))).toBe(true);
    expect(alle.some((z) => /:(-|L)-$/.test(z))).toBe(true);
  }, 300000);
});
