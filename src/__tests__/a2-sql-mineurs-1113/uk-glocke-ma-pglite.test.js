// ============================================================
//  M2.a2-sql (13.11.2026) — MINEURE FAUTE-A2-sql-18 (U1) : uk_fristen_glocken ne retire plus
//  une cloche dont l'expéditeur actuel est un MA (« bleibt stehen », comme à l'émission).
//  Migration 20261113432840_a2m_uk_glocke_ma.sql. DONNÉES INVENTÉES, PGlite locale.
//  ① cloche « uk-zahlung » plus due, réécrite par un MA : elle reste (rouge avant) ;
//  ② la même sans expéditeur MA : retirée, comme avant ; ③ droits inchangés ; ④ rejouable.
//  Rouge sans la migration : M_ROT=1.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

export const MIG = "20261113432840_a2m_uk_glocke_ma.sql";
const ROT = process.env.M_ROT === "1";
let db;
const glocke = (quelle, absender) => db.query(
  "insert into public.notifications (empfaenger_id, typ, prioritaet, titel, quelle_id, absender_id) values ($1, 'unterkunft_zahlung_faellig', 'info', 'Miete Fällig: Haus erfunden', $2, $3)",
  [KONTEN.alt.sub, quelle, absender]);
const zurueck = async (quelle) => (await db.query("select zurueckgezogen_am is not null z from public.notifications where quelle_id = $1", [quelle])).rows[0].z;

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ROT ? [MIG] : [] });
  if (!ROT) await spielen(db, MIG);   // ④ rejouable
  await glocke("uk-zahlung:verwaltung:Z-17-erfunden", KONTEN.anna.sub);   // réécrite par un MA
  await glocke("uk-zahlung:verwaltung:Z-18-erfunden", null);              // cloche du serveur
}, 600000);
afterAll(async () => { await db?.close(); });

describe("U1 — la cloche d'un MA reste aussi au retrait", () => {
  it("le loyer n'est plus dû : la cloche du serveur part, celle du MA reste", async () => {
    const r = (await db.query("select public.uk_fristen_glocken('2026-11-13'::date) r")).rows[0].r;
    expect(r.lauf).toBe("gelaufen");
    expect(await zurueck("uk-zahlung:verwaltung:Z-18-erfunden")).toBe(true);    // ② comme avant
    expect(await zurueck("uk-zahlung:verwaltung:Z-17-erfunden")).toBe(false);   // ① U1
  });
  it("droits inchangés : ni anon ni authenticated", async () => {
    const g = (await db.query("select has_function_privilege('anon', 'public.uk_fristen_glocken(date)', 'execute') an, has_function_privilege('authenticated', 'public.uk_fristen_glocken(date)', 'execute') au")).rows[0];
    expect(g).toEqual({ an: false, au: false });
  });
});
