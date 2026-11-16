// R3.3 Statistik (Runde 2) — MESSUNG, kein Fix: wer darf das Lohnkosten-
// Aggregat (`state:lohnkosten`) ablegen, das Rollen ohne Lohnsätze für ihre
// Rentabilität und den Gewinn/Woche lesen? Die Ablage läuft durch ZWEI Türen:
//   ① den Client-Wächter `torWache("kosten")` → `schreiben.kosten` (role_permissions),
//   ② die Datenbank (app_state-Schreibrecht für den Schlüssel).
// Der Banc hält den heutigen Stand fest (Rechte werden hier NICHT geändert).
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const IDS = {
  master: "00000000-0000-4000-8000-00000033a001",
  chefin: "00000000-0000-4000-8000-00000033a002",
  lohn: "00000000-0000-4000-8000-00000033a003",
  statistiker: "00000000-0000-4000-8000-00000033a004",
};
const ROLLE = { master: "administrator", chefin: "geschaeftsfuehrung", lohn: "lohn", statistiker: "statistiker" };
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(drole, fn) {
  const rolle = ROLLE[drole];
  const claims = JSON.stringify({ sub: IDS[drole], user_role: rolle, user_roles: [rolle], role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const messung = {};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [drole, id] of Object.entries(IDS)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, drole + "-r33@test"]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, drole + "-r33@test", drole]);
  }
  messung.schreibenKosten = (await q("select rolle::text as r from public.role_permissions where permission = 'schreiben.kosten' order by 1")).map((x) => x.r);
  messung.ablage = (await q("select rolle::text as r from public.role_permissions where permission = 'schreiben.lohnkosten_ablage' order by 1")).map((x) => x.r);
  messung.saetze = (await q("select rolle::text as r from public.role_permissions where permission = 'lohnsatz.select' order by 1")).map((x) => x.r);
  messung.server = {};
  for (const drole of Object.keys(IDS)) {
    messung.server[drole] = await als(drole, async () => {
      try {
        await db.query(`insert into public.app_state (key, value) values ('state:lohnkosten', $1::jsonb)
          on conflict (key) do update set value = excluded.value`, [JSON.stringify({ "2026-W44": { A: 100 } })]);
        return "ok";
      } catch (e) { return "verweigert: " + String(e.message || e).slice(0, 80); }
    });
  }
}, 240000);

describe("R3.3 — Ablage des Lohnkosten-Aggregats je Rolle (Messung)", () => {
  it("Administrator und Geschäftsführung haben Sätze UND schreiben.kosten — ihre Ablage geht durch", () => {
    for (const r of ["administrator", "geschaeftsfuehrung"]) {
      expect(messung.saetze).toContain(r);
      expect(messung.schreibenKosten).toContain(r);
    }
    expect(messung.server.master).toBe("ok");
    expect(messung.server.chefin).toBe("ok");
  });
  // 27.10.2026 R3.3 Inhaber-Entscheid — UMGEDREHT. Vorher (gemeldet): Lohn hatte die Sätze, die
  // Datenbank nahm an, aber der Client-Wächter schreiben.kosten verweigerte still. Jetzt: das Recht
  // schreiben.lohnkosten_ablage (administrator, geschaeftsfuehrung, lohn) entscheidet auf BEIDEN Seiten.
  it("Lohn legt ab: das Recht schreiben.lohnkosten_ablage trägt Client und Datenbank", () => {
    expect(messung.saetze).toContain("lohn");
    expect(messung.ablage).toEqual(["administrator", "geschaeftsfuehrung", "lohn"]);
    expect(messung.server.lohn).toBe("ok");
  });
  it("eine Rolle ohne das Recht wird abgewiesen (statistiker — auch mit schreiben.kosten)", () => {
    expect(messung.schreibenKosten).toContain("statistiker");
    expect(messung.ablage).not.toContain("statistiker");
    expect(messung.server.statistiker).toMatch(/^verweigert/);
  });
});
