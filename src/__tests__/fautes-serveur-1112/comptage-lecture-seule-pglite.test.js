// FAUTES-SERVEUR 1112 (M2.fautes-serveur) — les requêtes de comptage de docs/schalter/fautes-serveur-1112.md,
// lues dans la fiche et jouées TELLES QUELLES sur le monde PGlite (toutes les migrations de l'arbre, seed, droits
// de production) : elles tournent, rendent des nombres seulement, et n'écrivent rien (transaction read only +
// empreinte de app_state / app_config / role_permissions / profiles identique avant et après).
// DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const FICHE = fs.readFileSync(path.join(process.cwd(), "docs/schalter/fautes-serveur-1112.md"), "utf8");
const block = (name) => {
  const m = FICHE.split(`<!-- comptage:${name} -->`)[1];
  return m ? m.split("```sql")[1].split("```")[0] : null;
};
const MA = "00000000-0000-4000-8000-000001120001";
const MAT = "00000000-0000-4000-8000-000001120002";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const empreinte = async () => (await q(`select
  (select md5(coalesce(string_agg(key || ':' || value || ':' || version, '|' order by key), '')) from public.app_state) a,
  (select md5(coalesce(string_agg(key || ':' || value::text, '|' order by key), '')) from public.app_config) c,
  (select md5(coalesce(string_agg(rolle::text || ':' || permission, '|' order by 1), '')) from public.role_permissions) r,
  (select md5(coalesce(string_agg(id::text || ':' || coalesce(drole, '') || ':' || coalesce(aktiv::text, ''), '|' order by id), '')) from public.profiles) p`))[0];
/** Joue le bloc tel quel ; rend les lignes du SELECT (le seul énoncé qui en rend). */
const jouer = async (sql) => {
  const res = await db.exec(sql);
  return res.filter((r) => r.rows && r.rows.length).flatMap((r) => r.rows);
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  await q("insert into auth.users (id, email) values ($1, 'ma@f1112.test'), ($2, 'mat@f1112.test')", [MA, MAT]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@f1112.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA]);
  await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'mat@f1112.test', 'disposition', 'material', true)", [MAT]);
  await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({
    mitarbeiter: [{ id: "m-1" }, { id: "m-2" }, { id: "m-3" }],
    noten: { "m-1": 4.6, "m-2": 2.8, "m-3": 4.9 },
    loehne: { "m-1": { std: 18 }, "m-2": { std: 16.5 } },
  })]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("fautes-serveur-1112 · comptages avant bascule (lecture seule)", () => {
  it("les trois blocs sont dans la fiche et s'ouvrent en read only", () => {
    for (const n of ["stammdaten_ma_fremd_ohne", "stammdaten.loehne_entfernen_lohn", "stunden_ohne_plan_write"]) {
      const s = block(n);
      expect(s, n).toBeTruthy();
      expect(s, n).toMatch(/begin transaction read only;/);
      expect(s, n).not.toMatch(/\b(insert|update|delete|drop|alter|truncate|grant|revoke)\b/i);
    }
  });

  it("stammdaten_ma_fremd_ohne : nombres seulement", async () => {
    const vor = await empreinte();
    const [r] = await jouer(block("stammdaten_ma_fremd_ohne"));
    expect(Object.keys(r).sort()).toEqual(["loehne_eintraege", "ma_aktiv", "noten_eintraege"]);
    expect(Number(r.noten_eintraege)).toBe(3);
    expect(Number(r.loehne_eintraege)).toBe(2);
    expect(Number(r.ma_aktiv)).toBeGreaterThanOrEqual(1);
    expect(await empreinte()).toEqual(vor);
  });

  it("stammdaten.loehne_entfernen_lohn : le blob porte encore loehne", async () => {
    const vor = await empreinte();
    const [r] = await jouer(block("stammdaten.loehne_entfernen_lohn"));
    expect(Number(r.blob_mit_loehne)).toBe(1);
    expect(r).toHaveProperty("lohn_konten");
    expect(await empreinte()).toEqual(vor);
  });

  it("stunden_ohne_plan_write : les perdants sont ceux de la fiche d'origine", async () => {
    const vor = await empreinte();
    const rows = await jouer(block("stunden_ohne_plan_write"));
    const rollen = rows.map((x) => x.rolle);
    expect(rollen).toEqual(expect.arrayContaining(["materialwirtschaft", "kraftstoff", "fuhrpark"]));
    expect(rollen).not.toContain("einsatzleiter");
    expect(rollen).not.toContain("teamleiter");
    expect(Number(rows.find((x) => x.rolle === "materialwirtschaft").aktive_konten)).toBeGreaterThanOrEqual(1);
    expect(await empreinte()).toEqual(vor);
  });

  it("un bloc read only refuse l'écriture (garde de la transaction)", async () => {
    await expect(db.exec("begin transaction read only; update public.app_config set value = value where key = 'read_from'; rollback;")).rejects.toThrow(/read-only|read only/i);
    await db.exec("rollback");
  });
});
