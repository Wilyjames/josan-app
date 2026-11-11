// ============================================================
//  REV-FUHRPARK 15 (P069-02, DECISIONS-1111 n° 30) — migration
//  20261111308000 : la Geschäftsführung reçoit `sonder.fuehrerschein_pflegen`,
//  AUCUN autre profil ne change, rejouée deux fois elle ne fait rien de plus.
//  PGlite, toutes les migrations, monde de banc.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261111308000";
let db; let vorher; let nachher;
const zeilen = async () => (await db.query("select rolle::text r, permission p from public.role_permissions order by 1, 2")).rows.map((x) => `${x.r}|${x.p}`);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  const meine = alle.find((f) => String(f).includes(NEU));
  for (const f of alle) if (f !== meine) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  vorher = await zeilen();
  await spielen(db, meine);
  nachher = await zeilen();
  await spielen(db, meine);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("REV-FUHRPARK 15 · Führerscheine pflegen pour la Geschäftsführung", () => {
  it("la migration est dans la liste jouée", () => { expect(migrationsListe().some((f) => String(f).includes(NEU))).toBe(true); });
  it("avant : la Geschäftsführung ne l'a pas ; après : elle l'a", () => {
    expect(vorher).not.toContain("geschaeftsfuehrung|sonder.fuehrerschein_pflegen");
    expect(nachher).toContain("geschaeftsfuehrung|sonder.fuehrerschein_pflegen");
  });
  it("une seule ligne de plus, rien de retiré, aucun autre profil touché", () => {
    expect(nachher.filter((z) => !vorher.includes(z))).toEqual(["geschaeftsfuehrung|sonder.fuehrerschein_pflegen"]);
    expect(vorher.filter((z) => !nachher.includes(z))).toEqual([]);
  });
  it("rejouée : idempotente", async () => { expect(await zeilen()).toEqual(nachher); });
});
