// ============================================================
//  AUDIT 05.11.2026 · LOT E3 · AUD-BACK-G6-013 — CHECK de statut NOT VALID,
//  seulement là où le banc PROUVE que l'app n'écrit que des valeurs de la
//  liste (migration 20261105010000_audit_e3_status_check.sql).
//
//  La preuve est faite sur le schéma COMPLET (toutes les migrations) :
//   ① schichten.ln_status — chaque corps de fonction qui l'écrit n'y pose que
//     'X' ou nullif(p_wert, '') ; chaque appel de ln_schichten_haken passe le
//     littéral 'X' ou '' ; aucun rôle applicatif n'a la colonne
//     (plan_spalten_rechte) ; le geste réel passe, une valeur hors liste non.
//   ② geo_cache.art — aucun corps de fonction ne l'écrit ; le miroir réel
//     (geo:, geoadr:, route:) écrit sans erreur.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const fehler = (p) => p.then(() => null, (e) => String(e.message || e));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-BACK-G6-013 · schichten.ln_status", () => {
  it("la contrainte existe, NOT VALID", async () => {
    expect(await eins(`select convalidated, pg_get_constraintdef(oid) d from pg_constraint where conname = 'schichten_ln_status_liste'`))
      .toMatchObject({ convalidated: false });
  });
  it("preuve : tout corps de fonction qui ÉCRIT ln_status n'y pose que 'X' ou nullif(p_wert, '')", async () => {
    const fns = await q(`select p.proname, p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.prosrc ~* 'ln_status\\s*='`);
    expect(fns.length).toBeGreaterThan(0);
    for (const f of fns) {
      for (const m of f.prosrc.matchAll(/ln_status\s*=\s*([^\n,;]+)/gi)) {
        const rechts = m[1].trim();
        // une LECTURE (where ln_status = …) n'écrit pas ; seule la forme « set ln_status = » compte
        const vor = f.prosrc.slice(Math.max(0, m.index - 40), m.index);
        if (!/set\s*$|,\s*$/i.test(vor)) continue;
        expect(/^'X'(\s|$)/.test(rechts) || /^nullif\(p_wert$/.test(rechts) || /^nullif\(p_wert,/.test(rechts),
          `${f.proname}: ln_status = ${rechts}`).toBe(true);
      }
    }
  });
  it("preuve : chaque appel de ln_schichten_haken passe le littéral 'X' ou ''", async () => {
    const fns = await q(`select p.proname, p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.prosrc ilike '%ln_schichten_haken(%' and p.proname <> 'ln_schichten_haken'`);
    expect(fns.length).toBeGreaterThan(0);
    for (const f of fns)
      for (const m of f.prosrc.matchAll(/ln_schichten_haken\(([^)]*)\)/g))
        expect(m[1], f.proname).toMatch(/,\s*'(X)?'\s*$/);
  });
  it("preuve : aucun rôle applicatif n'a la colonne ln_status (plan_spalten_rechte)", async () => {
    const r = await q(`select * from public.plan_spalten_rechte where 'ln_status' = any (spalten)`).catch(async () =>
      q(`select * from public.plan_spalten_rechte where spalte = 'ln_status'`));
    expect(r).toHaveLength(0);
  });
  it("le geste réel passe, une valeur hors liste est refusée", async () => {
    if (!(await eins(`select id from public.schichten limit 1`))) {
      const b = (await eins(`select id from public.baustellen limit 1`))?.id
        || (await eins(`insert into public.baustellen (name) values ('E3 Probe') returning id`)).id;
      await db.query(`insert into public.schichten (baustelle_id, datum) values ($1, current_date)`, [b]);
    }
    const id = (await eins(`select id from public.schichten limit 1`))?.id;
    expect(id).toBeTruthy();
    await db.exec(`select set_config('josan.intern', 'on', false)`);
    await db.query(`update public.schichten set ln_status = 'X' where id = $1`, [id]);
    await db.query(`update public.schichten set ln_status = null where id = $1`, [id]);
    expect(await fehler(db.query(`update public.schichten set ln_status = 'akzeptiert' where id = $1`, [id])))
      .toMatch(/schichten_ln_status_liste/);
    await db.exec(`select set_config('josan.intern', '', false)`);
  });
});

describe("AUD-BACK-G6-013 · geo_cache.art", () => {
  it("la contrainte existe, NOT VALID", async () => {
    expect((await eins(`select convalidated from pg_constraint where conname = 'geo_cache_art_liste'`)).convalidated).toBe(false);
  });
  it("preuve : aucun corps de fonction n'écrit geo_cache.art", async () => {
    const fns = await q(`select p.proname, p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.prosrc ilike '%geo_cache%'`);
    for (const f of fns) {
      for (const m of f.prosrc.matchAll(/(insert\s+into\s+public\.geo_cache[^(]*\(([^)]*)\))/gi))
        expect(m[2], f.proname).not.toMatch(/\bart\b/);
      expect(f.prosrc, f.proname).not.toMatch(/update\s+public\.geo_cache[\s\S]{0,200}\bart\s*=/i);
    }
  });
  it("le miroir réel (geo:, geoadr:, route:) écrit sans erreur", async () => {
    await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"geo":"an","geoadr":"an","route":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || '{"geo":"an","geoadr":"an","route":"an"}'::jsonb`);
    let v = 9100;
    for (const [k, w] of [["geo:e3a", { lat: 1, lon: 2 }], ["geoadr:e3b", { ort: "X" }], ["route:e3c", 12.5]]) {
      v += 1;
      await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
        on conflict (key) do update set value = excluded.value, version = excluded.version`, [k, JSON.stringify(w), v]);
    }
    expect((await eins(`select count(*)::int n from public.geo_cache where key in ('geo:e3a','geoadr:e3b','route:e3c')`)).n).toBe(3);
    expect((await eins(`select count(*)::int n from public.kv_spiegel_fehler where domaene in ('geo','geoadr','route')`)).n).toBe(0);
    expect(await fehler(db.query(`update public.geo_cache set art = 'adresse' where key = 'geo:e3a'`))).toMatch(/geo_cache_art_liste/);
  });
});
