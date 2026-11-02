// ============================================================
//  KOLLISIONS-SPUR · SERVEUR (29.10.2026, K3-KOLLISION-SPUR ; Koordinator #20
//  6491754570) — migration 20261031090000 sur une PGlite de TOUTES les
//  migrations :
//   ① Schalter absent ou 'aus' : la RPC répond « aus » et n'écrit RIEN ;
//   ② 'an' : chaque clé compte, PLIÉE au serveur comme scripts/kollision/
//     messung.mjs la plie (semaine, id, demo: à part), n = n + 1 par appel ;
//   ③ au plus 20 clés par appel ; une clé illisible ne compte pas, ne casse rien ;
//   ④ RIEN d'autre que (clé pliée, jour, n) : pas de valeur, pas d'uuid, pas de
//     numéro long, pas d'adresse ; aucune colonne d'auteur ;
//   ⑤ la porte : authenticated ne lit ni n'écrit la table, anon n'appelle pas
//     la RPC, service_role lit ; role_permissions n'a pas bougé ;
//   ⑥ messung.mjs lit la table (Abfrage `zaehler`) et sa wache la laisse passer.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { abfragen, nurLesend } from "../../../scripts/kollision/messung.mjs";

const SUB = "00000000-0000-4000-8000-00000000c0a1";
const UUID = "3f2b8c1e-9a4d-4e7b-8c21-5d6e7f8a9b0c";
let db, rechteVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(rolle, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB, role: rolle })]);
  await db.exec("set role " + rolle);
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const zaehlen = (keys) => als("authenticated", async () => (await q("select public.kollision_zaehlen($1::text[]) r", [keys]))[0].r);
const schalter = (w) => w == null ? q("delete from public.app_config where key = 'kollision_spur'")
  : q("insert into public.app_config (key, value) values ('kollision_spur', to_jsonb($1::text)) on conflict (key) do update set value = excluded.value", [w]);
const zeilen = () => q("select schluessel_gefaltet s, n::int n from public.kv_kollision_zaehler order by 1");

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);   // les droits de table que Supabase pose : seule la policy juge
  rechteVorher = await q("select rolle, permission from public.role_permissions order by 1, 2");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Kollisions-Spur · Serveur", () => {
  it("① AUS : Schalter absent ou 'aus', rien n'est écrit", async () => {
    await schalter(null);
    expect(await zaehlen(["state:dokumente"])).toMatchObject({ ok: true, spur: "aus", gezaehlt: 0 });
    await schalter("aus");
    expect(await zaehlen(["state:dokumente", "state:dossiers"])).toMatchObject({ spur: "aus", gezaehlt: 0 });
    expect(await zeilen()).toEqual([]);
  });

  it("② AN : plié comme messung.mjs, n = n + 1 par appel", async () => {
    await schalter("an");
    expect(await zaehlen(["state:dokumente", "plan:praesenz:2026-W44", "plan:praesenz:2026-W45", "demo:plan:praesenz:2026-W45",
      "chat:konv:" + UUID, "state:eventlog_live_2026-10-29"])).toMatchObject({ ok: true, spur: "an", gezaehlt: 6 });
    await zaehlen(["state:dokumente", "file:abc123"]);
    expect(await zeilen()).toEqual([
      { s: "chat:konv:<id>", n: 1 },
      { s: "demo:plan:praesenz:<Woche>", n: 1 },
      { s: "file:<id>", n: 1 },
      { s: "plan:praesenz:<Woche>", n: 2 },
      { s: "state:dokumente", n: 2 },
      { s: "state:eventlog_<Tranche>", n: 1 },
    ]);
    const tag = await q("select distinct tag::text t, (now() at time zone 'Europe/Berlin')::date::text heute from public.kv_kollision_zaehler");
    expect(tag.length).toBe(1);
    expect(tag[0].t).toBe(tag[0].heute);
  });

  it("③ au plus 20 clés ; une clé illisible ne compte pas", async () => {
    const viele = Array.from({ length: 21 }, (_, i) => "state:x" + i);
    await expect(zaehlen(viele)).rejects.toThrow(/20/);
    const vorher = await zeilen();
    expect(await zaehlen([null, "", "x".repeat(300), "état avec espace; drop table", "state:dossiers"])).toMatchObject({ gezaehlt: 1 });
    const nachher = await zeilen();
    expect(nachher.length).toBe(vorher.length + 1);
    expect(nachher.find((z) => z.s === "state:dossiers")).toEqual({ s: "state:dossiers", n: 1 });
    expect(await zaehlen([])).toMatchObject({ gezaehlt: 0 });
  });

  it("④ ni valeur, ni id, ni auteur : seulement (clé pliée, jour, n)", async () => {
    await zaehlen(["state:nachweis:" + UUID, "app:ma_1730000000000", "state:mail:hans.muster@example.com", "chat:konv:" + UUID.toUpperCase()]);
    const spalten = (await q(`select column_name c from information_schema.columns
      where table_schema = 'public' and table_name = 'kv_kollision_zaehler' order by ordinal_position`)).map((z) => z.c);
    expect(spalten).toEqual(["schluessel_gefaltet", "tag", "n"]);
    const alles = JSON.stringify(await q("select * from public.kv_kollision_zaehler"));
    expect(alles).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/i);
    expect(alles).not.toMatch(/1730000000000|hans|example|@/);
    expect(alles).not.toContain(SUB);
    expect((await zeilen()).map((z) => z.s)).toEqual(expect.arrayContaining(["state:nachweis:<id>", "app:ma_<n>", "state:mail:<mail>"]));
  });

  it("⑤ la porte : authenticated ne lit ni n'écrit, anon n'appelle pas, service_role lit", async () => {
    await expect(als("authenticated", () => q("insert into public.kv_kollision_zaehler values ('x', current_date, 1)"))).rejects.toThrow();
    const vorher = await zeilen();   // update/delete : refusés, ou sans effet (RLS sans policy) — jamais une ligne touchée
    await als("authenticated", () => q("update public.kv_kollision_zaehler set n = 0")).catch(() => {});
    await als("authenticated", () => q("delete from public.kv_kollision_zaehler")).catch(() => {});
    expect(await zeilen()).toEqual(vorher);
    const gesehen = await als("authenticated", () => q("select * from public.kv_kollision_zaehler").catch(() => []));
    expect(gesehen).toEqual([]);
    await expect(als("anon", () => q("select public.kollision_zaehlen(array['state:x'])"))).rejects.toThrow();
    expect((await als("service_role", () => q("select count(*)::int n from public.kv_kollision_zaehler")))[0].n).toBeGreaterThan(0);
    await expect(als("service_role", () => q("insert into public.kv_kollision_zaehler values ('x', current_date, 1)"))).rejects.toThrow();   // service_role : SELECT seul
    // sans compte connecté : refus
    await expect(q("select public.kollision_zaehlen(array['state:x'])")).rejects.toThrow(/angemeldet/);
    expect(await q("select rolle, permission from public.role_permissions order by 1, 2")).toEqual(rechteVorher);
  });

  it("⑥ messung.mjs : Abfrage `zaehler`, à travers la wache, sur la vraie table", async () => {
    const Q = abfragen(7);
    expect(Q.zaehler).toBeTruthy();
    const r = (await db.query(nurLesend(Q.zaehler))).rows;
    expect(r.find((z) => z.schluessel === "plan:praesenz:<Woche>")).toMatchObject({ n: 2 });
    expect(Object.keys(r[0]).sort()).toEqual(["n", "schluessel", "tag"]);
    const s = (await db.query(nurLesend(Q.spuren))).rows[0];
    expect(s.zaehler_tabelle).toBe(true);
    expect(s.zaehler_schalter).toBe("an");
  });
});
