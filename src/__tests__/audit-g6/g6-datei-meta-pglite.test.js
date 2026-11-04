// ============================================================
//  AUDIT 04.11.2026 · AUD-BACK-G6-020 — app_state_datei_meta ne parse plus
//  le base64 (migration 20261104030300).
//   ① même résultat que la version EXT-32 (rejouée ici sous un autre nom)
//     sur toutes les formes : data en tête / en queue / absente, "data" dans
//     un sous-objet, valeur non-objet, clé non file:, clé inconnue ;
//   ② la RLS décide toujours (SECURITY INVOKER) ;
//   ③ mesure : 20 pièces de 2 Mo — la nouvelle version prend moins de la
//     moitié du temps de l'ancienne (Staging : Ø 1,9 s pour 251 pièces).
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
const setzen = (key, wert) => q(`insert into public.app_state (key, value) values ($1, $2)
  on conflict (key) do update set value = excluded.value`, [key, typeof wert === "string" ? wert : JSON.stringify(wert)]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  // l'ancienne version, telle quelle, sous un autre nom : la référence.
  const alt = fs.readFileSync(path.join(MIG, "20261030390000_ext32_datei_meta.sql"), "utf8")
    .split("comment on function")[0].replaceAll("public.app_state_datei_meta(", "public.g6_alt_datei_meta(");
  await db.exec(alt);
  const daten = "data:application/pdf;base64," + "QUJD".repeat(500);
  await setzen("file:vorn", { data: daten, name: "vorn.pdf", type: "application/pdf", sha256: "aa" });
  await setzen("file:hinten", { name: "hinten.jpg", type: "image/jpeg", sha256: "bb", data: daten });
  await setzen("file:ohne", { name: "ohne.txt", type: "text/plain" });
  await setzen("file:tief", { meta: { data: "x" }, name: "tief.pdf", data: daten });
  await setzen("file:leer", { name: "leer.pdf", data: "" });
  await setzen("file:umlaut", { name: "Prüfung – \"Zeugnis\".pdf", type: "application/pdf", data: daten });
  await setzen("file:liste", [1, 2]);
  await setzen("anders:x", { name: "nicht", data: daten });
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const KEYS = ["file:vorn", "file:hinten", "file:ohne", "file:tief", "file:leer", "file:umlaut", "file:liste", "anders:x", "file:fehlt"];

describe("AUD-BACK-G6-020 · app_state_datei_meta", () => {
  it("① même résultat que la version EXT-32 sur toutes les formes", async () => {
    const neu = await q(`select * from public.app_state_datei_meta($1) order by key`, [KEYS]);
    const alt = await q(`select * from public.g6_alt_datei_meta($1) order by key`, [KEYS]);
    expect(neu).toEqual(alt);
    expect(neu.map((r) => r.key)).toEqual(["file:hinten", "file:leer", "file:ohne", "file:tief", "file:umlaut", "file:vorn"]);
    expect(neu.find((r) => r.key === "file:umlaut").name).toBe("Prüfung – \"Zeugnis\".pdf");
    expect(Number(neu.find((r) => r.key === "file:vorn").groesse)).toBe(28 + 2000);
  });
  it("② toujours SECURITY INVOKER, rien pour anon", async () => {
    const r = (await q(`select prosecdef, has_function_privilege('anon', oid, 'EXECUTE') anon from pg_proc
      where oid = 'public.app_state_datei_meta(text[])'::regprocedure`))[0];
    expect(r).toEqual({ prosecdef: false, anon: false });
  });
  it("③ 20 pièces de 2 Mo : moins de la moitié du temps de l'ancienne", async () => {
    const gross = "data:image/jpeg;base64," + "QUJD".repeat(512 * 1024);
    const keys = [];
    for (let i = 0; i < 20; i++) { keys.push(`file:gross${i}`); await setzen(`file:gross${i}`, { name: `g${i}.jpg`, type: "image/jpeg", data: gross }); }
    const mal = async (fn) => {
      const t = [];
      for (let k = 0; k < 3; k++) { const a = performance.now(); await q(`select count(*) from public.${fn}($1)`, [keys]); t.push(performance.now() - a); }
      return Math.min(...t);
    };
    const alt = await mal("g6_alt_datei_meta");
    const neu = await mal("app_state_datei_meta");
    process.stdout.write(`AUD-BACK-G6-020 Messung : alt ${alt.toFixed(0)} ms, neu ${neu.toFixed(0)} ms\n`);
    expect(neu).toBeLessThan(alt / 2);
  });
});
