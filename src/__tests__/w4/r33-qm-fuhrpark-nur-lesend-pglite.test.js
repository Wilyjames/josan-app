// ============================================================
//  R33 · QM SIEHT DEN FUHRPARK GANZ, NUR LESEND (Koordinator-Entscheid b, 27.10.2026).
//
//  Ohne geladene Rechte-Tabelle (Code-Standard, rechte_katalog.standard) sah
//  QM im Fuhrpark nur die Fahrzeugliste ; 030300 säte aber jedes ansicht.*.
//  Standard und Tabelle sagten Verschiedenes. Jetzt : neun Menüs im Standard,
//  nur ansicht.* — kein schreiben.fuhrpark, kein fuhrpark.write ; das
//  Fahrzeugpostfach nicht im Standard ; Teamleiter unverändert.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { DISPO_ALLOW, darfSchreiben } from "../../lib/roles.js";

const NEU = "20261029120100_r33_qm_fuhrpark_lesend.sql";
const FZ = ["fzzuord", "fzprotokoll", "fzfuehrerschein", "fzadac", "fzwartung", "fzereignis", "fzfahrten", "fzversicherung", "fzkosten"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x <= NEU)) {
    if (f === NEU) { await db.exec(fs.readFileSync(SEED, "utf8")); await supabaseTischrechte(db); }
    await spielen(db, f);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("R33 — QM liest den Fuhrpark, schreibt ihn nicht", () => {
  it("der Code-Standard öffnet QM die neun Menüs, nicht das Postfach", () => {
    for (const v of FZ) expect(DISPO_ALLOW.qm, v).toContain(v);
    expect(DISPO_ALLOW.qm).toContain("fzpostfach");   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300 : das Postfach kommt mit (offene Frage von R33 entschieden)
    expect(darfSchreiben("fuhrpark", "qm")).toBe(false);
    expect(DISPO_ALLOW.teamleiter.filter((v) => v.startsWith("fz"))).toEqual(["fzteam"]);   // 12.11.2026 · PROPRIÉTAIRE 14:18Z (DECISIONS.md:47) : le Teamleiter reçoit « Fahrzeuge meines Teams » en LECTURE, et rien d autre du Fuhrpark (aucun fzliste…, aucun schreiben.fuhrpark)
  });

  it("Katalog-Standard und Tabelle sagen dasselbe", async () => {
    const std = Object.fromEntries((await q("select recht, standard from public.rechte_katalog where recht like 'ansicht.fz%'"))
      .map((r) => [r.recht, r.standard]));
    for (const v of FZ) expect(std["ansicht." + v], v).toContain("qm");
    expect(std["ansicht.fzpostfach"]).toContain("qm");   // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300 (20261029180300)
    const rp = new Set((await q("select permission from public.role_permissions where rolle = 'qualitaetsmanagement'")).map((r) => r.permission));
    for (const v of FZ) expect(rp.has("ansicht." + v), v).toBe(true);
    expect(rp.has("fuhrpark.select")).toBe(true);
    expect([...rp].filter((p) => /^schreiben\.fuhrpark$|^fuhrpark\.(write|insert|update|delete)$/.test(p))).toEqual([]);
  });

  it("wiederholbar : ein zweiter Lauf ändert nichts", async () => {
    const zustand = async () => JSON.stringify([
      await q("select recht, standard from public.rechte_katalog where recht like 'ansicht.fz%' order by 1"),
      await q("select count(*)::int n from public.role_permissions"),
    ]);
    const vor = await zustand();
    await spielen(db, NEU);
    expect(await zustand()).toBe(vor);
  });
});
