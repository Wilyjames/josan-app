// ============================================================
//  AUDIT-DROITS A7 — MESURE : écriture serveur (app_state_schreibbar) ↔ client (darfSchreiben /
//  torWache) pour les clés des modules de ce domaine (smart, verwaltung, stammdaten, rechte).
//  Droits de PRODUCTION. Un écart « serveur oui / client non » = l'écran cache un geste que la
//  base accepte (REST direct possible) ; « client oui / serveur non » = bouton mort (42501).
//  Données inventées.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { weltAufbauen, als, DROLES } from "./_welt.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { torWache } from "../../lib/torwache.js";
import * as roles from "../../lib/roles.js";

const KEYS = ["state:dossiers", "state:woerterbuch", "state:smart-bilanz", "state:verwaltung", "app:stammdaten",
  "state:personalakte", "state:lohnsaetze", "state:lohn", "state:finanzen", "state:statistik"];
let db;
beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => db && db.close());

it("mesure", async () => {
  const prod = JSON.parse(fs.readFileSync("supabase/baseline/rollenrechte-produktion.json", "utf8"));
  try { setRechteZeilen(prod.zeilen.map(([rolle, permission]) => ({ rolle, permission }))); } catch { /* forme */ }
  const out = {};
  for (const d of DROLES) {
    out[d] = {};
    for (const k of KEYS) {
      const s = await als(db, d, async () => (await db.query("select public.app_state_schreibbar($1) as s", [k])).rows[0].s);
      out[d][k] = s ? "S" : "-";
    }
  }
  const wache = {};
  for (const d of DROLES) { try { wache[d] = { dossier: String(torWache("dossier")?.(d) ?? "?") }; } catch (e) { wache[d] = { dossier: "err" }; } }
  fs.mkdirSync("audit-droits/out", { recursive: true });
  fs.writeFileSync("audit-droits/out/schreibmatrix-prod.json", JSON.stringify({ server: out, client_dossier: wache, roles_exports: Object.keys(roles).filter((x) => /darf|schreib/i.test(x)) }, null, 1));
  expect(Object.keys(out).length).toBe(15);
}, 600000);
