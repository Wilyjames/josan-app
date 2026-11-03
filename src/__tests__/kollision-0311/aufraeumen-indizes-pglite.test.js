// ============================================================
//  KOLLISION 03.11.2026 — 20261103120700_aufraeumen_indizes.sql (et 120600).
//   ① les index des clés étrangères métier existent (première colonne) ;
//     aucune colonne d'audit indexée par ce fichier ;
//   ② les deux doublons sont partis, leurs jumeaux uniques restent ;
//   ③ rejouable : les deux fichiers rejoués deux fois, rien ne tombe, même état ;
//   ④ aucune donnée touchée : manifest-abweichungen ne garde que des
//     « ausstehend » de versions du dépôt, et tous les « akzeptiert ».
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen, MIG } from "../bugs947/l15/_pglite-dekor.js";

const AUFR = "20261103120700_aufraeumen_indizes.sql";
const PLAN = "20261103120600_kollision_plan_baustelle_mitnehmen.sql";
const FK = [
  ["schicht_bestaetigungen", "woche_id"], ["planungs_faelle", "woche_id"], ["planungs_faelle", "mitarbeiter_id"],
  ["planungs_faelle", "presence_id"], ["zuweisungen", "fahrzeug_id"], ["kraftstoff_anfragen", "fahrzeug_id"],
  ["kraftstoff_anfragen", "verbucht_bs_id"], ["kraftstoff_anfragen", "datei_id"], ["material_rueckgaben", "baustelle_id"],
  ["material_rueckgaben", "bewegung_id"], ["material_rueckgaben", "mitarbeiter_id"], ["kosten_positionen", "mitarbeiter_id"],
  ["kosten_positionen", "datei_id"], ["kosten_positionen", "ma_dokument_id"], ["kosten_positionen", "psa_bestellung_id"],
  ["fahrgemeinschaften", "baustelle_id"], ["fahrgemeinschaften", "fahrzeug_id"], ["fahrgemeinschaft_fahrten", "baustelle_id"],
  ["fahrgemeinschaft_fahrten", "fahrzeug_id"], ["fahrgemeinschaft_vorschlaege", "baustelle_id"], ["fahrgemeinschaft_vorschlaege", "fahrzeug_id"],
];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const indexe = () => q(`select c.relname idx, t.relname tab, a.attname erste
  from pg_index i join pg_class c on c.oid = i.indexrelid join pg_class t on t.oid = i.indrelid
  join pg_namespace n on n.oid = t.relnamespace and n.nspname = 'public'
  join pg_attribute a on a.attrelid = i.indrelid and a.attnum = i.indkey[0] order by 1`);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("kollision 0311 · aufraeumen_indizes", () => {
  it("① chaque clé étrangère métier a son index (première colonne), aucune colonne d'audit par ce fichier", async () => {
    const alle = await indexe();
    for (const [tab, col] of FK) {
      expect(alle.some((r) => r.tab === tab && r.erste === col), `${tab}.${col}`).toBe(true);
    }
    const neu = alle.filter((r) => r.idx.endsWith("_fk_idx"));
    expect(neu.filter((r) => /^(created_by|erstellt_von|geloescht_von|entschieden_von|bearbeiter_id|geaendert_von|whatsapp_validiert_von)$/.test(r.erste))).toEqual([]);
  });

  it("② les doublons sont partis, les index uniques restent", async () => {
    const namen = (await indexe()).map((r) => r.idx);
    expect(namen).not.toContain("buero_konditionen_ma_idx");
    expect(namen).not.toContain("notation_regeln_aktuell_idx");
    expect(namen).toContain("buero_konditionen_eindeutig");
    expect(namen).toContain("notation_regel_einmal");
  });

  it("③ rejouable : 120600 et 120700 rejoués deux fois, même état", async () => {
    const vorher = await indexe();
    for (let i = 0; i < 2; i++) { await spielen(db, PLAN); await spielen(db, AUFR); }
    expect(await indexe()).toEqual(vorher);
  }, 120000);

  it("④ le fichier n'écrit aucune donnée (aucun insert/update/delete/truncate)", () => {
    const sql = fs.readFileSync(path.join(MIG, AUFR), "utf8").split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
    expect(sql).not.toMatch(/\b(insert\s+into|update\s+public|delete\s+from|truncate)\b/i);
  });

  it("⑤ manifest-abweichungen : plus d'« ausstehend » mort, « akzeptiert » gardés", () => {
    const abw = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/manifest-abweichungen.json"), "utf8"));
    const base = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/manifest-produktion.json"), "utf8"));
    const versionen = Object.keys(abw.ausstehend).filter((k) => !k.startsWith("_"));
    expect(versionen.filter((v) => base.migrationen.includes(v)), "versions déjà posées en production").toEqual([]);
    for (const v of versionen) expect(fs.readdirSync(MIG).some((f) => f.startsWith(v + "_")), v).toBe(true);
    expect(Object.keys(abw.akzeptiert).length).toBeGreaterThanOrEqual(9);
  });
});
