// ============================================================
//  TRAIN 42 · 20261113433860 — kv_blob_aus_trg (433660) : le commentaire du corps qui citait
//  le code de rejeu est réécrit ; le code levé (PT409) et la logique ne bougent pas.
//  Monde : toutes les migrations SAUF 433860, puis 433860 au milieu du banc.
//  (0) AVANT : le motif est dans prosrc (⑪ de wortlaut-532 est rouge pour cette fonction).
//  (1) APRÈS : plus aucune fonction publique ne contient « 40001 » (la requête de ⑪ rend []).
//  (2) le corps est celui d'avant à l'octet, au seul commentaire près ; PT409 toujours là.
//  (3) le déclencheur trg_99y_kv_blob_aus reste lié à la fonction ; droits identiques.
//  (4) rejouable.  (5) 0 DELETE / TRUNCATE / DROP dans le fichier.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const HF = "20261115100420_kv_blob_aus_trg_kommentar.sql";   // ex-20261113433860 (renumérotée 15.11, M4 20nz : suit E3 100400)
const ALT = "-- 433660 : PT409 (HTTP 409), jamais 40001 (ZUG5-KOLLISION, 20261103171100)";
const NEU = "-- 433660 : PT409 (HTTP 409), jamais le code de rejeu serialization_failure (ZUG5-KOLLISION, 20261103171100)";
let db, hfDa, srcVor;
const q = async (s, p) => (await db.query(s, p)).rows;
const src = async () => (await q("select p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'kv_blob_aus_trg'"))[0].prosrc;
const mit40001 = async () => (await q("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prosrc ~ '40001' order by 1")).map((r) => r.proname);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  hfDa = fs.existsSync(path.join(MIG, HF));
  for (const f of migrationsListe()) if (f !== HF) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  srcVor = await src();
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("433860 · kv_blob_aus_trg : le commentaire ne cite plus le code de rejeu", () => {
  it("(0) avant : le motif est dans le corps", async () => {
    expect(srcVor.split(ALT).length - 1).toBe(1);
    expect(await mit40001()).toContain("kv_blob_aus_trg");
  });

  it("(1) après 433860 : la requête de ⑪ ne nomme plus kv_blob_aus_trg", async () => {
    expect(hfDa, `Migration ${HF} fehlt`).toBe(true);
    await spielen(db, HF);
    expect(await mit40001()).not.toContain("kv_blob_aus_trg");
  });

  it("(2) le corps est celui d'avant, au seul commentaire près ; PT409 toujours levé", async () => {
    const nach = await src();
    expect(nach).toBe(srcVor.replace(ALT, NEU));
    expect(/40001/.test(nach)).toBe(false);
    expect((nach.match(/errcode = 'PT409'/g) || []).length).toBe((srcVor.match(/errcode = 'PT409'/g) || []).length);
  });

  it("(3) déclencheur toujours lié ; droits : ni anon ni authenticated", async () => {
    const t = await q(`select t.tgname, p.proname from pg_trigger t join pg_proc p on p.oid = t.tgfoid
                        where t.tgrelid = 'public.app_state'::regclass and t.tgname = 'trg_99y_kv_blob_aus'`);
    expect(t).toEqual([{ tgname: "trg_99y_kv_blob_aus", proname: "kv_blob_aus_trg" }]);
    const g = (await q(`select has_function_privilege('authenticated', 'public.kv_blob_aus_trg()', 'EXECUTE') a,
                               has_function_privilege('anon', 'public.kv_blob_aus_trg()', 'EXECUTE') n`))[0];
    expect(g).toEqual({ a: false, n: false });
  });

  it("(4) rejouable : un 2e passage ne change rien", async () => {
    const s1 = await src();
    await spielen(db, HF);
    expect(await src()).toBe(s1);
  });

  it("(5) 0 DELETE / TRUNCATE / DROP dans le fichier", () => {
    const code = fs.readFileSync(path.join(MIG, HF), "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(/\b(delete|truncate|drop)\b/i.test(code)).toBe(false);
  });
});
