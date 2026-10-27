// ============================================================
//  W4 « Lese-Umstellung » (27.10.2026) — kaskaden et sentinelle (migration
//  20261027080100). Décision : la App lit la FENÊTRE du KV, l'historique
//  reste l'audit.
//   ① l'ancien miroir tourne tel quel : kaskaden / sentinelle_konstate
//     GARDENT ce que le KV oublie (append-only, leur parité « historie »
//     compte ce surplus, voulu) ;
//   ② la forme commune suit la fenêtre : ce que le KV retire la quitte ;
//     parité exacte (celle de lese-schalter.mjs) 0 ; celle du registre inchangée ;
//   ③ la porte rend exactement la valeur du KV, jamais l'historique.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const FAELLE = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/w4/lese-faelle.json"), "utf8"));
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 9000;
const kv = (key, wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]); };
const registerParitaet = async (d) => (await eins("select public.kv_spiegel_angleichen($1, false) r", [d])).r.paritaet;
let sqlFuer;
const paritaet = async (d) => (await eins(sqlFuer("spiegelparitaet", d))).r.paritaet;
const n = async (t) => (await eins(`select count(*)::int n from public.${t}`)).n;
const SUB = "00000000-0000-4000-8000-0000000a8101";

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'master@w4ks.test')", [SUB]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'master@w4ks.test', 'dispo', 'master')", [SUB]);
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"kaskaden": "an", "sentinelle": "an"}'::jsonb)
           on conflict (key) do update set value = excluded.value`);
  await q(`insert into public.app_config (key, value) values ('read_from', '{"kvs:kaskaden": "tables", "kvs:sentinelle": "tables"}'::jsonb)
           on conflict (key) do update set value = excluded.value`);
  ({ sqlFuer } = await import("../../../scripts/w4/lese-schalter.mjs"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

async function tuer(key) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await q("select value, quelle from public.kv_tabellen_lesen(array[$1])", [key]))[0]; } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

describe("W4 · kaskaden et sentinelle : la fenêtre du KV, l'historique à côté", () => {
  for (const [dom, tabelle, historie] of [["kaskaden", "kaskade_kv_eintraege", "kaskaden"],
    ["sentinelle", "sentinelle_kv_eintraege", "sentinelle_konstate"]]) {
    it(`${dom} : ① l'historique garde, ② la forme commune suit, ③ la porte rend le KV`, async () => {
      const { key, a, b } = FAELLE[dom];
      await kv(key, a);
      const histA = await n(historie);
      expect(histA, `${dom} historique rempli`).toBeGreaterThan(0);
      await kv(key, b);
      expect((await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene = $1", [dom])).n).toBe(0);
      // ① l'historique n'a rien perdu de « a »
      expect(await n(historie), `${dom} historique`).toBeGreaterThanOrEqual(histA);
      // ② la forme commune = exactement « b »
      const kvAnzahl = Array.isArray(b) ? b.length : b.konstate.length;
      expect(await n(tabelle)).toBe(kvAnzahl);
      const p = await paritaet(dom);
      expect(p).toMatchObject({ schluessel: 1, kv: kvAnzahl, tabelle: kvAnzahl, fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0 });
      expect(await registerParitaet(dom)).toHaveProperty("ueberzaehlig_historie");   // l'ancienne, inchangée (historique voulu)
      // ③ la porte : la valeur du KV, depuis les tables
      const z = await tuer(key);
      expect(z.quelle).toBe("tabellen");
      expect(JSON.parse(z.value)).toEqual(b);
    });
  }
});
