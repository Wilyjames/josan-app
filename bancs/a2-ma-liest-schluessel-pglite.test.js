// ============================================================
//  AUDIT-DROITS A2 — BALAYAGE : quelles clés app_state une session MITARBEITER (aucun droit)
//  lit-elle ENTIÈRES ? app_state_lesbar finit par « sonst offen » (coalesce(..., true)).
//  Chaque clé connue du code (state:*, app:*) est posée avec une entrée d'un AUTRE salarié
//  (maId bert-b), puis la MA anna-a lit `app_state` (RLS). Mesure, pas de verdict : la liste
//  est écrite dans audit-droits/out/ma-lesbar-<monde>.json. Monde : AUDIT_DF_DIR= (lot droits-fuites).
//  Données inventées.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { weltAufbauen, als, DF_DIR } from "./_welt.js";

let db;
const KEYS = fs.readFileSync("audit-droits/schluessel.txt", "utf8").split("\n").map((s) => s.trim()).filter(Boolean);
beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set session_replication_role = replica");
  const wert = JSON.stringify({ x1: { maId: "bert-b", name: "Bert Brandt", betrag: 4242 } });
  for (const k of KEYS) await db.query("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, wert]);
  await db.exec("set session_replication_role = origin");
}, 600000);
afterAll(async () => db && db.close());

it("mesure : clés lues entières par la MA", async () => {
  const ma = await als(db, "ma", async () => (await db.query("select key, value from public.app_state")).rows);
  const lohn = await als(db, "lohn", async () => (await db.query("select key from public.app_state")).rows.map((r) => r.key));
  const entier = ma.filter((r) => r.value && r.value.includes("bert-b")).map((r) => r.key).sort();
  const teil = ma.filter((r) => !(r.value && r.value.includes("bert-b"))).map((r) => r.key).sort();
  fs.mkdirSync("audit-droits/out", { recursive: true });
  const monde = DF_DIR ? "mit-df" : "prod";
  fs.writeFileSync(`audit-droits/out/ma-lesbar-${monde}.json`, JSON.stringify({ monde, total: KEYS.length, entier, teil, lohn_liest: lohn.length }, null, 1));
  console.log(`[${monde}] MA lit ENTIER ${entier.length}/${KEYS.length} : ${entier.join(" ")}`);
  expect(KEYS.length).toBeGreaterThan(100);
}, 600000);

import { DROLES } from "./_welt.js";
it("mesure : matrice rôle Dispo × clé (lecture entière)", async () => {
  const m = {};
  for (const d of DROLES) m[d] = await als(db, d, async () => (await db.query("select key from public.app_state where value like '%bert-b%'")).rows.map((r) => r.key).sort());
  const monde = DF_DIR ? "mit-df" : "prod";
  fs.writeFileSync(`audit-droits/out/rollen-lesbar-${monde}.json`, JSON.stringify(m, null, 1));
  expect(Object.keys(m).length).toBe(15);
}, 600000);
