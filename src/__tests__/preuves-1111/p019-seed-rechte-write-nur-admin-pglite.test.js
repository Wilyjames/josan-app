// BANC (vert sur la prod 145305cc56, la faute est corrigée) : supabase/seed.sql redonne `rechte.write` à la Geschäftsführung et au Teamleiter, que la migration 20261028030100 ④ leur retire (Inhaber 27.10 : « droits = admin seul ») — à verdir par la correction dans supabase/seed.sql
// ============================================================
//  PARCOURS 019 (11.11.2026) · Teamleiter · Stammdaten › Rechte.
//
//  Le monde de banc (scripts/r33/boot-bank/welt.mjs) joue TOUTES les
//  migrations PUIS seed.sql — comme `supabase db reset` sur toute base neuve.
//  Résultat mesuré à l'écran : le Teamleiter lit « Sie können hier ändern: …,
//  Rechte » et reçoit 754 cases à cocher actives dans « Schreibrechte ».
//  En production (migrations seules) la ligne n'existe pas ; mais chaque banc
//  navigateur, chaque base de dev et chaque branche de preview dit le
//  contraire de la décision du propriétaire.
//  seed.sql:158-163 (« modifiables par Admin/GF/Teamleiter (§3.2.3) ») est
//  antérieur à la décision ; la correction : n'y garder que ('administrator',
//  'rechte.write').
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../../../scripts/lib/migrations-bootstrap.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..");
let db;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  const mig = path.join(ROOT, "supabase", "migrations");
  for (const f of await migrationsReihenfolge(mig)) await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(mig, f), "utf8"))));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const halter = async () => (await db.query("select rolle from public.role_permissions where permission = 'rechte.write' order by rolle")).rows.map((r) => r.rolle);

describe("parcours 019 · `rechte.write` reste à l'Administrator, seed compris", () => {
  it("témoin : après les migrations, Administrator seul", async () => {
    expect(await halter()).toEqual(["administrator"]);
  });
  it("après seed.sql : toujours Administrator seul", async () => {
    await db.exec(__anwenden(() => fs.readFileSync(path.join(ROOT, "supabase", "seed.sql"), "utf8")));
    expect(await halter()).toEqual(["administrator"]);
  });
});
