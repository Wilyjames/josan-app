// ============================================================
//  08.11.2026 · B.k5 · lot ma-heute-srv — waechter_uhr.uebernommen reste vide
//  (migration 20261108250200_waechter_uhr_nichts_uebernommen.sql), PGlite,
//  toutes les migrations. Décision de le propriétaire (via B, 03:40Z), trou yni5 (C.rel-trig).
//   ① l'état d'usine passe : une ligne, aktiv=false, uebernommen='{}'
//   ② le schalter aktiv=true passe (le pouls n'est pas touché)
//   ③ inscrire 'ks-beleg-mahnung' (ou toute famille) lève 23514 — MUTANT
//     WUHR_MUTANT=1 (CHECK ôté) : ③ tombe
//   ④ la migration rejouée sur une ligne vide passe ; sur une ligne qui porte
//     une famille, elle S'ARRÊTE (23514) au lieu de poser un CHECK NOT VALID
//  Le monde s'arrête à CETTE migration (f <= MIG) : 250500 élargit ensuite le CHECK à
//  ks-beleg-mahnung (décision de B, 08.11), ce que son propre banc prouve.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261108250200_waechter_uhr_nichts_uebernommen.sql";
let db;
const zeile = async () => (await db.query("select aktiv, uebernommen from public.waechter_uhr where id = 1")).rows[0];
const code = async (sql) => { try { await db.exec(sql); return "ok"; } catch (e) { return e.code || String(e.message); } };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f <= MIG) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  if (process.env.WUHR_MUTANT === "1") await db.exec("alter table public.waechter_uhr drop constraint waechter_uhr_nichts_uebernommen");   // ROUGE prouvé : ③ doit tomber
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("waechter_uhr · uebernommen reste vide", () => {
  it("① l'état d'usine passe", async () => {
    expect(await zeile()).toEqual({ aktiv: false, uebernommen: [] });
  });

  it("② le schalter aktiv=true passe", async () => {
    expect(await code("update public.waechter_uhr set aktiv = true where id = 1")).toBe("ok");
    expect(await zeile()).toEqual({ aktiv: true, uebernommen: [] });
    expect(await code("update public.waechter_uhr set aktiv = false, uebernommen = '{}' where id = 1")).toBe("ok");
  });

  it("③ inscrire une famille lève 23514", async () => {
    expect(await code("update public.waechter_uhr set uebernommen = array['ks-beleg-mahnung'] where id = 1")).toBe("23514");
    for (const f of ["uk-bedarf", "uk-leerstand", "uk-freigabe"])
      expect(await code(`update public.waechter_uhr set uebernommen = array['${f}'] where id = 1`), f).toBe("23514");
    expect(await code("update public.waechter_uhr set aktiv = true, uebernommen = array['ks-beleg-mahnung'] where id = 1")).toBe("23514");
    expect(await zeile()).toEqual({ aktiv: false, uebernommen: [] });
  });

  it("④ rejouée : passe sur une ligne vide, s'arrête sur une ligne qui porte une famille", async () => {
    expect(await code(fs.readFileSync(new URL("../../../supabase/migrations/" + MIG, import.meta.url), "utf8"))).toBe("ok");
    await db.exec("alter table public.waechter_uhr drop constraint waechter_uhr_nichts_uebernommen");
    await db.exec("update public.waechter_uhr set uebernommen = array['ks-beleg-mahnung'] where id = 1");
    expect(await code(fs.readFileSync(new URL("../../../supabase/migrations/" + MIG, import.meta.url), "utf8"))).toBe("23514");
    const c = (await db.query("select count(*)::int n from pg_constraint where conname = 'waechter_uhr_nichts_uebernommen'")).rows[0].n;
    expect(c, "aucun CHECK posé en douce").toBe(0);
    await db.exec("update public.waechter_uhr set uebernommen = '{}' where id = 1");
    expect(await code(fs.readFileSync(new URL("../../../supabase/migrations/" + MIG, import.meta.url), "utf8"))).toBe("ok");
  });
});
