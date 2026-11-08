// ============================================================
//  K3-DOMAENEN (29.10.2026) — scripts/domaenen/bestand.mjs, nur lesend :
//   ① die Abfragen laufen auf dem echten Schema (alle Migrationen) ;
//   ② Ausgabe nur Namen/Familien und Zähler : kein Wert, keine Kennung
//     aus einem Schlüsselnamen (Woche, Datei-ID, E-Mail) ;
//   ③ jede Abfrage ist reines SELECT (eine read-only-Transaktion nimmt sie an) ;
//   ④ Erlaubnisliste : Staging und Prod, sonst nichts.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { ABFRAGEN, bestand, tabelle, refErlaubt, STAGING, PRODUKTION } from "../../../scripts/domaenen/bestand.mjs";

let db;
const GEHEIM = "geheim-wert-4711";
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  const kv = [
    ["state:dossiers", [{ id: "d1", nr: GEHEIM }], 7],
    ["state:lohnsaetze", { loehne: { m1: { std: 14.5 } } }, 3],
    ["plan:praesenz:26.10-01.11.2026", { a: { name: GEHEIM } }, 2],
    ["plan:praesenz:02.11-08.11.2026", {}, 1],
    ["file:abc123", { name: GEHEIM + ".pdf" }, 1],
    ["foto:d:person@example.test", "data:x", 1],
    ["backup:excel-import:latest", { x: GEHEIM }, 1],
    ["state:eventlog_tag_2026-10-28", [], 4],
    ["state:eventlog_archiv_2026-10-08", [], 1],
    ["state:lohn42", {}, 1],
    ["state:unterkunft:elmarke", { x: 1 }, 1],
  ];
  for (const [k, v, n] of kv) await db.query("insert into public.app_state (key, value, version) values ($1, $2, $3)", [k, JSON.stringify(v), n]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const lesenRo = async (sql) => {
  // wie die Management-API : begin transaction read only … rollback
  await db.exec("begin transaction read only");
  try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
};

describe("K3-DOMAENEN · bestand.mjs (nur lesend)", () => {
  it("① ③ alle Abfragen laufen in einer read-only-Transaktion", async () => {
    const aus = await bestand(lesenRo);
    for (const name of Object.keys(ABFRAGEN)) expect(aus[name], name).not.toHaveProperty("fehler");
    expect(aus.spiegel.length).toBeGreaterThan(40);
    expect(aus.lese.find((z) => z.domaene === "dossiers")).toMatchObject({ zeilen: "eigen", modus: "kv" });
  });

  it("② Familien statt Kennungen, kein Wert in der Ausgabe", async () => {
    const aus = await bestand(lesenRo);
    const namen = aus.schluessel.map((z) => z.name).sort();
    expect(namen).toEqual(expect.arrayContaining(["state:dossiers", "state:lohnsaetze", "plan:praesenz:*", "file:*", "foto:d:*",
      "backup:excel-import:*", "state:eventlog_tag_*", "state:unterkunft:elmarke"]));
    const praesenz = aus.schluessel.find((z) => z.name === "plan:praesenz:*");
    expect(praesenz).toMatchObject({ n: 2, max_version: 2, summe_versionen: 3 });
    const text = JSON.stringify(aus) + tabelle(aus);
    for (const verboten of [GEHEIM, "26.10-01.11", "abc123", "person@example", "2026-10-28", "2026-10-08", "lohn42"]) expect(text, verboten).not.toContain(verboten);
  });

  it("③ keine Abfrage schreibt (Text ohne insert/update/delete)", () => {
    for (const [n, sql] of Object.entries(ABFRAGEN)) expect(sql, n).not.toMatch(/\b(insert|update|delete|truncate|alter|drop|grant)\b/i);
  });

  it("④ Erlaubnisliste : Staging und Prod, sonst nichts", () => {
    expect(refErlaubt(STAGING)).toBe(true);
    expect(refErlaubt(PRODUKTION)).toBe(true);
    for (const r of ["", null, "abc", "sbiwnyrmfroabvnbjslj "]) expect(refErlaubt(r)).toBe(false);
  });
});
