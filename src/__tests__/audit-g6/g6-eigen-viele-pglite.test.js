// ============================================================
//  AUDIT 04.11.2026 · AUD-BACK-G6-017 / 018 — app_state_eigen_viele_lesen en
//  un passage (migration 20261104030700).
//
//  Le gain de la Part elle-même est celui du lot C (banc
//  lot-c/eigen-lesen-schnell ④). Ici, le RESTE : l'assemblage de la réponse.
//  Pour l'isoler, la Part est remplacée — dans une transaction annulée — par
//  une doublure (600 ko par clé, NULL pour les clés « leer: »), et l'on compare
//  la version EXT-27 (rejouée sous un autre nom) à la nouvelle :
//   ① même réponse (64 clés, doublons, NULL, clés nulles) ; 65 clés : même refus ;
//   ② moins de la moitié du temps.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const KEYS = [...Array.from({ length: 56 }, (_, i) => `state:g6_${i}`), ...Array.from({ length: 8 }, (_, i) => `leer:${i}`)];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  const alt = fs.readFileSync(path.join(MIG, "20261030350000_ext27_app_state_eigen_viele_lesen.sql"), "utf8")
    .split("comment on function")[0].replaceAll("public.app_state_eigen_viele_lesen(", "public.g6_alt_viele_lesen(");
  await db.exec(alt);
  await db.exec("begin");
  await db.exec(`create or replace function public.app_state_eigen_lesen(p_key text) returns jsonb language sql stable as
    $$ select case when p_key like 'leer:%' then null else jsonb_build_object('k', p_key, 'x', repeat('a', 600000)) end $$`);
}, 300000);
afterAll(async () => { if (db) { await db.exec("rollback"); await db.close(); } });

describe("AUD-BACK-G6-017 · app_state_eigen_viele_lesen", () => {
  it("① même réponse ; même refus au-delà de 64", async () => {
    const mit = [...KEYS, KEYS[0], null];
    const neu = (await q(`select md5(public.app_state_eigen_viele_lesen($1)::text) m`, [mit]))[0].m;
    const alt = (await q(`select md5(public.g6_alt_viele_lesen($1)::text) m`, [mit]))[0].m;
    expect(neu).toBe(alt);
    expect((await q(`select public.app_state_eigen_viele_lesen($1) -> 'leer:1' r`, [KEYS]))[0].r).toBe(null);
    expect((await q(`select public.app_state_eigen_viele_lesen($1) ? 'leer:1' r`, [KEYS]))[0].r).toBe(true);
    expect((await q(`select public.app_state_eigen_viele_lesen(null) r`))[0].r).toEqual({});
    expect((await q(`select public.app_state_eigen_viele_lesen('{}') r`))[0].r).toEqual({});
    await q("savepoint s");
    await expect(q(`select public.app_state_eigen_viele_lesen($1)`, [[...KEYS, "state:x65"]])).rejects.toThrow(/höchstens 64/);
    await q("rollback to savepoint s");
  });
  it("② moins de la moitié du temps (64 clés de 600 ko)", async () => {
    // 06.11.2026 (lot rouges-charge, point 3) — LA MESURE, PAS LE RATIO.
    // Avant : trois passages d'alt, PUIS trois de neu, le minimum de chaque.
    // Seul, vert (alt ≈ 200 ms, neu ≈ 55 ms). Dans la suite entière, rouge :
    // la charge des autres workers vient par à-coups, et un à-coup qui couvre
    // toute la série neu sans toucher la série alt donne neu > alt / 2 sans
    // que le code y soit pour rien. Maintenant : des PAIRES entrelacées (alt
    // puis neu, neu puis alt, en alternance), le rapport neu / alt de chaque
    // paire, et la MÉDIANE des rapports. Les deux mesures d'une paire voient
    // la même charge ; un à-coup ne fausse qu'une minorité de paires, que la
    // médiane écarte. Le seuil est le même : neu < alt / 2.
    const einmal = async (fn) => { const a = performance.now(); await q(`select public.${fn}($1) ? 'leer:0' n`, [KEYS]); return performance.now() - a; };
    const PAARE = 7;
    const alt = [], neu = [], rapport = [];
    for (let i = 0; i < PAARE; i++) {
      if (i % 2 === 0) { alt.push(await einmal("g6_alt_viele_lesen")); neu.push(await einmal("app_state_eigen_viele_lesen")); }
      else { neu.push(await einmal("app_state_eigen_viele_lesen")); alt.push(await einmal("g6_alt_viele_lesen")); }
      rapport.push(neu[i] / alt[i]);
    }
    const median = (xs) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
    process.stdout.write(`AUD-BACK-G6-017 Messung : alt ${median(alt).toFixed(0)} ms, neu ${median(neu).toFixed(0)} ms (Mediane), neu/alt je Paar ${rapport.map((r) => r.toFixed(2)).join(" ")}\n`);
    expect(median(rapport), "neu < alt / 2, médiane des paires entrelacées").toBeLessThan(1 / 2);
  });
});
