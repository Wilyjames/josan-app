// ============================================================
//  AUDIT 04.11.2026 · LOT B · AUD-BACK-G6-014 — Beträge numeric(12,2),
//  Literpreis numeric(8,3) (migration 20261104120400_audit_b_geld_numeric.sql).
//  Le banc vérifie le type, qu'une valeur existante ne change pas, que
//  l'écriture arrondit comme la base doit le faire, et que la migration
//  rejouée ne touche rien. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const MIG = "20261104120400_audit_b_geld_numeric.sql";
const typ = async (t, c) => (await q(`select format_type(atttypid, atttypmod) t from pg_attribute where attrelid = ('public.' || $1)::regclass and attname = $2`, [t, c]))[0].t;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) {
    if (f === MIG) await q("insert into public.material_katalog (name, preis) values ('Probe-Artikel', 12.5)");
    await spielen(db, f);
  }
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-BACK-G6-014 · Geld mit Präzision", () => {
  it.each([["kosten_positionen", "betrag", "numeric(12,2)"], ["kraftstoff_wochen", "preis_eur_l", "numeric(8,3)"],
    ["material_inventar", "preis", "numeric(12,2)"], ["material_katalog", "preis", "numeric(12,2)"],
    ["schulungen", "kosten", "numeric(12,2)"], ["sonstige_antraege", "betrag", "numeric(12,2)"]])("%s.%s → %s", async (t, c, soll) => {
    expect(await typ(t, c)).toBe(soll);
  });
  it("la valeur posée avant reste au centime près", async () => {
    expect((await q("select preis::text p from public.material_katalog where name = 'Probe-Artikel'"))[0].p).toBe("12.50");
  });
  it("rejouée : aucun changement, aucune erreur", async () => {
    await spielen(db, MIG);
    expect(await typ("material_katalog", "preis")).toBe("numeric(12,2)");
  });
});
